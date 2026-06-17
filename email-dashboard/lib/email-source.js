// Email source. Two modes:
//   - mock (default): returns the 12 sample emails. Always works, no install, no credentials.
//   - imap (live):    pulls recent messages from a real mailbox via IMAP.
//
// The IMAP adapter is a working starting point that needs `npm install` (for imapflow) and
// testing against the client's real server. The mock path needs neither and is what the demo uses.

const mockEmails = require('./mock-emails');

function getMockEmails() {
  return mockEmails.map((e) => ({ ...e }));
}

async function fetchImap(emailCfg, limit = 25) {
  let ImapFlow;
  try {
    ({ ImapFlow } = require('imapflow'));
  } catch {
    throw new Error('IMAP support needs the "imapflow" package. Run `npm install` in email-dashboard, then retry — or use mock mode.');
  }
  const client = new ImapFlow({
    host: emailCfg.host,
    port: Number(emailCfg.port) || 993,
    secure: emailCfg.secure !== false,
    auth: { user: emailCfg.user, pass: emailCfg.password },
    logger: false,
  });
  const emails = [];
  await client.connect();
  try {
    const lock = await client.getMailboxLock(emailCfg.folder || 'INBOX');
    try {
      const total = client.mailbox.exists;
      const start = Math.max(1, total - limit + 1);
      if (total > 0) {
        for await (const msg of client.fetch(`${start}:*`, { envelope: true, bodyParts: ['text'] })) {
          const env = msg.envelope || {};
          const fromAddr = (env.from && env.from[0]) || {};
          const textPart = msg.bodyParts && msg.bodyParts.get('text');
          const body = textPart ? textPart.toString('utf8').trim() : '';
          emails.push({
            id: msg.uid,
            from: fromAddr.address || 'unknown',
            subject: env.subject || '(no subject)',
            body: body.slice(0, 4000),
            date: env.date ? new Date(env.date).toISOString() : null,
          });
        }
      }
    } finally {
      lock.release();
    }
  } finally {
    await client.logout();
  }
  return emails.reverse();
}

async function pullEmails(config) {
  const e = config.email;
  if (e && e.enabled && e.mode === 'live') {
    const emails = await fetchImap(e);
    return { emails, source: `IMAP — ${e.user}@${e.host}` };
  }
  return { emails: getMockEmails(), source: 'Mock data (12 sample emails)' };
}

module.exports = { pullEmails, getMockEmails };
