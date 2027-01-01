import { processEcpayCallback } from '../../_ecpay.mjs';

// 綠界 ReturnURL（server-to-server 付款結果通知）。
// 驗簽、商店代號、金額、訂單狀態、模擬付款與防重放都在
// processEcpayCallback 處理；取號通知不是付款失敗，不標 failed。
export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.status(405).end('Method Not Allowed');
    return;
  }
  try {
    const result = await processEcpayCallback(req.body || {});
    if (!result.ok) {
      res.status(400).send('Verification failed');
      return;
    }
  } catch (e) {
    console.error('[ecpay-callback] return handler error:', e);
  }
  res.status(200).send('1|OK');
}
