import { useEffect, useMemo, useState } from "react";
import { collection, doc, getDocs, query, updateDoc, where } from "firebase/firestore";
import { Loader2, ShieldAlert } from "lucide-react";
import { toast } from "sonner";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import CartDrawer from "@/components/CartDrawer";
import { useAuth } from "@/contexts/AuthContext";
import { db } from "@/lib/firebase";
import { Button } from "@/components/ui/button";

// 團購主分潤後台：Google 登入，email 須與商家後台綁定的團購主帳號相同。
// 只看得到自己的連結、點擊、訂單（遮罩）與分潤，客人個資不顯示。
interface Partner {
  id: string;
  code?: string;
  name?: string;
  email?: string;
  status?: string;
  bankName?: string;
  bankAccount?: string;
  accountName?: string;
}

interface LedgerOrder {
  id: string;
  merchantTradeNo?: string;
  ref?: string;
  items?: { id: string; title: string; quantity: number; subtotal: number }[];
  totalAmount?: number;
  commissionEligibleAmount?: number;
  commissionAmount?: number;
  commissionStatus?: string;
  merchantReceived?: boolean;
  merchantReceivedAt?: { toDate?: () => Date } | string;
  status?: string;
  createdAt?: { toDate?: () => Date } | string;
}

interface Settlement {
  id: string;
  merchantTradeNo?: string;
  amount?: number;
  settledAt?: { toDate?: () => Date } | string;
}

const currencyFormatter = new Intl.NumberFormat("zh-TW", {
  style: "currency",
  currency: "TWD",
  maximumFractionDigits: 0,
});

const statusText: Record<string, string> = {
  pending: "待付款",
  paid: "已付款",
  processing: "處理中",
  completed: "完成",
  failed: "付款未完成",
  cancelled: "已取消",
  refunded: "已退款",
};

function formatDate(value: LedgerOrder["createdAt"]) {
  if (!value) return "—";
  const date = typeof value === "string" ? new Date(value) : value.toDate?.();
  if (!date || Number.isNaN(date.getTime())) return "—";
  return date.toLocaleString("zh-TW", { hour12: false });
}

function dateValue(value: LedgerOrder["createdAt"]) {
  if (!value) return 0;
  const date = typeof value === "string" ? new Date(value) : value.toDate?.();
  return date && !Number.isNaN(date.getTime()) ? date.getTime() : 0;
}

export default function PartnerBackendPage() {
  const { user, loading, loginWithGoogle, logout } = useAuth();
  const [partner, setPartner] = useState<Partner | null>(null);
  const [checked, setChecked] = useState(false);
  const [orders, setOrders] = useState<LedgerOrder[]>([]);
  const [settlements, setSettlements] = useState<Settlement[]>([]);
  const [clickCount, setClickCount] = useState(0);
  const [loadError, setLoadError] = useState("");
  const [bank, setBank] = useState({ bankName: "", bankAccount: "", accountName: "" });
  const [savingBank, setSavingBank] = useState(false);
  const [loggingIn, setLoggingIn] = useState(false);

  const email = (user?.email || "").toLowerCase();

  useEffect(() => {
    if (loading) return;
    if (!user || !email) {
      setChecked(true);
      setPartner(null);
      return;
    }
    let cancelled = false;
    (async () => {
      try {
        const snap = await getDocs(query(collection(db, "partners"), where("email", "==", email)));
        if (cancelled) return;
        if (snap.empty) {
          setPartner(null);
          setChecked(true);
          return;
        }
        const d = snap.docs[0];
        const p = { id: d.id, ...(d.data() as Omit<Partner, "id">) };
        setPartner(p);
        setBank({
          bankName: p.bankName || "",
          bankAccount: p.bankAccount || "",
          accountName: p.accountName || "",
        });
        const code = p.code || p.id;
        const [orderSnap, clickSnap, settleSnap] = await Promise.all([
          getDocs(query(collection(db, "partnerOrders"), where("ref", "==", code))),
          getDocs(query(collection(db, "partnerClicks"), where("ref", "==", code))),
          getDocs(query(collection(db, "partnerSettlements"), where("ref", "==", code))),
        ]);
        if (cancelled) return;
        const list = orderSnap.docs.map((x) => ({ id: x.id, ...(x.data() as Omit<LedgerOrder, "id">) }));
        list.sort((a, b) => dateValue(b.createdAt) - dateValue(a.createdAt));
        setOrders(list);
        setClickCount(clickSnap.size);
        const settles = settleSnap.docs.map((x) => ({ id: x.id, ...(x.data() as Omit<Settlement, "id">) }));
        settles.sort((a, b) => dateValue(b.settledAt) - dateValue(a.settledAt));
        setSettlements(settles);
      } catch (error) {
        console.error("Load partner backend failed:", error);
        if (!cancelled) setLoadError("資料讀取失敗，請稍後再試，或聯絡官方 LINE @068udryk。");
      } finally {
        if (!cancelled) setChecked(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [loading, user, email]);

  const paidStatuses = ["paid", "processing", "completed"];
  const summary = useMemo(() => {
    const payable = orders.filter((o) => paidStatuses.includes(o.status || ""));
    return {
      orderCount: orders.length,
      paidCount: payable.length,
      unsettled: payable
        .filter((o) => o.commissionStatus === "unsettled")
        .reduce((s, o) => s + (o.commissionAmount || 0), 0),
      readyToSettle: payable
        .filter((o) => o.commissionStatus === "unsettled" && o.merchantReceived)
        .reduce((s, o) => s + (o.commissionAmount || 0), 0),
      settled: payable
        .filter((o) => o.commissionStatus === "settled")
        .reduce((s, o) => s + (o.commissionAmount || 0), 0),
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [orders]);

  const code = partner?.code || partner?.id || "";
  const myLink = code ? `https://www.dequan-m.com/?ref=${code}` : "";

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(myLink);
      toast.success("專屬連結已複製");
    } catch {
      toast.error("複製失敗，請長按連結手動複製");
    }
  };

  const saveBank = async () => {
    if (!partner) return;
    setSavingBank(true);
    try {
      await updateDoc(doc(db, "partners", code), {
        bankName: bank.bankName.trim(),
        bankAccount: bank.bankAccount.trim(),
        accountName: bank.accountName.trim(),
        updatedAt: new Date(),
      });
      toast.success("匯款帳戶已儲存");
    } catch (error) {
      console.error("Save bank failed:", error);
      toast.error("儲存失敗，請稍後再試");
    } finally {
      setSavingBank(false);
    }
  };

  const handleLogin = async () => {
    setLoggingIn(true);
    try {
      await loginWithGoogle();
    } catch {
      toast.error("登入沒有完成，請再按一次 Google 登入");
    } finally {
      setLoggingIn(false);
    }
  };

  return (
    <div className="min-h-screen" style={{ backgroundColor: "#0B1F1C", color: "#F3EAD8" }}>
      <Header />
      <CartDrawer />
      <main className="container mx-auto px-4 max-w-5xl pt-28 md:pt-36 pb-16">
        <p className="text-sm tracking-widest mb-3" style={{ color: "#C9A86A" }}>團購主分潤後台</p>
        <h1 className="text-3xl md:text-4xl font-bold mb-8">我的分潤</h1>

        {loading || !checked ? (
          <div className="flex justify-center py-16">
            <Loader2 className="h-6 w-6 animate-spin" style={{ color: "#35B5AC" }} />
          </div>
        ) : !user ? (
          <section className="rounded-2xl p-6 md:p-8" style={{ backgroundColor: "#0F2A26", border: "1px solid rgba(201,168,106,0.35)" }}>
            <p className="mb-6" style={{ color: "#CFC6B2" }}>
              用申請團購主時登記的 Google 帳號登入，即可查看您的專屬連結、訂單與分潤。尚未申請？請點左下角 LINE 聯絡我們申請。
            </p>
            <p className="mb-6" style={{ color: "#CFC6B2" }}>
              分潤範圍：網站架設、新聞稿。其他服務不參與分潤計劃。
            </p>
            <Button
              onClick={handleLogin}
              disabled={loggingIn}
              className="rounded-full px-8 py-6 text-base font-bold"
              style={{ backgroundColor: "#35B5AC", color: "#06231F" }}
            >
              {loggingIn ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
              使用 Google 登入
            </Button>
          </section>
        ) : !partner ? (
          <section className="rounded-2xl p-6 md:p-8 text-center" style={{ backgroundColor: "#0F2A26", border: "1px solid rgba(201,168,106,0.35)" }}>
            <ShieldAlert className="w-12 h-12 mx-auto mb-4" style={{ color: "#35B5AC" }} />
            <h2 className="text-xl font-bold mb-3">這個帳號還不是團購主</h2>
            <p className="mb-6" style={{ color: "#CFC6B2" }}>
              {email} 尚未綁定團購主代碼。請加官方 LINE @068udryk 申請，
              並提供這個 Google 帳號，德全開通後重新整理就能進來。
            </p>
            <Button onClick={() => logout()} className="rounded-full" style={{ backgroundColor: "#14332E", color: "#F3EAD8" }}>
              登出換帳號
            </Button>
          </section>
        ) : (
          <>
            {loadError ? <p className="text-sm text-red-400 mb-4">{loadError}</p> : null}
            <section className="rounded-2xl p-6 mb-6" style={{ backgroundColor: "#0F2A26", border: "1px solid rgba(201,168,106,0.35)" }}>
              <p className="text-sm mb-1" style={{ color: "#C9A86A" }}>
                {partner.name || code}（代碼 {code}）・{partner.status === "active" ? "啟用中" : "已暫停"}
              </p>
              <h2 className="text-lg font-bold mb-3">我的專屬連結</h2>
              <div className="flex flex-col md:flex-row gap-3">
                <input
                  readOnly
                  value={myLink}
                  className="flex-1 rounded-full px-4 py-3 text-sm"
                  style={{ backgroundColor: "#0B1F1C", color: "#F3EAD8", border: "1px solid rgba(243,234,216,0.25)" }}
                />
                <Button onClick={copyLink} className="rounded-full px-8 py-6 font-bold" style={{ backgroundColor: "#35B5AC", color: "#06231F" }}>
                  一鍵複製
                </Button>
              </div>
              <p className="text-sm mt-3" style={{ color: "#CFC6B2" }}>
                也可以連商品頁，例如 https://www.dequan-m.com/website-pricing/island?ref={code}。
                客人點連結後 30 天內下單都記在你名下。
              </p>
            </section>

            <section className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
              {[
                ["連結點擊", `${clickCount} 次`],
                ["帶來訂單", `${summary.orderCount} 筆（已付款 ${summary.paidCount}）`],
                ["待結算分潤", currencyFormatter.format(summary.unsettled)],
                ["可直接結算", currencyFormatter.format(summary.readyToSettle)],
                ["已結算分潤", currencyFormatter.format(summary.settled)],
              ].map(([label, value]) => (
                <div key={label} className="rounded-2xl p-5" style={{ backgroundColor: "#14332E" }}>
                  <p className="text-sm mb-2" style={{ color: "#C9A86A" }}>{label}</p>
                  <p className="text-xl font-bold">{value}</p>
                </div>
              ))}
            </section>
            <p className="text-sm mb-2" style={{ color: "#CFC6B2" }}>
              分潤範圍：網站架設、新聞稿。其他服務不參與分潤計劃。
            </p>
            <p className="text-sm mb-6" style={{ color: "#CFC6B2" }}>
              客人付款完成、商家確認收到匯款後，分潤直接結算匯給你。
            </p>

            <section className="rounded-2xl p-6 mb-6" style={{ backgroundColor: "#0F2A26", border: "1px solid rgba(201,168,106,0.35)" }}>
              <h2 className="text-lg font-bold mb-4">我的訂單</h2>
              {orders.length === 0 ? (
                <p style={{ color: "#CFC6B2" }}>還沒有訂單，分享你的專屬連結開始吧。</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm min-w-[680px]">
                    <thead>
                      <tr style={{ color: "#C9A86A" }}>
                        <th className="py-2 pr-4 font-medium">日期</th>
                        <th className="py-2 pr-4 font-medium">商品</th>
                        <th className="py-2 pr-4 font-medium">實付</th>
                        <th className="py-2 pr-4 font-medium">分潤 10%</th>
                        <th className="py-2 pr-4 font-medium">商家收到款項</th>
                        <th className="py-2 font-medium">狀態</th>
                      </tr>
                    </thead>
                    <tbody>
                      {orders.map((order) => (
                        <tr key={order.id} style={{ borderTop: "1px solid rgba(243,234,216,0.15)" }}>
                          <td className="py-2 pr-4">{formatDate(order.createdAt)}</td>
                          <td className="py-2 pr-4">
                            {(order.items || []).map((i) => `${i.title} × ${i.quantity}`).join("、") || "—"}
                          </td>
                          <td className="py-2 pr-4">{currencyFormatter.format(order.totalAmount || 0)}</td>
                          <td className="py-2 pr-4">{currencyFormatter.format(order.commissionAmount || 0)}</td>
                          <td className="py-2 pr-4">
                            {order.merchantReceived
                              ? `● 已收到${order.merchantReceivedAt ? `（${formatDate(order.merchantReceivedAt)}）` : ""}，將直接結算`
                              : "○ 未收到，收到後直接結算"}
                          </td>
                          <td className="py-2">
                            {statusText[order.status || "pending"] || order.status}
                            {paidStatuses.includes(order.status || "")
                              ? order.commissionStatus === "settled"
                                ? "・已結算"
                                : "・待結算"
                              : ""}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
              <p className="text-xs mt-4" style={{ color: "#9FB3AA" }}>
                未付款、取消、退款的訂單不算分潤。客人姓名電話地址不提供，保護客人個資。
              </p>
            </section>

            <section className="rounded-2xl p-6 mb-6" style={{ backgroundColor: "#0F2A26", border: "1px solid rgba(201,168,106,0.35)" }}>
              <h2 className="text-lg font-bold mb-4">結算紀錄</h2>
              {settlements.length === 0 ? (
                <p style={{ color: "#CFC6B2" }}>還沒有結算紀錄。</p>
              ) : (
                <ul className="space-y-2">
                  {settlements.map((s) => (
                    <li key={s.id} className="flex flex-wrap justify-between gap-2 text-sm" style={{ color: "#E8DFC9" }}>
                      <span>{formatDate(s.settledAt)}・訂單 {s.merchantTradeNo || s.id}</span>
                      <span className="font-bold">{currencyFormatter.format(s.amount || 0)}</span>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <section className="rounded-2xl p-6 mb-6" style={{ backgroundColor: "#0F2A26", border: "1px solid rgba(201,168,106,0.35)" }}>
              <h2 className="text-lg font-bold mb-1">匯款帳戶</h2>
              <p className="text-sm mb-4" style={{ color: "#CFC6B2" }}>只有你本人與德全管理員看得到。</p>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-4">
                {(
                  [
                    ["bankName", "銀行名稱"],
                    ["bankAccount", "帳號"],
                    ["accountName", "戶名"],
                  ] as const
                ).map(([key, label]) => (
                  <input
                    key={key}
                    value={bank[key]}
                    onChange={(e) => setBank((prev) => ({ ...prev, [key]: e.target.value }))}
                    placeholder={label}
                    className="rounded-full px-4 py-3 text-sm"
                    style={{ backgroundColor: "#0B1F1C", color: "#F3EAD8", border: "1px solid rgba(243,234,216,0.25)" }}
                  />
                ))}
              </div>
              <Button onClick={saveBank} disabled={savingBank} className="rounded-full px-8 py-6 font-bold" style={{ backgroundColor: "#35B5AC", color: "#06231F" }}>
                {savingBank ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
                儲存匯款帳戶
              </Button>
            </section>

            <Button onClick={() => logout()} className="rounded-full" style={{ backgroundColor: "#14332E", color: "#F3EAD8" }}>
              登出
            </Button>
          </>
        )}
      </main>
      <Footer />
    </div>
  );
}
