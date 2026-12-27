import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch, useLocation } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import { AuthProvider } from "./contexts/AuthContext";
import { CartProvider } from "./contexts/CartContext";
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
import FortuneTellingPage from "./pages/FortuneTellingPage";
import EnterpriseSecurityPage from "./pages/EnterpriseSecurityPage";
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
  "/fortune-telling": "算命專區",
  "/member": "會員中心",
  "/login": "會員登入",
};

function ScrollToTop() {
  const [location] = useLocation();

  useEffect(() => {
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
      <Route path="/fortune-telling" component={FortuneTellingPage} />
      
      <Route path="/404" component={NotFound} />
      <Route path="/" component={Home} />
      <Route component={NotFound} />
    </Switch>
  );
}


function FloatingLine() {
  const downRef = useRef<{ x: number; y: number; t: number } | null>(null);
  const openedRef = useRef(0);
  const touchDownRef = useRef<{ x: number; y: number; t: number } | null>(null);
  const lineUrl = "https://line.me/ti/p/zz8b4pkw8C";

  const openLine = () => {
    const now = Date.now();
    if (now - openedRef.current < 900) return;
    openedRef.current = now;
    window.open(lineUrl, "_blank", "noopener,noreferrer");
  };

  return createPortal(
    <a
      href={lineUrl}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="加 LINE"
      draggable={false}
      onDragStart={(e) => e.preventDefault()}
      onPointerDownCapture={(e) => {
        e.stopPropagation();
        downRef.current = { x: e.clientX, y: e.clientY, t: Date.now() };
      }}
      onPointerUpCapture={(e) => {
        e.stopPropagation();
        if (e.pointerType === "mouse") return;
        const down = downRef.current;
        downRef.current = null;
        if (!down) return;
        const moved = Math.hypot(e.clientX - down.x, e.clientY - down.y);
        if (moved > 32 || Date.now() - down.t > 800) return;
        e.preventDefault();
        openLine();
      }}
      onPointerCancelCapture={(e) => {
        e.stopPropagation();
        downRef.current = null;
      }}
      onTouchStartCapture={(e) => {
        e.stopPropagation();
        const t = e.touches[0];
        if (t) touchDownRef.current = { x: t.clientX, y: t.clientY, t: Date.now() };
      }}
      onTouchMoveCapture={(e) => e.stopPropagation()}
      onTouchEndCapture={(e) => {
        e.stopPropagation();
        const down = touchDownRef.current;
        touchDownRef.current = null;
        const t = e.changedTouches[0];
        if (!down || !t) return;
        const moved = Math.hypot(t.clientX - down.x, t.clientY - down.y);
        if (moved > 32 || Date.now() - down.t > 800) return;
        e.preventDefault();
        openLine();
      }}
      onClick={(e) => {
        e.stopPropagation();
        e.preventDefault();
        openLine();
      }}
      style={{
        position: "fixed",
        right: 2,
        bottom: "calc(env(safe-area-inset-bottom, 0px) + 2px)",
        zIndex: 2147483647,
        pointerEvents: "auto",
        touchAction: "none",
        cursor: "pointer",
        WebkitTapHighlightColor: "transparent",
        userSelect: "none",
        WebkitUserSelect: "none",
        width: 96,
        height: 96,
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