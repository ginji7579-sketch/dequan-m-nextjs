import Header from '@/components/Header';
import HeroSection from '@/components/HeroSection';
import DequanIsland from '@/components/DequanIsland';
import Footer from '@/components/Footer';
import CartDrawer from '@/components/CartDrawer';

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col" style={{ backgroundColor: '#0D1129' }}>
      <Header />
      <main className="flex-grow">
        <HeroSection />
        <DequanIsland />

      </main>
      <Footer />
      <CartDrawer />
    </div>
  );
}
