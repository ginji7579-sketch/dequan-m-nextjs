import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { useLanguage } from '@/contexts/LanguageContext';

// 三個廣告版面的詳細資料（與報價頁面卡片格式一致）
const adSpaces = [
  {
    id: 'homepage',
    titleKey: 'adspace.homepage',
    accentFrom: '#0891B2',
    accentTo: '#22D3EE',
    glowColor: '#0891B2',
  },
  {
    id: 'menu',
    titleKey: 'adspace.menu',
    accentFrom: '#0891B2',
    accentTo: '#22D3EE',
    glowColor: '#0891B2',
  },
  {
    id: 'classified',
    titleKey: 'adspace.classified',
    accentFrom: '#0891B2',
    accentTo: '#22D3EE',
    glowColor: '#0891B2',
  },
];

export default function AdSpaceMainPage() {
  const { t } = useLanguage();

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F1E8]">
      <Header />

      {/* 廣告版面內容卡：依序全部顯示 */}
      <section className="container py-10 md:py-16">
        <div className="flex flex-col items-center gap-10">
          {adSpaces.map((current) => (
            <div key={current.id} className="w-full max-w-md">
              <div className="animate-fade-in-up flex justify-center">
                <div
                  className="relative w-full max-w-sm rounded-2xl overflow-hidden shadow-2xl"
                  style={{ background: 'linear-gradient(160deg, #0f2027, #203a43, #2c5364)' }}
                >
                  <div
                    className="h-1.5 w-full"
                    style={{ background: `linear-gradient(to right, ${current.accentFrom}, ${current.accentTo})` }}
                  />

                  <div className="text-center mt-8 px-8">
                    <h2 className="text-white text-2xl font-bold mb-1">{t(current.titleKey)}</h2>
                  </div>

                  <div className="px-8 pb-8 pt-6">
                    <a
                      href="/contact"
                      className="block w-full text-center py-3 rounded-xl font-bold text-white transition-all duration-300 hover:opacity-90 hover:shadow-lg hover:-translate-y-0.5"
                      style={{ background: `linear-gradient(135deg, ${current.accentFrom} 0%, ${current.accentTo} 100%)` }}
                    >
                      {t('pricing.inquireNow')}
                    </a>
                  </div>

                  <div
                    className="pointer-events-none absolute -bottom-10 -right-10 w-40 h-40 rounded-full opacity-20 blur-2xl"
                    style={{ background: current.glowColor }}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      <Footer />
    </div>
  );
}
