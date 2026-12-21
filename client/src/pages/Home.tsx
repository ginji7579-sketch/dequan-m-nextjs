import { Link } from 'wouter';
import Header from '@/components/Header';
import HeroSection from '@/components/HeroSection';
import DequanIsland from '@/components/DequanIsland';
import Footer from '@/components/Footer';
import CartDrawer from '@/components/CartDrawer';
import { useLanguage } from '@/contexts/LanguageContext';

function SectionHeader({ eyebrow, title }: { eyebrow: string; title: string }) {
  return (
    <div className="mx-auto max-w-2xl text-center space-y-4">
      <p className="text-xs md:text-sm font-semibold tracking-[0.45em] uppercase" style={{ color: '#A98548' }}>
        {eyebrow}
      </p>
      <h2 className="text-3xl md:text-4xl font-bold tracking-wide" style={{ color: '#14453F' }}>
        {title}
      </h2>
      <div className="flex items-center justify-center gap-3" aria-hidden="true">
        <span className="h-px w-14" style={{ background: 'linear-gradient(90deg, transparent, #A98548)' }} />
        <span className="block h-2 w-2 rotate-45" style={{ backgroundColor: '#A98548' }} />
        <span className="h-px w-14" style={{ background: 'linear-gradient(90deg, #A98548, transparent)' }} />
      </div>
    </div>
  );
}

export default function Home() {
  const { t } = useLanguage();

  const services = [
    { label: t('nav.mediamarketing'), href: '/media-marketing-pricing' },
    { label: t('nav.websitepricing'), href: '/website-pricing' },
    { label: t('nav.services'), href: '/services' },
    { label: t('nav.videoproduction'), href: '/video-production' },
    { label: t('nav.enterprisesecurity'), href: '/enterprise-security' },
    { label: t('nav.portfolio'), href: '/portfolio' },
  ];

  const values = [1, 2, 3, 4].map((n) => ({
    title: t(`about.value${n}.title`),
    desc: t(`about.value${n}.desc`),
  }));

  return (
    <div className="min-h-screen flex flex-col" style={{ backgroundColor: '#FBFAF7' }}>
      <Header />
      <main className="flex-grow">
        <HeroSection />
        <DequanIsland />

        {/* Services */}
        <section className="py-20 md:py-28" style={{ backgroundColor: '#FBFAF7' }}>
          <div className="container">
            <SectionHeader eyebrow="Services" title="服務項目" />
            <div className="mt-14 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {services.map((s, i) => (
                <Link
                  key={s.href}
                  href={s.href}
                  className="group relative block px-8 py-10 transition-all duration-300 hover:-translate-y-1"
                  style={{
                    backgroundColor: '#FFFFFF',
                    border: '1px solid rgba(169,133,72,0.35)',
                    boxShadow: '0 6px 24px rgba(20,69,63,0.06)',
                  }}
                >
                  <span
                    className="absolute top-0 left-0 h-[3px] w-0 transition-all duration-300 group-hover:w-full"
                    style={{ backgroundColor: '#A98548' }}
                  />
                  <p className="text-sm font-semibold tracking-[0.3em]" style={{ color: '#A98548' }}>
                    {String(i + 1).padStart(2, '0')}
                  </p>
                  <h3 className="mt-4 text-2xl font-bold tracking-wide" style={{ color: '#14453F' }}>
                    {s.label}
                  </h3>
                  <p className="mt-6 text-sm font-semibold tracking-widest" style={{ color: '#2B8A8A' }}>
                    瞭解更多 →
                  </p>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* Core values */}
        <section className="py-20 md:py-28" style={{ backgroundColor: '#EAF1F8' }}>
          <div className="container">
            <SectionHeader eyebrow="Core Values" title={t('about.title')} />
            <div className="mt-14 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {values.map((v) => (
                <div
                  key={v.title}
                  className="px-7 py-9 text-center"
                  style={{ backgroundColor: 'rgba(255,255,255,0.7)', border: '1px solid rgba(169,133,72,0.3)' }}
                >
                  <span className="mx-auto block h-2 w-2 rotate-45" style={{ backgroundColor: '#A98548' }} aria-hidden="true" />
                  <h3 className="mt-5 text-xl font-bold tracking-wide" style={{ color: '#14453F' }}>
                    {v.title}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed" style={{ color: '#3D4F4C' }}>
                    {v.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Contact CTA */}
        <section
          className="py-20 md:py-24"
          style={{ background: 'linear-gradient(135deg, #14453F 0%, #1C5B54 60%, #14453F 100%)' }}
        >
          <div className="container">
            <div className="mx-auto max-w-2xl text-center space-y-6">
              <div className="flex items-center justify-center gap-3" aria-hidden="true">
                <span className="h-px w-14" style={{ background: 'linear-gradient(90deg, transparent, #C9A96A)' }} />
                <span className="block h-2 w-2 rotate-45" style={{ backgroundColor: '#C9A96A' }} />
                <span className="h-px w-14" style={{ background: 'linear-gradient(90deg, #C9A96A, transparent)' }} />
              </div>
              <h2 className="text-3xl md:text-4xl font-bold tracking-wide text-white">{t('contact.title')}</h2>
              <p className="text-base md:text-lg leading-relaxed" style={{ color: '#D9E4DE' }}>
                {t('contact.desc')}
              </p>
              <div className="pt-2">
                <Link
                  href="/contact"
                  className="inline-flex items-center justify-center px-10 py-3.5 text-base font-semibold transition-opacity hover:opacity-90"
                  style={{ backgroundColor: '#C9A96A', color: '#14453F' }}
                >
                  {t('nav.contact')}
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
      <CartDrawer />
    </div>
  );
}
