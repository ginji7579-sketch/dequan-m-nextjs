import { useEffect, useMemo, useState } from "react";
import { Link, useLocation } from "wouter";
import { collectionGroup, doc, getDocs, updateDoc } from "firebase/firestore";
import { Loader2, ShieldAlert } from "lucide-react";
import Header from "@/components/Header";
import CartDrawer from "@/components/CartDrawer";
import { useAuth } from "@/contexts/AuthContext";
import { db } from "@/lib/firebase";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

const ADMIN_EMAIL = "ginji7579@gmail.com";

interface OrderItem {
  id: string;
  title: string;
  quantity: number;
  unitPrice: number;
  subtotal: number;
}

interface Order {
  id: string;
  uid?: string;
  email?: string;
  merchantTradeNo?: string;
  items?: OrderItem[];
  totalAmount?: number;
  status?: string;
  recipientName?: string;
  recipientPhone?: string;
  recipientAddress?: string;
  createdAt?: { toDate?: () => Date } | string;
  paymentDate?: string;
}

const currencyFormatter = new Intl.NumberFormat("zh-TW", {
  style: "currency",
  currency: "TWD",
  maximumFractionDigits: 0,
});

const statusOptions = [
  { value: "pending", text: "待付款" },
  { value: "paid", text: "已付款" },
  { value: "processing", text: "處理中" },
  { value: "completed", text: "完成" },
  { value: "failed", text: "付款未完成" },
];

function formatDate(value: Order["createdAt"]) {
  if (!value) return "—";
  const date = typeof value === "string" ? new Date(value) : value.toDate?.();
  if (!date || Number.isNaN(date.getTime())) return "—";
  return date.toLocaleString("zh-TW", { hour12: false });
}

function dateValue(value: Order["createdAt"]) {
  if (!value) return 0;
  const date = typeof value === "string" ? new Date(value) : value.toDate?.();
  return date && !Number.isNaN(date.getTime()) ? date.getTime() : 0;
}

export default function AdminOrders() {
  const { user, sessionUser, loading } = useAuth();
  const [, setLocation] = useLocation();
  const [orders, setOrders] = useState<Order[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(true);
  const [ordersError, setOrdersError] = useState("");
  const [filter, setFilter] = useState("all");
  const [updatingId, setUpdatingId] = useState("");
  const [lastBackup, setLastBackup] = useState(() => localStorage.getItem("dequan-last-backup") || "");

  // 舊的 server session（sessionUser）與 Firebase Google 登入（user）
  // Firebase（user）；商家後台兩種都要認，否則會被踢去登入頁再導到會員中心。
  const member = user ?? sessionUser;
  const memberEmail = (user?.email || sessionUser?.email || "").toLowerCase();
  const isAdmin = memberEmail === ADMIN_EMAIL;

  useEffect(() => {
    if (!loading && !member) setLocation("/login?next=/admin");
  }, [loading, member, setLocation]);

  useEffect(() => {
    if (!isAdmin) return;
    if (!user) {
      // 已用舊 session 商家帳號登入，但 Firestore 訂單需 Firebase Google
      // 登入才讀得到；先顯示商家後台並說明，不要跳去會員中心。
      setOrdersLoading(false);
      setOrdersError("你已用商家帳號登入。訂單要用 Google 重新登入才看得到，請登出後用 ginji7579@gmail.com 的 Google 帳號登入再開商家後台。");
      return;
    }
    let cancelled = false;
    (async () => {
      setOrdersLoading(true);
      setOrdersError("");
      try {
        const snap = await getDocs(collectionGroup(db, "orders"));
        if (!cancelled) {
          const list = snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Order, "id">) }));
          list.sort((a, b) => dateValue(b.createdAt) - dateValue(a.createdAt));
          setOrders(list);
          const today = new Date().toISOString().slice(0, 10);
          if (localStorage.getItem("dequan-last-backup") !== today) {
            setTimeout(() => downloadBackup(list), 800);
          }
        }
      } catch (error) {
        console.error("Load all orders failed:", error);
        if (!cancelled) setOrdersError("訂單讀取失敗，請確認 Firestore 規則已部署，或稍後再試。");
      } finally {
        if (!cancelled) setOrdersLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [isAdmin, user]);


  const downloadBackup = (list: Order[]) => {
    const today = new Date().toISOString().slice(0, 10);
    const data = { backupDate: today, exportedAt: new Date().toISOString(), orderCount: list.length, orders: list };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = `dequan-orders-backup-${today}.json`; a.click();
    URL.revokeObjectURL(url);
    localStorage.setItem("dequan-last-backup", today);
    setLastBackup(today);
  };

  const visibleOrders = useMemo(
    () => (filter === "all" ? orders : orders.filter((o) => (o.status || "pending") === filter)),
    [orders, filter]
  );

  const changeStatus = async (order: Order, status: string) => {
    if (!order.uid) {
      toast.error("這筆訂單缺少會員資料，無法更新");
      return;
    }
    setUpdatingId(order.id);
    try {
      await updateDoc(doc(db, "users", order.uid, "orders", order.id), {
        status,
        updatedAt: new Date(),
      });
      setOrders((prev) => prev.map((o) => (o.id === order.id ? { ...o, status } : o)));
      toast.success("訂單狀態已更新");
    } catch (error) {
      console.error("Update order failed:", error);
      toast.error("更新失敗，請確認權限規則");
    } finally {
      setUpdatingId("");
    }
  };

  if (loading || !member) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F5F1E8]">
        <Loader2 className="h-6 w-6 animate-spin text-[#2B8A8A]" />
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-[#F5F1E8]">
        <Header />
        <CartDrawer />
        <main className="container mx-auto px-4 max-w-xl pt-36 pb-16 text-center">
          <ShieldAlert className="w-12 h-12 mx-auto text-[#2B8A8A] mb-4" />
          <h1 className="text-2xl font-bold text-[#2C3E50] mb-3">沒有權限</h1>
          <p className="text-gray-500 mb-6">商家後台只有管理員帳號可以進入。</p>
          <Link href="/member">
            <Button className="bg-[#2B8A8A] hover:bg-[#247777] rounded-full">回到會員中心</Button>
          </Link>
        </main>
      </div>
    );
  }

  const paidTotal = orders
    .filter((o) => ["paid", "processing", "completed"].includes(o.status || ""))
    .reduce((sum, o) => sum + (o.totalAmount || 0), 0);

  return (
    <div className="min-h-screen bg-[#F5F1E8]">
      <Header />
      <CartDrawer />
      <main className="container mx-auto px-4 max-w-6xl pt-28 md:pt-36 pb-16">
        <h1 className="text-3xl font-bold text-[#2C3E50] mb-2">商家後台｜全部訂單</h1>
        <p className="text-sm text-gray-500 mb-8">
          共 {orders.length} 筆訂單，已付款金額合計 {currencyFormatter.format(paidTotal)}
        </p>
        <div className="flex flex-wrap items-center gap-3 mb-6">
          <Button onClick={() => downloadBackup(orders)} className="bg-[#2B8A8A] hover:bg-[#247777] rounded-full">下載訂單備份</Button>
          <span className="text-sm text-gray-500">每日自動備份：每天第一次開商家後台會自動下載當天備份{lastBackup ? `（上次 ${lastBackup}）` : ""}</span>
        </div>

        <div className="flex flex-wrap gap-2 mb-6">
          {[{ value: "all", text: "全部" }, ...statusOptions].map((option) => (
            <button
              key={option.value}
              onClick={() => setFilter(option.value)}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                filter === option.value
                  ? "bg-[#2B8A8A] text-white"
                  : "bg-white text-[#2C3E50] border border-[#E8E6E1] hover:bg-[#E6F2F2]"
              }`}
            >
              {option.text}
            </button>
          ))}
        </div>

        {ordersLoading ? (
          <div className="bg-white rounded-xl border border-[#E8E6E1] p-10 flex justify-center">
            <Loader2 className="h-6 w-6 animate-spin text-[#2B8A8A]" />
          </div>
        ) : ordersError ? (
          <div className="bg-white rounded-xl border border-[#E8E6E1] p-8 text-center text-gray-500">{ordersError}</div>
        ) : visibleOrders.length === 0 ? (
          <div className="bg-white rounded-xl border border-[#E8E6E1] p-10 text-center text-gray-500">
            目前沒有訂單
          </div>
        ) : (
          <div className="space-y-4">
            {visibleOrders.map((order) => (
              <article key={order.id} className="bg-white rounded-xl border border-[#E8E6E1] p-6">
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#EFECE4] pb-4 mb-4">
                  <div>
                    <p className="font-bold text-[#2C3E50]">訂單編號 {order.merchantTradeNo || order.id}</p>
                    <p className="text-xs text-gray-400 mt-1">{formatDate(order.createdAt)}</p>
                    <p className="text-sm text-gray-600 mt-2">
                      客人：{order.recipientName || "—"}（{order.email || "無 email"}）
                      {order.recipientPhone ? `・${order.recipientPhone}` : ""}
                    </p>
                    {order.recipientAddress ? (
                      <p className="text-xs text-gray-400 mt-1">{order.recipientAddress}</p>
                    ) : null}
                  </div>
                  <label className="text-sm text-gray-500">
                    處理狀態
                    <select
                      value={order.status || "pending"}
                      disabled={updatingId === order.id}
                      onChange={(e) => changeStatus(order, e.target.value)}
                      className="ml-2 border border-[#E8E6E1] rounded-full px-3 py-2 text-sm font-medium text-[#2C3E50] bg-white"
                    >
                      {statusOptions.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.text}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>
                <ul className="space-y-2">
                  {(order.items || []).map((item, index) => (
                    <li key={`${item.id}-${index}`} className="flex justify-between gap-4 text-sm text-[#2C3E50]">
                      <span>{item.title} × {item.quantity}</span>
                      <span className="font-medium">
                        {currencyFormatter.format(item.subtotal ?? item.unitPrice * item.quantity)}
                      </span>
                    </li>
                  ))}
                </ul>
                <div className="flex justify-between items-center border-t border-[#EFECE4] mt-4 pt-4">
                  <span className="text-sm text-gray-500">
                    總金額{order.paymentDate ? `・付款時間 ${order.paymentDate}` : ""}
                  </span>
                  <span className="text-lg font-bold text-[#2C3E50]">
                    {currencyFormatter.format(order.totalAmount || 0)}
                  </span>
                </div>
              </article>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
