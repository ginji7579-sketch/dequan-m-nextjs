import { ClipboardCheck, KeyRound, ScanSearch, ShoppingCart } from 'lucide-react';
import { toast } from 'sonner';
import CartDrawer from '@/components/CartDrawer';
import Footer from '@/components/Footer';
import Header from '@/components/Header';
import SeoFaq from '@/components/SeoFaq';
import { useCart } from '@/contexts/CartContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { services } from '@/data/services';

const serviceCards = [
  { icon: ScanSearch, title: 'security.assessment.title', description: 'security.assessment.desc' },
  { icon: KeyRound, title: 'security.access.title', description: 'security.access.desc' },
  { icon: ClipboardCheck, title: 'security.readiness.title', description: 'security.readiness.desc' },
];

const approachSteps = [
  { title: 'security.step1.title', description: 'security.step1.desc' },
  { title: 'security.step2.title', description: 'security.step2.desc' },
  { title: 'security.step3.title', description: 'security.step3.desc' },
];

export default function EnterpriseSecurityPage() {
  const { t } = useLanguage();
  const { addItem, openCart } = useCart();
  const securityService = services.find((service) => service.id === 'enterprise-security');

  const handleAddToCart = () => {
    if (!securityService) {
      toast.error('目前無法加入企業資安服務，請聯絡客服');
      return;
    }

    addItem(securityService);
    toast.success(`${securityService.title} 已加入購物車`);
    openCart();
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#F5F1E8]">
      <Header />

      <main className="flex-1">
        <section className="relative overflow-hidden px-4 pb-2 pt-6 sm:pt-8">
          <div
            className="pointer-events-none absolute inset-0 opacity-[0.07]"
            style={{
              backgroundImage:
                'radial-gradient(circle at 12% 18%, #2B8A8A 0, transparent 42%), radial-gradient(circle at 88% 78%, #F25C05 0, transparent 42%)',
            }}
            aria-hidden="true"
          />
          <div className="container relative z-10 mx-auto max-w-4xl text-center">
            <h1 className="text-3xl font-extrabold text-[#f3ead8] sm:text-4xl">企業資安</h1>
            <p className="mx-auto mb-6 mt-3 max-w-2xl text-left leading-8 text-[#d8e2da] sm:text-center">
              德全有限公司提供企業資安服務，協助公司檢查系統與網站的安全風險，強化存取控管、資料備份與防護設定，降低資料外洩與系統中斷的風險，讓企業安心營運。
            </p>
            <div className="inline-flex flex-col items-center gap-4 rounded-2xl bg-[#F5F1E8] px-6 py-5 sm:flex-row sm:gap-7">
              <div className="text-center sm:text-left">
                <p className="text-sm text-gray-600">{t('security.price.note')}</p>
                <p className="mt-1 text-3xl font-extrabold tabular-nums text-[#1B4F72]">
                  NT$50,000
                </p>
              </div>
              <button
                type="button"
                onClick={handleAddToCart}
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-[#F25C05] px-6 py-3 font-bold text-white transition-colors hover:bg-[#d94f00]"
              >
                <ShoppingCart className="h-5 w-5" aria-hidden="true" />
                {t('security.addToCart')}
              </button>
            </div>
          </div>
        </section>

        <section className="container mx-auto px-4 py-6 sm:py-8">
          <div className="mx-auto grid max-w-5xl gap-5 md:grid-cols-3">
            {serviceCards.map(({ icon: Icon, title, description }) => (
              <article key={title} className="rounded-2xl bg-white p-6 shadow-sm sm:p-8">
                <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-[#F7F5F0] text-[#2B8A8A]">
                  <Icon className="h-6 w-6" aria-hidden="true" />
                </div>
                <h2 className="text-xl font-bold text-gray-800">{t(title)}</h2>
                <p className="mt-3 leading-7 text-gray-600">{t(description)}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="bg-white px-4 py-6 sm:py-8">
          <div className="container mx-auto max-w-5xl">
            <h2 className="text-center text-2xl font-extrabold text-gray-800 sm:text-3xl">
              {t('security.approach.title')}
            </h2>
            <div className="mt-6 grid gap-6 md:grid-cols-3">
              {approachSteps.map(({ title, description }, index) => (
                <article key={title} className="relative text-center">
                  <div className="mx-auto mb-4 flex h-11 w-11 items-center justify-center rounded-full bg-[#2B8A8A] text-lg font-bold text-white">
                    {index + 1}
                  </div>
                  <h3 className="text-lg font-bold text-gray-800">{t(title)}</h3>
                  <p className="mt-2 leading-7 text-gray-600">{t(description)}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="container mx-auto px-4 py-6 sm:py-8">
          <div className="mx-auto max-w-4xl rounded-2xl bg-[#1B4F72] px-6 py-8 text-center text-white shadow-xl sm:px-10 sm:py-10">
            <h2 className="text-2xl font-extrabold sm:text-3xl">{t('security.cta.title')}</h2>
            <p className="mx-auto mt-4 max-w-2xl leading-7 text-white/85">{t('security.cta.desc')}</p>
            <p className="mx-auto mt-6 max-w-3xl text-xs leading-6 text-white/70">
              {t('security.disclaimer')}
            </p>
          </div>
        </section>
        <SeoFaq
          title="企業資安服務多少錢？"
          intro="德全有限公司企業資安 NT$50,000，協助企業檢查網站與系統安全風險，先諮詢確認需求再下單。"
          faqs={[
            ['企業資安一次多少錢？', 'NT$50,000，依企業規模與檢查範圍確認內容。'],
            ['小公司需要資安檢查嗎？', '有網站、會員或訂單資料就建議檢查，避免資料外洩與網站被入侵。'],
            ['怎麼開始？', '點左下角 LINE 說明公司網站與需求，我們先幫你評估。'],
          ]}
          links={[['網站架設', '/website-pricing'], ['聯絡我們', '/contact']]}
        />
      </main>

      <Footer />
      <CartDrawer />
    </div>
  );
}
