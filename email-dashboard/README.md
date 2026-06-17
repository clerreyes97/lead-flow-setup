# Email Triage Dashboard

A working web dashboard for the [`email-triage`](../email-triage/SKILL.md) skill. It pulls a mailbox,
classifies every message, **locks sensitive mail** before anything else touches it, prepares draft
replies you can edit and regenerate, and **never sends**.

![flow](pull → triage → review)

## Run it

```bash
cd email-dashboard
node server.js          # then open http://localhost:3000
```

No install needed for the demo — the core runs on plain Node (v18+). `npm install` is only required
for the live IMAP integration (it pulls in `imapflow`).

## What it does

- **Pull emails** — one button. With no integrations configured it loads the 12 sample emails
  (mock data). With the Email integration on + IMAP configured, it pulls your real inbox.
- **Triage** — every email gets a category, and sensitive/suspicious mail is **pre-filtered (locked)**:
  shown with a lock reason and *no* draft. The four locked sample emails are medical, tax, legal, and
  phishing.
- **Drafts** — Client Request / Personal emails get a draft. Select the email and the draft opens in
  the reading pane: edit it inline, **Regenerate** if you don't like it, and **Copy** to paste into
  your mail client.
- **Never sends on its own** — sending is opt-in (Settings → Sending, off by default) and even then is
  approve-gated and simulated. Copy/export is the default path.

## Gets smarter with use (no model retraining)

Learned decisions are stored in `memory.json` and fed back into the next run — into both the triage
skill prompt and the draft-generation prompt:

- **Uncertainty → review, not a guess.** Low-confidence or ambiguous mail is routed to a **Needs
  review** queue instead of getting a silent draft.
- **Reroute = teach.** Confirm the right category in review and it learns a **sender rule** (e.g.
  `lang-consulting.de → Client Request`) plus a correction example, then drafts the email if the new
  category warrants one.
- **Approve = learn style.** Approving a (possibly edited) draft stores it as a tone/format example
  for future generation.
- **Transparent + reversible** — the "What I've learned" panel lists every rule with a delete button,
  plus a recent-activity log.

## Approve → Send (opt-in)

When Sending is enabled: review a draft, **Approve** it (locked/unreviewed mail can never be
approved), then **Send all approved** sends only those, after a confirmation. With no outbound
integration configured this simulates the send (moves items to a **Sent** view and logs an audit
entry) — so nothing actually leaves the inbox.

## Built for long triage sessions

The interface is an email-client-style **master–detail** layout (list on the left, reading + draft
pane on the right) so you can move through a full inbox without modal pop-ups:

- **Sidebar views with live counts** — All mail / Drafts ready / Locked / No action / Handled.
- **Mark handled** — clears an email from the active views (and into Handled), so the inbox shrinks as
  you work. Persisted in the browser across reloads.
- **Search** — filter the current view by sender, subject, or body.
- **Dark mode** — toggle bottom-left; remembered between sessions. Easier on the eyes over a long sort.
- **Keyboard shortcuts** — no mouse needed:

  | Key | Action |
  |---|---|
  | `J` / `K` (or ↓/↑) | Next / previous email |
  | `Enter` / `O` | Focus the draft editor |
  | `R` | Regenerate draft |
  | `C` | Copy draft |
  | `E` | Mark handled / unhandled |
  | `/` | Focus search |
  | `Esc` | Close dialog / blur field |

## Integrations (Settings)

Three toggles, each independent:

| Integration | Off (default) | On |
|---|---|---|
| **Email (IMAP)** | Loads mock sample emails | Pulls a real inbox over IMAP (host / port / user / app-password / folder). Needs `npm install`. |
| **Anthropic (Claude)** | Triage + drafts run on a **local mock classifier** | Triage + drafts run for real via the Claude API, using `email-triage/SKILL.md` as the system prompt. Set your API key + model. |
| **Sending** | **No send button at all** — the app only prepares drafts (recommended) | Reveals "Send all approved". Still approve-gated, and a **simulated send** until an outbound email integration is wired. The server also rejects `/api/send-all` with `403` while this is off, so it's enforced both in the UI and the API. |

The two are independent — you can use real Claude triage on mock emails, or mock triage on a real
inbox, in any combination.

## How it's wired

```
Browser (public/)
  │  Pull emails
  ▼
server.js ── lib/email-source.js ──> mock data  OR  IMAP (imapflow)
          └─ lib/skill.js ─────────> Claude API (SKILL.md as system prompt)  OR  local mock classifier
```

- `lib/skill.js` is the engine. When Anthropic is enabled it sends each email plus the skill's rules
  to Claude and parses structured JSON; otherwise it runs a keyword classifier that mirrors the same
  rules. Output shape is identical either way, so the UI doesn't care which ran. If a live Claude call
  fails, it falls back to mock and shows a warning rather than breaking.
- `config.json` (git-ignored) stores settings. API keys/passwords are never sent back to the browser —
  only whether they're set — and re-saving with a blank secret field keeps the stored value.

## Security notes

- API key and email password live in `config.json` on disk (git-ignored). Fine for a local tool; for
  a shared deployment, move them to environment variables / a secrets manager.
- The IMAP adapter is a solid starting point but should be tested against the client's real server
  (folder names, auth method, and MIME bodies vary). The mock path needs none of this.
- Links in emails are never fetched or rendered as clickable — phishing mail (#11) is locked and its
  link is left untouched.
