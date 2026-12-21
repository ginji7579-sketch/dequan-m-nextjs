import { useState, useEffect } from 'react';
import { useLocation } from 'wouter';
import { useAuth } from '@/contexts/AuthContext';
import Header from '@/components/Header';
import Footer from '@/components/Footer';

export default function Login() {
  const [error, setError] = useState('');
  const [oauthLoading, setOauthLoading] = useState(false);
  const [, setLocation] = useLocation();
  const { loginWithGoogle, user, loading, sessionUser } = useAuth();

  // 登入後回到原本要去的頁（例如 /login?next=/admin 回商家後台），
  // 沒有指定才去會員中心。只接受站內路徑，避免被導去外部網站。
  const nextParam = new URLSearchParams(window.location.search).get('next');
  const storedNext = (() => { try { return sessionStorage.getItem('loginNext'); } catch { return null; } })();
  const nextPath =
    nextParam && nextParam.startsWith('/') && !nextParam.startsWith('//')
      ? nextParam
      : storedNext && storedNext.startsWith('/') && !storedNext.startsWith('//')
        ? storedNext
        : '/member';

  useEffect(() => {
    try {
      const msg = sessionStorage.getItem('loginError');
      if (msg) { setError(msg); sessionStorage.removeItem('loginError'); }
    } catch {}
  }, []);

  const isLoggedIn = Boolean(user) || Boolean(sessionUser);
  useEffect(() => {
    if (!loading && isLoggedIn) {
      setLocation(nextPath);
    }
  }, [isLoggedIn, loading, nextPath, setLocation, sessionUser, user]);

  const handleGoogleLogin = async () => {
    setError('');
    setOauthLoading(true);
    try {
      try { sessionStorage.setItem('loginNext', nextPath); } catch {}
      await loginWithGoogle();
      // redirect 登入會離開頁面，回來後由上方 effect 導去 nextPath
    } catch (err: any) {
      setError(`登入沒有完成，請再按一次 Google 登入。（${err?.code || err?.message || 'unknown'}）`);
    } finally {
      setOauthLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAFAFA]">
      <Header />
      <main className="flex-1 flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-white rounded-2xl shadow-sm border border-[#E8E6E1] p-6 sm:p-8">
          <div className="text-center mb-8">
            <h1 className="text-2xl font-bold mb-2" style={{ color: '#2B8A8A' }}>會員登入</h1>
            <p className="text-[#2C3E50] text-sm">歡迎回到德全</p>
            {error && (
              <p className="mt-4 text-sm text-red-600 bg-red-50 rounded-lg p-3" role="alert">{error}</p>
            )}
          </div>

          <button
            type="button"
            onClick={handleGoogleLogin}
            disabled={oauthLoading}
            className="w-full py-3 px-4 rounded-full border border-[#E8E6E1] bg-white font-medium transition-colors hover:bg-[#F5F1E8] flex items-center justify-center gap-3 text-sm disabled:opacity-60"
            style={{ color: '#2C3E50' }}
          >
            <svg className="w-5 h-5 flex-shrink-0" viewBox="0 0 24 24">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
            </svg>
            <span>{oauthLoading ? '登入中…' : '使用 Google 登入'}</span>
          </button>
          <p className="text-center text-xs text-gray-500 mt-4">用 Google 帳號直接登入</p>
        </div>
      </main>
      <Footer />
    </div>
  );
}
