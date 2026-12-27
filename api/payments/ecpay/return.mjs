import { updateOrderStatus } from '../../_orders.mjs';
import { createHash } from 'node:crypto';
import { isPaymentInfoSuccess } from '../../_ecpay.mjs';

function verifyCheckMacValue(fields) {
  const hashKey = process.env.ECPAY_HASH_KEY || '';
  const hashIv = process.env.ECPAY_HASH_IV || '';
  if (!hashKey || !hashIv || !fields?.CheckMacValue) return false;

  const raw = [
    `HashKey=${hashKey}`,
    ...Object.entries(fields)
      .filter(([key]) => key !== 'CheckMacValue')
      .sort(([keyA], [keyB]) => keyA.localeCompare(keyB, 'en'))
      .map(([key, value]) => `${key}=${value}`),
    `HashIV=${hashIv}`,
  ].join('&');
  const encoded = encodeURIComponent(raw)
    .toLowerCase()
    .replace(/%20/g, '+')
    .replace(/%2d/g, '-')
    .replace(/%5f/g, '_')
    .replace(/%2e/g, '.')
    .replace(/%21/g, '!')
    .replace(/%2a/g, '*')
    .replace(/%28/g, '(')
    .replace(/%29/g, ')');
  const calculated = createHash('sha256').update(encoded).digest('hex').toUpperCase();

  return calculated === fields.CheckMacValue;
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.status(405).end('Method Not Allowed');
    return;
  }
  if (!verifyCheckMacValue(req.body)) {
    res.status(400).send('Verification failed');
    return;
  }

  // 取號通知不是付款失敗，不要標 failed（正常走 PaymentInfoURL，這裡防呆）。
  if (isPaymentInfoSuccess(req.body)) { res.status(200).send('1|OK'); return; }
  try {
    await updateOrderStatus({
      uid: req.body?.CustomField1,
      merchantTradeNo: req.body?.MerchantTradeNo,
      status: String(req.body?.RtnCode || '') === '1' ? 'paid' : 'failed',
      tradeNo: req.body?.TradeNo,
      paymentDate: req.body?.PaymentDate,
    });
  } catch (e) { console.error('Order status update error:', e); }
  res.status(200).send('1|OK');
}
