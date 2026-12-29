import { Link, useParams } from 'wouter';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import CartDrawer from '@/components/CartDrawer';
import { useCart } from '@/contexts/CartContext';
import { services } from '@/data/services';
import { skincareProducts } from '@/data/skincare';
import { toast } from 'sonner';
import { ShoppingCart } from 'lucide-react';

const fmt = (n: number) => `NT$${n.toLocaleString('zh-TW')}`;

export default function SkincarePage() {
  const params = useParams<{ id?: string }>();
  const { addItem, openCart } = useCart();
  const product = params.id ? skincareProducts.find((p) => p.id === params.id) : undefined;

  const add = (id: string) => {
    const item = services.find((s) => s.id === id);
    if (item) { addItem(item); toast.success('已加入購物車'); openCart(); }
  };

  if (params.id && !product) {
    return (<div className="min-h-screen bg-[#071a17] text-[#f3ead8]"><Header /><main className="mx-auto max-w-3xl px-4 py-16"><p>找不到這個產品。</p><Link href="/skincare" className="text-[#e6c98a] underline">← 回團購專區</Link></main><Footer /><CartDrawer /></div>);
  }

  if (product) {
    return (
      <div className="min-h-screen bg-[#071a17] text-[#f3ead8]">
        <Header />
        <main className="mx-auto max-w-5xl px-4 py-8 md:py-12">
          <div className="grid gap-8 md:grid-cols-2">
            <div className="flex items-center justify-center rounded-2xl bg-white p-4">
              <img src={`data:image/jpeg;base64,${product.img}`} alt={product.name} className="max-h-[480px] w-full object-contain" />
            </div>
            <div>
              <h1 className="text-2xl font-bold leading-snug md:text-3xl">{product.name}</h1>
              <p className="mt-3 text-[#c9a96a]">規格：{product.spec}</p>
              <div className="mt-4 whitespace-pre-line leading-relaxed text-[#e9dfca]">{product.use}</div>
              <div className="mt-6"><p className="whitespace-nowrap text-sm text-[#d8c9a8] md:text-base">建議售價 <s>{fmt(product.price)}</s></p><p className="mt-1 whitespace-nowrap"><span className="mr-2 text-base font-bold text-[#e6c98a] md:text-lg">9折</span><strong className="text-2xl text-[#e6c98a] md:text-3xl">{fmt(product.sale)}</strong></p></div>
              <button type="button" onClick={() => add(product.id)} className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-[#b08d57] px-6 py-3 font-bold text-[#071a17] md:w-auto">
                <ShoppingCart size={18} />加入購物車
              </button>
            </div>
          </div>
        </main>
        <Footer /><CartDrawer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#071a17] text-[#f3ead8]">
      <Header />
      <main className="mx-auto max-w-7xl px-3 py-8 md:px-6 md:py-12">
        <h1 className="text-3xl font-bold md:text-4xl">團購專區</h1>
        <section className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-5 lg:grid-cols-4">
          {skincareProducts.map((p) => (
            <Link key={p.id} href={`/skincare/${p.id}`} className="block rounded-2xl border border-[#b08d57]/40 bg-[#0e2a26] p-3 md:p-4">
              <div className="flex h-36 items-center justify-center overflow-hidden rounded-xl bg-white md:h-52">
                <img src={`data:image/jpeg;base64,${p.img}`} alt={p.name} loading="lazy" className="max-h-full max-w-full object-contain" />
              </div>
              <h2 className="mt-3 text-[15px] font-semibold leading-snug md:text-lg">{p.name}</h2>
              <div className="mt-2"><p className="whitespace-nowrap text-xs text-[#d8c9a8] md:text-sm">建議售價 <s>{fmt(p.price)}</s></p><p className="mt-1 whitespace-nowrap"><span className="mr-1 text-sm font-bold text-[#e6c98a] md:mr-2 md:text-base">9折</span><strong className="text-base text-[#e6c98a] md:text-2xl">{fmt(p.sale)}</strong></p></div>
            </Link>
          ))}
        </section>
      </main>
      <Footer /><CartDrawer />
    </div>
  );
}
