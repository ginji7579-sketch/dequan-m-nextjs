import { createHash, timingSafeEqual } from 'node:crypto';
import { getOrder, updateOrderStatus } from './_orders.mjs';

export const LINE_URL = 'https://line.me/R/ti/p/@068udryk';

export function verifyCheckMacValue(fields) {
  const hashKey = process.env.ECPAY_HASH_KEY || '';
  const hashIv = process.env.ECPAY_HASH_IV || '';
  if (!hashKey || !hashIv || !fields?.CheckMacValue) return false;
  const raw = [
    `HashKey=${hashKey}`,
    ...Object.entries(fields)
      .filter(([key]) => key !== 'CheckMacValue')
      .sort(([a], [b]) => a.localeCompare(b, 'en'))
      .map(([key, value]) => `${key}=${value ?? ''}`),
    `HashIV=${hashIv}`,
  ].join('&');
  const encoded = encodeURIComponent(raw).toLowerCase()
    .replace(/%20/g, '+').replace(/%2d/g, '-').replace(/%5f/g, '_')
    .replace(/%2e/g, '.').replace(/%21/g, '!').replace(/%2a/g, '*')
    .replace(/%28/g, '(').replace(/%29/g, ')');
  const calculated = Buffer.from(
    createHash('sha256').update(encoded).digest('hex').toUpperCase(),
    'utf8'
  );
  const provided = Buffer.from(String(fields.CheckMacValue).trim().toUpperCase(), 'utf8');
  // 常數時間比對；長度不同直接不通過（timingSafeEqual 要求等長）。
  return calculated.length === provided.length && timingSafeEqual(calculated, provided);
}

// 回呼的 MerchantID 必須是自家商店代號；環境變數未設定時不通過，
// 避免把別家商店（或測試商店）的通知當成自家付款。
export function isExpectedMerchant(fields) {
  const merchantId = process.env.ECPAY_MERCHANT_ID || '';
  return Boolean(merchantId) && String(fields?.MerchantID || '') === merchantId;
}

// 綠界後台「模擬付款」通知 SimulatePaid=1，簽章有效但不是真付款。
export function isSimulatedPayment(fields) {
  return String(fields?.SimulatePaid ?? '') === '1';
}

// TradeAmt 必須是正整數字串；回傳整數或 null。
export function parseTradeAmt(fields) {
  const raw = String(fields?.TradeAmt ?? '').trim();
  if (!/^\d+$/.test(raw)) return null;
  const amount = Number(raw);
  return Number.isSafeInteger(amount) && amount > 0 ? amount : null;
}

// 商家已處理／已結案的狀態：回呼（包含重放的舊通知）不得覆蓋。
const PROTECTED_ORDER_STATUSES = new Set([
  'paid', 'processing', 'completed', 'cancelled', 'refunded',
]);

// 依回呼內容與訂單現況決定要不要改狀態（純函式，可離線測試）。
// order: getOrder() 的結果 { state: 'found'|'not_found'|'unavailable', status, totalAmount }
//   - found：金額與狀態都核對通過才允許 pending/failed -> paid、pending -> failed。
//   - not_found：有服務帳戶可查但查無訂單，拒絕（不可用回呼建出幽靈訂單）。
//   - unavailable：服務帳戶未設定、查不到訂單現況；維持既有行為交給
//     updateOrderStatus（它在無金鑰時只 log 不寫入），但明確標記未驗證，
//     不宣稱已核對金額／狀態。
// 回傳 { action: 'paid'|'failed'|'ignore'|'reject', reason, verified }
export function evaluateEcpayCallback(fields, order) {
  if (isSimulatedPayment(fields)) {
    return { action: 'ignore', reason: 'simulated-payment', verified: true };
  }
  if (isPaymentInfoSuccess(fields)) {
    return { action: 'ignore', reason: 'payment-info', verified: true };
  }
  const amount = parseTradeAmt(fields);
  if (amount === null) {
    return { action: 'reject', reason: 'invalid-trade-amt', verified: true };
  }
  const nextStatus = String(fields?.RtnCode || '') === '1' ? 'paid' : 'failed';
  if (!order || order.state === 'unavailable') {
    return { action: nextStatus, reason: 'order-unavailable-unverified', verified: false };
  }
  if (order.state === 'not_found') {
    return { action: 'reject', reason: 'order-not-found', verified: true };
  }
  if (Number(order.totalAmount) !== amount) {
    return { action: 'reject', reason: 'amount-mismatch', verified: true };
  }
  const current = String(order.status || '');
  if (PROTECTED_ORDER_STATUSES.has(current)) {
    // 已付款（或已取消／退款等）不被舊的失敗／重放通知翻回。
    return { action: 'ignore', reason: `protected-status-${current}`, verified: true };
  }
  if (current === 'failed' && nextStatus === 'failed') {
    return { action: 'ignore', reason: 'already-failed', verified: true };
  }
  if (current !== 'pending' && current !== 'failed') {
    return { action: 'ignore', reason: `unknown-status-${current || 'empty'}`, verified: true };
  }
  return { action: nextStatus, reason: 'ok', verified: true };
}

// ReturnURL / OrderResultURL 共用處理：驗簽 -> 商店代號 -> 查訂單核對
// 金額與狀態 -> 才更新。模擬付款、金額不符、查無訂單、已付款後重放的
// 舊通知都不會改狀態。服務帳戶未設定時查不到訂單，維持既有行為
// （updateOrderStatus 只 log 不寫入），verified=false 明確標記未核對。
export async function processEcpayCallback(fields) {
  if (!verifyCheckMacValue(fields) || !isExpectedMerchant(fields)) {
    console.error('[ecpay-callback] verification failed', {
      merchantTradeNo: String(fields?.MerchantTradeNo || '').slice(0, 20),
    });
    return { ok: false, action: 'reject', reason: 'verification-failed', verified: false, isPaid: false };
  }
  const uid = String(fields?.CustomField1 || '');
  const merchantTradeNo = String(fields?.MerchantTradeNo || '');
  if (!/^[A-Za-z0-9_-]{1,128}$/.test(uid) || !/^[A-Za-z0-9]{1,20}$/.test(merchantTradeNo)) {
    console.error('[ecpay-callback] invalid identifiers', { merchantTradeNo: merchantTradeNo.slice(0, 20) });
    return { ok: false, action: 'reject', reason: 'invalid-identifiers', verified: true, isPaid: false };
  }
  const order = await getOrder({ uid, merchantTradeNo });
  const decision = evaluateEcpayCallback(fields, order);
  console.log('[ecpay-callback]', {
    merchantTradeNo,
    rtnCode: String(fields?.RtnCode || ''),
    simulatePaid: isSimulatedPayment(fields),
    action: decision.action,
    reason: decision.reason,
    verified: decision.verified,
  });
  if (decision.action === 'paid' || decision.action === 'failed') {
    await updateOrderStatus({
      uid,
      merchantTradeNo,
      status: decision.action,
      tradeNo: fields?.TradeNo,
      paymentDate: fields?.PaymentDate,
      tradeAmt: parseTradeAmt(fields),
    });
  }
  return { ok: true, ...decision, isPaid: decision.action === 'paid' };
}

export function esc(value) {
  return String(value ?? '').replace(/[&<>"']/g, (c) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}

// 取號成功代碼：ATM=2，CVS/BARCODE=10100073（綠界文件）
export function isPaymentInfoSuccess(fields) {
  const code = String(fields?.RtnCode || '');
  return code === '2' || code === '10100073';
}

export function extractPaymentInfo(fields) {
  const s = (v, n=64) => String(v ?? '').trim().slice(0, n);
  return {
    paymentType: s(fields?.PaymentType, 32),
    tradeNo: s(fields?.TradeNo, 32),
    tradeAmt: Number(fields?.TradeAmt) || 0,
    bankCode: s(fields?.BankCode, 8),
    vAccount: s(fields?.vAccount, 32),
    paymentNo: s(fields?.PaymentNo, 32),
    barcode1: s(fields?.Barcode1, 32),
    barcode2: s(fields?.Barcode2, 32),
    barcode3: s(fields?.Barcode3, 32),
    expireDate: s(fields?.ExpireDate, 32),
  };
}

export function paymentTypeLabel(paymentType) {
  const t = String(paymentType || '');
  if (t.startsWith('ATM')) return 'ATM虛擬帳號';
  if (t.startsWith('CVS')) return '超商代碼';
  if (t.startsWith('BARCODE')) return '超商條碼';
  if (t.startsWith('Credit')) return '信用卡';
  return t || '—';
}

// Code 39 條碼（超商條碼三段號碼轉圖）
const CODE39 = {
  '0':'nnnwwnwnn','1':'wnnwnnnnw','2':'nnwwnnnnw','3':'wnwwnnnnn','4':'nnnwwnnnw',
  '5':'wnnwwnnnn','6':'nnwwwnnnn','7':'nnnwnnwnw','8':'wnnwnnwnn','9':'nnwwnnwnn',
  'A':'wnnnnwnnw','B':'nnwnnwnnw','C':'wnwnnwnnn','D':'nnnnwwnnw','E':'wnnnwwnnn',
  'F':'nnwnwwnnn','G':'nnnnnwwnw','H':'wnnnnwwnn','I':'nnwnnwwnn','J':'nnnnwwwnn',
  'K':'wnnnnnnww','L':'nnwnnnnww','M':'wnwnnnnwn','N':'nnnnwnnww','O':'wnnnwnnwn',
  'P':'nnwnwnnwn','Q':'nnnnnnwww','R':'wnnnnnwwn','S':'nnwnnnwwn','T':'nnnnwnwwn',
  'U':'wwnnnnnnw','V':'nwwnnnnnw','W':'wwwnnnnnn','X':'nwnnwnnnw','Y':'wwnnwnnnn',
  'Z':'nwwnwnnnn','-':'nwnnnnwnw','.':'wwnnnnwnn',' ':'nwwnnnwnn','$':'nwnwnwnnn',
  '/':'nwnwnnnwn','+':'nwnnnwnwn','%':'nnnwnwnwn','*':'nwnnwnwnn',
};
export function code39Svg(value) {
  const text = `*${String(value || '').toUpperCase()}*`;
  if (![...text].every((c) => CODE39[c])) return '';
  const narrow = 2, wide = 5, gap = 2, height = 64;
  let x = 10; const bars = [];
  for (const ch of text) {
    const pattern = CODE39[ch];
    for (let i = 0; i < 9; i++) {
      const w = pattern[i] === 'w' ? wide : narrow;
      if (i % 2 === 0) bars.push(`<rect x="${x}" y="0" width="${w}" height="${height}" fill="#111"/>`);
      x += w;
    }
    x += gap;
  }
  const width = x + 8;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="100%" height="${height}" role="img" aria-label="${esc(value)}" style="background:#fff;border-radius:8px">${bars.join('')}</svg>`;
}

export function resultPage({ title, heading, bodyHtml }) {
  return `<!doctype html>
<html lang="zh-Hant"><head><meta charset="utf-8"/>
<meta name="viewport" content="width=device-width, initial-scale=1"/>
<title>${esc(title)}｜德全有限公司</title>
<style>
  *{box-sizing:border-box} body{margin:0;min-height:100vh;display:grid;place-items:center;padding:20px;
  font-family:"Noto Sans TC",system-ui,-apple-system,"Segoe UI",sans-serif;background:#0B1F1B;color:#F3EAD8}
  main{width:min(92vw,440px);border:1px solid rgba(196,154,90,.45);border-radius:16px;background:#102A24;padding:32px 28px;box-shadow:0 16px 40px rgba(0,0,0,.35)}
  h1{margin:0 0 8px;font-size:28px} p{line-height:1.7;color:rgba(243,234,216,.82)}
  .order{margin:20px 0;padding:16px;border:1px solid rgba(196,154,90,.35);border-radius:12px;text-align:center}
  .order small{display:block;color:rgba(243,234,216,.65);margin-bottom:6px}
  .order strong{font-size:24px;letter-spacing:1px;word-break:break-all}
  .row{display:flex;justify-content:space-between;gap:16px;padding:10px 0;border-bottom:1px solid rgba(196,154,90,.2)}
  .row span{color:rgba(243,234,216,.65)} .row b{text-align:right;word-break:break-all}
  .barcode{margin:14px 0 4px} .barcode p{text-align:center;margin:6px 0 0;letter-spacing:2px}
  a.line{display:block;margin-top:22px;border-radius:10px;background:#06C755;color:#fff;padding:15px 18px;text-align:center;text-decoration:none;font-weight:700;font-size:17px}
  a.home{display:block;margin-top:12px;text-align:center;color:#C49A5A;text-decoration:none}
</style></head><body><main>
<h1>${esc(heading)}</h1>
${bodyHtml}
<a class="line" href="${LINE_URL}">加官方 LINE @068udryk</a>
<a class="home" href="/">回到首頁</a>
</main></body></html>`;
}

export function orderBlock(merchantTradeNo) {
  return `<div class="order"><small>訂單編號</small><strong>${esc(merchantTradeNo || '—')}</strong></div>
<p>請點下方按鈕，把訂單編號傳給我們。</p>`;
}
