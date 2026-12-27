// LINE Messaging API order notifications for official account @068udryk.
// Secrets come only from environment variables, never from code:
//   LINE_CHANNEL_SECRET       - verifies webhook x-line-signature
//   LINE_CHANNEL_ACCESS_TOKEN - sends push messages
//   LINE_NOTIFY_USER_ID       - optional fixed recipient userId
// Recipients who follow/message the official account are saved by the
// webhook to Firestore lineRecipients/{userId} (service-account write).
// Nothing here ever blocks or fails checkout: errors are logged only.
import { createHmac, timingSafeEqual } from 'node:crypto';
import { getAdminAccessToken, FS_BASE } from './_orders.mjs';

export function verifyLineSignature(rawBody, signature) {
  const secret = process.env.LINE_CHANNEL_SECRET;
  if (!secret || !signature) return false;
  const expected = createHmac('sha256', secret).update(rawBody).digest('base64');
  const a = Buffer.from(expected);
  const b = Buffer.from(String(signature));
  return a.length === b.length && timingSafeEqual(a, b);
}

export async function saveLineRecipient(userId, eventType) {
  if (!userId || typeof userId !== 'string') return false;
  const token = await getAdminAccessToken();
  if (!token) {
    console.warn('LINE recipient save skipped: Firebase service account env not configured');
    return false;
  }
  const fields = {
    userId: { stringValue: userId },
    lastEvent: { stringValue: eventType || '' },
    updatedAt: { timestampValue: new Date().toISOString() },
  };
  const mask = Object.keys(fields).map((k) => `updateMask.fieldPaths=${k}`).join('&');
  const res = await fetch(`${FS_BASE}/lineRecipients/${encodeURIComponent(userId)}?${mask}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify({ fields }),
  });
  if (!res.ok) console.error('LINE recipient save failed', res.status);
  return res.ok;
}

async function listLineRecipients() {
  const ids = new Set();
  if (process.env.LINE_NOTIFY_USER_ID) ids.add(process.env.LINE_NOTIFY_USER_ID);
  const token = await getAdminAccessToken();
  if (token) {
    try {
      const res = await fetch(`${FS_BASE}/lineRecipients?pageSize=100`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        for (const doc of data.documents || []) {
          const id = doc.fields?.userId?.stringValue;
          if (id) ids.add(id);
        }
      }
    } catch (error) {
      console.error('LINE recipient list failed:', error);
    }
  }
  return [...ids];
}

export async function notifyLineNewOrder({ merchantTradeNo, recipient, items, totalAmount, email, guest, ip }) {
  const accessToken = process.env.LINE_CHANNEL_ACCESS_TOKEN;
  if (!accessToken) return; // not configured yet: skip, never block checkout
  try {
    const recipients = await listLineRecipients();
    if (!recipients.length) {
      console.warn('LINE order notify skipped: no recipient userId saved yet');
      return;
    }
    const text = [
      `德全有限公司新訂單 ${merchantTradeNo}`,
      '狀態：待付款（客人前往綠界付款中）',
      `姓名：${recipient?.name || ''}`,
      `電話：${recipient?.phone || ''}`,
      `地址：${recipient?.address || ''}`,
      `備註：${recipient?.remark || ''}`,
      `客人帳號：${email || (guest ? '訪客（未登入）' : '')}`,
      ...(ip ? [`IP：${ip}`] : []),
      '項目：',
      ...(items || []).map((i) => `  ${i.title} x ${i.quantity} = NT$${i.subtotal}`),
      `總金額：NT$${totalAmount}`,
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
        if (!res.ok) console.error('LINE push failed', res.status, (await res.text().catch(() => '')).slice(0, 200));
      } finally {
        clearTimeout(timer);
      }
    }
  } catch (error) {
    console.error('LINE order notify failed:', error);
  }
}
