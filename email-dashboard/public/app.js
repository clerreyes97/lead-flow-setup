// ---------- Icons (inline SVG, stroke = currentColor) ----------
const P = {
  mail: '<path d="M3 7l9 6 9-6"/><rect x="3" y="5" width="18" height="14" rx="2"/>',
  refresh: '<path d="M21 12a9 9 0 1 1-2.64-6.36"/><path d="M21 3v6h-6"/>',
  inbox: '<path d="M3 13h5l2 3h4l2-3h5"/><path d="M5 5h14l2 8v6H3v-6z"/>',
  edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4z"/>',
  lock: '<rect x="4.5" y="11" width="15" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
  minus: '<path d="M5 12h14"/>',
  check: '<path d="M20 6L9 17l-5-5"/>',
  checkCircle: '<circle cx="12" cy="12" r="9"/><path d="M8.5 12.5l2.5 2.5 4.5-5"/>',
  settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-2.92.7 1.65 1.65 0 0 1-3.16 0 1.65 1.65 0 0 0-2.92-.7l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.6 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.6a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/>',
  moon: '<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  x: '<path d="M18 6L6 18M6 6l12 12"/>',
  copy: '<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
  sparkles: '<path d="M12 3l1.8 4.7L18.5 9l-4.7 1.8L12 15l-1.8-4.2L5.5 9l4.7-1.3z"/><path d="M19 14l.8 2.2L22 17l-2.2.8L19 20l-.8-2.2L16 17l2.2-.8z"/>',
  alert: '<path d="M12 9v4M12 17h.01"/><path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/>',
  shield: '<path d="M12 3l8 3v5c0 5-3.4 8.5-8 10-4.6-1.5-8-5-8-10V6z"/>',
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  send: '<path d="M22 2L11 13"/><path d="M22 2l-7 20-4-9-9-4z"/>',
  bulb: '<path d="M9 18h6"/><path d="M10 21h4"/><path d="M12 3a6 6 0 0 0-3.6 10.8c.5.4.8.9.9 1.5l.1.7h5.2l.1-.7c.1-.6.4-1.1.9-1.5A6 6 0 0 0 12 3z"/>',
  trash: '<path d="M4 7h16"/><path d="M9 7V4h6v3"/><path d="M6 7l1 13h10l1-13"/>',
};
function icon(name, size = 18) { return `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${P[name] || ''}</svg>`; }
function fillIcons(root = document) { root.querySelectorAll('[data-ic]').forEach((el) => { if (!el.dataset.done) { el.innerHTML = icon(el.dataset.ic); el.dataset.done = '1'; } }); }

// ---------- Category metadata ----------
const CAT = {
  'Client Request': { cls: 'cat-client', ic: 'edit' },
  'Invoice / Bookkeeping': { cls: 'cat-invoice', ic: 'inbox' },
  'Newsletter / Marketing': { cls: 'cat-news', ic: 'mail' },
  'Personal': { cls: 'cat-personal', ic: 'mail' },
  'Unclear / No Draft': { cls: 'cat-unclear', ic: 'minus' },
  'Sensitive / Locked': { cls: 'cat-locked', ic: 'lock' },
  'Suspicious / Locked': { cls: 'cat-suspicious', ic: 'shield' },
};
const meta = (c) => CAT[c] || { cls: 'cat-unclear', ic: 'minus' };
const REROUTE_CATS = ['Client Request', 'Invoice / Bookkeeping', 'Newsletter / Marketing', 'Personal', 'Unclear / No Draft'];

const VIEWS = {
  all: { title: 'All mail', empty: 'Inbox clear.' },
  review: { title: 'Needs review', empty: "Nothing waiting — I'm confident about everything else." },
  draft: { title: 'Drafts ready', empty: 'No drafts to review.' },
  locked: { title: 'Locked', empty: 'No sensitive mail was locked.' },
  none: { title: 'No action', empty: 'Nothing sitting idle.' },
  handled: { title: 'Handled', empty: 'Nothing handled yet.' },
  sent: { title: 'Sent', empty: 'Nothing sent yet.' },
};

// ---------- State ----------
let results = [];
let view = 'all';
let query = '';
let selectedId = null;
let loading = false;
let pendingSend = [];
let sendingEnabled = false;
const handled = new Set(JSON.parse(localStorage.getItem('triage_handled') || '[]'));
const approved = new Set(JSON.parse(localStorage.getItem('triage_approved') || '[]'));
const sent = new Set(JSON.parse(localStorage.getItem('triage_sent') || '[]'));
const persist = () => {
  localStorage.setItem('triage_handled', JSON.stringify([...handled]));
  localStorage.setItem('triage_approved', JSON.stringify([...approved]));
  localStorage.setItem('triage_sent', JSON.stringify([...sent]));
};

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]));
const displayName = (a) => ((a || '').split('@')[0].replace(/[._-]+/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())) || a;
const initials = (a) => (a || '?').slice(0, 2).toUpperCase();
function relTime(iso) {
  if (!iso) return '';
  const d = new Date(iso), diff = (Date.now() - d) / 1000;
  if (diff < 3600) return Math.max(1, Math.round(diff / 60)) + 'm';
  if (diff < 86400) return Math.round(diff / 3600) + 'h';
  if (diff < 7 * 86400) return Math.round(diff / 86400) + 'd';
  return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}
function noteFor(r) {
  if (r.category.includes('Invoice')) return 'Automated notification — no reply needed.';
  if (r.category.includes('Newsletter')) return 'Marketing — no action.';
  if (r.category.includes('Unclear')) return 'Parked — no draft.';
  return 'No reply needed.';
}
const rowState = (r) => (sent.has(r.id) ? 'sent' : approved.has(r.id) ? 'approved' : (!r.locked && r.needs_review) ? 'review' : r.locked ? 'locked' : '');

async function api(path, method = 'GET', body) {
  const res = await fetch(path, { method, headers: body ? { 'content-type': 'application/json' } : undefined, body: body ? JSON.stringify(body) : undefined });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`);
  return data;
}
function toast(msg, type = 'info') {
  const el = document.createElement('div');
  el.className = `toast ${type}`;
  el.innerHTML = `${icon(type === 'success' ? 'checkCircle' : type === 'error' ? 'alert' : 'sparkles', 17)}<span>${esc(msg)}</span>`;
  $('toasts').appendChild(el);
  setTimeout(() => { el.classList.add('out'); setTimeout(() => el.remove(), 200); }, 2400);
}

// ---------- Derived ----------
function isActive(r) { return !handled.has(r.id) && !sent.has(r.id); }
function currentItems() {
  let items;
  if (view === 'handled') items = results.filter((r) => handled.has(r.id));
  else if (view === 'sent') items = results.filter((r) => sent.has(r.id));
  else if (view === 'review') items = results.filter((r) => isActive(r) && !r.locked && r.needs_review);
  else if (view === 'all') items = results.filter(isActive);
  else items = results.filter((r) => isActive(r) && r.bucket === view);
  if (query) { const q = query.toLowerCase(); items = items.filter((r) => (r.from + ' ' + r.subject + ' ' + r.body).toLowerCase().includes(q)); }
  return items;
}
function updateCounts() {
  const active = results.filter(isActive);
  $('c-all').textContent = active.length;
  const reviewN = active.filter((r) => !r.locked && r.needs_review).length;
  $('c-review').textContent = reviewN;
  $('c-review').classList.toggle('warn', reviewN > 0);
  $('c-draft').textContent = active.filter((r) => r.bucket === 'draft').length;
  $('c-locked').textContent = active.filter((r) => r.bucket === 'locked').length;
  $('c-none').textContent = active.filter((r) => r.bucket === 'none').length;
  $('c-handled').textContent = results.filter((r) => handled.has(r.id)).length;
  $('c-sent').textContent = results.filter((r) => sent.has(r.id)).length;
  const toSend = active.filter((r) => r.bucket === 'draft' && approved.has(r.id)).length;
  const btn = $('sendAllBtn');
  btn.classList.toggle('hidden', !sendingEnabled);
  btn.disabled = toSend === 0;
  $('sendAllLabel').textContent = toSend ? `Send all approved (${toSend})` : 'Send all approved';
}

function render() {
  updateCounts();
  $('viewTitle').textContent = VIEWS[view].title;
  const items = currentItems();
  $('viewSub').textContent = results.length ? `${items.length} ${items.length === 1 ? 'email' : 'emails'}${query ? ` · "${query}"` : ''}` : '';
  if (selectedId != null && !items.find((r) => r.id === selectedId)) selectedId = items.length ? items[0].id : null;
  renderList(items);
  renderDetail();
}

function renderList(items) {
  const list = $('list'), empty = $('listEmpty');
  if (loading) {
    empty.classList.add('hidden');
    list.innerHTML = Array.from({ length: 6 }).map(() => `<div class="skel-row"><div class="skel skel-av"></div><div style="flex:1"><div class="skel skel-line" style="width:55%"></div><div class="skel skel-line" style="width:80%"></div><div class="skel skel-line" style="width:40%;margin-bottom:0"></div></div></div>`).join('');
    return;
  }
  if (!results.length) { list.innerHTML = ''; empty.querySelector('.pane-empty-title').textContent = 'No emails loaded'; empty.querySelector('.muted').innerHTML = 'Click <strong>Pull emails</strong> to load the inbox.'; empty.classList.remove('hidden'); return; }
  if (!items.length) { list.innerHTML = ''; empty.querySelector('.pane-empty-title').textContent = 'Nothing here'; empty.querySelector('.muted').innerHTML = esc(VIEWS[view].empty); empty.classList.remove('hidden'); return; }
  empty.classList.add('hidden');
  list.innerHTML = items.map((r) => {
    const m = meta(r.category), st = rowState(r);
    const ind = st === 'sent' ? `<span class="row-sent">${icon('send', 14)}</span>`
      : st === 'approved' ? `<span class="row-approved">${icon('checkCircle', 15)}</span>`
      : st === 'review' ? `<span class="row-review">${icon('alert', 14)}</span>`
      : st === 'locked' ? `<span class="row-lock">${icon('lock', 14)}</span>` : '';
    return `<div class="row ${m.cls} ${r.id === selectedId ? 'selected' : ''} ${(handled.has(r.id) || sent.has(r.id)) ? 'handled' : ''}" data-id="${r.id}">
      <div class="avatar">${esc(initials(r.from))}</div>
      <div class="row-main">
        <div class="row-top"><span class="dot"></span><span class="row-name">${esc(displayName(r.from))}</span></div>
        <div class="row-subject">${esc(r.subject)}</div>
        <div class="row-snippet">${esc(r.body)}</div>
      </div>
      <div class="row-meta"><span class="row-time">${esc(relTime(r.date))}</span>${ind}</div>
    </div>`;
  }).join('');
}

function renderDetail() {
  const body = $('detailBody'), empty = $('detailEmpty');
  const r = results.find((x) => x.id === selectedId);
  if (!r) { body.classList.add('hidden'); empty.classList.remove('hidden'); return; }
  empty.classList.add('hidden'); body.classList.remove('hidden');
  const m = meta(r.category), isApproved = approved.has(r.id), isSent = sent.has(r.id);
  const learnedTag = r.learned ? `<span class="learned-tag">${icon('bulb', 12)} learned from a rule you taught</span>` : '';

  let main;
  if (!r.locked && r.needs_review && !isSent) {
    main = `<div class="review-banner">
        <div class="review-banner-head">${icon('alert', 17)} Not confident — your call</div>
        <p>I couldn't classify this with confidence, so I didn't draft a guess. Tell me where it belongs and I'll remember it for <strong>${esc((r.from.split('@')[1] || r.from))}</strong>.</p>
        <div class="reroute-label">File as:</div>
        <div class="reroute-btns">
          ${REROUTE_CATS.map((c) => { const mm = meta(c); return `<button class="reroute-btn ${mm.cls} ${c === r.category ? 'current' : ''}" data-cat="${esc(c)}">${icon(mm.ic, 13)} ${esc(c)}</button>`; }).join('')}
        </div>
      </div>`;
  } else if (r.bucket === 'locked') {
    main = `<div class="locked-notice">
        <div class="locked-notice-head">${icon(r.category.includes('Suspicious') ? 'shield' : 'lock', 17)} Pre-filtered — ${esc(r.category)}</div>
        <p><strong>Reason:</strong> ${esc(r.lock_reason)}</p>
        <p>The assistant does not read into or draft a reply for this email. Handle it yourself${r.category.includes('Suspicious') ? ' — and do not click any links' : ''}.</p>
      </div>`;
  } else if (r.bucket === 'draft') {
    const tools = isSent
      ? `<button class="btn btn-sm" id="copyBtn">${icon('copy', 15)}<span>Copy</span></button>`
      : `<button class="btn btn-sm" id="regenBtn">${icon('sparkles', 15)}<span>Regenerate</span></button>
         <button class="btn btn-sm" id="copyBtn">${icon('copy', 15)}<span>Copy</span></button>
         ${isApproved ? `<button class="btn btn-sm" id="unapproveBtn">Unapprove</button>` : `<button class="btn btn-sm btn-ok" id="approveBtn">${icon('checkCircle', 15)}<span>Approve</span></button>`}`;
    main = `<div class="draft-block">
        <div class="draft-head">
          <div class="draft-title">${icon('edit', 16)} Draft reply
            <span class="badge badge-soft" id="draftEngine">${r.engine === 'anthropic' ? 'Claude' : 'mock'}</span>
            ${isSent ? `<span class="badge pill-sent">${icon('send', 12)} Sent (simulated)</span>` : isApproved ? `<span class="badge pill-approved">${icon('check', 12)} Approved</span>` : ''}
          </div>
          <div class="draft-tools">${tools}</div>
        </div>
        <textarea class="draft-edit" id="draftText" ${isSent ? 'readonly' : ''}>${esc(r.draft)}</textarea>
        <div class="draft-foot muted">${icon('shield', 14)}&nbsp; ${isSent ? 'Sent from your Sent view (simulated — no outbound integration configured).' : 'Draft only — approve it, then Send all. The assistant never sends on its own.'}</div>
      </div>`;
  } else {
    main = `<div class="note-block"><span class="ic">${icon('minus', 16)}</span> ${esc(noteFor(r))}</div>`;
  }

  body.innerHTML = `
    <div class="detail-head">
      <h2 class="detail-subject">${esc(r.subject)}</h2>
      <button class="btn btn-sm" id="handleBtn">${icon(handled.has(r.id) ? 'arrow' : 'check', 15)}<span>${handled.has(r.id) ? 'Unhandle' : 'Mark handled'}</span></button>
    </div>
    <div class="detail-meta">
      <div class="meta-from"><span class="avatar ${m.cls}" style="width:34px;height:34px">${esc(initials(r.from))}</span>
        <span><span class="meta-name">${esc(displayName(r.from))}</span><br><span class="meta-addr">${esc(r.from)}</span></span></div>
      <span class="spacer"></span>
      <span class="badge ${m.cls}">${icon(m.ic, 12)} ${esc(r.category)}</span>
      <span class="badge badge-soft">${esc(r.confidence)} confidence</span>
      ${learnedTag}
    </div>
    <div class="original">${esc(r.body)}</div>
    ${main}`;

  const dt = $('draftText');
  if (dt && !isSent) dt.addEventListener('input', () => { r.draft = dt.value; });
}

// ---------- Actions ----------
function selectEmail(id) { selectedId = id; renderList(currentItems()); renderDetail(); $('inbox').classList.add('show-detail'); const row = document.querySelector(`.row[data-id="${id}"]`); if (row) row.scrollIntoView({ block: 'nearest' }); }
function moveSelection(d) { const items = currentItems(); if (!items.length) return; const i = items.findIndex((r) => r.id === selectedId); selectEmail(items[i === -1 ? 0 : Math.min(items.length - 1, Math.max(0, i + d))].id); }

function toggleHandled(id) {
  const items = currentItems(), idx = items.findIndex((x) => x.id === id);
  if (handled.has(id)) handled.delete(id); else handled.add(id);
  persist();
  toast(handled.has(id) ? 'Marked handled' : 'Marked unhandled', 'success');
  if (!currentItems().find((x) => x.id === id)) { const a = currentItems(); selectedId = a.length ? a[Math.min(idx, a.length - 1)].id : null; }
  render();
}

async function reroute(toCategory) {
  const r = results.find((x) => x.id === selectedId);
  if (!r) return;
  try {
    const data = await api('/api/reroute', 'POST', { email: { id: r.id, from: r.from, subject: r.subject, body: r.body }, fromCategory: r.category, toCategory });
    Object.assign(r, data.result);
    toast('Learned: ' + data.learned, 'success');
    render();
  } catch (e) { toast(e.message, 'error'); }
}

async function regenerate() {
  const r = results.find((x) => x.id === selectedId);
  if (!r) return;
  const btn = $('regenBtn'); btn.disabled = true; btn.innerHTML = icon('sparkles', 15) + '<span>Regenerating…</span>';
  r._attempt = (r._attempt || 0) + 1;
  try {
    const data = await api('/api/draft', 'POST', { email: { id: r.id, from: r.from, subject: r.subject, body: r.body }, classification: { category: r.category, draft_allowed: true }, previous: $('draftText')?.value || r.draft, attempt: r._attempt });
    r.draft = data.draft; r.engine = data.engine;
    $('draftText').value = data.draft; $('draftEngine').textContent = data.engine === 'anthropic' ? 'Claude' : 'mock';
    toast('Draft regenerated', 'success');
  } catch (e) { toast(e.message, 'error'); }
  finally { if ($('regenBtn')) { $('regenBtn').disabled = false; $('regenBtn').innerHTML = icon('sparkles', 15) + '<span>Regenerate</span>'; } }
}
function copyDraft() { const dt = $('draftText'); if (dt) navigator.clipboard.writeText(dt.value).then(() => toast('Draft copied', 'success')); }

async function approveDraft() {
  const r = results.find((x) => x.id === selectedId);
  if (!r || !r.draft) return;
  approved.add(r.id); persist();
  try { await api('/api/approve', 'POST', { email: { id: r.id, from: r.from, subject: r.subject, body: r.body }, category: r.category, draft: r.draft }); } catch (e) { /* style memory is best-effort */ }
  toast('Draft approved — ready to send', 'success');
  render();
}
function unapprove() { approved.delete(selectedId); persist(); render(); }

function openSend() {
  pendingSend = results.filter((r) => isActive(r) && r.bucket === 'draft' && approved.has(r.id));
  if (!pendingSend.length) return;
  $('sendModalText').textContent = `Send ${pendingSend.length} approved draft${pendingSend.length === 1 ? '' : 's'}? Each was reviewed and approved by you.`;
  $('sendModal').classList.remove('hidden');
}
async function confirmSend() {
  const items = pendingSend.map((r) => ({ id: r.id, from: r.from, subject: r.subject, draft: r.draft, category: r.category }));
  try {
    const data = await api('/api/send-all', 'POST', { items });
    items.forEach((it) => sent.add(it.id)); persist();
    $('sendModal').classList.add('hidden');
    selectedId = currentItems()[0]?.id ?? null;
    render();
    toast(`Sent ${data.sent} draft${data.sent === 1 ? '' : 's'}${data.simulated ? ' (simulated)' : ''}`, 'success');
  } catch (e) { toast(e.message, 'error'); }
}

// ---------- Memory panel ----------
async function openMemory() {
  try {
    const m = await api('/api/memory');
    const rules = Object.entries(m.senderRules);
    $('memorySummary').textContent = `${rules.length} sender rule${rules.length === 1 ? '' : 's'} · ${m.counts.corrections} corrections · ${m.counts.approvedDrafts} approved drafts · ${m.counts.sent} sent`;
    $('memoryRules').innerHTML = rules.length
      ? rules.map(([k, v]) => { const mm = meta(v); return `<div class="rule-row"><span class="rule-key">${esc(k)}</span><span style="display:flex;gap:10px;align-items:center"><span class="badge ${mm.cls}">${esc(v)}</span><button class="icon-btn" style="width:32px;height:32px" data-forget="${esc(k)}" title="Forget">${icon('trash', 15)}</button></span></div>`; }).join('')
      : '<div class="rule-empty">No rules yet. Reroute an uncertain email and I\'ll remember it here.</div>';
    $('memoryAudit').innerHTML = m.audit.length
      ? m.audit.map((a) => `<div class="audit-row"><span class="audit-act">${esc(a.action)}</span><span>${esc(a.from || '')}${a.detail ? ' · ' + esc(a.detail) : ''}</span></div>`).join('')
      : '<div class="audit-empty">No activity yet.</div>';
    $('memoryModal').classList.remove('hidden');
  } catch (e) { toast(e.message, 'error'); }
}
async function forgetRule(key) {
  await api('/api/memory/forget', 'POST', { key });
  toast('Forgot rule', 'success');
  openMemory();
  if (results.length) { const data = await api('/api/inbox', 'POST', {}); mergeTriage(data); render(); }
}
// Re-apply triage after memory changes without losing handled/approved/sent state.
function mergeTriage(data) {
  results = data.results.map((nr) => { const old = results.find((o) => o.id === nr.id); return { ...nr, _attempt: old?._attempt || 0 }; });
}

async function pull() {
  const btn = $('pullBtn'); btn.disabled = true; loading = true; render();
  try {
    const data = await api('/api/inbox', 'POST', {});
    results = data.results.map((r) => ({ ...r })); loading = false;
    $('statusPills').innerHTML =
      `<span class="pill">${icon('inbox', 13)} ${esc(data.source)}</span>` +
      `<span class="pill ${data.engine === 'anthropic' ? 'pill-live' : ''}">${data.engine === 'anthropic' ? icon('sparkles', 13) + ' Claude (live)' : icon('settings', 13) + ' Mock triage'}</span>` +
      (data.engineError ? `<span class="pill pill-warn">${icon('alert', 13)} Claude failed, used mock</span>` : '');
    const items = currentItems(); selectedId = items.length ? items[0].id : null;
    render();
    toast(`Pulled ${results.length} emails`, 'success');
  } catch (e) { loading = false; toast('Could not pull: ' + e.message, 'error'); render(); }
  finally { btn.disabled = false; }
}

// ---------- Theme + settings ----------
function applyTheme(t) { document.documentElement.setAttribute('data-theme', t); localStorage.setItem('triage_theme', t); $('themeBtn').querySelector('span').innerHTML = icon(t === 'dark' ? 'sun' : 'moon'); }
function syncFieldState() { $('emailFields').classList.toggle('disabled', !$('emailEnabled').checked); $('anthropicFields').classList.toggle('disabled', !$('anthropicEnabled').checked); }
async function loadConfig() {
  const c = await api('/api/config');
  $('emailEnabled').checked = c.email.enabled; $('emailMode').value = c.email.mode || 'mock'; $('emailHost').value = c.email.host || ''; $('emailPort').value = c.email.port || 993; $('emailUser').value = c.email.user || ''; $('emailPassword').placeholder = c.email.passwordSet ? '•••••••• (saved)' : '••••••••'; $('emailFolder').value = c.email.folder || 'INBOX';
  $('anthropicEnabled').checked = c.anthropic.enabled; $('anthropicModel').value = c.anthropic.model || 'claude-sonnet-4-6'; $('anthropicKey').placeholder = c.anthropic.apiKeySet ? 'sk-ant-... (saved)' : 'sk-ant-...';
  sendingEnabled = !!(c.sending && c.sending.enabled);
  $('sendingEnabled').checked = sendingEnabled;
  $('sendAllBtn').classList.toggle('hidden', !sendingEnabled);
  syncFieldState();
}
async function saveSettings() {
  const body = { email: { enabled: $('emailEnabled').checked, mode: $('emailMode').value, host: $('emailHost').value.trim(), port: $('emailPort').value.trim() || 993, user: $('emailUser').value.trim(), password: $('emailPassword').value, folder: $('emailFolder').value.trim() || 'INBOX' }, anthropic: { enabled: $('anthropicEnabled').checked, apiKey: $('anthropicKey').value.trim(), model: $('anthropicModel').value }, sending: { enabled: $('sendingEnabled').checked } };
  $('settingsStatus').textContent = 'Saving…';
  try { await api('/api/config', 'POST', body); $('emailPassword').value = ''; $('anthropicKey').value = ''; await loadConfig(); $('settingsStatus').textContent = ''; $('settingsModal').classList.add('hidden'); toast('Settings saved', 'success'); }
  catch (e) { $('settingsStatus').textContent = 'Error: ' + e.message; }
}

// ---------- Wiring ----------
fillIcons();
applyTheme(localStorage.getItem('triage_theme') || 'light');

$('pullBtn').addEventListener('click', pull);
$('themeBtn').addEventListener('click', () => applyTheme(document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark'));
$('settingsBtn').addEventListener('click', () => { loadConfig(); $('settingsModal').classList.remove('hidden'); });
$('saveSettings').addEventListener('click', saveSettings);
$('emailEnabled').addEventListener('change', syncFieldState);
$('anthropicEnabled').addEventListener('change', syncFieldState);
$('memoryBtn').addEventListener('click', openMemory);
$('sendAllBtn').addEventListener('click', openSend);
$('sendConfirm').addEventListener('click', confirmSend);

$('nav').addEventListener('click', (e) => { const b = e.target.closest('.nav-item'); if (!b) return; document.querySelectorAll('.nav-item').forEach((n) => n.classList.remove('active')); b.classList.add('active'); view = b.dataset.f; const items = currentItems(); selectedId = items.length ? items[0].id : null; render(); });
$('search').addEventListener('input', (e) => { query = e.target.value.trim(); render(); });
$('list').addEventListener('click', (e) => { const row = e.target.closest('.row'); if (row) selectEmail(Number(row.dataset.id)); });
$('detailBody').addEventListener('click', (e) => {
  const rr = e.target.closest('.reroute-btn'); if (rr) return reroute(rr.dataset.cat);
  if (e.target.closest('#regenBtn')) return regenerate();
  if (e.target.closest('#copyBtn')) return copyDraft();
  if (e.target.closest('#approveBtn')) return approveDraft();
  if (e.target.closest('#unapproveBtn')) return unapprove();
  if (e.target.closest('#handleBtn')) return toggleHandled(selectedId);
});
$('memoryModal').addEventListener('click', (e) => { const f = e.target.closest('[data-forget]'); if (f) forgetRule(f.dataset.forget); });

document.querySelectorAll('[data-close]').forEach((el) => el.addEventListener('click', () => el.closest('.overlay').classList.add('hidden')));
document.querySelectorAll('.overlay').forEach((o) => o.addEventListener('click', (e) => { if (e.target === o) o.classList.add('hidden'); }));

document.addEventListener('keydown', (e) => {
  const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName);
  if (e.key === 'Escape') { const open = document.querySelector('.overlay:not(.hidden)'); if (open) open.classList.add('hidden'); else document.activeElement?.blur(); return; }
  if (e.key === '/' && !typing) { e.preventDefault(); $('search').focus(); return; }
  if (typing) return;
  const k = e.key.toLowerCase();
  if (k === 'j' || e.key === 'ArrowDown') { e.preventDefault(); moveSelection(1); }
  else if (k === 'k' || e.key === 'ArrowUp') { e.preventDefault(); moveSelection(-1); }
  else if (e.key === 'Enter' || k === 'o') { const dt = $('draftText'); if (dt && !dt.readOnly) { e.preventDefault(); dt.focus(); } }
  else if (k === 'r') { if ($('regenBtn')) regenerate(); }
  else if (k === 'c') { if ($('draftText')) copyDraft(); }
  else if (k === 'a') { if ($('approveBtn')) approveDraft(); }
  else if (k === 'e') { if (selectedId != null) toggleHandled(selectedId); }
});

loadConfig().catch(() => {});
render();
