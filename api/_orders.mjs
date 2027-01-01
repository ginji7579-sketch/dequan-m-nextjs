// Shared order persistence for ECPay checkout / callback.
// Orders live in Firestore at users/{uid}/orders/{merchantTradeNo}.
// Creation uses the customer's own Firebase ID token (Firestore rules only
// allow owners to create/read their orders, status must start as "pending").
// Status updates from the ECPay callback use a Firebase service account
// from environment variables when configured; without it the update is
// skipped (logged) so payments are never blocked.
import { createSign, createVerify } from 'node:crypto';

const PROJECT_ID = process.env.FIREBASE_PROJECT_ID || process.env.VITE_FIREBASE_PROJECT_ID || 'dequan-m';
export const FS_BASE = `https://firestore.googleapis.com/v1/projects/${PROJECT_ID}/databases/(default)/documents`;

// Firebase ID tokens are NOT Google OAuth ID tokens: the oauth2 tokeninfo
// endpoint rejects them, so verify the JWT signature ourselves against
// Google's securetoken x509 certificates (the documented Firebase way).
let certCache = { certs: null, expiresAt: 0 };
async function getSecureTokenCerts() {
  if (certCache.certs && Date.now() < certCache.expiresAt) return certCache.certs;
  const res = await fetch(
    'https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com'
  );
  if (!res.ok) return null;
  const certs = await res.json();
  const maxAge = /max-age=(\d+)/.exec(res.headers.get('cache-control') || '');
  certCache = { certs, expiresAt: Date.now() + (maxAge ? Number(maxAge[1]) * 1000 : 3600_000) };
  return certs;
}

export async function verifyIdToken(idToken) {
  if (!idToken || typeof idToken !== 'string') return null;
  try {
    const parts = idToken.split('.');
    if (parts.length !== 3) return null;
    const header = JSON.parse(Buffer.from(parts[0], 'base64url').toString('utf8'));
    const payload = JSON.parse(Buffer.from(parts[1], 'base64url').toString('utf8'));
    if (header.alg !== 'RS256' || !header.kid) return null;
    if (payload.aud !== PROJECT_ID) return null;
    if (payload.iss !== `https://securetoken.google.com/${PROJECT_ID}`) return null;
    if (!payload.sub) return null;
    if (Number(payload.exp) * 1000 < Date.now()) return null;
    if (Number(payload.iat) * 1000 > Date.now() + 300_000) return null;
    const certs = await getSecureTokenCerts();
    const cert = certs?.[header.kid];
    if (!cert) return null;
    const verifier = createVerify('RSA-SHA256');
    verifier.update(`${parts[0]}.${parts[1]}`);
    if (!verifier.verify(cert, Buffer.from(parts[2], 'base64url'))) return null;
    return { uid: payload.sub, email: payload.email || null };
  } catch {
    return null;
  }
}

export function toFsValue(value) {
  if (value === null || value === undefined) return { nullValue: null };
  if (typeof value === 'number') return Number.isInteger(value) ? { integerValue: String(value) } : { doubleValue: value };
  if (typeof value === 'boolean') return { booleanValue: value };
  if (value instanceof Date) return { timestampValue: value.toISOString() };
  if (Array.isArray(value)) return { arrayValue: { values: value.map(toFsValue) } };
  if (typeof value === 'object') {
    return { mapValue: { fields: Object.fromEntries(Object.entries(value).map(([k, v]) => [k, toFsValue(v)])) } };
  }
  return { stringValue: String(value) };
}

export async function createOrder({ uid, email, idToken, merchantTradeNo, items, totalAmount, recipient, guest, ip, ref, commission }) {
  const fields = {
    merchantTradeNo: toFsValue(merchantTradeNo),
    uid: toFsValue(uid),
    items: toFsValue(items),
    totalAmount: toFsValue(totalAmount),
    status: toFsValue('pending'),
    email: toFsValue(email || ''),
    recipientName: toFsValue(recipient?.name || ''),
    recipientPhone: toFsValue(recipient?.phone || ''),
    recipientAddress: toFsValue(recipient?.address || ''),
    remark: toFsValue(recipient?.remark || ''),
    guest: toFsValue(Boolean(guest)),
    ip: toFsValue(ip || ''),
    // 團購主分潤：ref 代碼與後端算好的分潤（金額後端算，客人改不了）。
    ref: toFsValue(ref || ''),
    commissionRate: toFsValue(commission?.ratePercent || 0),
    commissionEligibleAmount: toFsValue(commission?.eligibleAmount || 0),
    commissionAmount: toFsValue(commission?.amount || 0),
    commissionStatus: toFsValue(commission?.status || ''),
    // 商家收到款項：預設未收到，商家在後台確認入帳後標記，分潤直接結算。
    merchantReceived: toFsValue(false),
    merchantReceivedAt: toFsValue(null),
    createdAt: toFsValue(new Date()),
    updatedAt: toFsValue(new Date()),
  };
  // create-only：訂單編號碰撞或重送時不得覆寫既有訂單（例如把已付款翻回待付款）。
  const url = `${FS_BASE}/users/${encodeURIComponent(uid)}/orders/${encodeURIComponent(merchantTradeNo)}?currentDocument.exists=false`;
  const send = (bodyFields) => fetch(url, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json', ...(idToken ? { Authorization: `Bearer ${idToken}` } : {}) },
    body: JSON.stringify({ fields: bodyFields }),
  });
  let res = await send(fields);
  if (!res.ok && ref && res.status === 403) {
    // Firestore 規則若還沒發布分潤欄位白名單，訪客訂單會被擋；
    // 先退回舊欄位形狀、把 ref 寫進備註，訂單與追蹤都不遺失。
    const legacy = { ...fields };
    delete legacy.ref;
    delete legacy.commissionRate;
    delete legacy.commissionEligibleAmount;
    delete legacy.commissionAmount;
    delete legacy.commissionStatus;
    delete legacy.merchantReceived;
    delete legacy.merchantReceivedAt;
    legacy.remark = toFsValue(`${recipient?.remark || ''} [團購主:${ref}]`.trim().slice(0, 500));
    res = await send(legacy);
  }
  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(`Firestore order create failed ${res.status}: ${text.slice(0, 200)}`);
  }
}

export async function getAdminAccessToken() {
  let clientEmail = process.env.FIREBASE_CLIENT_EMAIL || '';
  let privateKey = (process.env.FIREBASE_PRIVATE_KEY || '').replace(/\\n/g, '\n');
  if (process.env.FIREBASE_SERVICE_ACCOUNT_JSON) {
    try {
      const sa = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_JSON);
      clientEmail = sa.client_email || clientEmail;
      privateKey = (sa.private_key || privateKey).replace(/\\n/g, '\n');
    } catch { /* ignore */ }
  }
  if (!clientEmail || !privateKey) return null;
  const now = Math.floor(Date.now() / 1000);
  const header = Buffer.from(JSON.stringify({ alg: 'RS256', typ: 'JWT' })).toString('base64url');
  const claim = Buffer.from(JSON.stringify({
    iss: clientEmail,
    scope: 'https://www.googleapis.com/auth/datastore',
    aud: 'https://oauth2.googleapis.com/token',
    iat: now,
    exp: now + 3600,
  })).toString('base64url');
  const signer = createSign('RSA-SHA256');
  signer.update(`${header}.${claim}`);
  const signature = signer.sign(privateKey).toString('base64url');
  const res = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
      assertion: `${header}.${claim}.${signature}`,
    }),
  });
  if (!res.ok) return null;
  const data = await res.json();
  return data.access_token || null;
}

// 用服務帳戶讀訂單現況（回呼核對金額／狀態用）。
// 回傳 { state: 'found'|'not_found'|'unavailable', status, totalAmount, updateTime }
// unavailable = 服務帳戶未設定或查詢失敗，無法核對（不宣稱已驗證）。
export async function getOrder({ uid, merchantTradeNo }, token) {
  if (!uid || !merchantTradeNo) return { state: 'unavailable' };
  const adminToken = token || (await getAdminAccessToken());
  if (!adminToken) return { state: 'unavailable' };
  try {
    const url = `${FS_BASE}/users/${encodeURIComponent(uid)}/orders/${encodeURIComponent(merchantTradeNo)}`;
    const res = await fetch(url, { headers: { Authorization: `Bearer ${adminToken}` } });
    if (res.status === 404) return { state: 'not_found' };
    if (!res.ok) {
      console.error('[ecpay-callback] getOrder failed', { merchantTradeNo, status: res.status });
      return { state: 'unavailable' };
    }
    const doc = await res.json();
    const f = doc?.fields || {};
    const totalAmount = Number(f.totalAmount?.integerValue ?? f.totalAmount?.doubleValue);
    return {
      state: 'found',
      status: f.status?.stringValue || '',
      totalAmount: Number.isFinite(totalAmount) ? totalAmount : null,
      updateTime: doc?.updateTime || '',
    };
  } catch (e) {
    console.error('[ecpay-callback] getOrder error', { merchantTradeNo, error: String(e?.message || e) });
    return { state: 'unavailable' };
  }
}

const PROTECTED_ORDER_STATUSES = new Set([
  'paid', 'processing', 'completed', 'cancelled', 'refunded',
]);

export async function updateOrderStatus({ uid, merchantTradeNo, status, tradeNo, paymentDate, tradeAmt }) {
  if (!uid || !merchantTradeNo) return false;
  const token = await getAdminAccessToken();
  if (!token) {
    console.warn('Order status update skipped: Firebase service account env not configured', { merchantTradeNo, status });
    return false;
  }
  // 寫入前先讀現況：查無訂單不建幽靈文件、金額不符不改狀態、
  // 已付款／已取消等狀態不被舊通知或重放翻回。
  const order = await getOrder({ uid, merchantTradeNo }, token);
  if (order.state === 'not_found') {
    console.error('[ecpay-callback] order not found, status update rejected', { merchantTradeNo, status });
    return false;
  }
  if (order.state === 'found') {
    if (tradeAmt !== undefined && tradeAmt !== null && Number(order.totalAmount) !== Number(tradeAmt)) {
      console.error('[ecpay-callback] amount mismatch, status update rejected', {
        merchantTradeNo, orderAmount: order.totalAmount, tradeAmt,
      });
      return false;
    }
    if (PROTECTED_ORDER_STATUSES.has(order.status)) {
      console.warn('[ecpay-callback] protected status, callback ignored', {
        merchantTradeNo, currentStatus: order.status, callbackStatus: status,
      });
      return false;
    }
    if (order.status === 'failed' && status === 'failed') return false;
    if (order.status !== 'pending' && order.status !== 'failed') {
      console.warn('[ecpay-callback] unknown status, callback ignored', {
        merchantTradeNo, currentStatus: order.status, callbackStatus: status,
      });
      return false;
    }
  }
  const fields = {
    status: toFsValue(status),
    ecpayTradeNo: toFsValue(tradeNo || ''),
    paymentDate: toFsValue(paymentDate || ''),
    updatedAt: toFsValue(new Date()),
  };
  const mask = Object.keys(fields).map((k) => `updateMask.fieldPaths=${k}`).join('&');
  // exists=true 防建幽靈文件；updateTime 前置條件防兩個回呼併發互相覆寫
  // （先寫入者成功，後到者因文件已變更被拒）。
  const precondition = order.updateTime
    ? `currentDocument.updateTime=${encodeURIComponent(order.updateTime)}`
    : 'currentDocument.exists=true';
  const url = `${FS_BASE}/users/${encodeURIComponent(uid)}/orders/${encodeURIComponent(merchantTradeNo)}?${mask}&${precondition}`;
  const res = await fetch(url, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify({ fields }),
  });
  if (!res.ok) {
    console.error('[ecpay-callback] order status update failed', { merchantTradeNo, status, httpStatus: res.status });
    return false;
  }
  // 同步團購主分潤帳本的付款狀態：帳本不存在（無分潤）就跳過，不建幽靈帳本；
  // 帳本已是受保護狀態且回呼為失敗時不翻回。
  try {
    const ledgerUrl = `${FS_BASE}/partnerOrders/${encodeURIComponent(merchantTradeNo)}`;
    const ledgerRes = await fetch(ledgerUrl, { headers: { Authorization: `Bearer ${token}` } });
    if (ledgerRes.ok) {
      const ledger = await ledgerRes.json();
      const ledgerStatus = ledger?.fields?.status?.stringValue || '';
      if (!(PROTECTED_ORDER_STATUSES.has(ledgerStatus) && status === 'failed')) {
        const ledgerFields = {
          status: toFsValue(status),
          paymentDate: toFsValue(paymentDate || ''),
          updatedAt: toFsValue(new Date()),
        };
        const ledgerMask = Object.keys(ledgerFields).map((k) => `updateMask.fieldPaths=${k}`).join('&');
        const syncRes = await fetch(`${ledgerUrl}?${ledgerMask}&currentDocument.exists=true`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
          body: JSON.stringify({ fields: ledgerFields }),
        });
        if (!syncRes.ok) console.error('Commission ledger sync failed', syncRes.status);
      }
    }
  } catch (e) { console.error('Commission ledger sync failed', e); }
  return true;
}

// 團購主分潤帳本：結帳時寫一筆遮罩版訂單（無客人姓名電話地址），
// 團購主後台只能讀自己 ref 的帳本。create-only，欄位白名單在 Firestore 規則。
export async function saveCommissionLedger({ merchantTradeNo, ref, items, totalAmount, commission }) {
  if (!merchantTradeNo || !ref) return false;
  const token = await getAdminAccessToken();
  const fields = {
    merchantTradeNo: toFsValue(merchantTradeNo),
    ref: toFsValue(ref),
    items: toFsValue((items || []).map((i) => ({ id: i.id, title: i.title, quantity: i.quantity, subtotal: i.subtotal }))),
    totalAmount: toFsValue(totalAmount || 0),
    commissionEligibleAmount: toFsValue(commission?.eligibleAmount || 0),
    commissionAmount: toFsValue(commission?.amount || 0),
    commissionRate: toFsValue(commission?.ratePercent || 0),
    commissionStatus: toFsValue(commission?.status || ''),
    merchantReceived: toFsValue(false),
    merchantReceivedAt: toFsValue(null),
    status: toFsValue('pending'),
    createdAt: toFsValue(new Date()),
    updatedAt: toFsValue(new Date()),
  };
  const url = `${FS_BASE}/partnerOrders?documentId=${encodeURIComponent(merchantTradeNo)}`;
  const send = (bodyFields) => fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    body: JSON.stringify({ fields: bodyFields }),
  });
  let res = await send(fields);
  if (!res.ok && res.status === 403) {
    // 規則還沒發布 merchantReceived 白名單時，退回舊欄位形狀保住帳本。
    const legacy = { ...fields };
    delete legacy.merchantReceived;
    delete legacy.merchantReceivedAt;
    res = await send(legacy);
  }
  if (!res.ok) console.error('Save commission ledger failed', res.status);
  return res.ok;
}

// 取號資訊（ATM/CVS/BARCODE）存進訂單，商家後台可見。
// 有服務帳戶金鑰時直接寫訂單 paymentInfo 欄位；沒有時寫到
// paymentInfos/{merchantTradeNo}（create-only，規則白名單），後台讀來對照。
export async function savePaymentInfo({ uid, merchantTradeNo, info }) {
  if (!merchantTradeNo || !info) return false;
  const token = await getAdminAccessToken();
  if (token && uid) {
    // 查得到訂單時核對取號金額；不符就不存，避免錯誤取號資訊蓋掉正確的。
    const order = await getOrder({ uid, merchantTradeNo }, token);
    if (order.state === 'found' && Number(info.tradeAmt) > 0
        && Number(order.totalAmount) !== Number(info.tradeAmt)) {
      console.error('[ecpay-callback] payment-info amount mismatch, not saved', {
        merchantTradeNo, orderAmount: order.totalAmount, tradeAmt: info.tradeAmt,
      });
      return false;
    }
    if (order.state === 'found') {
      const fields = {
        paymentInfo: toFsValue(info),
        updatedAt: toFsValue(new Date()),
      };
      const mask = Object.keys(fields).map((k) => `updateMask.fieldPaths=${k}`).join('&');
      // exists=true：訂單不存在時不建幽靈文件，改走下方 paymentInfos 後備紀錄。
      const url = `${FS_BASE}/users/${encodeURIComponent(uid)}/orders/${encodeURIComponent(merchantTradeNo)}?${mask}&currentDocument.exists=true`;
      const res = await fetch(url, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ fields }),
      });
      if (res.ok) return true;
      console.error('Save payment info to order failed', res.status);
    }
  }
  const fields = {
    merchantTradeNo: toFsValue(merchantTradeNo),
    uid: toFsValue(uid || ''),
    paymentType: toFsValue(info.paymentType || ''),
    tradeNo: toFsValue(info.tradeNo || ''),
    tradeAmt: toFsValue(Number(info.tradeAmt) || 0),
    bankCode: toFsValue(info.bankCode || ''),
    vAccount: toFsValue(info.vAccount || ''),
    paymentNo: toFsValue(info.paymentNo || ''),
    barcode1: toFsValue(info.barcode1 || ''),
    barcode2: toFsValue(info.barcode2 || ''),
    barcode3: toFsValue(info.barcode3 || ''),
    expireDate: toFsValue(info.expireDate || ''),
    createdAt: toFsValue(new Date()),
  };
  const url = `${FS_BASE}/paymentInfos?documentId=${encodeURIComponent(merchantTradeNo)}`;
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    body: JSON.stringify({ fields }),
  });
  if (!res.ok) console.error('Save paymentInfo doc failed', res.status);
  return res.ok;
}
