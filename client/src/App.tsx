import { useEffect } from "react";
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
import Register from "./pages/Register";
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
function ScrollToTop() {
  const [location] = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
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
      <Route path="/register" component={Register} />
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
              </TooltipProvider>
            </CartProvider>
          </AuthProvider>
        </LanguageProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;