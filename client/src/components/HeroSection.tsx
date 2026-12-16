import { lazy, Suspense } from 'react';
import { Link } from 'wouter';
import { ArrowRight, Newspaper, MonitorSmartphone } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';

const BlobLogoScene = lazy(() => import('./BlobLogo'));

export default function HeroSection() {
  const { t } = useLanguage();

  return (
    <section className="relative overflow-hidden bg-white">
      {/* Soft brand-tinted backdrop */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(720px 420px at 88% 8%, rgba(58,142,125,0.14), transparent 62%), radial-gradient(560px 380px at 4% 96%, rgba(242,140,40,0.12), transparent 60%), linear-gradient(180deg, #FBFDFC 0%, #FFFFFF 55%, #F6FAF8 100%)',
        }}
      />
      <div
        className="absolute inset-0 pointer-events-none opacity-[0.35]"
        style={{
          backgroundImage: 'radial-gradient(rgba(58,142,125,0.18) 1px, transparent 1px)',
          backgroundSize: '26px 26px',
          maskImage: 'linear-gradient(180deg, black, transparent 78%)',
          WebkitMaskImage: 'linear-gradient(180deg, black, transparent 78%)',
        }}
      />

      <div className="container relative z-10 pt-14 pb-16 md:pt-24 md:pb-28">
        <div className="grid grid-cols-1 lg:grid-cols-[1.05fr_0.95fr] gap-12 lg:gap-8 items-center">
          {/* Copy */}
          <div className="animate-fade-in-up text-center lg:text-left">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#3A8E7D]/25 bg-[#3A8E7D]/[0.06] px-4 py-1.5 text-xs md:text-sm font-semibold tracking-[0.18em] text-[#2F7A69]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#F28C28]" />
              DEQUAN-M CO.LTD
            </span>

            <h1 className="mt-7 text-4xl md:text-6xl font-bold leading-[1.18] tracking-tight text-slate-900">
              {t('hero.title')}
              <span className="mt-5 flex justify-center lg:justify-start gap-1.5" aria-hidden="true">
                <span className="h-1.5 w-14 rounded-full bg-[#3A8E7D]" />
                <span className="h-1.5 w-5 rounded-full bg-[#F28C28]" />
              </span>
            </h1>

            <p className="mt-6 mx-auto lg:mx-0 max-w-xl text-lg md:text-xl leading-relaxed text-slate-600">
              {t('hero.desc')}
            </p>

            <div className="mt-9 flex flex-col sm:flex-row justify-center lg:justify-start gap-3.5">
              <Link
                href="/contact"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-[#3A8E7D] px-8 py-3.5 text-base font-semibold text-white shadow-lg shadow-[#3A8E7D]/25 transition hover:bg-[#2F7A69] hover:shadow-[#3A8E7D]/35"
              >
                {t('nav.contact')}
                <ArrowRight className="h-5 w-5" />
              </Link>
              <Link
                href="/portfolio"
                className="inline-flex items-center justify-center gap-2 rounded-full border border-slate-200 bg-white px-8 py-3.5 text-base font-semibold text-slate-700 shadow-sm transition hover:border-[#3A8E7D]/40 hover:text-[#2F7A69]"
              >
                {t('nav.portfolio')}
              </Link>
            </div>
          </div>

          {/* 3D visual */}
          <div className="relative animate-fade-in mx-auto w-full max-w-[520px]">
            <div className="absolute -inset-6 rounded-[2.5rem] bg-gradient-to-br from-[#3A8E7D]/15 via-transparent to-[#F28C28]/15 blur-xl" aria-hidden="true" />
            <div className="relative rounded-[2rem] border border-slate-100 bg-white/80 shadow-2xl shadow-slate-200/70 backdrop-blur px-4 py-6 md:py-8">
              <div className="flex justify-center items-center">
                <Suspense fallback={<div className="w-[280px] h-[280px] md:w-[420px] md:h-[420px]" />}>
                  <BlobLogoScene className="w-[280px] h-[280px] md:w-[420px] md:h-[420px]" />
                </Suspense>
              </div>
              <div className="mt-2 flex flex-wrap justify-center gap-2.5 pb-2">
                <Link
                  href="/media-marketing-pricing"
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#3A8E7D]/[0.08] px-4 py-2 text-sm font-semibold text-[#2F7A69] transition hover:bg-[#3A8E7D]/[0.16]"
                >
                  <Newspaper className="h-4 w-4" />
                  {t('nav.mediamarketing')}
                </Link>
                <Link
                  href="/website-pricing"
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#F28C28]/[0.10] px-4 py-2 text-sm font-semibold text-[#C96F14] transition hover:bg-[#F28C28]/[0.20]"
                >
                  <MonitorSmartphone className="h-4 w-4" />
                  {t('nav.websitepricing')}
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
