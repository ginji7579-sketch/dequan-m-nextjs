// 團購主連結點擊紀錄＋每日訪客計數（合併在同一支函式，
// Vercel 免費方案函式數量上限 12 支，不能再新增）。
// - 帶 ref：客人點 ?ref=代碼 進站時前端呼叫一次，寫遮罩點擊紀錄。
// - 帶 guestId：每日訪客計數，用訪客代號當文件編號寫進
//   dailyVisitors/{台灣日期}/visitors/{訪客代號}，同一人同一天不重複算，
//   只存時間與來源分類（threads/dcard/facebook/instagram/line/google/direct），不存 IP、不存個資（IP 只做頻率限制）。
import { FS_BASE, toFsValue } from './_orders.mjs';
import { REF_CODE_RE, isActivePartnerCode } from './_partner.mjs';
import { getClientIp, rateLimit, GUEST_ID_RE, isSameOriginRequest } from './_request.mjs';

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
  if (!isSameOriginRequest(req)) {
    res.status(403).json({ ok: false });
    return;
  }
  try {
    const ip = getClientIp(req);
    if (!rateLimit(`ref-click:${ip}`, 60, 10 * 60_000)) {
      res.status(429).json({ ok: false });
      return;
    }
    const guestId = typeof req.body?.guestId === 'string' ? req.body.guestId : '';
    if (guestId) {
      if (!GUEST_ID_RE.test(guestId)) {
        res.status(200).json({ ok: false });
        return;
      }
      // Per-guest brake on top of the per-IP one, so one guest id cannot
      // be replayed to hammer the visitor counter from many IPs.
      if (!rateLimit(`ref-click-guest:${guestId}`, 30, 10 * 60_000)) {
        res.status(429).json({ ok: false });
        return;
      }
      const source = ['threads', 'dcard', 'facebook', 'instagram', 'line', 'google', 'direct'].includes(req.body?.source)
        ? req.body.source
        : 'direct';
      const date = taiwanDate();
      const r = await fetch(
        `${FS_BASE}/dailyVisitors/${date}/visitors?documentId=${encodeURIComponent(guestId)}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ fields: { createdAt: toFsValue(new Date()), source: toFsValue(source) } }),
        }
      );
      // 409 = 今天已經記過這位訪客，一樣算成功（前端不用再送）。
      res.status(200).json({ ok: r.ok || r.status === 409 });
      return;
    }
    const ref = typeof req.body?.ref === 'string' ? req.body.ref : '';
    if (!REF_CODE_RE.test(ref) || !(await isActivePartnerCode(ref))) {
      res.status(200).json({ ok: false });
      return;
    }
    const fields = {
      ref: toFsValue(ref),
      // Click records no longer store the visitor's IP (the IP above is
      // only used for rate limiting). The empty string is transitional:
      // current firestore.rules for partnerClicks require an `ip` string
      // field, so dropping the field entirely would make every click
      // write fail until the rules are updated in the same deploy.
      // Once the rules drop the ip requirement, remove this field.
      ip: toFsValue(''),
      createdAt: toFsValue(new Date()),
    };
    const r = await fetch(`${FS_BASE}/partnerClicks`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ fields }),
    });
    res.status(200).json({ ok: r.ok });
  } catch (error) {
    console.error('Ref click / visitor count failed:', error);
    res.status(200).json({ ok: false });
  }
}
