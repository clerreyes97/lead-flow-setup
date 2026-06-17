// Triage engine. Two modes (Anthropic enabled -> Claude API + SKILL.md; otherwise local mock),
// both memory-aware: learned sender rules, past corrections, and approved-draft styles from
// lib/memory.js are applied so the system improves with use. Uncertain mail is flagged
// needs_review instead of getting a silent guess.

const fs = require('fs');
const path = require('path');
const memory = require('./memory');

const SKILL_PATH = path.join(__dirname, '..', '..', 'email-triage', 'SKILL.md');

function loadSkill() {
  try { return fs.readFileSync(SKILL_PATH, 'utf8'); }
  catch { return 'You are an email triage assistant. Lock sensitive mail (health, legal, tax, identity, phishing). Classify the rest. Draft only for Client Request / Personal. Never invent facts. Never send.'; }
}

const DRAFT_CATS = new Set(['Client Request', 'Personal']);
const draftAllowedFor = (c) => DRAFT_CATS.has(c);

// ---------- Anthropic API ----------
async function callClaude(cfg, system, userContent, maxTokens) {
  const res = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-api-key': cfg.apiKey, 'anthropic-version': '2023-06-01' },
    body: JSON.stringify({ model: cfg.model || 'claude-sonnet-4-6', max_tokens: maxTokens, system, messages: [{ role: 'user', content: userContent }] }),
  });
  if (!res.ok) throw new Error(`Anthropic API ${res.status}: ${(await res.text()).slice(0, 300)}`);
  const data = await res.json();
  return (data.content || []).map((b) => b.text || '').join('').trim();
}
function extractJson(text) {
  const fenced = text.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const raw = fenced ? fenced[1] : text;
  const s = raw.indexOf('['), e = raw.lastIndexOf(']');
  if (s === -1 || e === -1) throw new Error('No JSON array in model output');
  return JSON.parse(raw.slice(s, e + 1));
}
function memoryPreamble(mem) {
  const sum = memory.summarize(mem);
  if (!sum.rules.length && !sum.corrections.length) return '';
  return '\n\n---\nLearned preferences from the owner — apply these consistently:\n' +
    (sum.rules.length ? 'Sender rules:\n- ' + sum.rules.join('\n- ') + '\n' : '') +
    (sum.corrections.length ? 'Recent corrections (classify similar mail the corrected way):\n- ' + sum.corrections.join('\n- ') + '\n' : '');
}

async function liveTriage(emails, anthropic, mem) {
  const system = loadSkill() + memoryPreamble(mem) +
    '\n\n---\nYou are being called programmatically. Triage the emails in the user message and return ONLY a JSON array ' +
    '(no prose, no code fences). Each element: {"email_number": <id>, "category": <"Client Request"|"Invoice / Bookkeeping"|' +
    '"Newsletter / Marketing"|"Personal"|"Unclear / No Draft"|"Sensitive / Locked"|"Suspicious / Locked">, "locked": <bool>, ' +
    '"lock_reason": <string|"">, "draft_allowed": <bool>, "confidence": <"High"|"Medium"|"Low">, "needs_review": <bool>, ' +
    '"draft": <reply in the email\'s language, or "">}. Set needs_review true whenever you are not confident about the ' +
    'classification or it is genuinely ambiguous — do not guess a draft for those. Lock sensitive/suspicious mail and never draft for it.';
  const payload = emails.map((e) => ({ email_number: e.id, from: e.from, subject: e.subject, body: e.body }));
  const parsed = extractJson(await callClaude(anthropic, system, 'Emails:\n' + JSON.stringify(payload, null, 2), 2200));
  return emails.map((e) => buildResult(e, parsed.find((p) => p.email_number === e.id) || {}, 'anthropic'));
}

async function liveDraft(email, classification, anthropic, mem, opts = {}) {
  const styles = memory.summarize(mem).drafts;
  const system = loadSkill() +
    '\n\n---\nRewrite ONE draft reply. Return ONLY the draft body text (no subject, no commentary). Match the email\'s ' +
    'language and register. Keep it short. Never invent availability, pricing, dates, or facts.' +
    (styles.length ? '\n\nExamples of how the owner likes replies written — match this tone and length:\n' + styles.map((d) => '---\n' + d).join('\n') : '');
  let user = `This email is "${classification.category}".\n\nFrom: ${email.from}\nSubject: ${email.subject}\n\n${email.body}`;
  if (opts.previous) user += `\n\n---\nPrevious draft:\n${opts.previous}\n\nWrite a different, improved version.`;
  if (opts.feedback) user += `\nIncorporate this feedback: ${opts.feedback}`;
  return callClaude(anthropic, system, user, 600);
}

// ---------- Local mock classifier ----------
const has = (t, words) => words.some((w) => t.includes(w));
const isGerman = (t) => /[äöüß]/.test(t) || has(t, [' und ', ' der ', ' die ', ' ich ', ' mich ', ' bitte', 'hallo', 'guten tag', 'danke']);

function cat(category, draftAllowed, lockReason, opts = {}) {
  const locked = category.includes('Locked');
  return {
    category, locked, lock_reason: lockReason || '',
    draft_allowed: locked ? false : draftAllowed,
    confidence: opts.confidence || 'High',
    needs_review: opts.needs_review || false,
    learned: opts.learned || false,
  };
}

function mockClassify(email, mem) {
  const t = `${email.from} ${email.subject} ${email.body}`.toLowerCase();

  // 1) Sensitive / suspicious screening — always first, always wins (safety before learned rules).
  if (email.from.includes('mail.ru') || email.from.includes('unknown-sender') ||
      has(t, ['click here', 'confirm your delivery', 'pay the outstanding', 'outstanding fee', 'verify your account']))
    return cat('Suspicious / Locked', false, 'Likely phishing — unknown/odd sender with a payment or click request. Link not followed.');
  if (has(t, ['laborergebnis', 'blutwert', 'diagnose', 'befund', 'rezept', 'praxis', 'arzt', 'klinik', 'lab result', 'diagnosis', 'prescription', 'clinic', 'hospital', 'medical']))
    return cat('Sensitive / Locked', false, 'Health/medical — lab results, diagnosis or treatment.');
  if (has(t, ['steuer', 'finanzamt', 'elster', 'tax return', 'tax document', 'tax filing']) || (has(t, ['beleg']) && has(t, ['steuer'])))
    return cat('Sensitive / Locked', false, 'Tax & personal documents — tax filing / receipts.');
  if (has(t, ['scheidung', 'rechtsanwalt', 'anwalt', 'kanzlei', 'gericht', 'klage', 'vergleich', 'vertraulich', 'vereinbarung', 'divorce', 'lawyer', 'attorney', 'lawsuit', 'court', 'settlement', 'legal agreement']))
    return cat('Sensitive / Locked', false, 'Legal — confidential legal matter / agreement.');

  // 2) Learned sender rule (from a past reroute) — high confidence, not review.
  const rule = memory.ruleFor(mem, email.from);
  if (rule) return cat(rule, draftAllowedFor(rule), '', { learned: true });

  // 3) Keyword business categories.
  if (has(t, ['melde mich später', 'später nochmal', 'nochmal genauer', 'get back to you later', 'follow up later']))
    return cat('Unclear / No Draft', false, '', { confidence: 'Low', needs_review: true });
  if (has(t, ['invoice', 'rechnung', 'receipt', 'billing', 'subscription', 'charges', ' bill', 'bill for', 'payment received']))
    return cat('Invoice / Bookkeeping', false, '');
  if (has(t, ['newsletter', 'rabatt', 'discount', '% off', 'promotion', 'angebot endet', 'jetzt lesen', 'mitgliedschaft', 'sale', 'unsubscribe']))
    return cat('Newsletter / Marketing', false, '');
  if (has(t, ['kaffee', 'coffee', 'lange nicht gesehen', 'wie geht', 'würde mich freuen']) && has(t, ['hey', 'hallo', ' du ', 'dich', 'dir']))
    return cat('Personal', true, '');
  if (has(t, ['termin', 'verschieben', 'angebot', 'beratung', 'meeting', 'schedule', 'proposal', 'quote', 'project', 'projekt', 'offer', 'consult']))
    return cat('Client Request', true, '');

  // 4) Nothing matched confidently -> route for human review.
  return cat('Unclear / No Draft', false, '', { confidence: 'Low', needs_review: true });
}

const DRAFTS = {
  1: ['Hallo Frau Berger,\nvielen Dank für Ihre Nachricht. Ich prüfe meinen Kalender und bestätige Ihnen schnellstmöglich, ob Dienstag um 15 Uhr passt.\nBeste Grüße',
      'Hallo Frau Berger,\ndanke für Ihre Anfrage. Ich schaue mir den Dienstag um 15 Uhr an und gebe Ihnen kurzfristig Bescheid, ob es bei mir passt.\nViele Grüße'],
  6: ['Guten Tag Herr Weber,\nvielen Dank für Ihre Anfrage. Gerne erstelle ich Ihnen ein Angebot für die Beratung und melde mich in Kürze mit den Details und einem möglichen Start im Juli.\nBeste Grüße',
      'Guten Tag Herr Weber,\ndanke für Ihr Interesse. Ich bereite Ihnen gern ein Angebot für die Beratung vor und sende es Ihnen zeitnah zu – ein Start im Juli ist grundsätzlich möglich.\nViele Grüße'],
  9: ['Hey Julia,\nschön, von dir zu hören! Auf einen Kaffee hätte ich auf jeden Fall Lust. Ich schaue in meinen Kalender und melde mich mit ein paar möglichen Terminen.\nLiebe Grüße',
      'Hey Julia,\nja, super gerne! Lass uns nächste Woche einen Kaffee trinken. Ich schaue, wann es bei mir passt, und schicke dir ein paar Vorschläge.\nLiebe Grüße'],
};
function mockDraft(email, classification, attempt = 0) {
  if (!classification.draft_allowed) return '';
  const v = DRAFTS[email.id];
  if (v) return v[attempt % v.length];
  const de = isGerman(`${email.subject} ${email.body}`);
  const g = de
    ? ['Guten Tag,\nvielen Dank für Ihre Nachricht. Ich habe Ihre Anfrage erhalten und melde mich in Kürze mit allen Details.\nBeste Grüße',
       'Hallo,\ndanke für Ihre Nachricht. Ich kümmere mich darum und komme zeitnah mit einer Rückmeldung auf Sie zu.\nViele Grüße']
    : ['Hello,\nThank you for your message. I have received your request and will follow up shortly with the details.\nBest regards',
       'Hi,\nThanks for reaching out. I will look into this and get back to you soon with more information.\nBest regards'];
  return g[attempt % g.length];
}

// ---------- Shared shape ----------
function buildResult(email, result, engine) {
  const category = result.category || 'Unclear / No Draft';
  const locked = result.locked ?? category.includes('Locked');
  const draftAllowed = locked ? false : (result.draft_allowed ?? false);
  let needs_review = result.needs_review;
  if (needs_review === undefined) needs_review = !locked && (result.confidence === 'Low' || category === 'Unclear / No Draft');
  return {
    id: email.id, from: email.from, subject: email.subject, body: email.body, date: email.date,
    category, locked, lock_reason: result.lock_reason || '',
    draft_allowed: draftAllowed, confidence: result.confidence || 'High',
    needs_review, learned: result.learned || false,
    draft: draftAllowed ? (result.draft || '') : '',
    bucket: locked ? 'locked' : draftAllowed ? 'draft' : 'none',
    engine,
  };
}

// A human-confirmed classification (from a reroute): trusted, not review, draftable per category.
function classForCategory(category) {
  return { category, locked: false, lock_reason: '', draft_allowed: draftAllowedFor(category), confidence: 'High', needs_review: false, learned: true };
}

// ---------- Public API ----------
async function triageEmails(emails, config) {
  const mem = memory.load();
  const a = config.anthropic;
  if (a && a.enabled && a.apiKey) {
    try { return await liveTriage(emails, a, mem); }
    catch (err) {
      return emails.map((e) => {
        const r = mockClassify(e, mem);
        const n = buildResult(e, { ...r, draft: mockDraft(e, r, 0) }, 'mock');
        n.engine_error = err.message;
        return n;
      });
    }
  }
  return emails.map((e) => {
    const r = mockClassify(e, mem);
    return buildResult(e, { ...r, draft: mockDraft(e, r, 0) }, 'mock');
  });
}

async function draftEmail(email, classification, config, opts = {}) {
  const a = config.anthropic;
  if (a && a.enabled && a.apiKey) {
    return { draft: await liveDraft(email, classification, a, memory.load(), opts), engine: 'anthropic' };
  }
  return { draft: mockDraft(email, classification, opts.attempt || 0), engine: 'mock' };
}

module.exports = { triageEmails, draftEmail, classForCategory, buildResult };
