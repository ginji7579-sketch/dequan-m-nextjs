import { createHash, randomBytes } from 'node:crypto';
import { verifyIdToken, createOrder, saveCommissionLedger } from '../../_orders.mjs';
import { notifyNewOrder } from '../../_notify.mjs';
import { notifyLineNewOrder } from '../../_line.mjs';
import { serviceCatalog } from '../../_catalog.mjs';
import { getClientIp, rateLimit, GUEST_ID_RE } from '../../_request.mjs';
import { REF_CODE_RE, COMMISSION_RATE_PERCENT, computeCommission, isActivePartnerCode } from '../../_partner.mjs';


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
  return `DQ${Date.now().toString(36).toUpperCase()}${randomBytes(3).toString('hex').toUpperCase()}`.slice(
    0,
    20
  );
}

function createCheckout(body, headers, uid) {
  const config = getEcpayConfig();
  if (!Array.isArray(body?.items) || body.items.length === 0) {
    throw new Error('購物車格式不正確');
  }

  const cartItems = body.items.map((item) => {
    if (!item || typeof item.id !== 'string' || !item.id) {
      throw new Error('購物車項目缺少服務代號');
    }
    const quantity = Number(item.quantity);
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 99) {
      throw new Error('商品數量不正確');
    }
    if (!serviceCatalog.has(item.id)) {
      throw new Error('購物車包含不存在的服務項目');
    }
    return { id: item.id, quantity };
  });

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

  if (totalAmount <= 0) {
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

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.status(405).end('Method Not Allowed');
    return;
  }

  try {
    const ip = getClientIp(req);
    if (!rateLimit(`checkout:${ip}`, 10, 10 * 60_000)) {
      res.status(429).json({ message: '操作太頻繁，請稍後再試' });
      return;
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
      // Never block payment because order persistence failed; log for follow-up.
      orderSaved = false;
      console.error('Order save failed:', orderError);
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
      } catch (e) { console.error('Commission ledger failed:', e); }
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
    res.status(200).json({ ...checkout, orderSaved });
  } catch (error) {
    console.error('Checkout error:', error);
    res.status(400).json({
      message: error instanceof Error ? error.message : '建立付款單失敗',
    });
  }
}
