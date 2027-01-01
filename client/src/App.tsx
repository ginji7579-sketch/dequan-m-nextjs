import { useEffect } from "react";
import { createPortal } from "react-dom";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch, useLocation } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import { AuthProvider, useAuth } from "./contexts/AuthContext";
import { CartProvider, getGuestId } from "./contexts/CartContext";
import { doc, getDoc } from "firebase/firestore";
import { db } from "./lib/firebase";
import Home from "./pages/Home";
import Login from "./pages/Login";
import MemberCenter from "./pages/MemberCenter";
import AdminOrders from "./pages/AdminOrders";
import Checkout from "./pages/Checkout";
import PrivacyPolicy from "./pages/PrivacyPolicy";
import WebsitePricing from "./pages/WebsitePricingIndex";
import WebsitePricingDetail from "./pages/WebsitePricingDetail";
import MediaMarketingPricing, { MarketingPricingDetail } from "./pages/marketing-pricing";
import AdSpaceMainPage from "./pages/AdSpaceMainPage";
import AboutPage from "./pages/AboutPage";
import ServicesPage, { VideoProductionPage } from "./pages/ServicesPage";
import PortfolioPage from "./pages/PortfolioPage";
import ContactPage from "./pages/ContactPage";
import GroupBuyPage from "./pages/GroupBuyPage";
import SkincarePage from "./pages/SkincarePage";
import FortuneTellingPage from "./pages/FortuneTellingPage";
import EnterpriseSecurityPage from "./pages/EnterpriseSecurityPage";
import PartnerPage from "./pages/PartnerPage";
import PartnerBackendPage from "./pages/PartnerBackendPage";
import { captureRefFromUrl } from "./lib/ref";
import { LanguageProvider } from "./contexts/LanguageContext";

/**
 * ScrollToTop Component - Scroll to top of window on route changes
 */
const PAGE_TITLES: Record<string, string> = {
  "/website-pricing": "網站架設方案",
  "/website-pricing/island": "形象網站島 NT$3,000",
  "/website-pricing/branding": "形象網站",
  "/website-pricing/onepage": "一頁式網站",
  "/website-pricing/shopping": "購物網站",
  "/website-pricing/blog": "部落格網站",
  "/website-pricing/special": "特殊功能網站",
  "/website-pricing/fixedshop": "定版式購物網站",
  "/media-marketing-pricing": "媒體行銷方案",
  "/media-marketing-pricing/pressrelease": "新聞稿撰寫",
  "/media-marketing-pricing/pressrelease-media": "新聞稿刊登",
  "/media-marketing-pricing/website-social-geo": "社群經營與 GEO",
  "/media-marketing-pricing/ad-space": "廣告版面",
  "/enterprise-security": "企業資安",
  "/video-production": "影音製作",
  "/services": "美編設計",
  "/portfolio": "作品集",
  "/about": "關於我們",
  "/contact": "聯絡我們",
  "/group-buy": "年菜專區",
  "/skincare": "保養專區",
  "/fortune-telling": "算命專區",
  "/partner": "團購主招募",
  "/partner/admin": "團購主分潤後台",
  "/member": "會員中心",
  "/login": "會員登入",
};

function ScrollToTop() {
  const [location] = useLocation();

  useEffect(() => {
    captureRefFromUrl();
    window.scrollTo(0, 0);
    // 分頁標題跟著目前頁面走，分享出去的連結也看得出是哪一頁
    const name = PAGE_TITLES[location];
    document.title = name ? `${name}｜德全有限公司` : "德全有限公司";
  }, [location]);

  return null;
}

/**
 * App Component - Main application router and theme provider
 * Design Philosophy: Modern Business Minimalism
 * - Light theme with brand colors (Teal and Orange)
 * - Clean, professional aesthetic
 */
// 每日訪客計數：同一台裝置一天只記一次，商家後台看得到每天幾人來。
// 後台頁面與登入中的管理員不算訪客。
// 商家本人裝置：造訪 ?owner=1、或曾在這台瀏覽器登入管理員帳號，
// 就標記 dequan-owner，之後沒登入看網站也不再登記訪客。
// 自動化/無頭瀏覽器（驗證工具、爬蟲）也不登記，只用強特徵判斷，
// 不誤殺一般客人。
function isAutomatedBrowser() {
  try {
    if (navigator.webdriver) return true;
    const ua = navigator.userAgent || "";
    if (/HeadlessChrome|PhantomJS|Selenium|Puppeteer|Playwright/i.test(ua)) return true;
    const w = window as unknown as Record<string, unknown>;
    if (w.callPhantom || w._phantom || w.__nightmare) return true;
    const doc = document as unknown as Record<string, unknown>;
    if (doc.__selenium_unwrapped || doc.__webdriver_evaluate || doc.__driver_evaluate) return true;
  } catch {}
  return false;
}
// 訪客來源：只存分類，不存完整網址、不存完整 UA。
// 三層判斷：utm_source 標記 → App 內建瀏覽器 UA 特徵 → referrer 網域。
function visitorSource() {
  try {
    const utm = (new URLSearchParams(window.location.search).get("utm_source") || "").toLowerCase();
    if (utm) {
      if (/threads/.test(utm)) return "threads";
      if (/dcard/.test(utm)) return "dcard";
      if (/instagram|^ig$/.test(utm)) return "instagram";
      if (/facebook|^fb$/.test(utm)) return "facebook";
      if (/^line$|line\.me/.test(utm)) return "line";
      if (/google/.test(utm)) return "google";
    }
    const ua = navigator.userAgent || "";
    if (/Threads|Barcelona/i.test(ua)) return "threads";
    if (/Instagram/i.test(ua)) return "instagram";
    if (/FBAN|FBAV|FB_IAB/i.test(ua)) return "facebook";
    if (/\bLine\//i.test(ua)) return "line";
    const ref = (document.referrer || "").toLowerCase();
    if (/threads\.net|threads\.com/.test(ref)) return "threads";
    if (/dcard\.tw/.test(ref)) return "dcard";
    if (/instagram\.com/.test(ref)) return "instagram";
    if (/facebook\.com|fb\.com|fb\.me/.test(ref)) return "facebook";
    if (/line\.me|line-apps\.com/.test(ref)) return "line";
    if (/google\./.test(ref)) return "google";
  } catch {}
  return "direct";
}
function VisitorTracker() {
  const [location] = useLocation();
  const { user, sessionUser, loading } = useAuth();

  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      if (params.get("owner") === "1") {
        localStorage.setItem("dequan-owner", "1");
        params.delete("owner");
        const query = params.toString();
        window.history.replaceState(
          null,
          "",
          window.location.pathname + (query ? `?${query}` : "") + window.location.hash,
        );
      }
      if (localStorage.getItem("dequan-owner") === "1") return;
    } catch {}
    if (isAutomatedBrowser()) return;
    if (loading) return;
    let cancelled = false;
    (async () => {
      try {
        // 先認本人：登入中的管理員自動把這台瀏覽器標記為本人裝置，
        // 之後登出或沒登入看網站也不登記。後台頁也要標記，所以排在最前面。
        const email = (user?.email || sessionUser?.email || "").toLowerCase();
        if (email === "ginji7579@gmail.com") {
          try {
            localStorage.setItem("dequan-owner", "1");
          } catch {}
          return;
        }
        if (email) {
          let notAdmin = false;
          try {
            notAdmin = sessionStorage.getItem("dequan-not-admin") === email;
          } catch {}
          if (!notAdmin) {
            try {
              const adminSnap = await getDoc(doc(db, "admins", email));
              if (adminSnap.exists()) {
                try {
                  localStorage.setItem("dequan-owner", "1");
                } catch {}
                return;
              }
              try {
                sessionStorage.setItem("dequan-not-admin", email);
              } catch {}
            } catch {}
          }
        }
        if (location === "/admin" || location === "/partner/admin") return;
        const today = new Intl.DateTimeFormat("en-CA", {
          timeZone: "Asia/Taipei",
          year: "numeric",
          month: "2-digit",
          day: "2-digit",
        }).format(new Date());
        if (localStorage.getItem("dequan-visitor-date") === today) return;
        if (cancelled) return;
        const guestId = getGuestId();
        if (!guestId) return;
        const res = await fetch("/api/ref-click", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ guestId, source: visitorSource() }),
          keepalive: true,
        });
        const data = await res.json().catch(() => null);
        if (data?.ok) localStorage.setItem("dequan-visitor-date", today);
      } catch {}
    })();
    return () => {
      cancelled = true;
    };
  }, [location, user, sessionUser, loading]);

  return null;
}

function Router() {
  return (
    <Switch>
      {/* 更具體的路徑優先 */}
      <Route path="/login" component={Login} />
      <Route path="/register" component={Login} />
      <Route path="/checkout" component={Checkout} />
      <Route path="/member" component={MemberCenter} />
      <Route path="/orders" component={MemberCenter} />
      <Route path="/admin" component={AdminOrders} />
      <Route path="/privacy" component={PrivacyPolicy} />
      {/* 網站架設：詳細頁需排在索引頁之前，wouter 以先比對者為準 */}
      <Route path="/website-pricing/:planId" component={WebsitePricingDetail} />
      <Route path="/website-pricing" component={WebsitePricing} />
      
      {/* 媒體採購相關路由：廣告版面獨立頁面優先 */}
      <Route path="/media-marketing-pricing/ad-space" component={AdSpaceMainPage} />
      <Route path="/media-marketing-pricing/:planId" component={MarketingPricingDetail} />
      <Route path="/media-marketing-pricing" component={MediaMarketingPricing} />
      <Route path="/enterprise-security" component={EnterpriseSecurityPage} />
      
      <Route path="/about" component={AboutPage} />
      <Route path="/video-production" component={VideoProductionPage} />
      <Route path="/services" component={ServicesPage} />
      <Route path="/portfolio" component={PortfolioPage} />
      <Route path="/contact" component={ContactPage} />
      <Route path="/group-buy" component={GroupBuyPage} />
      <Route path="/skincare/:id" component={SkincarePage} />
      <Route path="/skincare" component={SkincarePage} />
      <Route path="/fortune-telling" component={FortuneTellingPage} />
      <Route path="/partner/admin" component={PartnerBackendPage} />
      <Route path="/partner" component={PartnerPage} />
      
      <Route path="/404" component={NotFound} />
      <Route path="/" component={Home} />
      <Route component={NotFound} />
    </Switch>
  );
}


function FloatingLine() {
  return createPortal(
    <a
      href="https://line.me/ti/p/zz8b4pkw8C"
      aria-label="加 LINE"
      style={{
        position: "fixed",
        left: 4,
        bottom: "calc(env(safe-area-inset-bottom, 0px) + 4px)",
        zIndex: 2147483647,
        pointerEvents: "auto",
        touchAction: "manipulation",
        cursor: "pointer",
        WebkitTapHighlightColor: "transparent",
        width: 88,
        height: 88,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        textDecoration: "none",
        background: "transparent",
      }}
    >
      <span
        aria-hidden="true"
        style={{
          pointerEvents: "none",
          width: 64,
          height: 64,
          borderRadius: "50%",
          background: "#06C755",
          border: "2px solid #ffffff",
          boxShadow: "0 4px 14px rgba(0,0,0,0.35)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <svg width="42" height="42" viewBox="0 0 40 40" aria-hidden="true" style={{ pointerEvents: "none" }}>
          <path d="M6 7h28a3 3 0 0 1 3 3v13a3 3 0 0 1-3 3H18l-7 7v-7H6a3 3 0 0 1-3-3V10a3 3 0 0 1 3-3z" fill="#ffffff" transform="translate(0,1) scale(0.95)"/>
          <text x="20" y="20" textAnchor="middle" fontSize="9" fontWeight="800" fill="#06C755" fontFamily="Arial, sans-serif">LINE</text>
        </svg>
      </span>
    </a>,
    document.body
  );
}
function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="light">
        <LanguageProvider>
          <AuthProvider>
            <CartProvider>
              <TooltipProvider>
                <Toaster />
                <ScrollToTop />
                <VisitorTracker />
                <Router />
                <FloatingLine />
              </TooltipProvider>
            </CartProvider>
          </AuthProvider>
        </LanguageProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;