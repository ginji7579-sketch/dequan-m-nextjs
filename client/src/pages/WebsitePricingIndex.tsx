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
        {/* 網站架設介紹 */}
        <section className="container pt-6 sm:pt-8">
          <div className="mx-auto max-w-3xl text-center">
            <h1 className="text-3xl font-extrabold text-white sm:text-4xl">網站架設</h1>
            <p className="mt-5 text-left text-base leading-loose text-[#D8E2DA] sm:text-lg">
              德全有限公司提供多種網站架設方案，從形象網站、購物網站到一頁式網站，依你的需求選擇。所有方案皆含響應式設計（電腦＋手機＋平板）、基本
              SEO 優化與搜尋登錄，讓客人查得到你。形象網站 2,000 元起，點下方方案看詳細內容與價格。
            </p>
          </div>
        </section>

        {/* 方案導覽面板：手機滿版堆疊，桌面多欄網格 */}
        <section className="container pb-8 pt-6 sm:pb-10">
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

        {/* SEO 文章：形象網站價格（寫在網站架設頁下方） */}
        <section className="container pb-10 sm:pb-14">
          <article className="mx-auto max-w-3xl rounded-2xl border border-[#C9A86A]/40 bg-[#0B1F1C] p-6 sm:p-8">
            <h2 className="text-2xl font-extrabold text-[#F5F1E8] sm:text-3xl">形象網站價格多少？</h2>
            <p className="mt-4 text-base leading-loose text-[#D8E2DA]">
              形象網站價格先看需求：一頁介紹、完整形象、互動網站島，還是要線上賣東西。德全有限公司價格公開：一頁式網站
              NT$1,000、形象網站 NT$2,000、形象網站島 NT$3,000、購物網站 NT$10,000。
            </p>
            <h3 className="mt-8 text-xl font-bold text-[#C9A86A]">怎麼選？</h3>
            <p className="mt-3 text-base leading-loose text-[#D8E2DA]">
              只放一頁介紹選一頁式；要完整公司介紹選形象網站；想要互動島首頁選形象網站島；要賣東西選購物網站。不確定點左下角
              LINE 問我們。
            </p>
            <h3 className="mt-8 text-xl font-bold text-[#C9A86A]">常見問題</h3>
            <div className="mt-3 space-y-4 text-base leading-loose text-[#D8E2DA]">
              <p>
                <strong className="text-[#F5F1E8]">便宜會不會很陽春？</strong>
                <br />
                方案包含內容下單前先問清楚。
              </p>
              <p>
                <strong className="text-[#F5F1E8]">形象網站跟網站島差在哪？</strong>
                <br />
                網站島首頁是互動島，點標籤進頁面。
              </p>
              <p>
                <strong className="text-[#F5F1E8]">需要購物功能選哪個？</strong>
                <br />
                要線上賣東西、收訂單，選購物網站 NT$10,000。
              </p>
              <p>
                <strong className="text-[#F5F1E8]">網站架設費用多少？</strong>
                <br />
                德全有限公司一頁式網站 NT$1,000、形象網站 NT$2,000、形象網站島 NT$3,000、購物網站 NT$10,000，先看需求再選方案。
              </p>
              <p>
                <strong className="text-[#F5F1E8]">餐廳需要形象網站嗎？</strong>
                <br />
                餐廳形象網站 NT$2,000，放菜單、店家介紹與聯絡方式，客人搜尋店名就找得到；想要互動首頁選形象網站島 NT$3,000。
              </p>
              <p>
                <strong className="text-[#F5F1E8]">新店開幕適合哪個方案？</strong>
                <br />
                先用形象網站 NT$2,000 把店面資訊放上網，再搭配新聞稿撰寫 NT$3,000 與媒體刊登 NT$6,000 起做開幕曝光。
              </p>
            </div>
          </article>
        </section>
      </main>

      <Footer />
      <CartDrawer />
    </div>
  );
}