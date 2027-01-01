import { savePaymentInfo } from '../../_orders.mjs';
import {
  verifyCheckMacValue, isExpectedMerchant, isPaymentInfoSuccess, extractPaymentInfo,
  paymentTypeLabel, code39Svg, resultPage, orderBlock, esc,
} from '../../_ecpay.mjs';

// ATM / 超商代碼 / 超商條碼取號回傳。
// PaymentInfoURL（server）打這支回 1|OK；ClientRedirectURL（客人瀏覽器）
// 打 ?client=1 顯示取號頁。取號不是付款完成，訂單維持待付款，不標 failed。
export default async function handler(req, res) {
  const isClient = String(req.query?.client || '') === '1';
  if (req.method !== 'POST') {
    res.status(405).end('Method Not Allowed');
    return;
  }
  const fields = req.body || {};
  const verified = verifyCheckMacValue(fields) && isExpectedMerchant(fields);
  const success = verified && isPaymentInfoSuccess(fields);
  const info = extractPaymentInfo(fields);
  const merchantTradeNo = String(fields.MerchantTradeNo || '');

  if (success) {
    try {
      await savePaymentInfo({ uid: fields.CustomField1, merchantTradeNo, info });
    } catch (e) { console.error('Save payment info error:', e); }
  }

  if (!isClient) {
    if (!verified) { res.status(400).send('Verification failed'); return; }
    res.status(200).send('1|OK');
    return;
  }

  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  if (!success) {
    res.status(200).send(resultPage({
      title: '取號結果',
      heading: '取號未完成',
      bodyHtml: `<p>取號結果已回傳，若尚未完成取號可返回網站重新操作。</p>${orderBlock(merchantTradeNo)}`,
    }));
    return;
  }

  const rows = [
    ['付款方式', paymentTypeLabel(info.paymentType)],
    info.bankCode ? ['繳費銀行代碼', info.bankCode] : null,
    info.vAccount ? ['繳費虛擬帳號', info.vAccount] : null,
    info.paymentNo ? ['超商繳費代碼', info.paymentNo] : null,
    info.tradeAmt ? ['繳費金額', `NT$ ${info.tradeAmt.toLocaleString('zh-TW')}`] : null,
    info.expireDate ? ['繳費期限', info.expireDate] : null,
  ].filter(Boolean);
  const barcodes = [info.barcode1, info.barcode2, info.barcode3].filter(Boolean);
  const barcodeHtml = barcodes.map((code) =>
    `<div class="barcode">${code39Svg(code)}<p>${esc(code)}</p></div>`).join('');

  res.status(200).send(resultPage({
    title: '取號完成',
    heading: '取號完成，尚未付款',
    bodyHtml: `
      <p>請在繳費期限內完成繳費，繳費完成後我們將盡快與您確認服務細節。</p>
      ${rows.map(([k, v]) => `<div class="row"><span>${esc(k)}</span><b>${esc(v)}</b></div>`).join('')}
      ${barcodeHtml}
      ${orderBlock(merchantTradeNo)}`,
  }));
}
