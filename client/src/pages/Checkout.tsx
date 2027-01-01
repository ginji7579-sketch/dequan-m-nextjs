import { useEffect, useRef, useState } from "react";
import { useLocation } from "wouter";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { useCart, getGuestId } from "@/contexts/CartContext";
import { useAuth } from "@/contexts/AuthContext";
import { auth } from "@/lib/firebase";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { services } from "@/data/services";
import { getStoredRef } from "@/lib/ref";

const currencyFormatter = new Intl.NumberFormat("zh-TW", {
  style: "currency",
  currency: "TWD",
  maximumFractionDigits: 0,
});

export default function Checkout() {
  const { items, fixedSubtotal, addItem } = useCart();
  const { user, loading } = useAuth();
  const [, setLocation] = useLocation();
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    address: "",
    remark: "",
  });
  const [discountCode, setDiscountCode] = useState("");
  // 防重複送出：同步鎖擋連點（state 更新有延遲），idempotencyKey 讓
  // 後端辨認同一筆結帳的重送；購物車內容變更時換新 key。
  const checkoutLockRef = useRef(false);
  const idempotencyKeyRef = useRef("");
  const itemsSignature = items.map((item) => `${item.id}:${item.quantity}`).join(",");
  useEffect(() => {
    idempotencyKeyRef.current = "";
  }, [itemsSignature]);
  const [fieldErrors, setFieldErrors] = useState<{ name?: string; phone?: string; address?: string }>({});

  // LINE 圖文選單深連結：/checkout?add=website-island
  // 點進來直接到結帳頁，形象網站島已放入購物車；已在車內不重複加。
  // 處理完清掉參數，重新整理或客人移除後不會再自動加回來。
  const deepLinkHandled = useRef(false);
  useEffect(() => {
    if (deepLinkHandled.current) return;
    deepLinkHandled.current = true;
    const params = new URLSearchParams(window.location.search);
    if (params.get("add") !== "website-island") return;
    if (!items.some((item) => item.id === "website-island")) {
      const island = services.find((item) => item.id === "website-island");
      if (island) addItem(island);
    }
    params.delete("add");
    params.delete("openExternalBrowser");
    const query = params.toString();
    window.history.replaceState(null, "", window.location.pathname + (query ? `?${query}` : ""));
    // 只在進頁時處理一次，items/addItem 不列入依賴避免重複加入。
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setFieldErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  const handleCheckout = async () => {
    if (checkoutLockRef.current) return;
    checkoutLockRef.current = true;
    // 登入狀態可能還在恢復（重新整理、登入後跳回來），
    // 先等 Firebase 確認完再判斷，避免已登入卻被擋。
    let currentUser = user ?? auth.currentUser;
    if (!currentUser) {
      try {
        await auth.authStateReady();
        currentUser = auth.currentUser;
      } catch {}
    }
    const recipient = {
      name: formData.name.trim(),
      phone: formData.phone.trim(),
      address: formData.address.trim(),
      remark: formData.remark.trim(),
    };
    const errors: typeof fieldErrors = {};
    const nameChars = recipient.name.replace(/\s/g, "");
    if (recipient.name && (nameChars.length < 2 || /^(.)\1+$/.test(nameChars) || !/[\u4e00-\u9fffA-Za-z]{2,}/.test(nameChars) || /\d/.test(nameChars)))
      errors.name = "姓名請填真實姓名，至少兩個字，不要亂填";
    const phoneDigits = recipient.phone.replace(/[\s\-()]/g, "").replace(/^\+886/, "0");
    const phoneBody = phoneDigits.slice(2);
    const fakePhone = /^(.)\1+$/.test(phoneBody) || phoneBody === "12345678" || phoneBody === "87654321";
    if (recipient.phone && (!(/^09\d{8}$/.test(phoneDigits) || /^0[2-8]\d{7,8}$/.test(phoneDigits)) || fakePhone))
      errors.phone = "電話請填正確號碼：手機 09 開頭共 10 碼，或市話含區碼";
    if (recipient.address && (recipient.address.length < 10 || !/(縣|市)/.test(recipient.address) || !/(區|鄉|鎮|市)/.test(recipient.address) || !/(路|街|大道)/.test(recipient.address) || !/\d+號/.test(recipient.address)))
      errors.address = "地址要完整，請填縣市、區、路名和門牌號碼，例如：臺北市信義區永吉路77號";
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      toast.error(Object.values(errors)[0]);
      document.querySelector<HTMLInputElement>(`input[name="${Object.keys(errors)[0]}"]`)?.focus();
      checkoutLockRef.current = false;
      return;
    }
    setFieldErrors({});

    setIsCheckingOut(true);
    toast.dismiss();

    try {
      const token = currentUser ? await currentUser.getIdToken().catch(() => "") : "";
      const response = await fetch("/api/payments/ecpay/checkout", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          items: items.map(({ id, quantity }) => ({ id, quantity })),
          recipient,
          guestId: getGuestId(),
          ref: getStoredRef(),
          idempotencyKey:
            idempotencyKeyRef.current ||
            (idempotencyKeyRef.current =
              typeof crypto !== "undefined" && "randomUUID" in crypto
                ? crypto.randomUUID()
                : `checkout-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 14)}`),
        }),
      });
      const contentType = response.headers.get("content-type") ?? "";
      if (!contentType.includes("application/json")) {
        throw new Error("付款服務目前無法使用，請聯絡客服");
      }
      const payload = await response.json();

      if (!response.ok) {
        throw new Error(
          typeof payload.message === "string" ? payload.message : "建立付款單失敗"
        );
      }

      if (
        typeof payload.action !== "string" ||
        !payload.fields ||
        typeof payload.fields !== "object"
      ) {
        throw new Error("付款服務回應格式錯誤，請稍後再試");
      }

      if (payload.orderSaved === false) {
        // 訂單存檔失敗不擋付款，但要明確警告客人保留訂單編號確認，
        // 不能默默吞掉；短暫停留讓警告看得到再前往付款。
        console.error("Order save failed on server", payload.merchantTradeNo);
        toast.warning(
          `訂單存檔未完成，請記下訂單編號 ${payload.merchantTradeNo ?? ""}，付款後加 LINE 與我們確認`,
          { duration: 8000 }
        );
        await new Promise((resolve) => setTimeout(resolve, 2500));
      }

      const form = document.createElement("form");
      form.method = "POST";
      form.action = payload.action;
      form.style.display = "none";

      Object.entries(payload.fields as Record<string, string>).forEach(
        ([name, value]) => {
          const input = document.createElement("input");
          input.type = "hidden";
          input.name = name;
          input.value = value;
          form.appendChild(input);
        }
      );

      document.body.appendChild(form);
      form.submit();
    } catch (error) {
      // 內容已變更（409）時換新 key，下次點擊可直接重送。
      if (error instanceof Error && error.message.includes("訂單內容已變更")) {
        idempotencyKeyRef.current = "";
      }
      toast.error(error instanceof Error ? error.message : "建立付款單失敗");
      setIsCheckingOut(false);
      checkoutLockRef.current = false;
    }
  };

  if (items.length === 0) {
    return (
      <div className="min-h-screen pt-24 pb-12 flex flex-col items-center justify-center bg-[#F5F1E8]">
        <h1 className="text-2xl font-bold text-[#2C3E50] mb-4">購物車是空的</h1>
        <Button onClick={() => setLocation("/")} className="bg-[#2B8A8A] hover:bg-[#247777]">
          回到首頁
        </Button>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-24 pb-12 bg-[#F5F1E8]">
      <div className="container mx-auto px-4 max-w-6xl">
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_400px] gap-8">
          {/* Left Side - Recipient Info */}
          <div className="bg-transparent p-6 lg:p-12">
            <h1 className="text-2xl font-bold text-[#2C3E50] mb-12">結帳收件資訊</h1>

            <div className="space-y-10">
              <div className="space-y-4">
                <label className="text-sm font-medium text-gray-500">收件人姓名 <span className="text-red-600">*</span></label>
                <Input
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  className="border-0 border-b border-gray-300 rounded-none bg-transparent px-0 focus-visible:ring-0 focus-visible:border-[#2C3E50] text-lg font-medium text-[#2C3E50]"
                  placeholder="請輸入姓名" required aria-invalid={!!fieldErrors.name}
                />
                {fieldErrors.name && <p className="text-sm text-red-600">{fieldErrors.name}</p>}
              </div>

              <div className="space-y-4">
                <label className="text-sm font-medium text-gray-500">聯絡電話 <span className="text-red-600">*</span></label>
                <Input
                  name="phone"
                  value={formData.phone}
                  onChange={handleInputChange}
                  className="border-0 border-b border-gray-300 rounded-none bg-transparent px-0 focus-visible:ring-0 focus-visible:border-[#2C3E50] text-lg font-medium text-[#2C3E50]"
                  placeholder="請輸入電話" type="tel" inputMode="tel" autoComplete="tel" required aria-invalid={!!fieldErrors.phone}
                />
                {fieldErrors.phone && <p className="text-sm text-red-600">{fieldErrors.phone}</p>}
              </div>

              <div className="space-y-4">
                <label className="text-sm font-medium text-gray-500">配送地址 <span className="text-red-600">*</span></label>
                <Input
                  name="address"
                  value={formData.address}
                  onChange={handleInputChange}
                  className="border-0 border-b border-gray-300 rounded-none bg-transparent px-0 focus-visible:ring-0 focus-visible:border-[#2C3E50] text-lg font-medium text-[#2C3E50]"
                  placeholder="請輸入地址" autoComplete="street-address" required aria-invalid={!!fieldErrors.address}
                />
                {fieldErrors.address && <p className="text-sm text-red-600">{fieldErrors.address}</p>}
              </div>

              <div className="space-y-4">
                <label className="text-sm font-medium text-gray-500">備註</label>
                <Input
                  name="remark"
                  value={formData.remark}
                  onChange={handleInputChange}
                  className="border-0 border-b border-gray-300 rounded-none bg-transparent px-0 focus-visible:ring-0 focus-visible:border-[#2C3E50] text-lg font-medium text-[#2C3E50]"
                  placeholder="請輸入備註"
                />
              </div>
            </div>
          </div>

          {/* Right Side - Order Summary */}
          <div className="bg-[#EAE6DD] p-8 rounded-sm h-fit">
            <h2 className="text-xl font-bold text-[#2C3E50] mb-8">訂單摘要</h2>

            <div className="space-y-6 mb-8 border-b border-[#D5D1C8] pb-8">
              {items.map((item) => (
                <div key={item.id} className="flex justify-between items-center text-[#2C3E50]">
                  <span className="text-sm">
                    {item.title} x {item.quantity}
                  </span>
                  <span className="text-sm font-medium">
                    {item.price ? currencyFormatter.format(item.price * item.quantity) : "需報價"}
                  </span>
                </div>
              ))}
            </div>

            <div className="mb-8 border-b border-[#D5D1C8] pb-8">
              <label className="text-sm text-gray-500 mb-3 block">折價券代碼</label>
              <div className="flex gap-2">
                <Input
                  value={discountCode}
                  onChange={(e) => setDiscountCode(e.target.value)}
                  placeholder="輸入代碼"
                  className="bg-white border-none rounded-sm"
                />
                <Button variant="secondary" className="rounded-sm bg-gray-400 text-white hover:bg-gray-500">
                  套用
                </Button>
              </div>
            </div>

            <div className="space-y-4 mb-8 border-b border-[#D5D1C8] pb-8 text-[#2C3E50]">
              <div className="flex justify-between items-center text-sm">
                <span>小計</span>
                <span className="font-medium">{currencyFormatter.format(fixedSubtotal)}</span>
              </div>
              <div className="flex justify-between items-center text-sm">
                <span>運費</span>
                <span className="font-medium">NT$ 0</span>
              </div>
            </div>

            <div className="flex justify-between items-center mb-8 text-[#2C3E50]">
              <span className="text-lg font-bold">總計</span>
              <span className="text-lg font-bold">{currencyFormatter.format(fixedSubtotal)}</span>
            </div>

            <Button
              onClick={handleCheckout}
              disabled={isCheckingOut || fixedSubtotal <= 0}
              className="w-full bg-[#1A1A1A] hover:bg-black text-white py-6 text-sm font-medium rounded-sm"
            >
              {isCheckingOut ? (
                <Loader2 className="h-4 w-4 animate-spin mr-2" />
              ) : null}
              確認結帳並前往付款
            </Button>
            
            {!loading && user && (
              <p className="text-xs text-center mt-4 text-gray-500">
                已登入：{user.email}
              </p>
            )}
            {fixedSubtotal <= 0 && (
              <p className="text-xs text-center mt-4 text-gray-500">
                無固定價格項目可付款
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
