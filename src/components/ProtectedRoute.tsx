import { Loader2, ShieldAlert } from 'lucide-react';
import type { ReactNode } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

interface ProtectedRouteProps {
  children: ReactNode;
  requireAdmin?: boolean;
}

export function ProtectedRoute({ children, requireAdmin = false }: ProtectedRouteProps) {
  const { user, isAdmin, authReady } = useAuth();
  const location = useLocation();

  if (!authReady) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-[#E50914] animate-spin" aria-label="Loading account" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-[75vh] flex items-center justify-center px-5 py-20">
        <div className="max-w-md w-full bg-[#171717] border border-white/10 rounded-xl p-8 text-center">
          <h1 className="font-display text-3xl font-bold text-white mb-2">
            {requireAdmin ? 'Admin Sign-In Required' : 'Sign In Required'}
          </h1>
          <p className="text-sm text-neutral-300 leading-relaxed mb-6">
            {requireAdmin
              ? 'Sign in with an authorized administrator account to manage the ZYRO MOVIES catalog.'
              : 'Sign in to access your synced watchlist, playback history, and account settings.'}
          </p>
          <Link
            to={`/login?redirect=${encodeURIComponent(location.pathname)}`}
            className="inline-flex items-center justify-center bg-[#E50914] hover:bg-[#F6121D] text-white text-sm font-semibold px-6 py-2.5 rounded-md transition-colors whitespace-nowrap"
          >
            Go to Sign In
          </Link>
        </div>
      </div>
    );
  }

  if (requireAdmin && !isAdmin) {
    return (
      <div className="min-h-[75vh] flex items-center justify-center px-5 py-20">
        <div className="max-w-md w-full bg-[#171717] border border-white/10 rounded-xl p-8 text-center">
          <ShieldAlert className="w-10 h-10 text-[#E50914] mx-auto mb-3" aria-hidden="true" />
          <h1 className="font-display text-3xl font-bold text-white mb-2">Access Restricted</h1>
          <p className="text-sm text-neutral-300 leading-relaxed mb-6">
            Your account ({user.email}) does not have administrator privileges. Admin access is enforced by Firestore Security Rules.
          </p>
          <div className="flex items-center justify-center gap-3">
            <Link
              to="/"
              className="bg-white/10 hover:bg-white/20 text-white text-sm font-medium px-5 py-2.5 rounded-md transition-colors whitespace-nowrap"
            >
              Return Home
            </Link>
            <Link
              to="/profile"
              className="bg-[#E50914] hover:bg-[#F6121D] text-white text-sm font-medium px-5 py-2.5 rounded-md transition-colors whitespace-nowrap"
            >
              My Account
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
