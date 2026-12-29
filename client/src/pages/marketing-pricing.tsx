import { useEffect } from 'react';
import { Link, useLocation, useParams } from 'wouter';
import {
  ChevronRight,
  Target, Rocket, Star, MessageCircle, Share2, Tv, HandCoins, Globe,
  Newspaper, FileText, Mic2, Heart, TrendingUp, ShoppingCart,
} from 'lucide-react';
import Header from '@/components/Header';
import SeoFaq from '@/components/SeoFaq';
import Footer from '@/components/Footer';
import CartDrawer from '@/components/CartDrawer';
import { useLanguage } from '@/contexts/LanguageContext';
import { useCart } from '@/contexts/CartContext';
import NotFound from '@/pages/NotFound';
import { services } from '@/data/services';
import { toast } from 'sonner';
import {
  geoPackagePlans,
  geoSingleItems,
  pressReleaseMediaTable,
  websiteSocialGeoTables,
  type ComparisonTable,
  type MediaListingTable,
} from '@/data/mediaMarketingPricing';

// ─── 行銷方案分類設定 ──────────────────────────────────────────────
const pressReleaseCategories = [
  { id: 'pressrelease', labelKey: 'media.pressrelease', icon: Newspaper },
  { id: 'pressrelease-media', labelKey: 'media.pressreleaseMedia', icon: FileText },
];

const categories = [
  { id: 'website-social-geo', labelKey: 'media.websiteSocialGeo', icon: Globe },
  { id: 'brandplan',   labelKey: 'media.brandplan',   icon: Target },
  { id: 'launch',      labelKey: 'media.launch',      icon: Rocket },
  { id: 'celebrity',   labelKey: 'media.celebrity',   icon: Star },
  { id: 'reputation',  labelKey: 'media.reputation',  icon: MessageCircle },
  { id: 'socialads',   labelKey: 'media.socialads',   icon: Share2 },
  { id: 'mediabuy',    labelKey: 'media.mediabuy',    icon: Tv },
  { id: 'crowdfunding',labelKey: 'media.crowdfunding',icon: HandCoins },
  { id: 'pressrelease-group', labelKey: 'media.pressreleaseGroup', icon: Newspaper },
  { id: 'interview',   labelKey: 'media.interview',   icon: Mic2 },
  { id: 'publicrelations', labelKey: 'media.publicrelations', icon: Globe },
  { id: 'integratedmarketing', labelKey: 'media.integratedmarketing', icon: TrendingUp },
  { id: 'grantplan',   labelKey: 'media.grantplan',   icon: Heart },
];

// ─── 各方案詳細內容 ────────────────────────────────────────────────
const plans: Record<string, {
  titleKey: string;
  accentFrom: string;
  accentTo: string;
  glowColor: string;
}> = {
  'website-social-geo': {
    titleKey: 'media.websiteSocialGeo',
    accentFrom: '#0F766E',
    accentTo: '#2DD4BF',
    glowColor: '#0F766E',
  },
  brandplan: {
    titleKey: 'media.brandplan',
    accentFrom: '#7C3AED',
    accentTo: '#A78BFA',
    glowColor: '#7C3AED',
  },
  launch: {
    titleKey: 'media.launch',
    accentFrom: '#059669',
    accentTo: '#34D399',
    glowColor: '#059669',
  },
  celebrity: {
    titleKey: 'media.celebrity',
    accentFrom: '#DB2777',
    accentTo: '#F472B6',
    glowColor: '#DB2777',
  },
  reputation: {
    titleKey: 'media.reputation',
    accentFrom: '#D97706',
    accentTo: '#FBBF24',
    glowColor: '#D97706',
  },
  socialads: {
    titleKey: 'media.socialads',
    accentFrom: '#2563EB',
    accentTo: '#60A5FA',
    glowColor: '#2563EB',
  },
  mediabuy: {
    titleKey: 'media.mediabuy',
    accentFrom: '#0891B2',
    accentTo: '#22D3EE',
    glowColor: '#0891B2',
  },
  crowdfunding: {
    titleKey: 'media.crowdfunding',
    accentFrom: '#B45309',
    accentTo: '#F59E0B',
    glowColor: '#B45309',
  },
  'pressrelease-group': {
    titleKey: 'media.pressreleaseGroup',
    accentFrom: '#0EA5E9',
    accentTo: '#38BDF8',
    glowColor: '#0EA5E9',
  },
  pressrelease: {
    titleKey: 'media.pressrelease',
    accentFrom: '#0EA5E9',
    accentTo: '#38BDF8',
    glowColor: '#0EA5E9',
  },
  'pressrelease-media': {
    titleKey: 'media.pressreleaseMedia',
    accentFrom: '#F97316',
    accentTo: '#FBBF24',
    glowColor: '#F97316',
  },
  interview: {
    titleKey: 'media.interview',
    accentFrom: '#8B5CF6',
    accentTo: '#A78BFA',
    glowColor: '#8B5CF6',
  },
  publicrelations: {
    titleKey: 'media.publicrelations',
    accentFrom: '#F43F5E',
    accentTo: '#FB7185',
    glowColor: '#F43F5E',
  },
  integratedmarketing: {
    titleKey: 'media.integratedmarketing',
    accentFrom: '#10B981',
    accentTo: '#34D399',
    glowColor: '#10B981',
  },
  grantplan: {
    titleKey: 'media.grantplan',
    accentFrom: '#EC4899',
    accentTo: '#F472B6',
    glowColor: '#EC4899',
  },
};

const marketingPlanOrder = categories.flatMap((category) =>
  category.id === 'pressrelease-group'
    ? [category, ...pressReleaseCategories]
    : [category],
);
const validCategoryIds = new Set(marketingPlanOrder.map(({ id }) => id));

function getMarketingPlanHref(planId: string) {
  return `/media-marketing-pricing/${planId}`;
}

function isMarketingPlanId(planId: string | undefined): planId is string {
  return typeof planId === 'string' && Object.prototype.hasOwnProperty.call(plans, planId);
}

// ─── 共用報價卡片（與網站架設頁面相同結構） ───────────────────────────
function PricingCard({ planId }: { planId: string }) {
  const { t } = useLanguage();
  const { addItem } = useCart();
  const plan = plans[planId];
  if (!plan) return null;

  const isPressReleaseWriting = planId === 'pressrelease';
  const pressReleaseService = services.find((service) => service.id === 'press-release');

  const handleAddPressReleaseToCart = () => {
    if (!pressReleaseService) return;
    addItem(pressReleaseService);
    toast.success(`${pressReleaseService.title} 已加入購物車`);
  };

  return (
    <div className="animate-fade-in-up flex justify-center">
      <div
        className="relative w-full max-w-sm rounded-2xl overflow-hidden shadow-2xl"
        style={{ background: 'linear-gradient(160deg, #0f2027, #203a43, #2c5364)' }}
      >
        <div
          className="h-1.5 w-full"
          style={{ background: `linear-gradient(to right, ${plan.accentFrom}, ${plan.accentTo})` }}
        />

        <div className="text-center mt-8 px-8">
          <h2 className="text-white text-2xl font-bold mb-1">{t(plan.titleKey)}</h2>
          {isPressReleaseWriting && (
            <p className="text-3xl font-extrabold text-white">
              NT$<span className="text-sky-300">3,000</span>
            </p>
          )}
        </div>

        <div className="px-8 pb-8 pt-6">
          {isPressReleaseWriting ? (
            <button
              type="button"
              onClick={handleAddPressReleaseToCart}
              className="flex w-full items-center justify-center gap-2 rounded-xl py-3 font-bold text-white transition-all duration-300 hover:opacity-90 hover:shadow-lg hover:-translate-y-0.5"
              style={{ background: `linear-gradient(135deg, ${plan.accentFrom} 0%, ${plan.accentTo} 100%)` }}
            >
              <ShoppingCart className="h-4 w-4" />
              {t('pricing.addToCart')}
            </button>
          ) : (
            <a
              href="/contact"
              className="block w-full text-center py-3 rounded-xl font-bold text-white transition-all duration-300 hover:opacity-90 hover:shadow-lg hover:-translate-y-0.5"
              style={{ background: `linear-gradient(135deg, ${plan.accentFrom} 0%, ${plan.accentTo} 100%)` }}
            >
              {t('pricing.inquireNow')}
            </a>
          )}
        </div>

        <div
          className="pointer-events-none absolute -bottom-10 -right-10 w-40 h-40 rounded-full opacity-20 blur-2xl"
          style={{ background: plan.glowColor }}
        />
      </div>
    </div>
  );
}

function ComparisonCell({ items }: { items: string[] }) {
  return (
    <ul className="space-y-2">
      {items.map((item, index) => (
        <li
          key={`${index}-${item}`}
          className="relative pl-4 text-sm leading-7 text-[#F3EAD8]"
        >
          <span className="absolute left-0 top-2.5 h-1.5 w-1.5 rounded-full bg-[#C9A86A]" />
          {item}
        </li>
      ))}
    </ul>
  );
}

function ComparisonTable({
  table,
  accentFrom,
}: {
  table: ComparisonTable;
  accentFrom: string;
}) {
  const { t } = useLanguage();
  const { addItem } = useCart();

  const handleAddTotalToCart = (index: 0 | 1) => {
    const cartItem = table.totalCartItems?.[index];
    const service = cartItem && services.find((item) => item.id === cartItem.serviceId);

    if (!cartItem || !service || service.price !== cartItem.price) {
      toast.error('方案價格資料尚未同步，請稍後再試');
      return;
    }

    addItem(service);
    toast.success(`${service.title} 已加入購物車`);
  };

  const totalCartButton = (index: 0 | 1) => table.totalCartItems && (
    <button
      type="button"
      onClick={() => handleAddTotalToCart(index)}
      className="mt-2 inline-flex min-h-10 items-center justify-center gap-1.5 rounded-lg bg-[#F97316] px-3 py-2 text-sm font-bold text-white shadow-sm transition-colors hover:bg-[#EA580C] focus:outline-none focus:ring-2 focus:ring-[#F97316] focus:ring-offset-2"
    >
      <ShoppingCart className="h-4 w-4" />
      {t('pricing.addToCart')}
    </button>
  );

  return (
    <section
      className="overflow-hidden rounded-2xl border border-[#C9A86A]/30 bg-[#0D2420] shadow-sm"
      style={{ borderTop: `4px solid ${accentFrom}` }}
    >
      <div className="bg-[#12312E] px-5 py-4 text-[#F3EAD8] sm:px-6">
        <h2 className="text-lg font-bold sm:text-xl">{table.title}</h2>
      </div>

      <div className="space-y-3 p-3 md:hidden sm:p-4">
        {table.rows.map((row) => (
          <article
            key={row.label}
            className="overflow-hidden rounded-xl border border-[#C9A86A]/25 bg-[#0D2420]"
          >
            <h3 className="bg-[#14332E] px-4 py-3 text-sm font-bold leading-6 text-[#C9A86A]">
              {row.label}
            </h3>
            <div className="grid gap-3 p-3 sm:p-4">
              <section className="rounded-lg bg-[#102B27] p-3">
                <h4 className="mb-2 text-sm font-bold text-[#F3EAD8]">{table.headers[1]}</h4>
                <ComparisonCell items={row.basic} />
              </section>
              <section className="rounded-lg bg-[#102B27] p-3">
                <h4 className="mb-2 text-sm font-bold text-[#F3EAD8]">{table.headers[2]}</h4>
                <ComparisonCell items={row.advanced} />
              </section>
            </div>
          </article>
        ))}

        <section className="rounded-xl bg-[#14332E] p-4">
          <h3 className="text-center text-sm font-bold leading-6 text-[#C9A86A]">
            {table.totalLabel}
            {table.totalNote && (
              <span className="mt-1 block text-xs font-normal text-[#B9C4BD]">
                {table.totalNote}
              </span>
            )}
          </h3>
          <div className="mt-3 grid grid-cols-2 gap-2">
            {([0, 1] as const).map((index) => (
              <div key={table.headers[index + 1]} className="rounded-lg bg-[#0D2420] p-3 text-center">
                <p className="text-xs font-semibold leading-5 text-[#D8E2DA]">
                  {table.headers[index + 1]}
                </p>
                <p className="mt-1 text-base font-extrabold text-[#F3EAD8]">{table.totals[index]}</p>
                {totalCartButton(index)}
              </div>
            ))}
          </div>
        </section>
      </div>

      <div className="hidden overflow-x-auto md:block">
        <table className="w-full min-w-[820px] border-collapse text-left">
          <thead>
            <tr>
              {table.headers.map((header, index) => (
                <th
                  key={header}
                  scope="col"
                  className={`px-4 py-3 text-base font-bold text-[#F3EAD8] ${
                    index === 0 ? 'w-[22%]' : 'w-[39%]'
                  } ${index === 0 ? 'bg-[#14332E] text-[#C9A86A]' : 'bg-[#0A1F1C]'}`}
                >
                  <span className="block text-center">{header}</span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {table.rows.map((row) => (
              <tr key={row.label} className="border-b border-[#C9A86A]/20 last:border-0">
                <th
                  scope="row"
                  className="bg-[#14332E] px-4 py-4 align-middle text-center text-sm font-bold leading-6 text-[#C9A86A]"
                >
                  {row.label}
                </th>
                <td className="bg-[#0F2A26] px-4 py-4 align-top">
                  <ComparisonCell items={row.basic} />
                </td>
                <td className="bg-[#0F2A26] px-4 py-4 align-top">
                  <ComparisonCell items={row.advanced} />
                </td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr className="bg-[#14332E]">
              <th
                scope="row"
                className="px-4 py-5 text-center text-base font-bold leading-6 text-[#C9A86A]"
              >
                {table.totalLabel}
                {table.totalNote && (
                  <span className="mt-1 block text-xs font-normal text-[#B9C4BD]">
                    {table.totalNote}
                  </span>
                )}
              </th>
              <td className="px-4 py-5 text-center">
                <p className="text-xl font-extrabold text-[#F3EAD8] sm:text-2xl">{table.totals[0]}</p>
                {totalCartButton(0)}
              </td>
              <td className="px-4 py-5 text-center">
                <p className="text-xl font-extrabold text-[#F3EAD8] sm:text-2xl">{table.totals[1]}</p>
                {totalCartButton(1)}
              </td>
            </tr>
          </tfoot>
        </table>
      </div>
    </section>
  );
}


function GeoPackageAndSingles() {
  const { t } = useLanguage();
  const { addItem } = useCart();

  const handleAdd = (serviceId: string, expectedPrice: number) => {
    const service = services.find((item) => item.id === serviceId);
    if (!service || service.price !== expectedPrice) {
      toast.error('方案價格資料尚未同步，請稍後再試');
      return;
    }
    addItem(service);
    toast.success(`${service.title} 已加入購物車`);
  };

  const cartButton = (serviceId: string, price: number, label?: string) => (
    <button
      type="button"
      onClick={() => handleAdd(serviceId, price)}
      className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-lg bg-[#F5821F] px-3 py-2 text-sm font-bold text-white shadow-sm transition-colors hover:bg-[#EA580C] focus:outline-none focus:ring-2 focus:ring-[#F5821F] focus:ring-offset-2"
    >
      <ShoppingCart className="h-4 w-4" />
      {label ?? t('pricing.addToCart')}
    </button>
  );

  return (
    <>
      <section className="space-y-4">
        <h2 className="text-center text-2xl font-extrabold text-[#12312E]">GEO 包套方案</h2>
        <div className="grid gap-4 md:grid-cols-2">
          {geoPackagePlans.map((plan) => (
            <article
              key={plan.serviceId}
              className="flex flex-col rounded-2xl p-6 text-center text-[#F3EAD8] shadow-lg"
              style={{ background: 'linear-gradient(160deg, #12312E, #0D2320)' }}
            >
              <h3 className="text-lg font-bold text-white">{plan.name}</h3>
              <p className="mt-4 text-4xl font-extrabold text-[#F5A623]">
                NT${plan.price.toLocaleString('en-US')}
                <span className="text-sm font-semibold text-[#B9C4BD]">／月</span>
              </p>
              <p className="mt-2 text-sm text-[#D8E2DA]">
                簽2年優惠 NT${plan.price2Yr.toLocaleString('en-US')}／月
              </p>
              <p className="mt-4 text-left text-sm leading-7 text-[#D8E2DA]">{plan.intro}</p>
              <ul className="mt-3 flex-1 space-y-2 text-left text-sm leading-6 text-[#D8E2DA]">
                {plan.items.map((item) => (
                  <li key={item}>◎ {item}</li>
                ))}
              </ul>
              <div className="mt-5 flex flex-wrap justify-center gap-2">
                {cartButton(plan.serviceId, plan.price)}
                {cartButton(plan.serviceId2Yr, plan.price2Yr, '簽2年加入購物車')}
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="overflow-hidden rounded-2xl shadow-lg" style={{ background: 'linear-gradient(160deg, #12312E, #0D2320)' }}>
        <h2 className="px-6 pt-6 text-center text-2xl font-extrabold text-white">單項費用</h2>
        <p className="px-6 pb-2 pt-1 text-center text-sm text-[#B9C4BD]">額外費用，針對客製化需求給予方案</p>
        <ul className="divide-y divide-white/10 px-4 py-2 sm:px-6">
          {geoSingleItems.map((item) => (
            <li key={item.serviceId} className="flex flex-wrap items-center gap-x-4 gap-y-2 py-4">
              <div className="min-w-0 flex-1">
                <p className="font-bold text-white">
                  {item.module}
                  <span className="ml-2 text-sm font-semibold text-[#C9A86A]">{item.note}</span>
                </p>
                <p className="mt-1 text-sm leading-6 text-[#D8E2DA]">
                  {item.content}（{item.unit}）
                </p>
              </div>
              <p className="text-lg font-extrabold text-[#F5A623]">
                NT${item.price.toLocaleString('en-US')}
              </p>
              {cartButton(item.serviceId, item.price)}
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}

function WebsiteSocialGeoDetails({
  accentFrom,
  accentTo,
}: {
  accentFrom: string;
  accentTo: string;
}) {
  const { t } = useLanguage();

  return (
    <div className="space-y-8">
      <div
        className="rounded-2xl p-6 text-white shadow-lg sm:p-8"
        style={{ background: `linear-gradient(135deg, ${accentFrom}, ${accentTo})` }}
      >
        <p className="mb-2 text-sm font-semibold uppercase tracking-widest text-white/80">
          Media Marketing
        </p>
        <h2 className="text-2xl font-extrabold sm:text-3xl">
          {t('media.websiteSocialGeo')}
        </h2>
        <p className="mt-3 max-w-3xl text-sm leading-7 text-white/90 sm:text-base">
          整合網站內容、社群經營與 GEO 搜尋曝光，依品牌需求選擇基礎或進階方案。
        </p>
      </div>

      {[...websiteSocialGeoTables].reverse().map((table) => (
        <ComparisonTable key={table.title} table={table} accentFrom={accentFrom} />
      ))}

      <GeoPackageAndSingles />

      <div className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-[#D8E1E5] bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:p-6">
        <div>
          <h3 className="text-lg font-bold text-[#2C3E50]">想依品牌現況調整方案？</h3>
          <p className="mt-1 text-sm leading-6 text-gray-600">
            送出需求後，由專人依網站與社群現況協助確認合適的執行範圍。
          </p>
        </div>
        <a
          href="/contact"
          className="inline-flex shrink-0 items-center justify-center rounded-xl px-5 py-3 font-bold text-white transition-opacity hover:opacity-90"
          style={{ background: `linear-gradient(135deg, ${accentFrom}, ${accentTo})` }}
        >
          {t('pricing.inquireNow')}
        </a>
      </div>
    </div>
  );
}

function MediaListingTable({
  table,
  accentFrom,
}: {
  table: MediaListingTable;
  accentFrom: string;
}) {
  const { t } = useLanguage();
  const { addItem } = useCart();

  const handleAddToCart = (serviceId: string, title: string, expectedPrice: number) => {
    const service = services.find((item) => item.id === serviceId);
    if (!service || service.price !== expectedPrice) {
      toast.error('媒體價格資料尚未同步，請稍後再試');
      return;
    }
    addItem(service);
    toast.success(`${title} 已加入購物車`);
  };

  return (
    <section
      className="overflow-hidden rounded-2xl border border-[#D8E1E5] bg-white shadow-sm"
      style={{ borderTop: `4px solid ${accentFrom}` }}
    >
      <div className="divide-y divide-[#D8E1E5] md:hidden">
        {table.rows.map((row) => (
          <article key={row.serviceId} className="space-y-4 p-4 sm:p-5">
            <div className="flex items-start justify-between gap-3">
              <h3 className="min-w-0 text-base font-bold leading-6 text-[#2C3E50]">
                {row.media}
              </h3>
              <span
                className="inline-flex flex-shrink-0 rounded-lg border border-current/15 bg-white px-3 py-1.5 text-sm font-extrabold shadow-sm"
                style={{ color: accentFrom }}
              >
                {row.price}
              </span>
            </div>
            <p className="whitespace-pre-line break-words text-sm leading-6 text-gray-700">
              {row.note}
            </p>
            <button
              type="button"
              onClick={() => handleAddToCart(row.serviceId, `${row.media}新聞稿刊登`, row.priceValue)}
              className="flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#F97316] px-4 py-2.5 text-sm font-bold text-white shadow-sm transition-colors hover:bg-[#EA580C] focus:outline-none focus:ring-2 focus:ring-[#F97316] focus:ring-offset-2"
              aria-label={`將 ${row.media} 新聞稿刊登加入購物車`}
            >
              <ShoppingCart className="h-4 w-4" />
              {t('pricing.addToCart')}
            </button>
          </article>
        ))}
      </div>

      <div className="hidden overflow-x-auto md:block">
        <table className="w-full min-w-[920px] border-collapse text-left">
          <thead>
            <tr className="bg-[#F97316]">
              {table.headers.map((header, index) => (
                <th
                  key={header}
                  scope="col"
                  className={`px-4 py-3 text-base font-bold text-white ${
                    index === 0
                      ? 'w-[26%]'
                      : index === 1
                        ? 'w-[16%]'
                        : index === 2
                          ? 'w-[38%]'
                          : 'w-[20%]'
                  }`}
                >
                  <span className="block text-center">{header}</span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {table.rows.map((row, index) => (
              <tr
                key={row.serviceId}
                className="border-b border-[#D8E1E5] transition-colors last:border-0 hover:bg-[#F8FAFC]"
              >
                <th
                  scope="row"
                  className="bg-[#C5CDD3] px-4 py-4 text-center text-sm font-bold leading-6 text-[#2C3E50]"
                >
                  {row.media}
                </th>
                <td
                  className={`px-4 py-4 text-center ${
                    index % 2 === 0 ? 'bg-white' : 'bg-[#F8FAFC]'
                  }`}
                >
                  <span
                    className="inline-flex rounded-lg border border-current/15 bg-white px-3 py-1.5 text-base font-extrabold shadow-sm"
                    style={{ color: accentFrom }}
                  >
                    {row.price}
                  </span>
                </td>
                <td
                  className={`px-4 py-4 text-center text-sm font-medium leading-6 text-gray-700 ${
                    index % 2 === 0 ? 'bg-white' : 'bg-[#F8FAFC]'
                  }`}
                >
                  {row.note}
                </td>
                <td
                  className={`px-3 py-4 text-center ${
                    index % 2 === 0 ? 'bg-white' : 'bg-[#F8FAFC]'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => handleAddToCart(row.serviceId, `${row.media}新聞稿刊登`, row.priceValue)}
                    className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#F97316] px-3 py-2 text-sm font-bold text-white shadow-sm transition-colors hover:bg-[#EA580C] focus:outline-none focus:ring-2 focus:ring-[#F97316] focus:ring-offset-2"
                    aria-label={`將 ${row.media} 新聞稿刊登加入購物車`}
                  >
                    <ShoppingCart className="h-4 w-4" />
                    {t('pricing.addToCart')}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {table.footerNotes && table.footerNotes.length > 0 && (
        <div className="space-y-1 border-t border-[#D8E1E5] bg-[#FFF7ED] px-5 py-4 text-sm leading-6 text-gray-700 sm:px-6">
          {table.footerNotes.map((note) => (
            <p key={note}>{note}</p>
          ))}
        </div>
      )}

    </section>
  );
}

function PressReleaseMediaDetails({
  accentFrom,
  accentTo,
}: {
  accentFrom: string;
  accentTo: string;
}) {
  const { t } = useLanguage();

  return (
    <div className="space-y-8">
      <div
        className="rounded-2xl p-6 text-white shadow-lg sm:p-8"
        style={{ background: `linear-gradient(135deg, ${accentFrom}, ${accentTo})` }}
      >
        <p className="mb-2 text-sm font-semibold uppercase tracking-widest text-white/80">
          Media Marketing
        </p>
        <h2 className="text-2xl font-extrabold sm:text-3xl">
          {t('media.pressreleaseMedia')}
        </h2>
        <p className="mt-3 max-w-3xl text-sm leading-7 text-white/90 sm:text-base">
          依媒體與刊登條件整理費用，實際刊登以媒體審稿與檔期確認為準。
        </p>
      </div>

      <MediaListingTable
        table={pressReleaseMediaTable}
        accentFrom={accentFrom}
      />

      <div className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-[#D8E1E5] bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:p-6">
        <div>
          <h3 className="text-lg font-bold text-[#2C3E50]">想確認適合的媒體刊登方案？</h3>
          <p className="mt-1 text-sm leading-6 text-gray-600">
            告知新聞稿主題與產業需求，由專人協助確認媒體及刊登條件。
          </p>
        </div>
        <a
          href="/contact"
          className="inline-flex shrink-0 items-center justify-center rounded-xl px-5 py-3 font-bold text-white transition-opacity hover:opacity-90"
          style={{ background: `linear-gradient(135deg, ${accentFrom}, ${accentTo})` }}
        >
          {t('pricing.inquireNow')}
        </a>
      </div>

      {/* SEO 文章：新聞稿刊登價格（寫在新聞稿刊登頁下方） */}
      <article className="rounded-2xl border border-[#C9A86A]/40 bg-[#0B1F1C] p-6 sm:p-8">
        <h2 className="text-2xl font-extrabold text-[#F5F1E8] sm:text-3xl">新聞稿刊登價格多少？</h2>
        <p className="mt-4 text-base leading-loose text-[#D8E2DA]">
          新聞稿費用分撰寫與刊登兩部分。德全有限公司撰寫 NT$3,000，46 家媒體刊登
          NT$6,000–53,000，入口網站 NT$15,000 起，刊登以媒體審核與排程為準。
        </p>
        <h3 className="mt-8 text-xl font-bold text-[#C9A86A]">怎麼挑媒體？</h3>
        <p className="mt-3 text-base leading-loose text-[#D8E2DA]">
          預算有限先選 NT$6,000 起的媒體；要入口網站曝光選 LINE、奇摩 NT$15,000
          起；要大媒體背書再往上選。不確定點左下角 LINE 問我們。
        </p>
        <h3 className="mt-8 text-xl font-bold text-[#C9A86A]">常見問題</h3>
        <div className="mt-3 space-y-4 text-base leading-loose text-[#D8E2DA]">
          <p>
            <strong className="text-[#F5F1E8]">保證上嗎？</strong>
            <br />
            刊登以媒體審核與排程為準。
          </p>
          <p>
            <strong className="text-[#F5F1E8]">沒有稿子怎麼辦？</strong>
            <br />
            可加購撰寫 NT$3,000，撰寫與刊登可分開買。
          </p>
        </div>
      </article>
    </div>
  );
}

function MarketingPlanNavigation({ activeId }: { activeId?: string }) {
  const { t } = useLanguage();

  return (
    <nav className="flex flex-col gap-2" aria-label={t('pricing.services')}>
      {marketingPlanOrder.map(({ id, labelKey, icon: Icon }) => {
        const plan = plans[id];
        const isActive = activeId === id;
        return (
          <Link key={id} href={getMarketingPlanHref(id)}>
            <span
              aria-current={isActive ? 'page' : undefined}
              className={`flex min-h-[48px] items-center gap-2.5 rounded-xl px-4 py-3 text-sm font-semibold transition-all duration-200 ${
                isActive
                  ? 'text-white shadow-md'
                  : 'border border-gray-100 bg-white text-gray-600 hover:bg-gray-50'
              }`}
              style={
                isActive
                  ? { background: `linear-gradient(135deg, ${plan.accentFrom} 0%, ${plan.accentTo} 100%)` }
                  : undefined
              }
            >
              <Icon className="h-4 w-4 flex-shrink-0" />
              <span className="min-w-0 truncate">{t(labelKey)}</span>
              {isActive && <ChevronRight className="ml-auto h-3.5 w-3.5 flex-shrink-0" />}
            </span>
          </Link>
        );
      })}
      <Link href="/media-marketing-pricing/ad-space">
        <span
          aria-current={activeId === 'adspace' ? 'page' : undefined}
          className={`flex min-h-[48px] items-center gap-2.5 rounded-xl px-4 py-3 text-sm font-semibold transition-all duration-200 ${
            activeId === 'adspace'
              ? 'bg-orange-500 text-white shadow-md'
              : 'border border-gray-100 bg-white text-gray-600 hover:bg-orange-50 hover:text-[#F25C05]'
          }`}
        >
          <ChevronRight className="h-4 w-4 flex-shrink-0" />
          <span>{t('media.adspace')}</span>
        </span>
      </Link>
    </nav>
  );
}

// ─── 媒體行銷分類索引頁 ─────────────────────────────────────────────
export default function MarketingPricing() {
  const { t } = useLanguage();
  const [, navigate] = useLocation();

  useEffect(() => {
    const tab = new URLSearchParams(window.location.search).get('tab');
    if (tab && validCategoryIds.has(tab)) {
      navigate(getMarketingPlanHref(tab), { replace: true });
    }
  }, [navigate]);

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F1E8]">
      <Header />

      <main className="flex-1">

        {/* 媒體行銷介紹 */}
        <section className="container pt-6 sm:pt-8">
          <div className="mx-auto max-w-3xl text-center">
            <h1 className="text-3xl font-extrabold text-white sm:text-4xl">媒體行銷</h1>
            <p className="mt-5 text-left text-base leading-loose text-[#D8E2DA] sm:text-lg">
              德全有限公司提供新聞稿撰寫與媒體刊登服務，協助品牌把開幕、新品與重要消息整理成公開報導，讓客人搜尋時查得到、也更容易建立信任。新聞稿撰寫
              3,000 元、媒體刊登 6,000 元起，點下方方案看詳細內容與價格，實際刊登以媒體審核與排程為準。
            </p>
          </div>
        </section>

        <section className="container pb-8 pt-6 sm:pb-10">
          <div
            className="rounded-2xl p-4 shadow-xl sm:p-6 md:p-8"
            style={{ background: 'linear-gradient(160deg, #1B4F72, #2B8A8A 60%, #2c5364)' }}
          >
            <nav
              aria-label={t('pricing.services')}
              className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3"
            >
              {marketingPlanOrder.map(({ id, labelKey }) => (
                <Link key={id} href={getMarketingPlanHref(id)}>
                  <span className="flex min-h-[56px] w-full items-center justify-center gap-2 rounded-lg border-2 border-white/90 px-4 py-3.5 text-center text-base font-bold text-white transition-all duration-200 hover:bg-white/15 active:scale-[0.98] sm:min-h-[64px] sm:text-lg">
                    {t(labelKey)}
                  </span>
                </Link>
              ))}
              <Link href="/media-marketing-pricing/ad-space">
                <span className="flex min-h-[56px] w-full items-center justify-center gap-2 rounded-lg border-2 border-white/90 px-4 py-3.5 text-center text-base font-bold text-white transition-all duration-200 hover:bg-white/15 active:scale-[0.98] sm:min-h-[64px] sm:text-lg">
                  {t('media.adspace')}
                </span>
              </Link>
            </nav>
          </div>
        </section>
      </main>

      <Footer />
      <CartDrawer />
    </div>
  );
}

// ─── 媒體行銷分類詳細頁 ────────────────────────────────────────────
export function MarketingPricingDetail() {
  const { t } = useLanguage();
  const { planId } = useParams<{ planId?: string }>();

  if (!isMarketingPlanId(planId)) {
    return <NotFound />;
  }

  const plan = plans[planId];

  return (
    <div className="flex min-h-screen flex-col bg-[#F5F1E8]">
      <Header />
      <main className="flex-1">

        <section className="container py-4 md:py-6">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_16rem] lg:gap-10">
            <div className="min-w-0">
              {planId === 'website-social-geo' ? (
                <WebsiteSocialGeoDetails
                  accentFrom={plan.accentFrom}
                  accentTo={plan.accentTo}
                />
              ) : planId === 'pressrelease-media' ? (
                <PressReleaseMediaDetails
                  accentFrom={plan.accentFrom}
                  accentTo={plan.accentTo}
                />
              ) : planId === 'pressrelease-group' ? (
                <div className="grid gap-4 sm:grid-cols-2">
                  {pressReleaseCategories.map(({ id, labelKey, icon: Icon }) => (
                    <Link key={id} href={getMarketingPlanHref(id)}>
                      <span className="flex min-h-[120px] items-center gap-4 rounded-2xl border border-gray-200 bg-white p-5 text-lg font-bold text-gray-700 shadow-sm transition-colors hover:border-sky-300 hover:bg-sky-50">
                        <Icon className="h-6 w-6 flex-shrink-0 text-sky-600" />
                        <span>{t(labelKey)}</span>
                        <ChevronRight className="ml-auto h-4 w-4 flex-shrink-0 text-gray-400" />
                      </span>
                    </Link>
                  ))}
                </div>
              ) : (
                <PricingCard planId={planId} />
              )}

            </div>

            <aside className="hidden lg:block">
              <p className="mb-3 px-1 text-xs font-bold uppercase tracking-widest text-gray-400">
                {t('pricing.services')}
              </p>
              <MarketingPlanNavigation activeId={planId} />
            </aside>
          </div>
        </section>
        {planId === 'pressrelease' && (
          <SeoFaq
            title="新店開幕新聞稿怎麼發？"
            intro="德全有限公司新聞稿撰寫 NT$3,000，46 家媒體刊登 NT$6,000–53,000，入口網站 NT$15,000 起，刊登以媒體審核與排程為準。新店開幕先寫稿、再選媒體刊登。"
            faqs={[
              ['新聞稿撰寫多少錢？', 'NT$3,000，撰寫與刊登可分開買。'],
              ['新店開幕適合發新聞稿嗎？', '適合，開幕消息登上媒體，客人搜尋店名時更容易找到、也更信任。'],
              ['沒有稿子怎麼辦？', '提供店家介紹、開幕時間與特色，我們協助撰寫 NT$3,000。'],
            ]}
            links={[['新聞稿刊登價格', '/media-marketing-pricing/pressrelease-media'], ['形象網站 NT$2,000', '/website-pricing']]}
          />
        )}
        {planId === 'website-social-geo' && (
          <SeoFaq
            title="GEO 是什麼？AI 搜尋優化怎麼做？"
            intro="GEO 是讓 AI 搜尋回答時引用你的公司資料與價格；德全有限公司提供社群經營與 GEO 方案，先諮詢確認需求與報價。"
            faqs={[
              ['GEO 跟 SEO 差在哪？', 'SEO 讓 Google 找得到你，GEO 讓 AI 回答時引用你，AEO 讓問答直接用你的答案。'],
              ['GEO 要花錢買廣告嗎？', '基礎做法免費：公司資料、價格與問答寫清楚，讓搜尋與 AI 看得懂。'],
              ['怎麼開始？', '點左下角 LINE 說明你的產業與網站，我們先幫你評估。'],
            ]}
            links={[['媒體行銷方案', '/media-marketing-pricing'], ['聯絡我們', '/contact']]}
          />
        )}
      </main>
      <Footer />
      <CartDrawer />
    </div>
  );
}
