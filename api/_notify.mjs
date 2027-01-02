// New-order email notification via FormSubmit (no API key needed).
// First delivery to an address requires clicking the activation link
// FormSubmit emails to that address; until then mail is held.
// Never blocks or fails checkout: errors are logged only.
const NOTIFY_EMAIL = process.env.ORDER_NOTIFY_EMAIL || 'ginji7579@gmail.com';

export async function notifyNewOrder({ merchantTradeNo, recipient, items, totalAmount, email, guest, ip, ref, commission }) {
  const lines = [
    `訂單編號：${merchantTradeNo}`,
    `狀態：待付款（客人前往綠界付款中）`,
    `姓名：${recipient?.name || ''}`,
    `電話：${recipient?.phone || ''}`,
    `地址：${recipient?.address || ''}`,
    `備註：${recipient?.remark || ''}`,
    `客人帳號：${email || (guest ? '訪客（未登入）' : '')}`,
    ...(ip ? [`IP：${ip}`] : []),
    ...(ref ? [`來源分潤代碼：${ref}（應分潤 NT$${commission?.amount || 0}${commission?.status === 'unverified' ? '，代碼未開通待確認' : ''}）`] : []),
    '項目：',
    ...(items || []).map((i) => `  ${i.title} x ${i.quantity} = NT$${i.subtotal}`),
    `總金額：NT$${totalAmount}`,
    '商家後台：https://www.dequan-m.com/admin',
  ];
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 5000);
  try {
    const res = await fetch(`https://formsubmit.co/ajax/${NOTIFY_EMAIL}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json', Origin: 'https://www.dequan-m.com', Referer: 'https://www.dequan-m.com/checkout' },
      body: JSON.stringify({
        _subject: `德全有限公司新訂單 ${merchantTradeNo} NT$${totalAmount}`,
        message: lines.join('\n'),
      }),
      signal: controller.signal,
    });
    const text = await res.text().catch(() => '');
    console.log('Order notify email:', res.status, text.slice(0, 200));
  } catch (error) {
    console.error('Order notify email failed:', error);
  } finally {
    clearTimeout(timer);
  }
}
