import { Link, useParams } from 'wouter';
import { ChevronRight } from 'lucide-react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import CartDrawer from '@/components/CartDrawer';
import PricingCard from '@/components/PricingCard';
import NotFound from '@/pages/NotFound';
import { useLanguage } from '@/contexts/LanguageContext';
import {
  getPlanHref,
  isPricingPlanId,
  planMeta,
  pricingPlans,
  websitePlanOrder,
  type PricingPlanId,
} from '@/data/websitePricing';

/**
 * 單一網站架設方案的詳細報價頁（/website-pricing/:planId）
 * 每個方案都是獨立頁面，可直接分享、收藏。
 */
export default function WebsitePricingDetail() {
  const { t } = useLanguage();
  const params = useParams<{ planId?: string }>();
  const planId = params.planId;

  if (!isPricingPlanId(planId)) {
    return <NotFound />;
  }


  return (
    <div className="flex min-h-screen flex-col bg-[#F5F1E8]">
      <Header />

      <main className="flex-1">

        <PlanDetailBody planId={planId} />
      </main>

      <Footer />
      <CartDrawer />
    </div>
  );
}

function PlanDetailBody({
  planId,
}: {
  planId: PricingPlanId;
}) {
  const { t } = useLanguage();

  return (
    <section className="container py-8 md:py-12">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_16rem] lg:gap-10">
        <div className="min-w-0">
          <PricingCard planId={planId} />

        </div>

        {/* 桌面版側欄：所有方案 */}
        <aside className="hidden lg:block">
          <p className="mb-3 px-1 text-xs font-bold uppercase tracking-widest text-gray-400">
            {t('pricing.services')}
          </p>
          <nav className="flex flex-col gap-2">
            {websitePlanOrder.map((id) => {
              const isActive = id === planId;
              const itemPlan = pricingPlans[id];
              const ItemIcon = planMeta[id].icon;
              return (
                <Link key={id} href={getPlanHref(id)}>
                  <a
                    aria-current={isActive ? 'page' : undefined}
                    className={`flex items-center gap-2.5 rounded-xl px-4 py-3 text-sm font-semibold transition-all duration-200 ${
                      isActive
                        ? 'text-white shadow-md'
                        : 'border border-gray-100 bg-white text-gray-600 hover:bg-gray-50'
                    }`}
                    style={
                      isActive
                        ? {
                            background: `linear-gradient(135deg, ${itemPlan.accentFrom} 0%, ${itemPlan.accentTo} 100%)`,
                          }
                        : undefined
                    }
                  >
                    <ItemIcon className="h-4 w-4 flex-shrink-0" />
                    <span className="min-w-0 truncate">{t(planMeta[id].labelKey)}</span>
                    {isActive && (
                      <ChevronRight className="ml-auto h-3.5 w-3.5 flex-shrink-0" />
                    )}
                  </a>
                </Link>
              );
            })}
          </nav>
        </aside>
      </div>
    </section>
  );
}