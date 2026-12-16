import { lazy, Suspense } from 'react';

const BlobLogoScene = lazy(() => import('./BlobLogo'));

export default function HeroSection() {
  return (
    <section
      className="relative min-h-[calc(100vh-80px)] flex items-center overflow-hidden"
      style={{
        backgroundImage: `linear-gradient(120deg, rgba(146,112,58,0.96) 0%, rgba(201,169,106,0.92) 48%, rgba(169,133,72,0.95) 100%), url('/images/hero_bg.webp')`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat',
      }}
    >
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'linear-gradient(105deg, rgba(230,200,122,0.35) 0%, rgba(201,169,106,0.18) 45%, rgba(146,112,58,0.10) 100%)',
        }}
      ></div>

      <div className="container relative z-10 py-16 md:py-24">
        <div className="flex flex-col items-center justify-center gap-10 md:gap-12">
          {/* Centered Dequan logo, like the Hongmen emblem on its homepage */}
          <div className="relative animate-fade-in-up">
            <div
              className="absolute -inset-10 rounded-full pointer-events-none"
              style={{
                background:
                  'radial-gradient(circle, rgba(255,240,200,0.55) 0%, rgba(230,200,122,0.25) 45%, rgba(230,200,122,0) 70%)',
              }}
            ></div>
            <img
              src="/images/logo.jpg"
              alt="德全有限公司 Logo"
              loading="eager"
              decoding="async"
              className="relative w-[280px] h-[280px] md:w-[400px] md:h-[400px] object-cover rounded-[2rem] shadow-2xl ring-1 ring-white/40"
            />
          </div>

          {/* 3D Animated Blob Logo */}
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
