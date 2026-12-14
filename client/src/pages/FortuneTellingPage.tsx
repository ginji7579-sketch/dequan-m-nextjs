import { ArrowLeft, MoonStar, Sparkles, Star, Orbit, ShoppingCart, CalendarClock, MessagesSquare, FileSearch } from 'lucide-react';
import { Link } from 'wouter';
import Header from '@/components/Header';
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
    icon: Sparkles,
    title: '紫微斗數',
    description: '以紫微斗數命盤十二宮位，解析命宮、財帛、官祿、夫妻等人生面向。',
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
    title: '多種算命綜合分析',
    description: '八字、紫微斗數、星宿、星盤多種命盤交叉分析，不只看單一系統。',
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
        {/* Banner */}
        <section
          className="relative py-20 text-white overflow-hidden"
          style={{ background: 'linear-gradient(135deg, #1a1033 0%, #2d1b4e 55%, #4a2a6b 100%)' }}
        >
          <div className="absolute top-0 right-0 w-96 h-96 bg-purple-400 opacity-20 rounded-full blur-3xl pointer-events-none -translate-y-1/2 translate-x-1/3" />
          <div className="absolute bottom-0 left-0 w-80 h-80 bg-amber-300 opacity-15 rounded-full blur-2xl pointer-events-none translate-y-1/3 -translate-x-1/4" />

          <div className="container relative z-10 px-6">
            <Link href="/">
              <a className="inline-flex items-center gap-2 text-white/70 hover:text-white mb-6 text-sm transition-colors group">
                <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-1" />
                {t('pricing.backToHome')}
              </a>
            </Link>
            <div className="h-1.5 w-16 bg-[#F25C05] rounded-full mb-6" />
            <h1 className="text-4xl md:text-5xl font-extrabold mb-4 tracking-tight drop-shadow-sm">
              算命專區
            </h1>
            <p className="text-white/80 text-lg max-w-2xl leading-relaxed">
              八字、紫微斗數、星宿、星盤，多種算命綜合分析，交叉比對看清事業、財運、感情與人生走向。
            </p>
          </div>
        </section>

        {/* 三種分析 */}
        <section className="container px-6 py-16 md:py-20">
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4 max-w-6xl mx-auto">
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

          {/* 價格卡 */}
          <div className="flex justify-center mt-14">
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
                <p className="text-white/70 text-sm mb-3">八字・紫微斗數・星宿・星盤</p>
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
          <div className="grid gap-6 md:grid-cols-3 max-w-5xl mx-auto mt-16">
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

          <p className="text-center text-sm text-gray-400 mt-14 max-w-2xl mx-auto leading-relaxed">
            ※ 命理分析僅供參考，人生方向仍取決於自身努力與選擇；如有重大決策，建議多方評估。
          </p>
        </section>
      </main>

      <Footer />
      <CartDrawer />
    </div>
  );
}
