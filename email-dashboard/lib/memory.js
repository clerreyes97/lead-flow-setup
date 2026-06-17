// Learned memory. This is how the system gets smarter without retraining a model:
// human decisions (reroutes, approved drafts) are stored here and fed back into both the
// triage skill prompt and the draft generation prompt on the next run.
//
//   senderRules    : { "domain or address": "Category" }  -> deterministic, learned from reroutes
//   corrections    : [ {from, subject, from_category, to_category, ts} ]  -> few-shot examples for triage
//   approvedDrafts : [ {from, subject, category, draft, ts} ]  -> style examples for generation
//   audit          : [ {action, id, from, subject, detail, ts} ]  -> reviewable history

const fs = require('fs');
const path = require('path');

const MEM_PATH = path.join(__dirname, '..', 'memory.json');
const EMPTY = { senderRules: {}, corrections: [], approvedDrafts: [], audit: [] };

function load() {
  try {
    return { ...JSON.parse(JSON.stringify(EMPTY)), ...JSON.parse(fs.readFileSync(MEM_PATH, 'utf8')) };
  } catch {
    return JSON.parse(JSON.stringify(EMPTY));
  }
}
function save(m) { fs.writeFileSync(MEM_PATH, JSON.stringify(m, null, 2)); }

const domainOf = (addr) => ((addr || '').toLowerCase().split('@')[1] || (addr || '').toLowerCase());

// A learned rule wins on exact address first, then domain.
function ruleFor(m, addr) {
  const a = (addr || '').toLowerCase();
  return m.senderRules[a] || m.senderRules[domainOf(a)] || null;
}

function audit(m, action, email, detail) {
  m.audit.push({ action, id: email?.id, from: email?.from, subject: email?.subject, detail, ts: Date.now() });
  m.audit = m.audit.slice(-200);
}

// Teach a category correction. Learns a domain rule + keeps an example for few-shot.
function learnCategory(email, fromCategory, toCategory) {
  const m = load();
  m.senderRules[domainOf(email.from)] = toCategory;
  m.corrections.push({ from: email.from, subject: email.subject || '', from_category: fromCategory, to_category: toCategory, ts: Date.now() });
  m.corrections = m.corrections.slice(-60);
  audit(m, 'reroute', email, `${fromCategory} → ${toCategory}`);
  save(m);
  return m;
}

// Remember an approved draft as a style/tone example.
function learnDraft(email, category, draft) {
  const m = load();
  m.approvedDrafts.push({ from: email.from, subject: email.subject, category, draft, ts: Date.now() });
  m.approvedDrafts = m.approvedDrafts.slice(-40);
  audit(m, 'approve', email, category);
  save(m);
  return m;
}

function recordSends(items) {
  const m = load();
  items.forEach((it) => audit(m, 'send', it, 'simulated'));
  save(m);
  return m;
}

function forget(key) {
  const m = load();
  delete m.senderRules[key];
  save(m);
  return m;
}

// Compact memory for injection into Claude prompts (keep it short — recent + relevant).
function summarize(m) {
  return {
    rules: Object.entries(m.senderRules).map(([k, v]) => `${k} => ${v}`),
    corrections: m.corrections.slice(-8).map((c) => `From ${c.from} ("${c.subject}"): ${c.from_category} → ${c.to_category}`),
    drafts: m.approvedDrafts.slice(-4).map((d) => `[${d.category}]\n${d.draft}`),
  };
}

module.exports = { load, save, ruleFor, domainOf, learnCategory, learnDraft, recordSends, forget, summarize };
