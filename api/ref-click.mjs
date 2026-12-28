// 團購主連結點擊紀錄：客人點 ?ref=代碼 進站時前端呼叫一次，
// 寫一筆遮罩紀錄（代碼、時間、IP），團購主後台看得到點擊數。
import { FS_BASE, toFsValue } from './_orders.mjs';
import { REF_CODE_RE, isActivePartnerCode } from './_partner.mjs';
import { getClientIp, rateLimit } from './_request.mjs';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.status(405).end('Method Not Allowed');
    return;
  }
  try {
    const ip = getClientIp(req);
    if (!rateLimit(`ref-click:${ip}`, 30, 10 * 60_000)) {
      res.status(429).json({ ok: false });
      return;
    }
    const ref = typeof req.body?.ref === 'string' ? req.body.ref : '';
    if (!REF_CODE_RE.test(ref) || !(await isActivePartnerCode(ref))) {
      res.status(200).json({ ok: false });
      return;
    }
    const fields = {
      ref: toFsValue(ref),
      ip: toFsValue(ip || ''),
      createdAt: toFsValue(new Date()),
    };
    const r = await fetch(`${FS_BASE}/partnerClicks`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ fields }),
    });
    res.status(200).json({ ok: r.ok });
  } catch (error) {
    console.error('Ref click failed:', error);
    res.status(200).json({ ok: false });
  }
}
