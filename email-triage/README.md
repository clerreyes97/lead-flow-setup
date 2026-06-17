# email-triage

A Claude skill that triages a consulting inbox: it **locks sensitive mail first**, classifies the
rest into business categories, prepares short draft replies where appropriate, and **never sends
anything**.

## What's here

| File | What it is |
|---|---|
| [SKILL.md](SKILL.md) | The skill itself — the rules Claude follows. This is the system. |
| [references/sample-emails.md](references/sample-emails.md) | The 12 sample emails, as a reusable test fixture. |
| [examples/triage-run-2026-06-16.md](examples/triage-run-2026-06-16.md) | A full run over the 12 emails: categories, locks, and drafts. |

## How it works (the design)

The pipeline runs five steps **in a fixed order**, and the order is the whole point:

1. **Sensitive screening first.** Before anything else, each email is checked for health, legal,
   tax/identity, highly-personal, or phishing signals. Anything that trips a lock is handed straight
   to the owner with a one-line reason — the assistant never classifies or drafts on it. *Protect
   first, process second.* When in doubt, it locks.
2. **Classify** the rest into one of: Client Request, Invoice / Bookkeeping, Newsletter / Marketing,
   Personal, or Unclear / No Draft.
3. **Decide drafts** by category: Client Request and Personal always get one; Invoice only when an
   acknowledgement is actually useful; locked / suspicious / marketing / unclear never do.
4. **Draft safely** — short, in the email's own language and register, inventing no availability,
   pricing, dates, or facts, and giving no legal/medical advice. Missing info → acknowledge + promise
   a follow-up rather than guess.
5. **Validate** the whole batch against the safety invariants before returning.

**The hard guarantee:** the skill prepares drafts only. It never sends, schedules, or auto-replies.

## Using it

Open Claude (Code or the app) and say something like:

> Triage these emails for me.  *(then paste your inbox, or point at `references/sample-emails.md`)*

Claude returns a summary table plus a result block per email, with any drafts ready for you to
review, edit, and send yourself.

### Install as a live skill

The skill is discovered when it lives in a skills directory. To make it available everywhere:

```bash
mkdir -p ~/.claude/skills
ln -s "$(pwd)/email-triage" ~/.claude/skills/email-triage
```

(Or copy the folder instead of symlinking.) It then triggers automatically on inbox/triage/sort/
draft-reply requests.

## Loom walkthrough script (~2.5 min)

1. **The problem (15s).** "A consultant's inbox mixes client questions, invoices, newsletters, and
   sensitive personal mail. She wants drafts prepared, but nothing sent automatically."
2. **The safety-first design (30s).** Open `SKILL.md`, point at the five-step pipeline. Emphasize:
   sensitive screening runs *before* classification, so confidential mail is locked before any
   drafting logic touches it — and the skill physically cannot send.
3. **The run (60s).** Open `examples/triage-run-2026-06-16.md`. Walk the summary table: 4 locked
   (medical #4, tax #5, divorce #8, phishing #11), 3 drafted (#1, #6, #9), the rest correctly left
   alone. Show that #11's link was never clicked.
4. **The drafts (30s).** Show #1 and #6: the German drafts acknowledge the request but never confirm
   a time or quote a price — "availability and pricing are the owner's to set, so the assistant
   refuses to guess." Show #12 getting no guess-draft because it has no actual request.
5. **Close (15s).** "Privacy-first, no guess-drafts, nothing sent. She reviews three drafts instead
   of twelve raw emails."
