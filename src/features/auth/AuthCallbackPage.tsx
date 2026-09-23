import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { Sparkles, AlertCircle, ArrowLeft } from 'lucide-react';
import { ROUTES } from '../../constants/routes';
import { authApi, notifyAuthChanged } from '../../services/api/client';
import { supabase, isSupabaseConfigured } from '../../services/supabase/client';

export function AuthCallbackPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const errorParam = searchParams.get('error') || searchParams.get('error_description');
    const ticketParam = searchParams.get('ticket');

    if (errorParam) {
      setError(decodeURIComponent(errorParam));
      setLoading(false);
      return;
    }

    // 1. Backend OAuth ticket exchange
    if (ticketParam) {
      authApi
        .exchangeOAuthTicket(ticketParam)
        .then((res) => {
          localStorage.removeItem('forgeos.loggedOut');
          localStorage.setItem('forgeos.accessToken', res.accessToken);
          if (res.refreshToken) {
            localStorage.setItem('forgeos.refreshToken', res.refreshToken);
          }
          localStorage.setItem(
            'forgeos.user',
            JSON.stringify({
              id: res.user.id,
              name: res.user.displayName,
              email: res.user.email,
              role: 'Owner',
            })
          );
          notifyAuthChanged();
          navigate(ROUTES.dashboard, { replace: true });
        })
        .catch((err) => {
          console.error('OAuth ticket exchange failed:', err);
          setError('Failed to complete authentication exchange. The ticket may have expired. Please try signing in again.');
          setLoading(false);
        });
      return;
    }

    // 2. Supabase Cloud OAuth session check
    if (isSupabaseConfigured && supabase) {
      const { data: authListener } = supabase.auth.onAuthStateChange((event, session) => {
        if (session?.user) {
          localStorage.removeItem('forgeos.loggedOut');
          localStorage.setItem('forgeos.accessToken', session.access_token);
          if (session.refresh_token) {
            localStorage.setItem('forgeos.refreshToken', session.refresh_token);
          }
          localStorage.setItem(
            'forgeos.user',
            JSON.stringify({
              id: session.user.id,
              name: session.user.user_metadata?.full_name || session.user.user_metadata?.name || session.user.email?.split('@')[0] || 'Cloud Developer',
              email: session.user.email,
              role: 'Owner',
            })
          );
          notifyAuthChanged();
          navigate(ROUTES.dashboard, { replace: true });
        }
      });

      supabase.auth.getSession().then(({ data: { session }, error: sErr }) => {
        if (sErr) {
          setError(sErr.message);
          setLoading(false);
          return;
        }

        if (session?.user) {
          localStorage.removeItem('forgeos.loggedOut');
          localStorage.setItem('forgeos.accessToken', session.access_token);
          if (session.refresh_token) {
            localStorage.setItem('forgeos.refreshToken', session.refresh_token);
          }
          localStorage.setItem(
            'forgeos.user',
            JSON.stringify({
              id: session.user.id,
              name: session.user.user_metadata?.full_name || session.user.user_metadata?.name || session.user.email?.split('@')[0] || 'Cloud Developer',
              email: session.user.email,
              role: 'Owner',
            })
          );
          notifyAuthChanged();
          navigate(ROUTES.dashboard, { replace: true });
          return;
        }
      });

      const timer = setTimeout(() => {
        setError('No authentication ticket was received from the identity provider.');
        setLoading(false);
      }, 2000);

      return () => {
        authListener.subscription.unsubscribe();
        clearTimeout(timer);
      };
    }

    setError('No authentication ticket was received from the identity provider.');
    setLoading(false);
  }, [searchParams, navigate]);

  return (
    <div className="auth-page">
      <div className="mb-4">
        <Link
          to={ROUTES.signIn}
          className="inline-flex items-center gap-2 text-xs text-slate-400 hover:text-white transition-colors"
        >
          <ArrowLeft size={14} /> Back to Sign In
        </Link>
      </div>

      <div className="auth-brand block">
        <img
          src="/forgeos-icon.png"
          alt="ForgeOS"
          className="w-11 h-11 rounded-xl object-contain shadow-lg shadow-blue-500/25"
        />
        <p>Forge better software.</p>
      </div>

      <div className="auth-card panel" style={{ textAlign: 'center', padding: '2.5rem 2rem' }}>
        {loading && (
          <div className="flex flex-col items-center justify-center gap-4 py-8">
            <div className="relative">
              <div className="w-12 h-12 rounded-full border-2 border-blue-500/20 border-t-blue-500 animate-spin" />
              <Sparkles
                size={18}
                className="text-blue-400 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 animate-pulse"
              />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white mb-1">Authenticating with ForgeOS</h2>
              <p className="text-xs text-zinc-400">Verifying single sign-on credentials & initializing workspace...</p>
            </div>
          </div>
        )}

        {error && (
          <div className="flex flex-col items-center justify-center gap-4 py-4">
            <div className="w-12 h-12 rounded-full bg-red-500/10 border border-red-500/30 flex items-center justify-center text-red-400">
              <AlertCircle size={24} />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white mb-1">Authentication Error</h2>
              <p className="text-xs text-red-400 max-w-sm">{error}</p>
            </div>
            <Link
              to={ROUTES.signIn}
              className="primary-button inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold mt-2"
            >
              Return to Sign In
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
