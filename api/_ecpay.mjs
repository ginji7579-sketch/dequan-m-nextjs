import { createHash } from 'node:crypto';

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
  return createHash('sha256').update(encoded).digest('hex').toUpperCase() === fields.CheckMacValue;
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
