import { useEffect, useState } from "react";
import { Link, useLocation } from "wouter";
import { collection, getDocs, orderBy, query } from "firebase/firestore";
import { Loader2, LogOut, Package, User as UserIcon } from "lucide-react";
import Header from "@/components/Header";
import CartDrawer from "@/components/CartDrawer";
import { useAuth } from "@/contexts/AuthContext";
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
  const { user, logout, loading } = useAuth();
  const [, setLocation] = useLocation();
  const [orders, setOrders] = useState<Order[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(true);
  const [ordersError, setOrdersError] = useState("");

  useEffect(() => {
    if (!loading && !user) setLocation("/login");
  }, [loading, user, setLocation]);

  useEffect(() => {
    if (!user) return;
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

  if (loading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F5F1E8]">
        <Loader2 className="h-6 w-6 animate-spin text-[#2B8A8A]" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F5F1E8]">
      <Header />
      <CartDrawer />
      <main className="container mx-auto px-4 max-w-5xl pt-28 md:pt-36 pb-16">
        <h1 className="text-3xl font-bold text-[#2C3E50] mb-8">會員中心</h1>

        <section className="bg-white rounded-xl border border-[#E8E6E1] p-6 md:p-8 mb-8 flex flex-col sm:flex-row sm:items-center gap-5">
          {user.photoURL ? (
            <img src={user.photoURL} alt="" className="w-16 h-16 rounded-full object-cover" />
          ) : (
            <div className="w-16 h-16 rounded-full bg-[#E6F2F2] flex items-center justify-center">
              <UserIcon className="w-8 h-8 text-[#2B8A8A]" />
            </div>
          )}
          <div className="flex-1">
            <p className="text-lg font-bold text-[#2C3E50]">{user.displayName || "德全會員"}</p>
            <p className="text-sm text-gray-500">{user.email}</p>
            <p className="text-xs text-gray-400 mt-1">
              註冊日期：{user.metadata.creationTime ? new Date(user.metadata.creationTime).toLocaleDateString("zh-TW") : "—"}
            </p>
          </div>
          <Button
            variant="outline"
            onClick={async () => {
              await logout();
              setLocation("/");
            }}
            className="rounded-full"
          >
            <LogOut className="w-4 h-4 mr-2" /> 登出
          </Button>
        </section>

        <section>
          <h2 className="text-xl font-bold text-[#2C3E50] mb-4 flex items-center gap-2">
            <Package className="w-5 h-5 text-[#2B8A8A]" /> 我的訂單
          </h2>

          {ordersLoading ? (
            <div className="bg-white rounded-xl border border-[#E8E6E1] p-10 flex justify-center">
              <Loader2 className="h-6 w-6 animate-spin text-[#2B8A8A]" />
            </div>
          ) : ordersError ? (
            <div className="bg-white rounded-xl border border-[#E8E6E1] p-8 text-center text-gray-500">{ordersError}</div>
          ) : orders.length === 0 ? (
            <div className="bg-white rounded-xl border border-[#E8E6E1] p-10 text-center">
              <p className="text-gray-500 mb-5">目前還沒有訂單</p>
              <Link href="/media-marketing-pricing/pressrelease-media">
                <Button className="bg-[#2B8A8A] hover:bg-[#247777] rounded-full">看看服務項目</Button>
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {orders.map((order) => {
                const status = statusLabel[order.status || "pending"] || statusLabel.pending;
                return (
                  <article key={order.id} className="bg-white rounded-xl border border-[#E8E6E1] p-6">
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EFECE4] pb-4 mb-4">
                      <div>
                        <p className="font-bold text-[#2C3E50]">訂單編號 {order.merchantTradeNo || order.id}</p>
                        <p className="text-xs text-gray-400 mt-1">{formatDate(order.createdAt)}</p>
                      </div>
                      <span className={`text-xs font-bold px-3 py-1.5 rounded-full ${status.className}`}>{status.text}</span>
                    </div>
                    <ul className="space-y-2">
                      {(order.items || []).map((item, index) => (
                        <li key={`${item.id}-${index}`} className="flex justify-between gap-4 text-sm text-[#2C3E50]">
                          <span>{item.title} × {item.quantity}</span>
                          <span className="font-medium">{currencyFormatter.format(item.subtotal ?? item.unitPrice * item.quantity)}</span>
                        </li>
                      ))}
                    </ul>
                    <div className="flex justify-between items-center border-t border-[#EFECE4] mt-4 pt-4">
                      <span className="text-sm text-gray-500">總金額</span>
                      <span className="text-lg font-bold text-[#2C3E50]">
                        {currencyFormatter.format(order.totalAmount || 0)}
                      </span>
                    </div>
                    {order.paymentDate ? (
                      <p className="text-xs text-gray-400 mt-2">付款時間：{order.paymentDate}</p>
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
