// 團購主分潤（最小版）：分潤 10%，依參加商品的實付小計計算。
// 參加：網站架設全部種類、新聞稿撰寫/刊登。
// 其他服務不參與分潤計劃。
import { FS_BASE } from './_orders.mjs';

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
