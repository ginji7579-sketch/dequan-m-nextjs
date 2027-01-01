// 團購主分潤（最小版）：分潤 10%，依參加商品的實付小計計算。
// 參加：網站架設全部種類、新聞稿撰寫/刊登。
// 其他服務不參與分潤計劃。
import { FS_BASE, getAdminAccessToken } from './_orders.mjs';

export const COMMISSION_RATE_PERCENT = 10;
export const REF_CODE_RE = /^[A-Za-z0-9_-]{2,32}$/;

const ELIGIBLE_IDS = new Set([
  'website-onepage',
  'website-branding',
  'website-island',
  'website-blog',
  'website-special',
  'website-shopping',
  'website-fixedshop',
  'press-release',
]);

export function isCommissionEligible(itemId) {
  return ELIGIBLE_IDS.has(itemId) || itemId.startsWith('press-release-media-');
}

export function computeCommission(payableItems) {
  const eligibleAmount = (payableItems || [])
    .filter((item) => isCommissionEligible(item.id))
    .reduce((sum, item) => sum + (item.subtotal || 0), 0);
  return {
    eligibleAmount,
    commissionAmount: Math.floor((eligibleAmount * COMMISSION_RATE_PERCENT) / 100),
  };
}

// 代碼必須是德全在後台開通的（partnerCodes/{code} 公開可讀、只含啟用狀態，
// 不含團購主個資）。查不到或未啟用：訂單仍記錄 ref，但分潤先記 0 待人工確認，
// 避免客人自己亂填代碼就產生分潤。
export async function isActivePartnerCode(code) {
  if (!code || !REF_CODE_RE.test(code)) return false;
  try {
    const res = await fetch(`${FS_BASE}/partnerCodes/${encodeURIComponent(code)}`);
    if (!res.ok) return false;
    const doc = await res.json();
    return doc?.fields?.active?.booleanValue === true;
  } catch {
    return false;
  }
}

// 團購主自買檢查：買家登入 email 與該團購主綁定 email（partners/{code}.email，
// 後台開通時填的）相同時，回 selfPurchase=true，結帳端應把分潤記 0
// （建議 status 記 'self-purchase' 以便後台辨識，不要擋下訂單本身）。
// partners 文件含個資、規則只允許管理員或本人讀，所以這裡用 service
// account 在伺服器端讀，email 不會送到前端。
// 回傳 verifiable=false 代表這次查不了（訪客沒登入 email、service
// account 環境變數未設定、或讀取失敗）：呼叫端不應因此把正常分潤歸零，
// 維持原流程、靠人工抽查。訪客自買（不登入、用自己的 ref 結帳）沒有
// 可信 email 可比對，這支擋不到，只能人工看訂單判斷。
// 整合方式（結帳端，api/payments/ecpay/checkout.mjs）：
//   const self = await checkPartnerSelfPurchase(ref, member?.email);
//   if (self.selfPurchase) { commission.amount = 0; commission.status = 'self-purchase'; }
export async function checkPartnerSelfPurchase(code, buyerEmail) {
  const email = String(buyerEmail || '').trim().toLowerCase();
  if (!code || !REF_CODE_RE.test(code) || !email) {
    return { selfPurchase: false, verifiable: false };
  }
  try {
    const token = await getAdminAccessToken();
    if (!token) return { selfPurchase: false, verifiable: false };
    const res = await fetch(`${FS_BASE}/partners/${encodeURIComponent(code)}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) return { selfPurchase: false, verifiable: false };
    const doc = await res.json();
    const partnerEmail = String(doc?.fields?.email?.stringValue || '')
      .trim()
      .toLowerCase();
    if (!partnerEmail) return { selfPurchase: false, verifiable: false };
    return { selfPurchase: partnerEmail === email, verifiable: true };
  } catch {
    return { selfPurchase: false, verifiable: false };
  }
}
