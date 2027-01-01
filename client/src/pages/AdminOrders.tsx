import { useEffect, useMemo, useState } from "react";
import { Link, useLocation } from "wouter";
import { collection, collectionGroup, deleteDoc, doc, getDoc, getDocs, setDoc, updateDoc } from "firebase/firestore";
import { Loader2, ShieldAlert } from "lucide-react";
import Header from "@/components/Header";
import CartDrawer from "@/components/CartDrawer";
import { useAuth } from "@/contexts/AuthContext";
import { db } from "@/lib/firebase";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

// 主要管理員：永遠有權限、不可移除，確保商家後台不會沒人能進。
const OWNER_ADMIN_EMAIL = "ginji7579@gmail.com";

interface OrderItem {
  id: string;
  title: string;
  quantity: number;
  unitPrice: number;
  subtotal: number;
}

interface PaymentInfo {
  paymentType?: string;
  bankCode?: string;
  vAccount?: string;
  paymentNo?: string;
  barcode1?: string;
  barcode2?: string;
  barcode3?: string;
  expireDate?: string;
  tradeAmt?: number;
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
  remark?: string;
  guest?: boolean;
  ip?: string;
  ref?: string;
  commissionRate?: number;
  commissionEligibleAmount?: number;
  commissionAmount?: number;
  commissionStatus?: string;
  merchantReceived?: boolean;
  merchantReceivedAt?: { toDate?: () => Date } | string;
  createdAt?: { toDate?: () => Date } | string;
  paymentDate?: string;
  paymentInfo?: PaymentInfo;
}

const currencyFormatter = new Intl.NumberFormat("zh-TW", {
  style: "currency",
  currency: "TWD",
  maximumFractionDigits: 0,
});

interface Partner {
  id: string;
  code?: string;
  name?: string;
  line?: string;
  email?: string;
  status?: string;
  bankName?: string;
  bankAccount?: string;
  accountName?: string;
  createdAt?: { toDate?: () => Date } | string;
}

interface CustomerCart {
  id: string;
  uid?: string;
  email?: string;
  displayName?: string;
  guest?: boolean;
  ip?: string;
  items?: OrderItem[];
  totalQuantity?: number;
  totalAmount?: number;
  updatedAt?: { toDate?: () => Date } | string;
}

const statusOptions = [
  { value: "pending", text: "待付款" },
  { value: "paid", text: "已付款" },
  { value: "processing", text: "處理中" },
  { value: "completed", text: "完成" },
  { value: "failed", text: "付款未完成" },
  { value: "cancelled", text: "已取消" },
  { value: "refunded", text: "已退款" },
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
  const [adminEmails, setAdminEmails] = useState<string[]>([]);
  const [adminPermissions, setAdminPermissions] = useState<Record<string, "view" | "edit">>({});
  const [myPermission, setMyPermission] = useState<"view" | "edit">("view");
  const [adminsLoading, setAdminsLoading] = useState(false);
  const [adminsError, setAdminsError] = useState("");
  const [newAdminEmail, setNewAdminEmail] = useState("");
  const [savingAdmin, setSavingAdmin] = useState(false);
  // null = 還在確認權限；true/false = 是否為管理員
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
  const [carts, setCarts] = useState<CustomerCart[]>([]);
  const [cartsLoading, setCartsLoading] = useState(false);
  const [cartsError, setCartsError] = useState("");
  const [partners, setPartners] = useState<Partner[]>([]);
  const [partnersError, setPartnersError] = useState("");
  const [newPartnerCode, setNewPartnerCode] = useState("");
  const [newPartnerName, setNewPartnerName] = useState("");
  const [newPartnerLine, setNewPartnerLine] = useState("");
  const [newPartnerEmail, setNewPartnerEmail] = useState("");
  const [newPartnerBankName, setNewPartnerBankName] = useState("");
  const [newPartnerBankAccount, setNewPartnerBankAccount] = useState("");
  const [savingPartner, setSavingPartner] = useState(false);
  const [editingPartnerCode, setEditingPartnerCode] = useState("");
  const [editPartnerName, setEditPartnerName] = useState("");
  const [editPartnerEmail, setEditPartnerEmail] = useState("");
  const [editPartnerLine, setEditPartnerLine] = useState("");
  const [editPartnerStatus, setEditPartnerStatus] = useState<"active" | "paused">("active");
  const [editPartnerBankName, setEditPartnerBankName] = useState("");
  const [editPartnerBankAccount, setEditPartnerBankAccount] = useState("");
  const [refFilter, setRefFilter] = useState("all");
  const [visitorDays, setVisitorDays] = useState<{ date: string; count: number }[]>([]);
  const [visitorsLoading, setVisitorsLoading] = useState(false);
  const [visitorsError, setVisitorsError] = useState("");
  const [visitorRange, setVisitorRange] = useState<7 | 30>(7);
  const [visitorSources, setVisitorSources] = useState<{ threads: number; dcard: number; facebook: number; instagram: number; line: number; google: number; direct: number }>({ threads: 0, dcard: 0, facebook: 0, instagram: 0, line: 0, google: 0, direct: 0 });

  // 舊的 server session（sessionUser）與 Firebase Google 登入（user）
  // Firebase（user）；商家後台兩種都要認，否則會被踢去登入頁再導到會員中心。
  const member = user ?? sessionUser;
  const memberEmail = (user?.email || sessionUser?.email || "").toLowerCase();

  // 權限判斷：主要管理員直接通過；其他人查 Firestore admins 名單
  // （文件 id = email 小寫），名單裡有才算管理員。
  useEffect(() => {
    if (loading) return;
    if (!memberEmail) {
      setIsAdmin(false);
      return;
    }
    if (memberEmail === OWNER_ADMIN_EMAIL) {
      setIsAdmin(true);
      setMyPermission("edit");
      return;
    }
    if (!user) {
      setIsAdmin(false);
      return;
    }
    let cancelled = false;
    setIsAdmin(null);
    getDoc(doc(db, "admins", memberEmail))
      .then((snap) => {
        if (!cancelled) {
          setIsAdmin(snap.exists());
          setMyPermission(snap.exists() && snap.data()?.permission === "edit" ? "edit" : "view");
        }
      })
      .catch(() => {
        if (!cancelled) setIsAdmin(false);
      });
    return () => {
      cancelled = true;
    };
  }, [loading, memberEmail, user]);

  const loadAdmins = async () => {
    setAdminsLoading(true);
    setAdminsError("");
    try {
      const snap = await getDocs(collection(db, "admins"));
      const permissions: Record<string, "view" | "edit"> = {};
      const list = snap.docs
        .map((d) => {
          const email = String(d.data()?.email || d.id).toLowerCase();
          permissions[email] = d.data()?.permission === "edit" ? "edit" : "view";
          return email;
        })
        .filter((email) => email && email !== OWNER_ADMIN_EMAIL)
        .sort();
      setAdminPermissions(permissions);
      setAdminEmails(Array.from(new Set(list)));
    } catch (error) {
      console.error("Load admins failed:", error);
      setAdminsError("管理員名單讀取失敗：Firestore 規則可能還沒發布新版，發布後重新整理即可。");
    } finally {
      setAdminsLoading(false);
    }
  };

  useEffect(() => {
    if (isAdmin && user) loadAdmins();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAdmin, user]);

  const isOwner = memberEmail === OWNER_ADMIN_EMAIL;
  const canEdit = isOwner || myPermission === "edit";

  const addAdmin = async () => {
    if (!isOwner) { toast.error("只有主要管理員可以更改權限"); return; }
    const email = newAdminEmail.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      toast.error("請輸入正確的 email");
      return;
    }
    if (email === OWNER_ADMIN_EMAIL || adminEmails.includes(email)) {
      toast.error("這個帳號已經是管理員了");
      return;
    }
    setSavingAdmin(true);
    try {
      await setDoc(doc(db, "admins", email), {
        email,
        permission: "view",
        addedBy: memberEmail,
        addedAt: new Date(),
      });
      setAdminPermissions((prev) => ({ ...prev, [email]: "view" }));
      setAdminEmails((prev) => [...prev, email].sort());
      setNewAdminEmail("");
      toast.success("已新增管理員，對方用這個 Gmail 登入就能進商家後台");
    } catch (error) {
      console.error("Add admin failed:", error);
      toast.error("新增失敗：Firestore 規則可能還沒發布新版");
    } finally {
      setSavingAdmin(false);
    }
  };

  const changeAdminPermission = async (email: string, permission: "view" | "edit") => {
    if (!isOwner) { toast.error("只有主要管理員可以更改權限"); return; }
    setSavingAdmin(true);
    try {
      await updateDoc(doc(db, "admins", email), { permission });
      setAdminPermissions((prev) => ({ ...prev, [email]: permission }));
      toast.success(permission === "edit" ? "已改為可編輯" : "已改為可檢視");
    } catch (error) {
      console.error("Change admin permission failed:", error);
      toast.error("權限更改失敗：Firestore 規則可能還沒發布新版");
    } finally { setSavingAdmin(false); }
  };

  const removeAdmin = async (email: string) => {
    if (!isOwner) { toast.error("只有主要管理員可以更改權限"); return; }
    if (email === OWNER_ADMIN_EMAIL) {
      toast.error("主要管理員不能移除");
      return;
    }
    if (email === memberEmail) {
      toast.error("不能移除自己，請由其他管理員移除");
      return;
    }
    if (!window.confirm(`確定要移除管理員 ${email} 嗎？移除後對方就進不了商家後台。`)) return;
    setSavingAdmin(true);
    try {
      await deleteDoc(doc(db, "admins", email));
      setAdminEmails((prev) => prev.filter((e) => e !== email));
      toast.success("已移除管理員");
    } catch (error) {
      console.error("Remove admin failed:", error);
      toast.error("移除失敗，請確認權限規則");
    } finally {
      setSavingAdmin(false);
    }
  };

  // 客人購物車：登入客人的購物車會同步到 Firestore carts，後台在這裡看。
  useEffect(() => {
    if (!isAdmin || !user) return;
    let cancelled = false;
    (async () => {
      setCartsLoading(true);
      setCartsError("");
      try {
        const snap = await getDocs(collection(db, "carts"));
        if (!cancelled) {
          const list = snap.docs
            .map((d) => ({ id: d.id, ...(d.data() as Omit<CustomerCart, "id">) }))
            // 自己的購物車也顯示，方便測試。
            .filter((c) => (c.items || []).length > 0);
          list.sort((a, b) => dateValue(b.updatedAt) - dateValue(a.updatedAt));
          setCarts(list);
        }
      } catch (error) {
        console.error("Load carts failed:", error);
        if (!cancelled) setCartsError("購物車讀取失敗：Firestore 規則可能還沒發布新版，發布後重新整理即可。");
      } finally {
        if (!cancelled) setCartsLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [isAdmin, user, memberEmail]);

  const loadPartners = async () => {
    try {
      const snap = await getDocs(collection(db, "partners"));
      const list = snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Partner, "id">) }));
      list.sort((a, b) => (a.code || a.id).localeCompare(b.code || b.id));
      setPartners(list);
      setPartnersError("");
    } catch (error) {
      console.error("Load partners failed:", error);
      setPartnersError("團購主名單讀取失敗：Firestore 規則可能還沒發布新版，發布後重新整理即可。");
    }
  };

  useEffect(() => {
    if (isAdmin && user) loadPartners();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAdmin, user]);

  const addPartner = async () => {
    if (!canEdit) { toast.error("你只有檢視權限，不能開團購主代碼"); return; }
    const code = newPartnerCode.trim();
    if (!/^[A-Za-z0-9_-]{2,32}$/.test(code)) {
      toast.error("代碼請用英文、數字、- 或 _，2 到 32 個字");
      return;
    }
    if (partners.some((x) => (x.code || x.id) === code)) {
      toast.error("這個代碼已經有人用了");
      return;
    }
    const partnerEmail = newPartnerEmail.trim().toLowerCase();
    if (partnerEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(partnerEmail)) {
      toast.error("團購主 Google 帳號 email 格式不正確");
      return;
    }
    setSavingPartner(true);
    try {
      await setDoc(doc(db, "partners", code), {
        code,
        name: newPartnerName.trim(),
        line: newPartnerLine.trim(),
        email: partnerEmail,
        bankName: newPartnerBankName.trim(),
        bankAccount: newPartnerBankAccount.trim(),
        status: "active",
        createdAt: new Date(),
      });
      await setDoc(doc(db, "partnerCodes", code), { code, active: true, updatedAt: new Date() });
      setNewPartnerCode(""); setNewPartnerName(""); setNewPartnerLine(""); setNewPartnerEmail("");
      setNewPartnerBankName(""); setNewPartnerBankAccount("");
      await loadPartners();
      toast.success(`代碼 ${code} 已開通，連結：https://www.dequan-m.com/?ref=${code}`);
    } catch (error) {
      console.error("Add partner failed:", error);
      toast.error("開通失敗：Firestore 規則可能還沒發布新版");
    } finally { setSavingPartner(false); }
  };

  const togglePartner = async (partner: Partner) => {
    if (!canEdit) { toast.error("你只有檢視權限，不能更改團購主"); return; }
    const code = partner.code || partner.id;
    const next = partner.status === "active" ? "paused" : "active";
    setSavingPartner(true);
    try {
      await updateDoc(doc(db, "partners", code), { status: next });
      await setDoc(doc(db, "partnerCodes", code), { code, active: next === "active", updatedAt: new Date() });
      await loadPartners();
      toast.success(next === "active" ? "已啟用" : "已暫停，之後的訂單不再計分潤");
    } catch (error) {
      console.error("Toggle partner failed:", error);
      toast.error("更改失敗：Firestore 規則可能還沒發布新版");
    } finally { setSavingPartner(false); }
  };

  const startEditPartner = (partner: Partner) => {
    const code = partner.code || partner.id;
    setEditingPartnerCode(code);
    setEditPartnerName(partner.name || "");
    setEditPartnerEmail(partner.email || "");
    setEditPartnerLine(partner.line || "");
    setEditPartnerStatus(partner.status === "active" ? "active" : "paused");
    setEditPartnerBankName(partner.bankName || "");
    setEditPartnerBankAccount(partner.bankAccount || "");
  };

  const saveEditPartner = async () => {
    if (!canEdit) { toast.error("你只有檢視權限，不能更改團購主"); return; }
    const code = editingPartnerCode;
    if (!code) return;
    const partnerEmail = editPartnerEmail.trim().toLowerCase();
    if (partnerEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(partnerEmail)) {
      toast.error("團購主 Google 帳號 email 格式不正確");
      return;
    }
    setSavingPartner(true);
    try {
      await updateDoc(doc(db, "partners", code), {
        name: editPartnerName.trim(),
        email: partnerEmail,
        line: editPartnerLine.trim(),
        bankName: editPartnerBankName.trim(),
        bankAccount: editPartnerBankAccount.trim(),
        status: editPartnerStatus,
        updatedAt: new Date(),
      });
      await setDoc(doc(db, "partnerCodes", code), { code, active: editPartnerStatus === "active", updatedAt: new Date() });
      setEditingPartnerCode("");
      await loadPartners();
      toast.success("團購主資料已更新");
    } catch (error) {
      console.error("Edit partner failed:", error);
      toast.error("編輯失敗：Firestore 規則可能還沒發布新版");
    } finally { setSavingPartner(false); }
  };

  const markMerchantReceived = async (order: Order) => {
    if (!canEdit) { toast.error("你只有檢視權限，不能標記收到款項"); return; }
    if (!order.uid) { toast.error("這筆訂單缺少會員資料，無法標記"); return; }
    setUpdatingId(order.id);
    const receivedAt = new Date();
    try {
      await updateDoc(doc(db, "users", order.uid, "orders", order.id), {
        merchantReceived: true,
        merchantReceivedAt: receivedAt,
        updatedAt: receivedAt,
      });
      setOrders((prev) => prev.map((o) => (o.id === order.id ? { ...o, merchantReceived: true, merchantReceivedAt: receivedAt.toISOString() } : o)));
      try {
        await updateDoc(doc(db, "partnerOrders", order.id), {
          merchantReceived: true,
          merchantReceivedAt: receivedAt,
          updatedAt: receivedAt,
        });
      } catch (e) { console.error("Ledger received sync failed:", e); }
      toast.success("已標記商家收到款項，可直接結算");
    } catch (error) {
      console.error("Mark received failed:", error);
      toast.error("標記失敗，請確認權限規則");
    } finally { setUpdatingId(""); }
  };

  const markCommissionSettled = async (order: Order) => {
    if (!canEdit) { toast.error("你只有檢視權限，不能標記結算"); return; }
    if (!order.uid) { toast.error("這筆訂單缺少會員資料，無法標記"); return; }
    setUpdatingId(order.id);
    try {
      await updateDoc(doc(db, "users", order.uid, "orders", order.id), {
        commissionStatus: "settled",
        updatedAt: new Date(),
      });
      setOrders((prev) => prev.map((o) => (o.id === order.id ? { ...o, commissionStatus: "settled" } : o)));
      try {
        await updateDoc(doc(db, "partnerOrders", order.id), { commissionStatus: "settled", updatedAt: new Date() });
        await setDoc(doc(db, "partnerSettlements", order.id), {
          ref: order.ref || "",
          merchantTradeNo: order.merchantTradeNo || order.id,
          amount: order.commissionAmount || 0,
          settledAt: new Date(),
        });
      } catch (e) { console.error("Settlement record failed:", e); }
      toast.success("已標記結算");
    } catch (error) {
      console.error("Mark settled failed:", error);
      toast.error("標記失敗，請確認權限規則");
    } finally { setUpdatingId(""); }
  };

  useEffect(() => {
    if (!loading && !member) setLocation("/login?next=/admin");
  }, [loading, member, setLocation]);

  useEffect(() => {
    if (!isAdmin) return;
    if (!user) {
      // 已用舊 session 商家帳號登入，但 Firestore 訂單需 Firebase Google
      // 登入才讀得到；先顯示商家後台並說明，不要跳去會員中心。
      setOrdersLoading(false);
      setOrdersError("你已用商家帳號登入。訂單要用 Google 重新登入才看得到，請登出後用管理員的 Google 帳號登入再開商家後台。");
      return;
    }
    let cancelled = false;
    (async () => {
      setOrdersLoading(true);
      setOrdersError("");
      try {
        let orderDocs: any[] = [];
        try {
          const snap = await getDocs(collectionGroup(db, "orders"));
          orderDocs = snap.docs;
        } catch (groupError) {
          // collectionGroup 被規則擋時，改逐一讀 users/{uid}/orders（不需索引）
          console.error("collectionGroup orders failed, fallback per-user:", groupError);
          const usersSnap = await getDocs(collection(db, "users"));
          const perUser = await Promise.allSettled(
            usersSnap.docs.map((u) => getDocs(collection(db, "users", u.id, "orders")))
          );
          orderDocs = perUser.flatMap((r) => (r.status === "fulfilled" ? r.value.docs : []));
          if (orderDocs.length === 0 && perUser.every((r) => r.status === "rejected")) throw groupError;
        }
        // 取號資訊（ATM/超商）可能存在 paymentInfos，讀不到不擋訂單列表
        const paymentInfoMap = new Map<string, PaymentInfo>();
        try {
          const infoSnap = await getDocs(collection(db, "paymentInfos"));
          infoSnap.docs.forEach((d) => paymentInfoMap.set(d.id, d.data() as PaymentInfo));
        } catch (e) { console.error("Load payment infos failed:", e); }
        if (!cancelled) {
          const list = orderDocs.map((d) => {
            const order = { id: d.id, ...(d.data() as Omit<Order, "id">) };
            if (!order.paymentInfo && paymentInfoMap.has(order.id)) order.paymentInfo = paymentInfoMap.get(order.id);
            return order;
          });
          list.sort((a, b) => dateValue(b.createdAt) - dateValue(a.createdAt));
          setOrders(list);
          const today = new Date().toISOString().slice(0, 10);
          if (localStorage.getItem("dequan-last-backup") !== today) {
            setTimeout(() => downloadBackup(list), 800);
          }
        }
      } catch (error) {
        console.error("Load all orders failed:", error);
        if (!cancelled) setOrdersError(`訂單讀取失敗（${(error as any)?.code || "unknown"}），請確認 Firestore 規則已部署，或稍後再試。`);
      } finally {
        if (!cancelled) setOrdersLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [isAdmin, user]);


  // 每日訪客：讀最近 30 天（台灣日期）每天的訪客數，只有管理員看得到。
  useEffect(() => {
    if (!isAdmin || !user) return;
    let cancelled = false;
    (async () => {
      setVisitorsLoading(true);
      setVisitorsError("");
      try {
        const fmt = new Intl.DateTimeFormat("en-CA", {
          timeZone: "Asia/Taipei",
          year: "numeric",
          month: "2-digit",
          day: "2-digit",
        });
        const dates = Array.from({ length: 30 }, (_, i) =>
          fmt.format(new Date(Date.now() - (29 - i) * 24 * 60 * 60 * 1000))
        );
        // 逐日讀訪客文件計數（與 Firestore 規則 allow get/list 完全對齊，
        // 不用 aggregation count，避免規則判讀差異造成讀取失敗）。
        const settled = await Promise.allSettled(
          dates.map((date) => getDocs(collection(db, "dailyVisitors", date, "visitors")))
        );
        if (settled.every((r) => r.status === "rejected")) {
          throw (settled[0] as PromiseRejectedResult).reason;
        }
        const snaps = settled.map((r) => (r.status === "fulfilled" ? r.value : null));
        const counts = snaps.map((snap, i) => ({ date: dates[i], count: snap ? snap.size : 0 }));
        // 今天來源：讀今天訪客文件的 source 分類，舊紀錄沒有來源歸直接／其他。
        const todaySnap = snaps[snaps.length - 1];
        const sources = { threads: 0, dcard: 0, facebook: 0, instagram: 0, line: 0, google: 0, direct: 0 };
        todaySnap?.forEach((d) => {
          const src = d.data()?.source;
          if (src === "threads" || src === "dcard" || src === "facebook" || src === "instagram" || src === "line" || src === "google") sources[src] += 1;
          else sources.direct += 1;
        });
        if (!cancelled) {
          setVisitorDays(counts);
          setVisitorSources(sources);
        }
      } catch (error) {
        console.error("Load visitor counts failed:", error);
        if (!cancelled) setVisitorsError(`訪客數讀取失敗（${(error as any)?.code || "unknown"}），請重新整理；若還是不行，Firestore 規則需重新發布 repo 最新版。`);
      } finally {
        if (!cancelled) setVisitorsLoading(false);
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

  const deleteOrder = async (order: Order) => {
    if (!canEdit) { toast.error("你只有檢視權限，不能刪除訂單"); return; }
    if (!order.uid) { toast.error("這筆訂單缺少會員資料，無法刪除"); return; }
    if (!window.confirm(`確定刪除訂單 ${order.merchantTradeNo || order.id}？刪除後無法復原。`)) return;
    setUpdatingId(order.id);
    try {
      await deleteDoc(doc(db, "users", order.uid, "orders", order.id));
      try { await deleteDoc(doc(db, "paymentInfos", order.id)); } catch {}
      setOrders((prev) => prev.filter((o) => o.id !== order.id));
      toast.success("訂單已刪除");
    } catch (error) {
      console.error("Delete order failed:", error);
      toast.error("刪除失敗：Firestore 規則可能還沒發布新版");
    } finally { setUpdatingId(""); }
  };

  const changeStatus = async (order: Order, status: string) => {
    if (!canEdit) { toast.error("你只有檢視權限，不能更改訂單"); return; }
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
      if (order.ref) {
        try {
          await updateDoc(doc(db, "partnerOrders", order.id), { status, updatedAt: new Date() });
        } catch (e) { console.error("Ledger status sync failed:", e); }
      }
      toast.success("訂單狀態已更新");
    } catch (error) {
      console.error("Update order failed:", error);
      toast.error("更新失敗，請確認權限規則");
    } finally {
      setUpdatingId("");
    }
  };

  if (loading || !member || isAdmin === null) {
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

  // 團購主分潤報表：只算已付款/處理中/完成且分潤未結算的訂單；
  // 未付款、取消、退款不算，代碼未開通（unverified）分潤為 0 待人工確認。
  const paidStatuses = ["paid", "processing", "completed"];
  const refOrders = orders.filter((o) => o.ref);
  const commissionRows = partners.map((partner) => {
    const code = partner.code || partner.id;
    const mine = refOrders.filter((o) => o.ref === code);
    const payable = mine.filter((o) => paidStatuses.includes(o.status || ""));
    const unsettled = payable.filter((o) => o.commissionStatus === "unsettled");
    return {
      partner,
      code,
      orderCount: mine.length,
      paidAmount: payable.reduce((s, o) => s + (o.commissionEligibleAmount || 0), 0),
      unsettledCommission: unsettled.reduce((s, o) => s + (o.commissionAmount || 0), 0),
      readyCommission: unsettled.filter((o) => o.merchantReceived).reduce((s, o) => s + (o.commissionAmount || 0), 0),
      waitingCommission: unsettled.filter((o) => !o.merchantReceived).reduce((s, o) => s + (o.commissionAmount || 0), 0),
      settledCommission: payable
        .filter((o) => o.commissionStatus === "settled")
        .reduce((s, o) => s + (o.commissionAmount || 0), 0),
    };
  });
  const unknownRefOrders = refOrders.filter(
    (o) => !partners.some((x) => (x.code || x.id) === o.ref)
  );
  const visibleRefOrders = refFilter === "all" ? refOrders : refOrders.filter((o) => o.ref === refFilter);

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

        <section className="bg-[#0F2A26] rounded-xl border border-[#14332E] p-6 mb-6 text-[#F3EAD8]">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <h2 className="text-lg font-bold">每日訪客</h2>
            <div className="flex gap-2">
              {([7, 30] as const).map((range) => (
                <button
                  key={range}
                  onClick={() => setVisitorRange(range)}
                  className={`rounded-full px-4 py-1.5 text-sm font-medium ${
                    visitorRange === range
                      ? "bg-[#C9A86A] text-[#0F2A26]"
                      : "border border-[#C9A86A] text-[#C9A86A]"
                  }`}
                >
                  最近 {range} 天
                </button>
              ))}
            </div>
          </div>
          {visitorsLoading ? (
            <p className="text-sm text-[#F3EAD8]/70">訪客數載入中…</p>
          ) : visitorsError ? (
            <p className="text-sm text-red-300">{visitorsError}</p>
          ) : (
            <>
              <div className="grid grid-cols-3 gap-3 mb-6 text-center">
                <div>
                  <p className="text-4xl font-bold text-[#C9A86A]">
                    {visitorDays.length ? visitorDays[visitorDays.length - 1].count : 0}
                  </p>
                  <p className="text-xs text-[#F3EAD8]/70 mt-1">今天訪客</p>
                </div>
                <div>
                  <p className="text-2xl font-bold">
                    {visitorDays.length
                      ? Math.round(visitorDays.slice(-7).reduce((sum, d) => sum + d.count, 0) / 7)
                      : 0}
                  </p>
                  <p className="text-xs text-[#F3EAD8]/70 mt-1">最近 7 天平均</p>
                </div>
                <div>
                  <p className="text-2xl font-bold">
                    {visitorDays.reduce((sum, d) => sum + d.count, 0)}
                  </p>
                  <p className="text-xs text-[#F3EAD8]/70 mt-1">最近 30 天總人次</p>
                </div>
              </div>
              <div className="flex items-end gap-1 h-32">
                {visitorDays.slice(-visitorRange).map((day, index, arr) => {
                  const max = Math.max(1, ...arr.map((d) => d.count));
                  const isToday = index === arr.length - 1;
                  return (
                    <div key={day.date} className="flex-1 flex flex-col items-center justify-end h-full min-w-0">
                      <span className="text-[10px] text-[#F3EAD8]/80 mb-1">{day.count}</span>
                      <div
                        className={`w-full rounded-t ${isToday ? "bg-[#C9A86A]" : "bg-[#35B5AC]/70"}`}
                        style={{ height: `${Math.max(3, (day.count / max) * 78)}%` }}
                        title={`${day.date}：${day.count} 人`}
                      />
                      <span className="text-[10px] text-[#F3EAD8]/60 mt-1 whitespace-nowrap">
                        {visitorRange === 7 || index % 5 === 0 || isToday
                          ? `${Number(day.date.slice(5, 7))}/${Number(day.date.slice(8, 10))}`
                          : ""}
                      </span>
                    </div>
                  );
                })}
              </div>
              <div className="mt-6">
                <p className="text-sm font-bold mb-3">今天來源</p>
                <div className="space-y-3">
                  {([
                    ["Threads 脆", visitorSources.threads],
                    ["Dcard 低卡", visitorSources.dcard],
                    ["Facebook 臉書", visitorSources.facebook],
                    ["Instagram IG", visitorSources.instagram],
                    ["LINE 賴", visitorSources.line],
                    ["Google 搜尋", visitorSources.google],
                    ["直接輸入／其他", visitorSources.direct],
                  ] as const).map(([label, count]) => {
                    const max = Math.max(1, visitorSources.threads, visitorSources.dcard, visitorSources.facebook, visitorSources.instagram, visitorSources.line, visitorSources.google, visitorSources.direct);
                    return (
                      <div key={label} className="flex items-center gap-3">
                        <span className="w-32 sm:w-40 shrink-0 text-sm">{label}</span>
                        <div className="flex-1 min-w-0">
                          <div className="h-5 rounded-full bg-[#C9A86A]" style={{ width: `${Math.max(count ? 8 : 0, (count / max) * 100)}%` }} />
                        </div>
                        <span className="w-8 shrink-0 text-sm">{count}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
              <p className="text-xs text-[#F3EAD8]/60 mt-4">
                同一人同一天只算 1 人，管理員登入看網站不算。來源從這個功能上線後開始記，之前的歸直接輸入／其他。
              </p>
            </>
          )}
        </section>

        <section className="bg-white rounded-xl border border-[#E8E6E1] p-6 mb-6">
          <h2 className="text-lg font-bold text-[#2C3E50] mb-1">管理員帳號</h2>
          <p className="text-sm text-gray-500 mb-4">
            只有主要管理員可以編輯與更改權限；其他管理員預設可檢視（看得到全部客人完整資料）。主要管理員可把個別管理員改為可編輯。團購主不要加在這裡，團購主在下方「團購主分潤」區塊開通。
          </p>
          <ul className="space-y-2 mb-4">
            <li className="flex flex-wrap items-center justify-between gap-2 border border-[#EFECE4] rounded-lg px-4 py-3">
              <span className="text-sm font-medium text-[#2C3E50]">{OWNER_ADMIN_EMAIL}</span>
              <span className="text-xs text-[#2B8A8A] font-medium">主要管理員・可編輯（不可移除）</span>
            </li>
            {adminEmails.map((email) => (
              <li key={email} className="flex flex-wrap items-center justify-between gap-2 border border-[#EFECE4] rounded-lg px-4 py-3">
                <span className="text-sm font-medium text-[#2C3E50]">{email}</span>
                <span className="flex items-center gap-3">
                  <span className="text-xs text-[#2B8A8A] font-medium">{adminPermissions[email] === "edit" ? "可編輯" : "可檢視"}{email === memberEmail ? "（你）" : ""}</span>
                  {isOwner ? (
                    <>
                      <select
                        value={adminPermissions[email] || "view"}
                        disabled={savingAdmin}
                        onChange={(e) => changeAdminPermission(email, e.target.value as "view" | "edit")}
                        className="border border-[#E8E6E1] rounded-full px-2 py-1 text-xs text-[#2C3E50] bg-white"
                      >
                        <option value="view">可檢視</option>
                        <option value="edit">可編輯</option>
                      </select>
                      <button
                        onClick={() => removeAdmin(email)}
                        disabled={savingAdmin}
                        className="text-xs text-red-500 hover:text-red-600 disabled:text-gray-300 font-medium"
                      >
                        移除
                      </button>
                    </>
                  ) : null}
                </span>
              </li>
            ))}
          </ul>
          {adminsLoading ? (
            <p className="text-sm text-gray-400 mb-4">管理員名單載入中…</p>
          ) : adminsError ? (
            <p className="text-sm text-red-500 mb-4">{adminsError}</p>
          ) : null}
          {isOwner ? (
          <div className="flex flex-wrap gap-2">
            <input
              type="email"
              value={newAdminEmail}
              onChange={(e) => setNewAdminEmail(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") addAdmin();
              }}
              placeholder="輸入要新增的管理員 Gmail"
              className="flex-1 min-w-[220px] border border-[#E8E6E1] rounded-full px-4 py-2 text-sm text-[#2C3E50] bg-white"
            />
            <Button onClick={addAdmin} disabled={savingAdmin} className="bg-[#2B8A8A] hover:bg-[#247777] rounded-full">
              新增管理員
            </Button>
          </div>
          ) : (
            <p className="text-sm text-gray-500">你的權限：{canEdit ? "可編輯" : "可檢視"}。權限只能由主要管理員更改。</p>
          )}
        </section>


        <section className="bg-white rounded-xl border border-[#E8E6E1] p-6 mb-6">
          <h2 className="text-lg font-bold text-[#2C3E50] mb-1">客人購物車</h2>
          <p className="text-sm text-gray-500 mb-4">
            客人放進購物車、還沒結帳的東西會出現在這裡，沒登入的訪客會顯示 IP。
          </p>
          {cartsLoading ? (
            <p className="text-sm text-gray-400">購物車載入中…</p>
          ) : cartsError ? (
            <p className="text-sm text-red-500">{cartsError}</p>
          ) : carts.length === 0 ? (
            <p className="text-sm text-gray-500">目前沒有客人放購物車</p>
          ) : (
            <div className="space-y-4">
              {carts.map((cart) => (
                <article key={cart.id} className="border border-[#EFECE4] rounded-lg px-4 py-3">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-medium text-[#2C3E50]">
                        {cart.guest
                          ? `訪客${cart.ip ? `（IP ${cart.ip}）` : ""}`
                          : cart.displayName
                            ? `${cart.displayName}（${cart.email || "無 email"}）`
                            : cart.email || "無 email"}
                        {!cart.guest && cart.ip ? <span className="text-xs text-gray-400">・IP {cart.ip}</span> : null}
                      </p>
                      <p className="text-xs text-gray-400 mt-1">最後更新 {formatDate(cart.updatedAt)}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <p className="text-sm font-bold text-[#2C3E50]">
                        共 {cart.totalQuantity || 0} 項・{currencyFormatter.format(cart.totalAmount || 0)}
                      </p>
                      {canEdit ? (
                      <button
                        type="button"
                        onClick={async () => {
                          if (!window.confirm("確定刪除這筆購物車紀錄？")) return;
                          try {
                            await deleteDoc(doc(db, "carts", cart.id));
                            setCarts((prev) => prev.filter((c) => c.id !== cart.id));
                            toast.success("購物車紀錄已刪除");
                          } catch (error) {
                            console.error("Delete cart failed:", error);
                            toast.error("刪除失敗，請再試一次");
                          }
                        }}
                        className="text-sm text-red-500 border border-red-200 rounded-lg px-3 py-1 hover:bg-red-50"
                      >
                        刪除
                      </button>
                      ) : null}
                    </div>
                  </div>
                  <ul className="mt-2 space-y-1">
                    {(cart.items || []).map((item, index) => (
                      <li key={`${item.id}-${index}`} className="flex flex-wrap justify-between gap-2 text-sm text-gray-600">
                        <span>{item.title} × {item.quantity}</span>
                        <span>{item.unitPrice ? currencyFormatter.format(item.subtotal || item.unitPrice * item.quantity) : "詢價"}</span>
                      </li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>
          )}
        </section>

        <section className="bg-white rounded-xl border border-[#E8E6E1] p-6 mb-6">
          <h2 className="text-lg font-bold text-[#2C3E50] mb-1">團購主分潤（10%）</h2>
          <p className="text-sm text-gray-500 mb-4">
            團購主加官方 LINE 申請、你確認後在這裡開代碼，專屬連結就是 dequan-m.com/?ref=代碼。
            客人點連結後 30 天內下單自動記在團購主名下；客人付款完成、你確認收到匯款後，在下方訂單按「標記已收到款項」，分潤直接結算、匯完按「標記已結算」。
            分潤範圍：網站架設、新聞稿。其他服務不參與分潤計劃。未付款、取消、退款不算分潤。開通團購主給分潤後台（/partner/admin）看自己遮罩資料；管理員權限另外在上方「管理員帳號」管理。
          </p>
          {partnersError ? <p className="text-sm text-red-500 mb-4">{partnersError}</p> : null}
          {commissionRows.length === 0 ? (
            <p className="text-sm text-gray-500 mb-4">目前還沒有團購主，在下方開第一個代碼。</p>
          ) : (
            <div className="space-y-3 mb-4">
              {commissionRows.map(({ partner, code, orderCount, paidAmount, unsettledCommission, readyCommission, waitingCommission, settledCommission }) => (
                <article key={code} className="border border-[#EFECE4] rounded-lg px-4 py-3">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-medium text-[#2C3E50]">
                        {partner.name || code}（代碼 {code}）{partner.line ? `・LINE ${partner.line}` : ""}{partner.email ? `・後台帳號 ${partner.email}` : "・尚未綁後台帳號"}
                        <span className="text-xs text-[#2B8A8A] font-medium">　{partner.status === "active" ? "啟用中" : "已暫停"}</span>
                      </p>
                      <p className="text-xs text-gray-400 mt-1">專屬連結 https://www.dequan-m.com/?ref={code}</p>
                      <p className="text-sm text-[#B08D3E] mt-1 break-all">銀行：{partner.bankName || partner.bankAccount ? `${partner.bankName || ""}${partner.bankName && partner.bankAccount ? "・帳號 " : ""}${partner.bankAccount || ""}` : "尚未填寫"}</p>
                      <p className="text-sm text-gray-600 mt-1">
                        帶來 {orderCount} 筆訂單・已付款參加金額 {currencyFormatter.format(paidAmount)}
                        ・未結算分潤 <span className="font-bold text-[#2C3E50]">{currencyFormatter.format(unsettledCommission)}</span>
                        （可直接結算 {currencyFormatter.format(readyCommission)}・等待商家收到款項 {currencyFormatter.format(waitingCommission)}）
                        ・已結算 {currencyFormatter.format(settledCommission)}
                      </p>
                    </div>
                    {canEdit ? (
                      <div className="flex gap-2">
                        <button
                          type="button"
                          disabled={savingPartner}
                          onClick={() => startEditPartner(partner)}
                          className="text-xs text-[#2B8A8A] border border-[#BFE3E0] rounded-lg px-3 py-1 hover:bg-[#E6F2F2] disabled:text-gray-300"
                        >
                          編輯
                        </button>
                        <button
                          type="button"
                          disabled={savingPartner}
                          onClick={() => togglePartner(partner)}
                          className="text-xs text-[#2B8A8A] border border-[#BFE3E0] rounded-lg px-3 py-1 hover:bg-[#E6F2F2] disabled:text-gray-300"
                        >
                          {partner.status === "active" ? "暫停" : "啟用"}
                        </button>
                      </div>
                    ) : null}
                  </div>
                  {canEdit && editingPartnerCode === code ? (
                    <div className="flex flex-wrap gap-2 mt-3">
                      <input value={editPartnerName} onChange={(e) => setEditPartnerName(e.target.value)} placeholder="團購主姓名" className="flex-1 min-w-[140px] border border-[#E8E6E1] rounded-full px-4 py-2 text-sm text-[#2C3E50] bg-white" />
                      <input value={editPartnerEmail} onChange={(e) => setEditPartnerEmail(e.target.value)} placeholder="團購主 Google 帳號 email（登入分潤後台用）" className="flex-1 min-w-[220px] border border-[#E8E6E1] rounded-full px-4 py-2 text-sm text-[#2C3E50] bg-white" />
                      <input value={editPartnerLine} onChange={(e) => setEditPartnerLine(e.target.value)} placeholder="LINE ID" className="flex-1 min-w-[140px] border border-[#E8E6E1] rounded-full px-4 py-2 text-sm text-[#2C3E50] bg-white" />
                      <input value={editPartnerBankName} onChange={(e) => setEditPartnerBankName(e.target.value)} placeholder="銀行名稱／代碼，例：玉山銀行 808" className="flex-1 min-w-[180px] border border-[#E8E6E1] rounded-full px-4 py-2 text-sm text-[#2C3E50] bg-white" />
                      <input value={editPartnerBankAccount} onChange={(e) => setEditPartnerBankAccount(e.target.value)} placeholder="銀行帳號" inputMode="numeric" className="flex-1 min-w-[180px] border border-[#E8E6E1] rounded-full px-4 py-2 text-sm text-[#2C3E50] bg-white" />
                      <select value={editPartnerStatus} onChange={(e) => setEditPartnerStatus(e.target.value as "active" | "paused")} className="border border-[#E8E6E1] rounded-full px-3 py-2 text-sm text-[#2C3E50] bg-white">
                        <option value="active">啟用中</option>
                        <option value="paused">已暫停</option>
                      </select>
                      <Button onClick={saveEditPartner} disabled={savingPartner} className="bg-[#2B8A8A] hover:bg-[#247777] rounded-full">儲存</Button>
                      <button type="button" onClick={() => setEditingPartnerCode("")} className="text-xs text-gray-500 border border-[#E8E6E1] rounded-full px-4 py-2 hover:bg-gray-50">取消</button>
                    </div>
                  ) : null}
                </article>
              ))}
            </div>
          )}
          {unknownRefOrders.length > 0 ? (
            <p className="text-sm text-amber-600 mb-4">
              有 {unknownRefOrders.length} 筆訂單帶了未開通的代碼（分潤記 0），請確認是不是團購主打錯代碼，確認後開通代碼並人工處理。
            </p>
          ) : null}
          {canEdit ? (
            <div className="flex flex-wrap gap-2 mb-4">
              <input
                value={newPartnerCode}
                onChange={(e) => setNewPartnerCode(e.target.value)}
                placeholder="代碼（英文數字，如 mei01）"
                className="flex-1 min-w-[180px] border border-[#E8E6E1] rounded-full px-4 py-2 text-sm text-[#2C3E50] bg-white"
              />
              <input
                value={newPartnerName}
                onChange={(e) => setNewPartnerName(e.target.value)}
                placeholder="團購主姓名"
                className="flex-1 min-w-[140px] border border-[#E8E6E1] rounded-full px-4 py-2 text-sm text-[#2C3E50] bg-white"
              />
              <input
                value={newPartnerEmail}
                onChange={(e) => setNewPartnerEmail(e.target.value)}
                placeholder="團購主 Google 帳號 email（登入分潤後台用）"
                className="flex-1 min-w-[220px] border border-[#E8E6E1] rounded-full px-4 py-2 text-sm text-[#2C3E50] bg-white"
              />
              <input
                value={newPartnerLine}
                onChange={(e) => setNewPartnerLine(e.target.value)}
                placeholder="LINE ID"
                className="flex-1 min-w-[140px] border border-[#E8E6E1] rounded-full px-4 py-2 text-sm text-[#2C3E50] bg-white"
              />
              <input
                value={newPartnerBankName}
                onChange={(e) => setNewPartnerBankName(e.target.value)}
                placeholder="銀行名稱／代碼，例：玉山銀行 808"
                className="flex-1 min-w-[180px] border border-[#E8E6E1] rounded-full px-4 py-2 text-sm text-[#2C3E50] bg-white"
              />
              <input
                value={newPartnerBankAccount}
                onChange={(e) => setNewPartnerBankAccount(e.target.value)}
                placeholder="銀行帳號"
                inputMode="numeric"
                className="flex-1 min-w-[180px] border border-[#E8E6E1] rounded-full px-4 py-2 text-sm text-[#2C3E50] bg-white"
              />
              <Button onClick={addPartner} disabled={savingPartner} className="bg-[#2B8A8A] hover:bg-[#247777] rounded-full">
                開通代碼
              </Button>
            </div>
          ) : null}
          <div className="flex flex-wrap items-center gap-2 mb-3">
            <span className="text-sm text-gray-500">分潤訂單篩選</span>
            <select
              value={refFilter}
              onChange={(e) => setRefFilter(e.target.value)}
              className="border border-[#E8E6E1] rounded-full px-3 py-1 text-sm text-[#2C3E50] bg-white"
            >
              <option value="all">全部團購主</option>
              {partners.map((x) => {
                const code = x.code || x.id;
                return <option key={code} value={code}>{x.name || code}（{code}）</option>;
              })}
            </select>
          </div>
          {visibleRefOrders.length === 0 ? (
            <p className="text-sm text-gray-500">目前沒有團購主帶來的訂單</p>
          ) : (
            <ul className="space-y-2">
              {visibleRefOrders.map((order) => (
                <li key={order.id} className="flex flex-wrap items-center justify-between gap-2 border border-[#EFECE4] rounded-lg px-4 py-3 text-sm text-gray-600">
                  <span>
                    {order.merchantTradeNo || order.id}・團購主 {order.ref}・
                    {statusOptions.find((s) => s.value === (order.status || "pending"))?.text || order.status}
                    ・參加金額 {currencyFormatter.format(order.commissionEligibleAmount || 0)}
                    ・分潤 {currencyFormatter.format(order.commissionAmount || 0)}
                    ・{order.commissionStatus === "settled" ? "已結算" : order.commissionStatus === "unverified" ? "代碼未開通" : "未結算"}
                    ・商家收到款項：{order.merchantReceived ? `● 已收到${order.merchantReceivedAt ? `（${formatDate(order.merchantReceivedAt)}）` : ""}` : "○ 未收到"}
                  </span>
                  <span className="flex flex-wrap gap-2">
                  {canEdit && !order.merchantReceived && order.commissionStatus === "unsettled" ? (
                    <button
                      type="button"
                      disabled={updatingId === order.id}
                      onClick={() => markMerchantReceived(order)}
                      className="text-xs text-[#2B8A8A] border border-[#BFE3E0] rounded-lg px-3 py-1 hover:bg-[#E6F2F2] disabled:text-gray-300"
                    >
                      標記已收到款項
                    </button>
                  ) : null}
                  {canEdit && order.commissionStatus === "unsettled" && paidStatuses.includes(order.status || "") ? (
                    <button
                      type="button"
                      disabled={updatingId === order.id}
                      onClick={() => markCommissionSettled(order)}
                      className="text-xs text-[#2B8A8A] border border-[#BFE3E0] rounded-lg px-3 py-1 hover:bg-[#E6F2F2] disabled:text-gray-300"
                    >
                      標記已結算
                    </button>
                  ) : null}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>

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
                      客人：{order.recipientName || "—"}（{order.email || (order.guest ? "訪客" : "無 email")}）
                      {order.ip ? `・IP ${order.ip}` : ""}
                      {order.recipientPhone ? `・${order.recipientPhone}` : ""}
                    </p>
                    {order.recipientAddress ? (
                      <p className="text-xs text-gray-400 mt-1">{order.recipientAddress}</p>
                    ) : null}
                    {order.remark ? (
                      <p className="text-sm text-gray-600 mt-1">備註：{order.remark}</p>
                    ) : null}
                    {order.ref ? (
                      <p className="text-sm text-gray-600 mt-1">
                        來源團購主：{order.ref}・應分潤 {currencyFormatter.format(order.commissionAmount || 0)}
                        （{order.commissionStatus === "settled" ? "已結算" : order.commissionStatus === "unverified" ? "代碼未開通" : "未結算"}）
                        ・商家收到款項：{order.merchantReceived ? "● 已收到" : "○ 未收到"}
                      </p>
                    ) : null}
                    {order.paymentInfo ? (
                      <p className="text-sm text-gray-600 mt-1">
                        取號：{order.paymentInfo.paymentType || "—"}
                        {order.paymentInfo.bankCode ? `・銀行 ${order.paymentInfo.bankCode}` : ""}
                        {order.paymentInfo.vAccount ? `・虛擬帳號 ${order.paymentInfo.vAccount}` : ""}
                        {order.paymentInfo.paymentNo ? `・超商代碼 ${order.paymentInfo.paymentNo}` : ""}
                        {[order.paymentInfo.barcode1, order.paymentInfo.barcode2, order.paymentInfo.barcode3].filter(Boolean).length
                          ? `・條碼 ${[order.paymentInfo.barcode1, order.paymentInfo.barcode2, order.paymentInfo.barcode3].filter(Boolean).join(" / ")}`
                          : ""}
                        {order.paymentInfo.expireDate ? `・期限 ${order.paymentInfo.expireDate}` : ""}
                      </p>
                    ) : null}
                  </div>
                  <label className="text-sm text-gray-500">
                    處理狀態
                    <select
                      value={order.status || "pending"}
                      disabled={!canEdit || updatingId === order.id}
                      onChange={(e) => changeStatus(order, e.target.value)}
                      className="ml-2 border border-[#E8E6E1] rounded-full px-3 py-2 text-sm font-medium text-[#2C3E50] bg-white"
                    >
                      {statusOptions.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.text}
                        </option>
                      ))}
                    </select>
                    {canEdit ? (
                      <button
                        type="button"
                        onClick={() => deleteOrder(order)}
                        disabled={updatingId === order.id}
                        className="ml-2 text-sm text-red-500 border border-red-200 rounded-lg px-3 py-1 hover:bg-red-50 disabled:text-gray-300"
                      >
                        刪除訂單
                      </button>
                    ) : null}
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
