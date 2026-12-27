import { updateOrderStatus } from '../../_orders.mjs';
import {
  verifyCheckMacValue, isPaymentInfoSuccess, resultPage, orderBlock, esc,
} from '../../_ecpay.mjs';

// 即時付款（信用卡 / Apple Pay / 綠界Pay）付款完成頁。
export default async function handler(req, res) {
  const fields = req.body || {};
  const verified = verifyCheckMacValue(fields);
  const isPaid = verified && String(fields.RtnCode || '') === '1';
  // 取號代碼不是付款失敗，不要把訂單標成 failed。
  if (verified && !isPaymentInfoSuccess(fields)) {
    try {
      await updateOrderStatus({
        uid: fields.CustomField1,
        merchantTradeNo: fields.MerchantTradeNo,
        status: isPaid ? 'paid' : 'failed',
        tradeNo: fields.TradeNo,
        paymentDate: fields.PaymentDate,
      });
    } catch (e) { console.error('Order status update error:', e); }
  }
  const amount = Number(fields.TradeAmt) || 0;
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.status(200).send(resultPage({
    title: isPaid ? '付款完成' : '付款結果',
    heading: isPaid ? '付款完成' : '已收到付款結果',
    bodyHtml: `
      <p>${isPaid ? '感謝您的付款，我們將盡快與您確認服務細節。' : '付款結果已回傳，若尚未完成付款可返回網站重新操作。'}</p>
      ${amount ? `<div class="row"><span>付款金額</span><b>NT$ ${esc(amount.toLocaleString('zh-TW'))}</b></div>` : ''}
      ${orderBlock(fields.MerchantTradeNo)}`,
  }));
}
