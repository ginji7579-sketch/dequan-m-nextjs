import Header from '@/components/Header';
import ServicesSection from '@/components/ServicesSection';
import Footer from '@/components/Footer';
import CartDrawer from '@/components/CartDrawer';
import { Link } from 'wouter';

type ServicesPageProps = {
  mode?: 'video' | 'graphic';
};

function ServicePage({ mode }: ServicesPageProps) {

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F1E8]">
      <Header />
      <main className="flex-grow">
        {mode === 'video' ? (
          <>
            <section className="container pt-6 sm:pt-8">
              <div className="mx-auto max-w-3xl text-center">
                <h1 className="text-3xl font-extrabold text-white sm:text-4xl">影音製作</h1>
                <p className="mt-5 text-left text-base leading-loose text-[#D8E2DA] sm:text-lg">
                  德全有限公司提供影音製作服務，協助品牌把產品、服務與活動整理成好懂、好分享的影片內容，讓客人更快認識你。下方是目前提供的影音方案，點選方案即可查看詳細內容與價格。
                </p>
              </div>
            </section>
            <section className="container pb-8 pt-6 sm:pb-10">
              <div
                className="mx-auto max-w-3xl rounded-2xl p-4 shadow-xl sm:p-6"
                style={{ background: 'linear-gradient(160deg, #1B4F72, #2B8A8A 60%, #2c5364)' }}
              >
                <Link
                  href="/contact"
                  className="flex min-h-[56px] w-full items-center justify-center rounded-lg border-2 border-white/90 px-4 py-4 text-center text-lg font-bold text-white transition-all duration-200 hover:bg-white/15 active:scale-[0.98]"
                >
                  影音製作詢價
                </Link>
                <p className="mt-3 text-center text-sm text-white/80">點下去聯絡我們，依需求報價</p>
              </div>
            </section>
          </>
        ) : (
          <ServicesSection mode={mode} />
        )}
      </main>
      <Footer />
      <CartDrawer />
    </div>
  );
}

export default function ServicesPage() {
  return <ServicePage mode="graphic" />;
}

export function VideoProductionPage() {
  return <ServicePage mode="video" />;
}
