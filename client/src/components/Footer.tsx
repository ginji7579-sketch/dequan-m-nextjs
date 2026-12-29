import { Mail, Phone, MapPin, Instagram, Facebook } from 'lucide-react';
import { LineIcon } from './LineIcon';
import { WeChatIcon } from './WeChatIcon';
import { useLanguage } from '@/contexts/LanguageContext';
export default function Footer() {
  const { t } = useLanguage();

  return (
    <footer style={{ backgroundColor: '#2C3E50', color: 'white' }}>
      <div className="container section-spacing">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 mb-12">
          <div>
            <h3 className="text-xl font-semibold mb-4" style={{ color: '#F5A623' }}>德全有限公司</h3>
            <p className="text-sm" style={{ color: '#9CA3AF' }}>DEQUAN-M CO.LTD</p>
          </div>

          <div>
            <h3 className="text-xl font-semibold mb-4" style={{ color: '#F5A623' }}>{t('footer.contact')}</h3>
            <div className="space-y-3">
              <a href="tel:0930137329" className="flex items-center gap-4 transition-colors" style={{ color: '#D1D5DB' }} onMouseEnter={(e) => e.currentTarget.style.color = '#F5A623'} onMouseLeave={(e) => e.currentTarget.style.color = '#D1D5DB'}>
                <span className="flex items-center justify-center w-11 h-11 rounded-xl flex-shrink-0" style={{ backgroundColor: '#0E2A26' }}><Phone className="w-6 h-6" style={{ color: '#35B5AC' }} /></span>
                <span>0930137329</span>
              </a>
              <a href="mailto:ginji7579@gmail.com" className="flex items-center gap-4 transition-colors" style={{ color: '#D1D5DB' }} onMouseEnter={(e) => e.currentTarget.style.color = '#F5A623'} onMouseLeave={(e) => e.currentTarget.style.color = '#D1D5DB'}>
                <span className="flex items-center justify-center w-11 h-11 rounded-xl flex-shrink-0" style={{ backgroundColor: '#0E2A26' }}><Mail className="w-6 h-6" style={{ color: '#35B5AC' }} /></span>
                <span>ginji7579@gmail.com</span>
              </a>
              <a href="https://line.me/ti/p/zz8b4pkw8C" target="_blank" rel="noopener noreferrer" className="flex items-center gap-4 transition-colors" style={{ color: '#D1D5DB' }} onMouseEnter={(e) => e.currentTarget.style.color = '#F5A623'} onMouseLeave={(e) => e.currentTarget.style.color = '#D1D5DB'}>
                <span className="flex items-center justify-center w-11 h-11 rounded-xl flex-shrink-0" style={{ backgroundColor: '#0E2A26' }}><LineIcon className="w-6 h-6" style={{ color: '#35B5AC' }} /></span>
                <span>ginji7579</span>
              </a>
              <a href="https://line.me/R/ti/p/@068udryk" target="_blank" rel="noopener noreferrer" className="flex items-center gap-4 transition-colors" style={{ color: '#D1D5DB' }} onMouseEnter={(e) => e.currentTarget.style.color = '#F5A623'} onMouseLeave={(e) => e.currentTarget.style.color = '#D1D5DB'}>
                <span className="flex items-center justify-center w-11 h-11 rounded-xl flex-shrink-0" style={{ backgroundColor: '#0E2A26' }}><LineIcon className="w-6 h-6" style={{ color: '#35B5AC' }} /></span>
                <span>官方 @068udryk</span>
              </a>
              <a href="https://www.instagram.com/ginji7579" target="_blank" rel="noopener noreferrer" className="flex items-center gap-4 transition-colors" style={{ color: '#D1D5DB' }} onMouseEnter={(e) => e.currentTarget.style.color = '#F5A623'} onMouseLeave={(e) => e.currentTarget.style.color = '#D1D5DB'}>
                <span className="flex items-center justify-center w-11 h-11 rounded-xl flex-shrink-0" style={{ backgroundColor: '#0E2A26' }}><Instagram className="w-6 h-6" style={{ color: '#35B5AC' }} /></span>
                <span>Instagram @ginji7579</span>
              </a>
              <a href="https://www.facebook.com/share/1bo3re21uk/?mibextid=wwXIfr" target="_blank" rel="noopener noreferrer" className="flex items-center gap-4 transition-colors" style={{ color: '#D1D5DB' }} onMouseEnter={(e) => e.currentTarget.style.color = '#F5A623'} onMouseLeave={(e) => e.currentTarget.style.color = '#D1D5DB'}>
                <span className="flex items-center justify-center w-11 h-11 rounded-xl flex-shrink-0" style={{ backgroundColor: '#0E2A26' }}><Facebook className="w-6 h-6" style={{ color: '#35B5AC' }} /></span>
                <span>Facebook 德全有限公司</span>
              </a>
              <a href="weixin://dl/chat?ginji7579" className="flex items-center gap-4 transition-colors" style={{ color: '#D1D5DB' }} onMouseEnter={(e) => e.currentTarget.style.color = '#F5A623'} onMouseLeave={(e) => e.currentTarget.style.color = '#D1D5DB'}>
                <span className="flex items-center justify-center w-11 h-11 rounded-xl flex-shrink-0" style={{ backgroundColor: '#0E2A26' }}><WeChatIcon className="w-6 h-6" style={{ color: '#35B5AC' }} /></span>
                <span>ginji7579</span>
              </a>
              <a href="https://maps.google.com/?q=台北市信義區松德路65號11樓之2" target="_blank" rel="noopener noreferrer" className="flex items-center gap-4 transition-colors" style={{ color: '#D1D5DB' }} onMouseEnter={(e) => e.currentTarget.style.color = '#F5A623'} onMouseLeave={(e) => e.currentTarget.style.color = '#D1D5DB'}>
                <span className="flex items-center justify-center w-11 h-11 rounded-xl flex-shrink-0" style={{ backgroundColor: '#0E2A26' }}><MapPin className="w-6 h-6" style={{ color: '#35B5AC' }} /></span>
                <span>台北市信義區松德路65號11樓之2</span>
              </a>
            </div>
          </div>
        </div>

        <div style={{ borderTop: '1px solid #4B5563', paddingTop: '2rem' }}>
          <div className="flex flex-col md:flex-row justify-between items-center text-sm" style={{ color: '#9CA3AF' }}>
            <p>{t('footer.copyright')}</p>
            <div className="flex gap-6 mt-4 md:mt-0">
              <a href="/privacy" className="transition-colors" onMouseEnter={(e) => e.currentTarget.style.color = '#F5A623'} onMouseLeave={(e) => e.currentTarget.style.color = '#9CA3AF'}>
                {t('footer.privacy')}
              </a>
              <a href="/privacy" className="transition-colors" onMouseEnter={(e) => e.currentTarget.style.color = '#F5A623'} onMouseLeave={(e) => e.currentTarget.style.color = '#9CA3AF'}>
                {t('footer.terms')}
              </a>
              <a href="/partner" className="transition-colors" onMouseEnter={(e) => e.currentTarget.style.color = '#F5A623'} onMouseLeave={(e) => e.currentTarget.style.color = '#9CA3AF'}>
                團購主招募
              </a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}

// footer contact icons
