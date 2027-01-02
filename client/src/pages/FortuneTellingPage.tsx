import { MoonStar, Star, Orbit, ShoppingCart, CalendarClock, MessagesSquare, FileSearch } from 'lucide-react';
import Header from '@/components/Header';
import SeoFaq from '@/components/SeoFaq';
import Footer from '@/components/Footer';
import CartDrawer from '@/components/CartDrawer';
import { useLanguage } from '@/contexts/LanguageContext';
import { useCart } from '@/contexts/CartContext';
import { services } from '@/data/services';
import { toast } from 'sonner';

const analyses = [
  {
    icon: CalendarClock,
    title: '八字命盤',
    description: '依出生年月日時排定四柱八字，分析五行強弱、十神格局與大運流年走向。',
  },
  {
    icon: Star,
    title: '星宿分析',
    description: '結合星宿命盤觀點，看個人特質、人際緣分與適合的發展方向。',
  },
  {
    icon: Orbit,
    title: '星盤分析',
    description: '以出生星盤解析太陽、月亮、上升與行星落點，看性格天賦與人生課題。',
  },
];

const steps = [
  {
    icon: MessagesSquare,
    title: '提供出生資料',
    description: '下單後提供出生年月日、出生時辰（越精確越好）與出生地點。',
  },
  {
    icon: FileSearch,
    title: '算命綜合分析',
    description: '八字、星宿、星盤交叉分析，不只看單一系統。',
  },
  {
    icon: MoonStar,
    title: '結果說明',
    description: '針對事業、財運、感情、健康等面向，給出整體走向與建議。',
  },
];

export default function FortuneTellingPage() {
  const { t } = useLanguage();
  const { addItem } = useCart();
  const service = services.find((item) => item.id === 'fortune-telling');

  const handleAddToCart = () => {
    if (!service) return;
    addItem(service);
    toast.success(`${service.title} 已加入購物車`);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F9FA]">
      <Header />

            <main className="flex-grow">
        <section className="container pt-6 sm:pt-8">
          <div className="mx-auto max-w-3xl text-center">
            <h1 className="text-3xl font-extrabold text-white sm:text-4xl">算命專區</h1>
            <p className="mt-5 text-left text-base leading-loose text-[#D8E2DA] sm:text-lg">
              德全有限公司算命專區提供算命綜合分析，結合八字、星宿與星盤交叉比對，協助你看清事業、財運、感情與人生走向。每次 2,000 元，點下方方案即可查看詳細內容。
            </p>
          </div>
        </section>

        {/* 三種分析 */}
        <section className="container px-6 py-6 md:py-8">
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 max-w-6xl mx-auto">
            {analyses.map((item) => (
              <div
                key={item.title}
                className="rounded-3xl border border-gray-100 bg-white p-8 shadow-sm"
              >
                <item.icon className="mb-4 h-10 w-10 text-[#4a2a6b]" aria-hidden="true" />
                <h2 className="text-xl font-bold text-gray-900 mb-2">{item.title}</h2>
                <p className="text-gray-600 leading-relaxed">{item.description}</p>
              </div>
            ))}
          </div>

          {/* 服務內容 */}
          <div className="mx-auto mt-8 max-w-3xl rounded-3xl border border-gray-100 bg-white p-8 shadow-sm">
            <h2 className="text-2xl font-bold text-gray-900 mb-3">服務內容</h2>
            <p className="text-gray-600 leading-relaxed mb-4">除了看自己的命盤，也可以幫你看身邊的人：</p>
            <ul className="space-y-2 text-gray-700 leading-relaxed">
              <li>• 誰是你的喜用，接近他對你最好</li>
              <li>• 誰會給你錢，財運貴人是誰</li>
              <li>• 誰會給你官做，事業上誰能提拔你</li>
              <li>• 誰要遠離他，接近了容易破財惹事</li>
              <li>• 誰對你有幫助，困難時誰會拉你一把</li>
            </ul>
            <p className="text-gray-600 leading-relaxed mt-4">把想看的人的出生資料給我們，一起幫你看。</p>
          </div>

          {/* 價格卡 */}
          <div className="flex justify-center mt-8">
            <div
              className="relative w-full max-w-sm rounded-2xl overflow-hidden shadow-2xl"
              style={{ background: 'linear-gradient(160deg, #1a1033, #2d1b4e, #4a2a6b)' }}
            >
              <div
                className="h-1.5 w-full"
                style={{ background: 'linear-gradient(to right, #f59e0b, #a855f7)' }}
              />
              <div className="text-center mt-8 px-8">
                <h2 className="text-white text-2xl font-bold mb-1">算命綜合分析</h2>
                <p className="text-white/70 text-sm mb-3">八字・星宿・星盤</p>
                <p className="text-3xl font-extrabold text-white">
                  NT$<span className="text-amber-300">2,000</span>
                  <span className="text-base font-medium text-white/70"> ／次</span>
                </p>
              </div>
              <div className="px-8 pb-8 pt-6">
                <button
                  type="button"
                  onClick={handleAddToCart}
                  className="flex w-full items-center justify-center gap-2 rounded-xl py-3 font-bold text-white transition-all duration-300 hover:opacity-90 hover:shadow-lg hover:-translate-y-0.5"
                  style={{ background: 'linear-gradient(135deg, #f59e0b 0%, #a855f7 100%)' }}
                >
                  <ShoppingCart className="h-4 w-4" />
                  {t('pricing.addToCart')}
                </button>
              </div>
            </div>
          </div>

          {/* 流程 */}
          <div className="grid gap-6 md:grid-cols-3 max-w-5xl mx-auto mt-8">
            {steps.map((step, index) => (
              <div key={step.title} className="text-center px-4">
                <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-[#2d1b4e] text-white">
                  <step.icon className="h-6 w-6" aria-hidden="true" />
                </div>
                <h3 className="font-bold text-gray-900 mb-2">
                  {index + 1}. {step.title}
                </h3>
                <p className="text-gray-600 leading-relaxed text-sm">{step.description}</p>
              </div>
            ))}
          </div>

          <p className="text-center text-sm text-gray-400 mt-8 max-w-2xl mx-auto leading-relaxed">
            ※ 命理分析僅供參考，人生方向仍取決於自身努力與選擇；如有重大決策，建議多方評估。
          </p>
        </section>
        <SeoFaq
          title="線上算命多少錢？"
          intro="德全有限公司算命綜合分析 NT$2,000／次，結合八字、星宿、星盤，也可以幫你看身邊的人：誰是你的喜用、誰會給你錢、誰會給你官做、誰要遠離他、誰對你有幫助。下單後點左下角 LINE 提供出生資料即可。命理分析僅供參考。"
          faqs={[
            ['算命一次多少錢？', 'NT$2,000／次，算命綜合分析結合八字、星宿、星盤。'],
            ['下單後要提供什麼？', '出生日期、時間、地點與想問的問題，點左下角 LINE 傳給我們。'],
            ['算命準嗎？', '命理分析僅供參考，人生方向仍取決於自身努力與選擇。'],
          ]}
          links={[['網站架設', '/website-pricing'], ['新聞稿刊登', '/media-marketing-pricing/pressrelease-media']]}
        />
      </main>

      <Footer />
      <CartDrawer />
    </div>
  );
}
