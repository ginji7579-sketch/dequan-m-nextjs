import { Gift } from 'lucide-react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import CartDrawer from '@/components/CartDrawer';
import { useLanguage } from '@/contexts/LanguageContext';

export default function GroupBuyPage() {
  const { t } = useLanguage();

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F9FA]">
      <Header />
      
      <main className="flex-grow">

        <section className="container px-6 py-16 md:py-24">
          <div className="mx-auto flex max-w-xl flex-col items-center rounded-3xl border border-gray-100 bg-white px-6 py-14 text-center shadow-sm">
            <Gift className="mb-5 h-10 w-10 text-brand-primary" aria-hidden="true" />
            <h2 className="text-xl font-bold text-gray-900">{t('groupbuy.empty')}</h2>
          </div>
        </section>
      </main>

      <Footer />
      <CartDrawer />
    </div>
  );
}
