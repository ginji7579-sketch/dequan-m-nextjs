// Cart sync for the merchant admin "客人購物車" list.
// Logged-in members sync under their uid; guests (no Google login) sync
// under a browser-generated guest id. The IP is taken from the connection
// on the server, never from the request body, and prices/titles come from
// the server catalog, so the admin list cannot be spoofed from the client.
// Firestore rules allow: members write only their own cart doc, and guest
// cart docs (id starting with "guest-") with a constrained shape.
import { verifyIdToken, FS_BASE, toFsValue } from './_orders.mjs';
import { serviceCatalog } from './_catalog.mjs';
import { getClientIp, rateLimit, GUEST_ID_RE, isSameOriginRequest } from './_request.mjs';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.status(405).end('Method Not Allowed');
    return;
  }
  if (!isSameOriginRequest(req)) {
    res.status(403).json({ message: 'Forbidden' });
    return;
  }
  try {
    const ip = getClientIp(req);
    if (!rateLimit(`cart:${ip}`, 60, 60_000)) {
      res.status(429).json({ message: '操作太頻繁，請稍後再試' });
      return;
    }
    const authHeader = req.headers.authorization || '';
    const idToken = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : '';
    // A request that presents a token must prove it: an invalid/expired
    // token is rejected (401) instead of silently downgrading to a guest
    // cart. Requests with no Authorization header at all are the normal
    // guest path and are unaffected. The client treats sync as
    // best-effort, so a 401 never blocks shopping or checkout.
    if (authHeader && !idToken) {
      res.status(401).json({ message: '登入狀態已失效，請重新登入' });
      return;
    }
    const member = idToken ? await verifyIdToken(idToken) : null;
    if (idToken && !member) {
      res.status(401).json({ message: '登入狀態已失效，請重新登入' });
      return;
    }
    const guestId =
      typeof req.body?.guestId === 'string' && GUEST_ID_RE.test(req.body.guestId)
        ? req.body.guestId
        : '';
    if (!member && !guestId) {
      res.status(400).json({ message: '缺少訪客代號' });
      return;
    }
    // Per-guest brake on top of the per-IP one, so a single guest id
    // cannot be overwritten in a loop from many IPs. Knowing another
    // guest's full UUID id would still allow overwriting that guest
    // cart; fully preventing that needs a signed guest token or
    // Firebase App Check (TODO, not enabled here).
    if (!member && !rateLimit(`cart-guest:${guestId}`, 60, 60_000)) {
      res.status(429).json({ message: '操作太頻繁，請稍後再試' });
      return;
    }
    const rawItems = Array.isArray(req.body?.items) ? req.body.items.slice(0, 50) : [];
    const items = [];
    for (const item of rawItems) {
      if (!item || typeof item.id !== 'string' || !serviceCatalog.has(item.id)) continue;
      const quantity = Math.max(1, Math.min(Number(item.quantity) || 1, 99));
      const [title, price] = serviceCatalog.get(item.id);
      items.push({
        id: item.id,
        title,
        quantity,
        unitPrice: price || 0,
        subtotal: (price || 0) * quantity,
      });
    }
    const uid = member?.uid || guestId;
    const fields = {
      uid: toFsValue(uid),
      email: toFsValue((member?.email || '').toLowerCase()),
      displayName: toFsValue(
        member
          ? String(req.body?.displayName || '').slice(0, 100)
          : '訪客'
      ),
      guest: toFsValue(!member),
      ip: toFsValue(ip),
      items: toFsValue(items),
      totalQuantity: toFsValue(items.reduce((t, i) => t + i.quantity, 0)),
      totalAmount: toFsValue(items.reduce((t, i) => t + i.subtotal, 0)),
      updatedAt: toFsValue(new Date()),
    };
    const url = `${FS_BASE}/carts/${encodeURIComponent(uid)}`;
    const fsRes = await fetch(url, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        ...(member ? { Authorization: `Bearer ${idToken}` } : {}),
      },
      body: JSON.stringify({ fields }),
    });
    if (!fsRes.ok) {
      const text = await fsRes.text().catch(() => '');
      console.error('Cart sync Firestore failed', fsRes.status, text.slice(0, 200));
      res.status(502).json({ message: '購物車同步失敗' });
      return;
    }
    res.status(200).json({ ok: true });
  } catch (error) {
    console.error('Cart sync error:', error);
    res.status(400).json({ message: '購物車同步失敗' });
  }
}
