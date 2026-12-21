import { lazy, Suspense } from 'react';
import { Link } from 'wouter';
import { useLanguage } from '@/contexts/LanguageContext';

const BlobLogoScene = lazy(() => import('./BlobLogo'));

function Ornament() {
  return (
    <div className="flex items-center justify-center gap-3" aria-hidden="true">
      <span className="h-px w-14 md:w-20" style={{ background: 'linear-gradient(90deg, transparent, #A98548)' }} />
      <span className="block h-2 w-2 rotate-45" style={{ backgroundColor: '#A98548' }} />
      <span className="h-px w-14 md:w-20" style={{ background: 'linear-gradient(90deg, #A98548, transparent)' }} />
    </div>
  );
}

export default function HeroSection() {
  const { t } = useLanguage();

  return (
    <section
      className="relative overflow-hidden"
      style={{
        background: 'radial-gradient(ellipse 70% 50% at 50% 0%, #26305e 0%, #141a38 55%, #0d1129 100%)',
        
      }}
    >
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse 55% 45% at 50% 0%, rgba(169,133,72,0.18), transparent 70%)',
        }}
      ></div>

      <div className="container relative z-10 pt-20 pb-16 md:pt-28 md:pb-24">
        <div className="mx-auto max-w-3xl text-center space-y-7 animate-fade-in-up">
          <p className="text-xs md:text-sm font-semibold tracking-[0.45em] uppercase" style={{ color: '#A98548' }}>
            DEQUAN-M CO.LTD
          </p>

          <Ornament />

          <h1 className="text-4xl md:text-6xl font-bold leading-tight tracking-wide" style={{ color: '#F3EAD8' }}>
            {t('hero.title')}
          </h1>

          <p className="mx-auto max-w-xl text-lg md:text-xl leading-relaxed" style={{ color: '#C9D4EA' }}>
            {t('hero.desc')}
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-2">
            <Link
              href="/contact"
              className="inline-flex items-center justify-center px-9 py-3.5 text-base font-semibold text-white transition-opacity hover:opacity-90"
              style={{ backgroundColor: '#1C5B54', boxShadow: '0 10px 24px rgba(20,69,63,0.25)' }}
            >
              {t('nav.contact')}
            </Link>
            <Link
              href="/portfolio"
              className="inline-flex items-center justify-center px-9 py-3.5 text-base font-semibold transition-colors hover:bg-white/60"
              style={{ color: '#F3EAD8', border: '1px solid #A98548', backgroundColor: 'rgba(255,255,255,0.08)' }}
            >
              {t('nav.portfolio')}
            </Link>
          </div>
        </div>

        <div className="mt-14 md:mt-16 flex justify-center animate-fade-in">
          <div
            className="relative rounded-full p-3"
            style={{
              border: '1px solid rgba(169,133,72,0.55)',
              backgroundColor: 'rgba(255,255,255,0.08)',
              boxShadow: '0 24px 60px rgba(0,0,0,0.45), inset 0 0 0 6px rgba(255,255,255,0.08)',
            }}
          >
            <Suspense fallback={<div className="w-[260px] h-[260px] md:w-[380px] md:h-[380px]" />}>
              <BlobLogoScene className="w-[260px] h-[260px] md:w-[380px] md:h-[380px]" />
            </Suspense>
          </div>
        </div>
      </div>
    </section>
  );
}
