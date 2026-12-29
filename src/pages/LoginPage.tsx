import { AlertCircle, CheckCircle2, Loader2 } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { PageMeta } from '../components/PageMeta';
import { useAuth } from '../context/AuthContext';
import { STUDIO_ARTWORK } from '../utils/catalog';
import { getFriendlyAuthError } from '../utils/format';

export function LoginPage() {
  const { user, loginWithGoogle, loginWithEmail, register, authReady } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirectTo = searchParams.get('redirect') || '/';

  const [tab, setTab] = useState<'google' | 'email'>('google');
  const [emailMode, setEmailMode] = useState<'signin' | 'register'>('signin');
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    if (authReady && user) {
      navigate(redirectTo.startsWith('/') ? redirectTo : '/', { replace: true });
    }
  }, [authReady, user, navigate, redirectTo]);

  const handleGoogleSignIn = async () => {
    setError(null);
    setSuccess(null);
    setSubmitting(true);
    try {
      await loginWithGoogle();
      navigate(redirectTo.startsWith('/') ? redirectTo : '/', { replace: true });
    } catch (err) {
      setError(getFriendlyAuthError(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleEmailSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    if (!email.trim() || !password) {
      setError('Please enter your email address and password.');
      return;
    }
    setSubmitting(true);
    try {
      if (emailMode === 'signin') {
        await loginWithEmail(email, password);
        navigate(redirectTo.startsWith('/') ? redirectTo : '/', { replace: true });
      } else {
        if (!displayName.trim()) {
          setError('Please enter your full name to create an account.');
          setSubmitting(false);
          return;
        }
        await register(displayName, email, password);
        setSuccess(
          'Account created! Please check your inbox and verify your email address before saving to My List.'
        );
      }
    } catch (err) {
      setError(getFriendlyAuthError(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="relative min-h-screen flex items-center justify-center px-5 pt-20 pb-16 overflow-hidden bg-[#101010]">
      <PageMeta
        title="Sign In"
        description="Sign in to ZYRO MOVIES to sync your watchlist, resume playback, and manage your account."
        noIndex
      />
      <img
        src={STUDIO_ARTWORK.heroEclipse}
        alt=""
        aria-hidden="true"
        referrerPolicy="no-referrer"
        className="absolute inset-0 w-full h-full object-cover opacity-30"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-[#101010] via-[#101010]/75 to-[#101010]/85" />

      <div className="relative z-10 max-w-md w-full bg-[#141414]/95 border border-white/10 rounded-xl p-7 sm:p-9 shadow-2xl backdrop-blur-md">
        <div className="mb-7">
          <Link to="/" className="font-display text-2xl font-extrabold tracking-tight text-white">
            <span className="text-[#E50914]">ZYRO</span> MOVIES
          </Link>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-white mt-4">
            Welcome Back
          </h1>
          <p className="text-sm text-neutral-400 mt-1">
            Sign in to sync My List, resume films, and manage your account.
          </p>
        </div>

        {/* Provider switcher */}
        <div className="flex gap-1 p-1 bg-white/[0.06] rounded-md mb-6">
          <button
            type="button"
            onClick={() => {
              setTab('google');
              setError(null);
            }}
            className={`flex-1 py-2 text-xs font-semibold rounded transition-colors ${
              tab === 'google' ? 'bg-[#E50914] text-white' : 'text-neutral-300 hover:text-white'
            }`}
          >
            Google Sign-In
          </button>
          <button
            type="button"
            onClick={() => {
              setTab('email');
              setError(null);
            }}
            className={`flex-1 py-2 text-xs font-semibold rounded transition-colors ${
              tab === 'email' ? 'bg-[#E50914] text-white' : 'text-neutral-300 hover:text-white'
            }`}
          >
            Email & Password
          </button>
        </div>

        {error ? (
          <div className="flex items-start gap-2.5 bg-[#E50914]/15 border border-[#E50914]/40 text-red-100 text-xs rounded-md p-3 mb-5 leading-relaxed">
            <AlertCircle className="w-4 h-4 text-[#E50914] shrink-0 mt-0.5" aria-hidden="true" />
            <span>{error}</span>
          </div>
        ) : null}

        {success ? (
          <div className="flex items-start gap-2.5 bg-emerald-500/15 border border-emerald-500/40 text-emerald-100 text-xs rounded-md p-3 mb-5 leading-relaxed">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" aria-hidden="true" />
            <span>{success}</span>
          </div>
        ) : null}

        {tab === 'google' ? (
          <div className="space-y-4">
            <button
              type="button"
              disabled={submitting}
              onClick={() => void handleGoogleSignIn()}
              className="w-full inline-flex items-center justify-center gap-3 bg-white hover:bg-neutral-100 disabled:opacity-60 text-[#101010] text-sm font-semibold py-3 px-4 rounded-md transition-colors"
            >
              {submitting ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <svg className="w-4 h-4" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    fill="#4285F4"
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                  />
                </svg>
              )}
              Continue with Google
            </button>
            <p className="text-xs text-neutral-400 leading-relaxed text-center">
              Google Sign-In is pre-configured with Firebase Authentication and automatically secures your account.
            </p>
          </div>
        ) : (
          <form onSubmit={(e) => void handleEmailSubmit(e)} className="space-y-4">
            <div className="flex items-center justify-between text-xs mb-1">
              <span className="text-neutral-300 font-medium">
                {emailMode === 'signin' ? 'Sign in with email' : 'Create a new account'}
              </span>
              <button
                type="button"
                onClick={() => {
                  setEmailMode((m) => (m === 'signin' ? 'register' : 'signin'));
                  setError(null);
                }}
                className="text-[#E50914] hover:underline font-medium"
              >
                {emailMode === 'signin' ? 'Need an account?' : 'Have an account?'}
              </button>
            </div>

            {emailMode === 'register' ? (
              <div>
                <label htmlFor="auth-name" className="block text-xs text-neutral-300 mb-1.5">
                  Full Name
                </label>
                <input
                  id="auth-name"
                  type="text"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="Alex Rivera"
                  maxLength={80}
                  className="w-full bg-[#1E1E1E] border border-white/15 focus:border-[#E50914] rounded-md px-3.5 py-2.5 text-sm text-white placeholder-neutral-500 focus:outline-none"
                />
              </div>
            ) : null}

            <div>
              <label htmlFor="auth-email" className="block text-xs text-neutral-300 mb-1.5">
                Email Address
              </label>
              <input
                id="auth-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full bg-[#1E1E1E] border border-white/15 focus:border-[#E50914] rounded-md px-3.5 py-2.5 text-sm text-white placeholder-neutral-500 focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="auth-password" className="block text-xs text-neutral-300 mb-1.5">
                Password
              </label>
              <input
                id="auth-password"
                type="password"
                autoComplete={emailMode === 'signin' ? 'current-password' : 'new-password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-[#1E1E1E] border border-white/15 focus:border-[#E50914] rounded-md px-3.5 py-2.5 text-sm text-white placeholder-neutral-500 focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full inline-flex items-center justify-center gap-2 bg-[#E50914] hover:bg-[#F6121D] disabled:opacity-60 text-white text-sm font-semibold py-2.5 px-4 rounded-md transition-colors"
            >
              {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
              {emailMode === 'signin' ? 'Sign In' : 'Create Account'}
            </button>

            <p className="text-[11px] text-neutral-400 leading-relaxed">
              Note: Email/Password requires enabling the Email/Password provider in Firebase Console → Authentication → Sign-in method.
            </p>
          </form>
        )}

        <div className="mt-7 pt-5 border-t border-white/[0.08] flex items-center justify-between text-xs text-neutral-400">
          <Link to="/" className="hover:text-white transition-colors">
            ← Back to Home
          </Link>
          <Link to="/setup" className="hover:text-white transition-colors">
            Firebase Setup Guide
          </Link>
        </div>
      </div>
    </div>
  );
}
