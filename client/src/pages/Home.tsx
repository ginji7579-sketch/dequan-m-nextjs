import { Link } from 'wouter';
import {
  ArrowRight,
  ArrowUpRight,
  Newspaper,
  MonitorSmartphone,
  Palette,
  Clapperboard,
  ShieldCheck,
  LayoutGrid,
} from 'lucide-react';
import Header from '@/components/Header';
import HeroSection from '@/components/HeroSection';
import Footer from '@/components/Footer';
import CartDrawer from '@/components/CartDrawer';
import { useLanguage } from '@/contexts/LanguageContext';

/**
 * Home Page - Main landing page
 * Clean, light corporate layout: hero, service entries, contact CTA.
 */
export default function Home() {
  const { t } = useLanguage();

  const services = [
    { href: '/media-marketing-pricing', label: t('nav.mediamarketing'), Icon: Newspaper, tone: 'green' },
    { href: '/website-pricing', label: t('nav.websitepricing'), Icon: MonitorSmartphone, tone: 'orange' },
    { href: '/services', label: t('nav.services'), Icon: Palette, tone: 'green' },
    { href: '/video-production', label: t('nav.videoproduction'), Icon: Clapperboard, tone: 'orange' },
    { href: '/enterprise-security', label: t('nav.enterprisesecurity'), Icon: ShieldCheck, tone: 'green' },
    { href: '/portfolio', label: t('nav.portfolio'), Icon: LayoutGrid, tone: 'orange' },
  ] as const;

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <Header />
      <main className="flex-grow">
        <HeroSection />

        {/* Service entries */}
        <section className="relative bg-white">
          <div className="container py-16 md:py-24">
            <div className="flex items-end justify-between gap-6">
              <div>
                <p className="text-xs md:text-sm font-semibold tracking-[0.22em] text-[#2F7A69]">SERVICES</p>
                <h2 className="mt-3 text-2xl md:text-4xl font-bold tracking-tight text-slate-900">
                  {t('pricing.services')}
                </h2>
                <span className="mt-4 flex gap-1.5" aria-hidden="true">
                  <span className="h-1.5 w-12 rounded-full bg-[#3A8E7D]" />
                  <span className="h-1.5 w-4 rounded-full bg-[#F28C28]" />
                </span>
              </div>
            </div>

            <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {services.map(({ href, label, Icon, tone }) => (
                <Link
                  key={href}
                  href={href}
                  className="group relative overflow-hidden rounded-3xl border border-slate-100 bg-white p-7 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-slate-200/80 hover:border-[#3A8E7D]/25"
                >
                  <span
                    className={`absolute inset-x-0 top-0 h-1 ${tone === 'green' ? 'bg-[#3A8E7D]' : 'bg-[#F28C28]'} opacity-0 transition group-hover:opacity-100`}
                    aria-hidden="true"
                  />
                  <span
                    className={`inline-flex h-14 w-14 items-center justify-center rounded-2xl ${
                      tone === 'green'
                        ? 'bg-[#3A8E7D]/[0.09] text-[#2F7A69]'
                        : 'bg-[#F28C28]/[0.11] text-[#C96F14]'
                    }`}
                  >
                    <Icon className="h-7 w-7" />
                  </span>
                  <span className="mt-6 flex items-center justify-between gap-3">
                    <span className="text-xl font-bold text-slate-900">{label}</span>
                    <ArrowUpRight className="h-5 w-5 shrink-0 text-slate-300 transition group-hover:text-[#3A8E7D]" />
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* Contact CTA */}
        <section className="bg-white pb-16 md:pb-24">
          <div className="container">
            <div
              className="relative overflow-hidden rounded-[2rem] px-7 py-12 md:px-14 md:py-16 text-center"
              style={{
                background:
                  'radial-gradient(520px 260px at 90% 0%, rgba(242,140,40,0.16), transparent 60%), linear-gradient(120deg, #EEF6F3 0%, #F7FAF8 55%, #FFF6EC 100%)',
              }}
            >
              <h2 className="text-2xl md:text-4xl font-bold tracking-tight text-slate-900">
                {t('hero.title')}
              </h2>
              <p className="mx-auto mt-4 max-w-2xl text-base md:text-lg leading-relaxed text-slate-600">
                {t('hero.desc')}
              </p>
              <Link
                href="/contact"
                className="mt-8 inline-flex items-center justify-center gap-2 rounded-full bg-[#3A8E7D] px-9 py-3.5 text-base font-semibold text-white shadow-lg shadow-[#3A8E7D]/25 transition hover:bg-[#2F7A69]"
              >
                {t('nav.contact')}
                <ArrowRight className="h-5 w-5" />
              </Link>
            </div>
          </div>
        </section>
      </main>
      <Footer />
      <CartDrawer />
    </div>
  );
}
