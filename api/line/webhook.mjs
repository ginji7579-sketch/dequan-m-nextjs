// LINE Messaging API webhook: https://www.dequan-m.com/api/line/webhook
// Verifies x-line-signature with LINE_CHANNEL_SECRET (raw body HMAC).
//
// Fail closed: follow/message events do NOT subscribe the sender to order
// notifications. Nobody is stored as a recipient here; push targets come
// only from the LINE_NOTIFY_USER_ID(S) allowlist in api/_line.mjs. While
// LINE notifications are paused (no secret configured), every request is
// rejected with the same generic response as a bad signature, so the
// response does not reveal configuration state.
import { verifyLineSignature } from '../_line.mjs';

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
  const rawBody = await readRawBody(req);
  if (!verifyLineSignature(rawBody, req.headers['x-line-signature'])) {
    res.status(401).json({ ok: false });
    return;
  }
  // Signature verified. Events are acknowledged only; senders are never
  // added as notification recipients.
  res.status(200).json({ ok: true });
}
