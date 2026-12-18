import Header from '@/components/Header';
import ServicesSection from '@/components/ServicesSection';
import Footer from '@/components/Footer';
import CartDrawer from '@/components/CartDrawer';

type ServicesPageProps = {
  mode?: 'video' | 'graphic';
};

function ServicePage({ mode }: ServicesPageProps) {

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F1E8]">
      <Header />
      <main className="flex-grow">

        <ServicesSection mode={mode} />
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
