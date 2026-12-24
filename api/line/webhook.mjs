// LINE Messaging API webhook: https://www.dequan-m.com/api/line/webhook
// Verifies x-line-signature with LINE_CHANNEL_SECRET (raw body HMAC).
// follow/message events save source.userId to Firestore lineRecipients
// so new-order push notifications know who to send to.
import { verifyLineSignature, saveLineRecipient } from '../_line.mjs';

export const config = { api: { bodyParser: false } };

async function readRawBody(req) {
  if (Buffer.isBuffer(req.body)) return req.body;
  if (typeof req.body === 'string') return Buffer.from(req.body);
  const chunks = [];
  for await (const chunk of req) chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
  return Buffer.concat(chunks);
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.status(405).json({ ok: false });
    return;
  }
  if (!process.env.LINE_CHANNEL_SECRET) {
    // Not configured yet: reject safely without leaking anything.
    res.status(503).json({ ok: false });
    return;
  }
  const rawBody = await readRawBody(req);
  if (!verifyLineSignature(rawBody, req.headers['x-line-signature'])) {
    res.status(401).json({ ok: false });
    return;
  }
  let payload = {};
  try { payload = JSON.parse(rawBody.toString('utf8') || '{}'); } catch { payload = {}; }
  for (const event of payload.events || []) {
    const userId = event?.source?.userId;
    if (userId && (event.type === 'follow' || event.type === 'message')) {
      try { await saveLineRecipient(userId, event.type); } catch (error) {
        console.error('LINE webhook recipient save failed:', error);
      }
    }
  }
  res.status(200).json({ ok: true });
}
