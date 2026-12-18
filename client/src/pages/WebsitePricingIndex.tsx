import { useEffect } from 'react';
import { Link, useLocation } from 'wouter';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import CartDrawer from '@/components/CartDrawer';
import { useLanguage } from '@/contexts/LanguageContext';
import { getPlanHref, isPricingPlanId, planMeta, websitePlanOrder } from '@/data/websitePricing';

/**
 * 網站架設報價索引頁
 *
 * 手機版版面比對 smallway.tw/price/：
 * 1. 標題「基本報價」
 * 2. 手寫感裝飾分隔線
 * 3. 大字 intro 文字區塊
 * 4. 品牌色大面板，內含滿版堆疊的方案按鈕（點擊進入各方案獨立頁面）
 *
 * 桌面版則把按鈕改為多欄網格。本頁只保留方案入口，
 * 價格與完整功能說明一律放在各方案的獨立頁面，避免重複資訊。
 */
export default function WebsitePricing() {
  const { t } = useLanguage();
  const [, navigate] = useLocation();

  // 相容舊的 ?tab=xxx 連結，轉導到新的獨立頁面路由
  useEffect(() => {
    const tab = new URLSearchParams(window.location.search).get('tab');
    if (isPricingPlanId(tab)) {
      navigate(getPlanHref(tab), { replace: true });
    }
  }, [navigate]);

  return (
    <div className="flex min-h-screen flex-col bg-[#F5F1E8]">
      <Header />

      <main className="flex-1">

        {/* 方案導覽面板：手機滿版堆疊，桌面多欄網格 */}
        <section className="container pb-14 pt-8 sm:pb-16 sm:pt-10 md:pb-20 md:pt-12">
          <div
            className="rounded-2xl p-4 shadow-xl sm:p-6 md:p-8"
            style={{ background: 'linear-gradient(160deg, #1B4F72, #2B8A8A 60%, #2c5364)' }}
          >
            <nav
              aria-label={t('pricing.services')}
              className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 sm:gap-4"
            >
              {websitePlanOrder.map((planId) => {
                const meta = planMeta[planId];
                return (
                  <Link key={planId} href={getPlanHref(planId)}>
                    <a className="flex min-h-[56px] w-full items-center justify-center gap-2 rounded-lg border-2 border-white/90 px-4 py-3.5 text-center text-base font-bold text-white transition-all duration-200 hover:bg-white/15 active:scale-[0.98] sm:min-h-[64px] sm:text-lg">
                      {t(meta.labelKey)}
                    </a>
                  </Link>
                );
              })}
            </nav>
          </div>
        </section>
      </main>

      <Footer />
      <CartDrawer />
    </div>
  );
}