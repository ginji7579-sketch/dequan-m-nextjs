import { lazy, Suspense } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';

const BlobLogoScene = lazy(() => import('./BlobLogo'));

export default function HeroSection() {
  const { t } = useLanguage();

  return (
    <section
      className="relative min-h-[calc(100vh-80px)] flex items-center overflow-hidden"
      style={{
        backgroundImage: `linear-gradient(135deg, rgba(11,18,32,0.97) 0%, rgba(20,33,61,0.95) 55%, rgba(11,18,32,0.97) 100%), url('/images/hero_bg.webp')`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat',
      }}
    >
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse 60% 50% at 85% 15%, rgba(201,164,92,0.16) 0%, rgba(201,164,92,0) 60%), radial-gradient(ellipse 50% 45% at 10% 90%, rgba(201,164,92,0.10) 0%, rgba(201,164,92,0) 60%), linear-gradient(105deg, rgba(11,18,32,0.55) 0%, rgba(20,33,61,0.25) 50%, rgba(11,18,32,0.05) 100%)',
        }}
      ></div>

      <div className="container relative z-10 py-16 md:py-24">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
          {/* Left Column: Heading and copy */}
          <div className="space-y-6 animate-fade-in-up">
            <div className="space-y-3">
              <div style={{ width: '64px', height: '2px', background: 'linear-gradient(90deg, #C9A45C, rgba(201,164,92,0.25))' }}></div>
              <h1
                className="text-3xl md:text-5xl font-bold leading-tight"
                style={{
                  backgroundImage: 'linear-gradient(92deg, #F5EFE0 0%, #E6C87A 55%, #C9A45C 100%)',
                  WebkitBackgroundClip: 'text',
                  backgroundClip: 'text',
                  color: 'transparent',
                }}
              >
                {t('hero.title')}
              </h1>
            </div>

            <div className="space-y-4 text-xl md:text-2xl font-semibold leading-relaxed max-w-lg mt-6" style={{ color: '#EFE7D6' }}>
              <p>
                {t('hero.desc')}
              </p>
            </div>
          </div>

          {/* Right Column: 3D Animated Blob Logo */}
          <div className="flex justify-center items-center animate-fade-in">
            <Suspense fallback={<div className="w-[300px] h-[300px] md:w-[480px] md:h-[480px]" />}>
              <BlobLogoScene className="w-[300px] h-[300px] md:w-[480px] md:h-[480px]" />
            </Suspense>
          </div>
        </div>
      </div>
    </section>
  );
}
