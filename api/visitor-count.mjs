// 每日訪客計數：客人進站時前端每天呼叫一次，用訪客代號當文件編號
// 寫進 dailyVisitors/{台灣日期}/visitors/{訪客代號}，同一人同一天
// 重複送也不會多算。只存時間，不存 IP、不存任何個資（IP 只做頻率限制）。
import { FS_BASE, toFsValue } from './_orders.mjs';
import { getClientIp, rateLimit, GUEST_ID_RE } from './_request.mjs';

function taiwanDate(date = new Date()) {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Taipei',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(date);
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.status(405).end('Method Not Allowed');
    return;
  }
  try {
    const ip = getClientIp(req);
    if (!rateLimit(`visitor-count:${ip}`, 60, 10 * 60_000)) {
      res.status(429).json({ ok: false });
      return;
    }
    const guestId = typeof req.body?.guestId === 'string' ? req.body.guestId : '';
    if (!GUEST_ID_RE.test(guestId)) {
      res.status(200).json({ ok: false });
      return;
    }
    const date = taiwanDate();
    const r = await fetch(
      `${FS_BASE}/dailyVisitors/${date}/visitors?documentId=${encodeURIComponent(guestId)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fields: { createdAt: toFsValue(new Date()) } }),
      }
    );
    // 409 = 今天已經記過這位訪客，一樣算成功（前端不用再送）。
    res.status(200).json({ ok: r.ok || r.status === 409 });
  } catch (error) {
    console.error('Visitor count failed:', error);
    res.status(200).json({ ok: false });
  }
}
