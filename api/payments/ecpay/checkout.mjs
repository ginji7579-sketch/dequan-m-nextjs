import { createHash, randomBytes } from 'node:crypto';
import { verifyIdToken, createOrder, saveCommissionLedger } from '../../_orders.mjs';
import { notifyNewOrder } from '../../_notify.mjs';
import { notifyLineNewOrder } from '../../_line.mjs';
import { serviceCatalog } from '../../_catalog.mjs';
import { getClientIp, rateLimit, GUEST_ID_RE } from '../../_request.mjs';
import { REF_CODE_RE, COMMISSION_RATE_PERCENT, computeCommission, isActivePartnerCode, checkPartnerSelfPurchase } from '../../_partner.mjs';


function getEcpayConfig() {
  const merchantId = process.env.ECPAY_MERCHANT_ID || '';
  const hashKey = process.env.ECPAY_HASH_KEY || '';
  const hashIv = process.env.ECPAY_HASH_IV || '';

  if (!merchantId || !hashKey || !hashIv) {
    throw new Error('綠界付款服務尚未設定，請聯絡客服');
  }

  const isProduction = process.env.ECPAY_STAGE === 'false';
  return {
    merchantId,
    hashKey,
    hashIv,
    checkoutUrl:
      process.env.ECPAY_CHECKOUT_URL ||
      (isProduction
        ? 'https://payment.ecpay.com.tw/Cashier/AioCheckOut/V5'
        : 'https://payment-stage.ecpay.com.tw/Cashier/AioCheckOut/V5'),
  };
}

function encodeForEcpay(value) {
  return encodeURIComponent(value)
    .toLowerCase()
    .replace(/%20/g, '+')
    .replace(/%2d/g, '-')
    .replace(/%5f/g, '_')
    .replace(/%2e/g, '.')
    .replace(/%21/g, '!')
    .replace(/%2a/g, '*')
    .replace(/%28/g, '(')
    .replace(/%29/g, ')');
}

function createCheckMacValue(fields, config) {
  const sortedEntries = Object.entries(fields)
    .filter(([key]) => key !== 'CheckMacValue')
    .sort(([keyA], [keyB]) => keyA.localeCompare(keyB, 'en'));
  const raw = [
    `HashKey=${config.hashKey}`,
    ...sortedEntries.map(([key, value]) => `${key}=${value}`),
    `HashIV=${config.hashIv}`,
  ].join('&');

  return createHash('sha256').update(encodeForEcpay(raw)).digest('hex').toUpperCase();
}

function formatTradeDate(date) {
  const pad = (value) => String(value).padStart(2, '0');
  return `${date.getFullYear()}/${pad(date.getMonth() + 1)}/${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
}

function getRequestOrigin(headers) {
  const forwardedProto = Array.isArray(headers['x-forwarded-proto'])
    ? headers['x-forwarded-proto'][0]
    : headers['x-forwarded-proto'];
  const forwardedHost = Array.isArray(headers['x-forwarded-host'])
    ? headers['x-forwarded-host'][0]
    : headers['x-forwarded-host'];
  const host = Array.isArray(headers.host) ? headers.host[0] : headers.host;

  return `${forwardedProto || 'http'}://${forwardedHost || host || 'localhost:3000'}`;
}

function createMerchantTradeNo() {
  // 綠界 MerchantTradeNo 上限 20 碼：DQ + 時間戳 + 隨機段補滿 20 碼，
  // 隨機段由 6 碼 hex（24 bit）加長到 10 碼（40 bit）降低碰撞。
  const timestamp = Date.now().toString(36).toUpperCase();
  const randomLength = Math.max(6, 20 - 2 - timestamp.length);
  const random = randomBytes(Math.ceil(randomLength / 2))
    .toString('hex')
    .toUpperCase()
    .slice(0, randomLength);
  return `DQ${timestamp}${random}`.slice(0, 20);
}

function createCheckout(body, headers, uid) {
  const config = getEcpayConfig();
  if (!Array.isArray(body?.items) || body.items.length === 0) {
    throw new Error('購物車格式不正確');
  }
  // 防灌水上限：原始品項列數、合併後單品數量、總數量都有上限。
  if (body.items.length > 100) {
    throw new Error('購物車品項太多，請分次結帳');
  }

  // 同 id 重複列先合併，避免用重複列繞過單品 99 件上限。
  const merged = new Map();
  for (const item of body.items) {
    if (!item || typeof item.id !== 'string' || !item.id || item.id.length > 128) {
      throw new Error('購物車項目缺少服務代號');
    }
    const quantity = Number(item.quantity);
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 99) {
      throw new Error('商品數量不正確');
    }
    if (!serviceCatalog.has(item.id)) {
      throw new Error('購物車包含不存在的服務項目');
    }
    merged.set(item.id, (merged.get(item.id) || 0) + quantity);
  }
  const cartItems = [...merged.entries()].map(([id, quantity]) => ({ id, quantity }));
  if (cartItems.some((item) => item.quantity > 99)) {
    throw new Error('單一商品數量上限 99 件');
  }
  if (cartItems.reduce((sum, item) => sum + item.quantity, 0) > 1000) {
    throw new Error('購物車總數量太多，請分次結帳');
  }

  const payableItems = cartItems.flatMap(({ id, quantity }) => {
    const [title, price] = serviceCatalog.get(id);
    return price
      ? [{ id, title, quantity, unitPrice: price, subtotal: price * quantity }]
      : [];
  });
  const skippedQuoteItems = cartItems
    .filter(({ id }) => serviceCatalog.get(id)[1] === null)
    .map(({ id }) => id);
  const totalAmount = payableItems.reduce((total, item) => total + item.subtotal, 0);

  if (!Number.isSafeInteger(totalAmount) || totalAmount <= 0) {
    throw new Error('購物車內沒有可直接付款的固定價格項目');
  }

  const origin = process.env.PUBLIC_BASE_URL || getRequestOrigin(headers);
  const merchantTradeNo = createMerchantTradeNo();
  const fields = {
    MerchantID: config.merchantId,
    MerchantTradeNo: merchantTradeNo,
    MerchantTradeDate: formatTradeDate(new Date()),
    PaymentType: 'aio',
    TotalAmount: String(totalAmount),
    TradeDesc: 'Dequan service order',
    ItemName: payableItems
      .map((item) => `${item.title} x ${item.quantity}`)
      .join('#')
      .slice(0, 400),
    ReturnURL: process.env.ECPAY_RETURN_URL || `${origin}/api/payments/ecpay/return`,
    OrderResultURL:
      process.env.ECPAY_ORDER_RESULT_URL || `${origin}/api/payments/ecpay/result`,
    ClientBackURL: process.env.ECPAY_CLIENT_BACK_URL || origin,
    // ATM / 超商代碼 / 超商條碼取號：server 存取號資訊（後台看得到），
    // 不設 ClientRedirectURL，客人停留在綠界取號頁，不導回德全。
    PaymentInfoURL:
      process.env.ECPAY_PAYMENT_INFO_URL || `${origin}/api/payments/ecpay/payment-info`,
    ChoosePayment: process.env.ECPAY_CHOOSE_PAYMENT || 'ALL',
    EncryptType: '1',
    CustomField1: uid || '',
  };

  return {
    action: config.checkoutUrl,
    fields: { ...fields, CheckMacValue: createCheckMacValue(fields, config) },
    merchantTradeNo,
    payableItems,
    skippedQuoteItems,
    totalAmount,
  };
}

// 防重複送出：前端每次結帳嘗試帶 idempotencyKey，同一 key + 同內容
// 在 15 分鐘內重送（連點、網路重試）回同一張付款單，不重建訂單、
// 不重寄新訂單信。注意：serverless 各 instance 記憶體不共享，這是
// 同 instance 內的防重複，不是跨 instance 的全域保證。
const IDEMPOTENCY_TTL_MS = 15 * 60_000;
const idempotencyCache = new Map(); // key -> { fingerprint, expiresAt, promise }
const IDEMPOTENCY_KEY_RE = /^[A-Za-z0-9-]{16,64}$/;

function checkoutFingerprint(req) {
  const auth = String(req.headers?.authorization || '');
  return createHash('sha256')
    .update(JSON.stringify({
      items: req.body?.items || null,
      recipient: req.body?.recipient || null,
      ref: req.body?.ref || '',
      guestId: req.body?.guestId || '',
      authHash: auth ? createHash('sha256').update(auth).digest('hex') : '',
    }))
    .digest('hex');
}

async function processCheckout(req) {
  try {
    const ip = getClientIp(req);
    // 分層 rate limit：短時間爆發 + 10 分鐘總量（in-memory，見 _request.mjs 說明）。
    if (!rateLimit(`checkout-burst:${ip}`, 5, 60_000)
        || !rateLimit(`checkout:${ip}`, 10, 10 * 60_000)) {
      return { status: 429, body: { message: '操作太頻繁，請稍後再試' } };
    }
    // 登入是選用的：有登入綁會員，沒登入用訪客身分結帳。
    const authHeader = req.headers.authorization || '';
    const idToken = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : '';
    const member = idToken ? await verifyIdToken(idToken) : null;
    const guestId =
      typeof req.body?.guestId === 'string' && GUEST_ID_RE.test(req.body.guestId)
        ? req.body.guestId
        : `guest-${randomBytes(12).toString('hex')}`;
    const uid = member?.uid || guestId;
    if (!rateLimit(`checkout-user:${uid}`, 10, 10 * 60_000)) {
      return { status: 429, body: { message: '操作太頻繁，請稍後再試' } };
    }
    const recipient = {
      name: typeof req.body?.recipient?.name === 'string' ? req.body.recipient.name.trim().slice(0, 100) : '',
      phone: typeof req.body?.recipient?.phone === 'string' ? req.body.recipient.phone.trim().slice(0, 30) : '',
      address: typeof req.body?.recipient?.address === 'string' ? req.body.recipient.address.trim().slice(0, 300) : '',
      remark: typeof req.body?.recipient?.remark === 'string' ? req.body.recipient.remark.trim().slice(0, 500) : '',
    };
    // 姓名電話地址不填也可以結帳；有填才驗格式，避免亂填。
    const nameChars = recipient.name.replace(/\s/g, '');
    if (recipient.name && (nameChars.length < 2 || /^(.)\1+$/.test(nameChars) || !/[\u4e00-\u9fffA-Za-z]{2,}/.test(nameChars) || /\d/.test(nameChars)))
      throw new Error('姓名請填真實姓名，至少兩個字，不要亂填');
    const phoneDigits = recipient.phone.replace(/[\s\-()]/g, '').replace(/^\+886/, '0');
    const phoneBody = phoneDigits.slice(2);
    const fakePhone = /^(.)\1+$/.test(phoneBody) || phoneBody === '12345678' || phoneBody === '87654321';
    if (recipient.phone && (!(/^09\d{8}$/.test(phoneDigits) || /^0[2-8]\d{7,8}$/.test(phoneDigits)) || fakePhone))
      throw new Error('電話請填正確號碼：手機 09 開頭共 10 碼，或市話含區碼');
    if (recipient.address && (recipient.address.length < 10 || !/(縣|市)/.test(recipient.address) || !/(區|鄉|鎮|市)/.test(recipient.address) || !/(路|街|大道)/.test(recipient.address) || !/\d+號/.test(recipient.address)))
      throw new Error('地址要完整，請填縣市、區、路名和門牌號碼，例如：臺北市信義區永吉路77號');
    const checkout = createCheckout(req.body, req.headers, uid);
    // 團購主分潤：ref 格式先驗，代碼須為後台開通中才計分潤；
    // 分潤金額後端依參加商品小計算，客人送什麼都不影響。
    const ref = typeof req.body?.ref === 'string' && REF_CODE_RE.test(req.body.ref) ? req.body.ref : '';
    let commission = { ratePercent: 0, eligibleAmount: 0, amount: 0, status: '' };
    if (ref) {
      const { eligibleAmount, commissionAmount } = computeCommission(checkout.payableItems);
      const active = await isActivePartnerCode(ref);
      commission = {
        ratePercent: COMMISSION_RATE_PERCENT,
        eligibleAmount,
        amount: active ? commissionAmount : 0,
        status: active ? 'unsettled' : 'unverified',
      };
      // 團購主自買不給分潤（登入 email 比對；查不了時不誤殺，訪客自買擋不到靠人工）
      if (active && member?.email) {
        const self = await checkPartnerSelfPurchase(ref, member.email);
        if (self.selfPurchase) {
          commission.amount = 0;
          commission.status = '';
        }
      }
    }
    let orderSaved = true;
    try {
      await createOrder({
        uid,
        email: member?.email || '',
        idToken: member ? idToken : '',
        merchantTradeNo: checkout.merchantTradeNo,
        items: checkout.payableItems,
        totalAmount: checkout.totalAmount,
        recipient,
        guest: !member,
        ip,
        ref,
        commission,
      });
    } catch (orderError) {
      // Never block payment because order persistence failed; but never
      // swallow it silently either: structured log here, orderSaved=false
      // in the response so the frontend warns the customer explicitly.
      orderSaved = false;
      console.error('[checkout] ORDER_SAVE_FAILED', {
        merchantTradeNo: checkout.merchantTradeNo,
        totalAmount: checkout.totalAmount,
        guest: !member,
        error: String(orderError?.message || orderError),
      });
    }
    if (ref) {
      try {
        await saveCommissionLedger({
          merchantTradeNo: checkout.merchantTradeNo,
          ref,
          items: checkout.payableItems,
          totalAmount: checkout.totalAmount,
          commission,
        });
      } catch (e) {
      console.error('[checkout] COMMISSION_LEDGER_FAILED', {
        merchantTradeNo: checkout.merchantTradeNo,
        error: String(e?.message || e),
      });
    }
    }
    await Promise.allSettled([
      notifyNewOrder({
        merchantTradeNo: checkout.merchantTradeNo,
        recipient,
        items: checkout.payableItems,
        totalAmount: checkout.totalAmount,
        email: member?.email || '',
        guest: !member,
        ip,
        ref,
        commission,
      }),
      notifyLineNewOrder({
        merchantTradeNo: checkout.merchantTradeNo,
        recipient,
        items: checkout.payableItems,
        totalAmount: checkout.totalAmount,
        email: member?.email || '',
        guest: !member,
        ip,
      }),
    ]);
    return { status: 200, body: { ...checkout, orderSaved } };
  } catch (error) {
    console.error('Checkout error:', error);
    return {
      status: 400,
      body: { message: error instanceof Error ? error.message : '建立付款單失敗' },
    };
  }
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.status(405).end('Method Not Allowed');
    return;
  }
  const key = req.body?.idempotencyKey;
  if (key === undefined || key === null || key === '') {
    // 舊版前端不帶 key：維持既有行為（無防重複保證）。
    const result = await processCheckout(req);
    res.status(result.status).json(result.body);
    return;
  }
  if (typeof key !== 'string' || !IDEMPOTENCY_KEY_RE.test(key)) {
    res.status(400).json({ message: '結帳識別碼格式不正確，請重新整理頁面' });
    return;
  }
  const now = Date.now();
  for (const [k, v] of idempotencyCache) {
    if (v.expiresAt <= now) idempotencyCache.delete(k);
  }
  const fingerprint = checkoutFingerprint(req);
  const existing = idempotencyCache.get(key);
  if (existing) {
    if (existing.fingerprint !== fingerprint) {
      res.status(409).json({ message: '訂單內容已變更，請重新整理頁面後再結帳' });
      return;
    }
    const result = await existing.promise;
    res.status(result.status).json(
      result.status === 200 ? { ...result.body, idempotentReplay: true } : result.body
    );
    return;
  }
  if (idempotencyCache.size >= 1000) {
    idempotencyCache.delete(idempotencyCache.keys().next().value);
  }
  const promise = processCheckout(req);
  idempotencyCache.set(key, { fingerprint, expiresAt: now + IDEMPOTENCY_TTL_MS, promise });
  const result = await promise;
  // 失敗不佔 key：客人修正資料後可用同一 key 重送。
  if (result.status !== 200) idempotencyCache.delete(key);
  res.status(result.status).json(result.body);
}
