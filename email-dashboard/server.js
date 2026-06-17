// Zero-dependency Node server for the email triage dashboard.
// Run: `node server.js`  ->  http://localhost:3000
//
// Core (mock pull + mock triage + dashboard) needs no npm install.
// Live email (IMAP) needs `npm install`; live triage/drafts need an Anthropic API key in Settings.

const http = require('http');
const fs = require('fs');
const path = require('path');

const { pullEmails } = require('./lib/email-source');
const { triageEmails, draftEmail, classForCategory, buildResult } = require('./lib/skill');
const memory = require('./lib/memory');

const PORT = process.env.PORT || 3000;
const PUBLIC = path.join(__dirname, 'public');
const CONFIG_PATH = path.join(__dirname, 'config.json');

const DEFAULT_CONFIG = {
  email: { enabled: false, mode: 'mock', host: '', port: 993, secure: true, user: '', password: '', folder: 'INBOX' },
  anthropic: { enabled: false, apiKey: '', model: 'claude-sonnet-4-6' },
  sending: { enabled: false },
};

function loadConfig() {
  try {
    return { ...DEFAULT_CONFIG, ...JSON.parse(fs.readFileSync(CONFIG_PATH, 'utf8')) };
  } catch {
    return JSON.parse(JSON.stringify(DEFAULT_CONFIG));
  }
}

function saveConfig(cfg) {
  fs.writeFileSync(CONFIG_PATH, JSON.stringify(cfg, null, 2));
}

// Never send secrets back to the browser — only whether they're set.
function maskConfig(cfg) {
  return {
    email: { ...cfg.email, password: '', passwordSet: !!cfg.email.password },
    anthropic: { ...cfg.anthropic, apiKey: '', apiKeySet: !!cfg.anthropic.apiKey },
    sending: { ...(cfg.sending || { enabled: false }) },
  };
}

// Merge an incoming partial config; keep stored secrets if the field came back blank.
function mergeConfig(stored, incoming) {
  const merged = JSON.parse(JSON.stringify(stored));
  if (incoming.email) {
    Object.assign(merged.email, incoming.email);
    if (!incoming.email.password) merged.email.password = stored.email.password;
  }
  if (incoming.anthropic) {
    Object.assign(merged.anthropic, incoming.anthropic);
    if (!incoming.anthropic.apiKey) merged.anthropic.apiKey = stored.anthropic.apiKey;
  }
  if (incoming.sending) {
    merged.sending = { ...(merged.sending || {}), ...incoming.sending };
  }
  return merged;
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let data = '';
    req.on('data', (c) => (data += c));
    req.on('end', () => {
      try {
        resolve(data ? JSON.parse(data) : {});
      } catch (e) {
        reject(e);
      }
    });
    req.on('error', reject);
  });
}

function sendJson(res, code, obj) {
  const body = JSON.stringify(obj);
  res.writeHead(code, { 'content-type': 'application/json', 'content-length': Buffer.byteLength(body) });
  res.end(body);
}

const TYPES = { '.html': 'text/html', '.js': 'application/javascript', '.css': 'text/css', '.svg': 'image/svg+xml' };

function serveStatic(res, urlPath) {
  const file = urlPath === '/' ? 'index.html' : urlPath.replace(/^\//, '');
  const full = path.join(PUBLIC, file);
  if (!full.startsWith(PUBLIC) || !fs.existsSync(full)) {
    res.writeHead(404, { 'content-type': 'text/plain' });
    return res.end('Not found');
  }
  const ext = path.extname(full);
  res.writeHead(200, { 'content-type': TYPES[ext] || 'application/octet-stream' });
  fs.createReadStream(full).pipe(res);
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);
  const route = url.pathname;

  try {
    if (req.method === 'GET' && route === '/api/config') {
      return sendJson(res, 200, maskConfig(loadConfig()));
    }

    if (req.method === 'POST' && route === '/api/config') {
      const incoming = await readBody(req);
      const merged = mergeConfig(loadConfig(), incoming);
      saveConfig(merged);
      return sendJson(res, 200, maskConfig(merged));
    }

    // Pull the inbox and triage it in one step (the "Pull emails" button).
    if (req.method === 'POST' && route === '/api/inbox') {
      const config = loadConfig();
      const { emails, source } = await pullEmails(config);
      const results = await triageEmails(emails, config);
      const engine = results[0]?.engine || 'mock';
      const engineError = results.find((r) => r.engine_error)?.engine_error || null;
      return sendJson(res, 200, { source, engine, engineError, results });
    }

    // Generate / regenerate a single draft.
    if (req.method === 'POST' && route === '/api/draft') {
      const { email, classification, previous, feedback, attempt } = await readBody(req);
      if (!email || !classification) return sendJson(res, 400, { error: 'email and classification required' });
      const out = await draftEmail(email, classification, loadConfig(), { previous, feedback, attempt });
      return sendJson(res, 200, out);
    }

    // Reroute an uncertain email to the correct category. Teaches a sender rule + correction,
    // then re-triages just this email (and drafts it if the new category warrants one).
    if (req.method === 'POST' && route === '/api/reroute') {
      const { email, fromCategory, toCategory } = await readBody(req);
      if (!email || !toCategory) return sendJson(res, 400, { error: 'email and toCategory required' });
      memory.learnCategory(email, fromCategory || 'Unclear / No Draft', toCategory);
      const cls = classForCategory(toCategory);
      let draft = '', engine = 'mock';
      if (cls.draft_allowed) { const d = await draftEmail(email, cls, loadConfig(), {}); draft = d.draft; engine = d.engine; }
      const result = buildResult(email, { ...cls, draft }, engine);
      return sendJson(res, 200, { result, learned: `${memory.domainOf(email.from)} → ${toCategory}` });
    }

    // Approve a (possibly edited) draft — remembered as a style example for future generation.
    if (req.method === 'POST' && route === '/api/approve') {
      const { email, category, draft } = await readBody(req);
      if (!email || !draft) return sendJson(res, 400, { error: 'email and draft required' });
      memory.learnDraft(email, category || 'Client Request', draft);
      return sendJson(res, 200, { ok: true });
    }

    // Send all approved drafts. No outbound integration is wired, so this simulates the send
    // (records an audit entry) rather than actually emailing — keeping the never-auto-send guarantee.
    if (req.method === 'POST' && route === '/api/send-all') {
      const cfg = loadConfig();
      if (!cfg.sending || !cfg.sending.enabled) return sendJson(res, 403, { error: 'Sending is disabled in Settings.' });
      const { items } = await readBody(req);
      if (!Array.isArray(items) || !items.length) return sendJson(res, 400, { error: 'items required' });
      memory.recordSends(items);
      return sendJson(res, 200, { sent: items.length, simulated: true });
    }

    // The "what I've learned" panel.
    if (req.method === 'GET' && route === '/api/memory') {
      const m = memory.load();
      return sendJson(res, 200, {
        senderRules: m.senderRules,
        counts: { corrections: m.corrections.length, approvedDrafts: m.approvedDrafts.length, sent: m.audit.filter((a) => a.action === 'send').length },
        audit: m.audit.slice(-25).reverse(),
      });
    }
    if (req.method === 'POST' && route === '/api/memory/forget') {
      const { key } = await readBody(req);
      const m = memory.forget(key);
      return sendJson(res, 200, { senderRules: m.senderRules });
    }

    if (req.method === 'GET') return serveStatic(res, route);

    sendJson(res, 404, { error: 'Not found' });
  } catch (err) {
    sendJson(res, 500, { error: err.message });
  }
});

server.listen(PORT, () => {
  console.log(`Email triage dashboard running at http://localhost:${PORT}`);
});
