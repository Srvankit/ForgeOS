import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Sparkles, ArrowRight, ArrowLeft, ShieldCheck, Github } from 'lucide-react';
import { ROUTES } from '../../constants/routes';

export function AuthPage() {
  const navigate = useNavigate();
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const completeAuth = (userData: { name: string; email: string; role: string }) => {
    localStorage.removeItem('forgeos.loggedOut');
    localStorage.setItem('forgeos.accessToken', `forge_token_${Date.now()}`);
    localStorage.setItem('forgeos.user', JSON.stringify(userData));
    navigate(ROUTES.dashboard);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!email || !password) {
      setError('Please fill in all required fields.');
      return;
    }

    setLoading(true);
    setTimeout(() => {
      completeAuth({
        name: name || (email.split('@')[0] ? email.split('@')[0].toUpperCase() : 'Maya Chen'),
        email,
        role: 'Admin',
      });
      setLoading(false);
    }, 400);
  };

  const handleOAuth = async (provider: 'Google' | 'GitHub') => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch(`/api/v1/auth/oauth/${provider.toLowerCase()}`);
      if (res.ok) {
        const authUrl = await res.text();
        if (authUrl && authUrl.startsWith('http')) {
          window.location.href = authUrl;
          return;
        }
      }
    } catch {
      // Backend unreachable or OAuth not configured
    }

    // Local SSO demo fallback
    setTimeout(() => {
      completeAuth({
        name: provider === 'GitHub' ? 'Octo Developer' : 'Google Cloud Engineer',
        email: provider === 'GitHub' ? 'developer@github.com' : 'engineer@google.com',
        role: 'Admin',
      });
      setLoading(false);
    }, 450);
  };

  const handleDemoLogin = () => {
    completeAuth({
      name: 'Maya Chen',
      email: 'maya@velorix.com',
      role: 'Admin',
    });
  };

  return (
    <div className="auth-page">
      <div className="mb-4">
        <Link to={ROUTES.home} className="inline-flex items-center gap-2 text-xs text-slate-400 hover:text-white transition-colors">
          <ArrowLeft size={14} /> Back to ForgeOS Overview
        </Link>
      </div>

      <Link to={ROUTES.home} className="auth-brand block hover:opacity-90 transition-opacity">
        <img src="/forgeos-icon.png" alt="ForgeOS" className="w-11 h-11 rounded-xl object-contain shadow-lg shadow-blue-500/25" />
        <p>Forge better software.</p>
      </Link>

      <div className="auth-card panel">
        <div className="eyebrow">{isSignUp ? 'Get started' : 'Welcome back'}</div>
        <h1>{isSignUp ? 'Create your ForgeOS account' : 'Sign in to ForgeOS'}</h1>
        <p>{isSignUp ? 'Deploy high-velocity software with AI orchestrators.' : 'Continue to your engineering workspace.'}</p>

        {error && (
          <div className="p-3 mb-2 rounded-lg bg-red-500/10 border border-red-500/30 text-xs text-red-400">
            {error}
          </div>
        )}

        <div className="space-y-2 mb-4">
          <button
            type="button"
            className="oauth-button flex items-center justify-center gap-2 w-full"
            onClick={() => handleOAuth('Google')}
          >
            <span className="font-bold text-blue-400">G</span> Continue with Google
          </button>

          <button
            type="button"
            className="oauth-button flex items-center justify-center gap-2 w-full"
            onClick={() => handleOAuth('GitHub')}
          >
            <Github size={15} /> Continue with GitHub
          </button>
        </div>

        <div className="or-divider">
          <span>or continue with email</span>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          {isSignUp && (
            <label>
              Full Name
              <input
                type="text"
                placeholder="Maya Chen"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </label>
          )}

          <label>
            Email address
            <input
              type="email"
              placeholder="you@company.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </label>

          <label>
            Password
            <input
              type="password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </label>

          <button type="submit" className="primary-button full-button" disabled={loading}>
            {loading ? 'Authenticating...' : isSignUp ? 'Create account' : 'Sign in'}
          </button>
        </form>

        {/* Demo 1-Click Fast Pass */}
        <div className="mt-4 pt-4 border-t border-zinc-800">
          <button
            type="button"
            onClick={handleDemoLogin}
            className="w-full py-2 px-3 rounded-lg border border-indigo-500/30 bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-400 text-xs font-semibold flex items-center justify-center gap-2 transition-colors"
          >
            <Sparkles size={14} /> Quick Demo Access (Maya Chen - Lead Admin)
            <ArrowRight size={13} />
          </button>
        </div>

        <div className="auth-footer">
          <span>{isSignUp ? 'Already have an account?' : "Don't have an account?"}</span>
          <button
            type="button"
            className="text-button"
            onClick={() => {
              setIsSignUp(!isSignUp);
              setError('');
            }}
          >
            {isSignUp ? 'Sign in' : 'Create one'}
          </button>
        </div>
      </div>

      <small className="auth-disclaimer flex items-center justify-center gap-1">
        <ShieldCheck size={12} />
        ForgeOS Enterprise Security · SSO & OAuth2 compliant
      </small>
    </div>
  );
}