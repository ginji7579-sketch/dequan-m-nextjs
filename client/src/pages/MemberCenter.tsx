import { useEffect, useState } from "react";
import { Link, useLocation } from "wouter";
import { collection, getDocs, orderBy, query } from "firebase/firestore";
import { Loader2, LogOut, Minus, Package, Plus, ShoppingCart, Trash2, User as UserIcon } from "lucide-react";
import Header from "@/components/Header";
import CartDrawer from "@/components/CartDrawer";
import { useAuth } from "@/contexts/AuthContext";
import { useCart } from "@/contexts/CartContext";
import { db } from "@/lib/firebase";
import { Button } from "@/components/ui/button";

interface OrderItem {
  id: string;
  title: string;
  quantity: number;
  unitPrice: number;
  subtotal: number;
}

interface Order {
  id: string;
  merchantTradeNo?: string;
  items?: OrderItem[];
  totalAmount?: number;
  status?: string;
  createdAt?: { toDate?: () => Date } | string;
  paymentDate?: string;
}

const currencyFormatter = new Intl.NumberFormat("zh-TW", {
  style: "currency",
  currency: "TWD",
  maximumFractionDigits: 0,
});

const statusLabel: Record<string, { text: string; className: string }> = {
  paid: { text: "已付款", className: "bg-emerald-100 text-emerald-700" },
  pending: { text: "待付款", className: "bg-amber-100 text-amber-700" },
  processing: { text: "處理中", className: "bg-blue-100 text-blue-700" },
  completed: { text: "完成", className: "bg-emerald-100 text-emerald-700" },
  failed: { text: "付款未完成", className: "bg-red-100 text-red-700" },
};

function formatDate(value: Order["createdAt"]) {
  if (!value) return "—";
  const date = typeof value === "string" ? new Date(value) : value.toDate?.();
  if (!date || Number.isNaN(date.getTime())) return "—";
  return date.toLocaleString("zh-TW", { hour12: false });
}

export default function MemberCenter() {
  const { user, sessionUser, logout, loading } = useAuth();
  const member = user ?? sessionUser;
  const { items: cartItems, fixedSubtotal, quoteItemCount, updateQuantity, removeItem, openCart } = useCart();
  const [, setLocation] = useLocation();
  const [orders, setOrders] = useState<Order[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(true);
  const [ordersError, setOrdersError] = useState("");

  useEffect(() => {
    if (!loading && !member) setLocation("/login");
  }, [loading, member, setLocation]);

  useEffect(() => {
    if (!user) { setOrdersLoading(false); return; }
    let cancelled = false;
    (async () => {
      setOrdersLoading(true);
      setOrdersError("");
      try {
        const q = query(
          collection(db, "users", user.uid, "orders"),
          orderBy("createdAt", "desc")
        );
        const snap = await getDocs(q);
        if (!cancelled) {
          setOrders(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Order, "id">) })));
        }
      } catch (error) {
        console.error("Load orders failed:", error);
        if (!cancelled) setOrdersError("訂單讀取失敗，請稍後再試或聯絡客服。");
      } finally {
        if (!cancelled) setOrdersLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [user]);

  if (loading || !member) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#0b2e2a]">
        <Loader2 className="h-6 w-6 animate-spin text-[#c9a45c]" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0b2e2a]">
      <Header />
      <CartDrawer />
      <main className="container mx-auto px-4 max-w-2xl pt-28 md:pt-36 pb-16">
        <h1 className="text-3xl font-bold text-[#f5efe0] mb-8">會員中心</h1>

        <section className="bg-white/5 rounded-2xl border border-[#c9a45c]/70 p-6 md:p-8 mb-8 flex flex-col sm:flex-row sm:items-center gap-5">
          {member.photoURL ? (
            <img src={member.photoURL} alt="" className="w-16 h-16 rounded-full object-cover" />
          ) : (
            <div className="w-16 h-16 rounded-full bg-white/10 flex items-center justify-center">
              <UserIcon className="w-8 h-8 text-[#c9a45c]" />
            </div>
          )}
          <div className="flex-1">
            <h2 className="text-base font-bold text-[#f5efe0] mb-2">我的會員資料</h2>
            <p className="text-sm text-[#d8cfb8]">姓名：{member.displayName || "德全會員"}</p>
            <p className="hidden">{member.displayName || "德全會員"}</p>
            <p className="text-sm text-[#d8cfb8]">Email：{member.email}</p>
            <p className="text-xs text-[#b8ad92] mt-1">
              註冊日期：{user?.metadata.creationTime ? new Date(user.metadata.creationTime).toLocaleDateString("zh-TW") : "—"}
            </p>
          </div>
          <Button
            variant="outline"
            onClick={async () => {
              await logout();
              setLocation("/");
            }}
            className="rounded-full text-[#f5efe0] border-[#c9a45c] bg-transparent hover:bg-white/10"
          >
            <LogOut className="w-4 h-4 mr-2" /> 登出
          </Button>
        </section>


        <section className="mb-10">
          <h2 className="text-xl font-bold text-[#f5efe0] mb-4 flex items-center gap-2">
            <ShoppingCart className="w-5 h-5 text-[#c9a45c]" /> 我的購物車（{cartItems.reduce((n, i) => n + i.quantity, 0)}）
          </h2>
          {cartItems.length === 0 ? (
            <div className="bg-white/5 rounded-2xl border border-[#c9a45c]/70 p-10 text-center">
              <p className="text-[#d8cfb8] mb-5">購物車目前是空的</p>
              <Link href="/media-marketing-pricing/pressrelease-media">
                <Button className="bg-[#c9a45c] hover:bg-[#b8934f] text-[#0b2e2a] font-bold rounded-full">看看服務項目</Button>
              </Link>
            </div>
          ) : (
            <div className="bg-white/5 rounded-2xl border border-[#c9a45c]/70 p-6">
              <ul className="divide-y divide-white/15">
                {cartItems.map((item) => (
                  <li key={item.id} className="py-4 first:pt-0 last:pb-0">
                    <div className="flex items-start justify-between gap-4">
                      <div className="min-w-0">
                        <p className="font-medium text-[#f5efe0]">{item.title}</p>
                        <p className="text-sm text-[#d8cfb8] mt-1">
                          {item.price
                            ? `${item.priceFrom ? "起 " : ""}${currencyFormatter.format(item.price)}`
                            : "依需求報價"}
                        </p>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="font-bold text-[#f5efe0]">
                          {item.price
                            ? `${item.priceFrom ? "起 " : ""}${currencyFormatter.format(item.price * item.quantity)}`
                            : "待報價"}
                        </p>
                        <button
                          type="button"
                          onClick={() => removeItem(item.id)}
                          aria-label={`移除 ${item.title}`}
                          className="inline-flex items-center gap-1 text-xs text-[#b8ad92] hover:text-red-600 mt-2"
                        >
                          <Trash2 className="w-3.5 h-3.5" /> 移除
                        </button>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 mt-3">
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.id, item.quantity - 1)}
                        disabled={item.quantity === 1}
                        aria-label={`減少 ${item.title} 數量`}
                        className="w-8 h-8 rounded-full border border-[#c9a45c]/60 flex items-center justify-center disabled:opacity-40"
                      >
                        <Minus className="w-4 h-4" />
                      </button>
                      <span className="w-10 text-center text-sm font-semibold">{item.quantity}</span>
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                        aria-label={`增加 ${item.title} 數量`}
                        className="w-8 h-8 rounded-full border border-[#c9a45c]/60 flex items-center justify-center"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
              <div className="flex justify-between items-center border-t border-white/15 mt-5 pt-5">
                <span className="text-sm text-[#d8cfb8]">合計</span>
                <span className="text-lg font-bold text-[#f5efe0]">{currencyFormatter.format(fixedSubtotal)}</span>
              </div>
              {quoteItemCount > 0 ? (
                <p className="text-xs text-[#b8ad92] mt-2">含 {quoteItemCount} 個需客製報價項目，送出後會由專人回覆。</p>
              ) : null}
              <div className="flex flex-col sm:flex-row gap-3 mt-5">
                <Button variant="outline" onClick={openCart} className="rounded-full flex-1 text-[#f5efe0] border-[#c9a45c] bg-transparent hover:bg-white/10">
                  查看購物車
                </Button>
                <Link href="/checkout" className="flex-1">
                  <Button className="bg-[#c9a45c] hover:bg-[#b8934f] text-[#0b2e2a] font-bold rounded-full w-full">前往結帳</Button>
                </Link>
              </div>
            </div>
          )}
        </section>

        <section>
          <h2 className="text-xl font-bold text-[#f5efe0] mb-4 flex items-center gap-2">
            <Package className="w-5 h-5 text-[#c9a45c]" /> 我的訂單
          </h2>

          {ordersLoading ? (
            <div className="bg-white/5 rounded-2xl border border-[#c9a45c]/70 p-10 flex justify-center">
              <Loader2 className="h-6 w-6 animate-spin text-[#c9a45c]" />
            </div>
          ) : ordersError ? (
            <div className="bg-white/5 rounded-2xl border border-[#c9a45c]/70 p-8 text-center text-[#d8cfb8]">{ordersError}</div>
          ) : orders.length === 0 ? (
            <div className="bg-white/5 rounded-2xl border border-[#c9a45c]/70 p-10 text-center">
              <p className="text-[#d8cfb8] mb-5">目前還沒有訂單</p>
              <Link href="/media-marketing-pricing/pressrelease-media">
                <Button className="bg-[#c9a45c] hover:bg-[#b8934f] text-[#0b2e2a] font-bold rounded-full">看看服務項目</Button>
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {orders.map((order) => {
                const status = statusLabel[order.status || "pending"] || statusLabel.pending;
                return (
                  <article key={order.id} className="bg-white/5 rounded-2xl border border-[#c9a45c]/70 p-6">
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/15 pb-4 mb-4">
                      <div>
                        <p className="font-bold text-[#f5efe0]">訂單編號 {order.merchantTradeNo || order.id}</p>
                        <p className="text-xs text-[#b8ad92] mt-1">{formatDate(order.createdAt)}</p>
                      </div>
                      <span className={`text-xs font-bold px-3 py-1.5 rounded-full ${status.className}`}>{status.text}</span>
                    </div>
                    <ul className="space-y-2">
                      {(order.items || []).map((item, index) => (
                        <li key={`${item.id}-${index}`} className="flex justify-between gap-4 text-sm text-[#f5efe0]">
                          <span>{item.title} × {item.quantity}</span>
                          <span className="font-medium">{currencyFormatter.format(item.subtotal ?? item.unitPrice * item.quantity)}</span>
                        </li>
                      ))}
                    </ul>
                    <div className="flex justify-between items-center border-t border-white/15 mt-4 pt-4">
                      <span className="text-sm text-[#d8cfb8]">總金額</span>
                      <span className="text-lg font-bold text-[#f5efe0]">
                        {currencyFormatter.format(order.totalAmount || 0)}
                      </span>
                    </div>
                    {order.paymentDate ? (
                      <p className="text-xs text-[#b8ad92] mt-2">付款時間：{order.paymentDate}</p>
                    ) : null}
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
