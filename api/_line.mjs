// LINE Messaging API order notifications for official account @068udryk.
// Secrets come only from environment variables, never from code:
//   LINE_CHANNEL_SECRET       - verifies webhook x-line-signature
//   LINE_CHANNEL_ACCESS_TOKEN - sends push messages
//   LINE_NOTIFY_USER_ID       - the single allowlisted recipient userId
//   LINE_NOTIFY_USER_IDS      - optional comma-separated allowlist instead
//
// Fail closed / paused by default:
// - Followers and people who message the official account are NEVER added
//   as recipients. The webhook does not store anyone, and the legacy
//   lineRecipients collection is no longer read for push targets.
// - Push messages go only to the allowlist configured above. With no
//   allowlist configured (the current paused state) nothing is sent.
// - The push text never contains the customer's address or IP.
// Nothing here ever blocks or fails checkout: errors are logged only.
import { createHmac, timingSafeEqual } from 'node:crypto';

// LINE userIds are "U" followed by 32 hex characters. Anything else in the
// allowlist configuration is ignored (fail closed, never guessed).
const LINE_USER_ID_RE = /^U[0-9a-f]{32}$/;

export function verifyLineSignature(rawBody, signature) {
  const secret = process.env.LINE_CHANNEL_SECRET;
  if (!secret || !signature) return false;
  const expected = createHmac('sha256', secret).update(rawBody).digest('base64');
  const a = Buffer.from(expected);
  const b = Buffer.from(String(signature));
  return a.length === b.length && timingSafeEqual(a, b);
}

// Kept only so existing imports keep working. It intentionally stores
// nothing: following or messaging the official account must not subscribe
// anyone to order notifications that contain customer details.
export async function saveLineRecipient() {
  return false;
}

function listLineRecipients() {
  const configured = [
    process.env.LINE_NOTIFY_USER_ID || '',
    ...(process.env.LINE_NOTIFY_USER_IDS || '').split(','),
  ]
    .map((id) => id.trim())
    .filter((id) => LINE_USER_ID_RE.test(id));
  return [...new Set(configured)];
}

function clean(value, maxLength) {
  return typeof value === 'string' ? value.slice(0, maxLength) : '';
}

// Note: `recipient.address` and `ip` may still be passed by existing
// callers; they are deliberately not read here and never pushed.
export async function notifyLineNewOrder({ merchantTradeNo, recipient, items, totalAmount, email, guest }) {
  const accessToken = process.env.LINE_CHANNEL_ACCESS_TOKEN;
  if (!accessToken) return; // paused / not configured: skip, never block checkout
  try {
    const recipients = listLineRecipients();
    if (!recipients.length) {
      // No allowlisted recipient configured: send to nobody.
      console.warn('LINE order notify skipped');
      return;
    }
    const text = [
      `德全有限公司新訂單 ${clean(String(merchantTradeNo || ''), 64)}`,
      '狀態：待付款（客人前往綠界付款中）',
      `姓名：${clean(recipient?.name, 100)}`,
      `電話：${clean(recipient?.phone, 30)}`,
      `備註：${clean(recipient?.remark, 500)}`,
      `客人帳號：${clean(email, 254) || (guest ? '訪客（未登入）' : '')}`,
      '項目：',
      ...(Array.isArray(items) ? items.slice(0, 50) : []).map(
        (i) => `  ${clean(i?.title, 200)} x ${Number(i?.quantity) || 0} = NT$${Number(i?.subtotal) || 0}`
      ),
      `總金額：NT$${Number(totalAmount) || 0}`,
      '商家後台：https://www.dequan-m.com/admin',
    ].join('\n').slice(0, 4900);
    for (const to of recipients) {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 5000);
      try {
        const res = await fetch('https://api.line.me/v2/bot/message/push', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${accessToken}` },
          body: JSON.stringify({ to, messages: [{ type: 'text', text }] }),
          signal: controller.signal,
        });
        if (!res.ok) console.error('LINE push failed', res.status);
      } finally {
        clearTimeout(timer);
      }
    }
  } catch (error) {
    console.error('LINE order notify failed');
  }
}
