import {
  AlertCircle,
  Bookmark,
  CheckCircle2,
  Clock,
  Loader2,
  LogOut,
  Play,
  Settings,
  Shield,
  Trash2,
} from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { PageMeta } from '../components/PageMeta';
import { PosterArtwork } from '../components/PosterArtwork';
import { useAuth } from '../context/AuthContext';
import { useWatchlist } from '../context/WatchlistContext';
import type { VideoQuality } from '../types';
import { formatDuration, formatRelativeTime, formatTimecode, getProgressPercent } from '../utils/format';

type ProfileTab = 'history' | 'watchlist' | 'settings';

export function ProfilePage() {
  const { user, profile, isAdmin, logout, updateSettings, resendVerification, refreshProfile } = useAuth();
  const { watchlist, watchHistory, error: watchlistError, removeHistory, toggleWatchlist } = useWatchlist();
  const navigate = useNavigate();

  const [tab, setTab] = useState<ProfileTab>('history');
  const [displayName, setDisplayName] = useState(profile?.displayName || user?.displayName || '');
  const [preferredQuality, setPreferredQuality] = useState<VideoQuality>(profile?.preferredQuality || 'auto');
  const [autoplayTrailers, setAutoplayTrailers] = useState(profile?.autoplayTrailers ?? true);
  const [saving, setSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [verifyMsg, setVerifyMsg] = useState<string | null>(null);

  useEffect(() => {
    setDisplayName(profile?.displayName || user?.displayName || '');
    setPreferredQuality(profile?.preferredQuality || 'auto');
    setAutoplayTrailers(profile?.autoplayTrailers ?? true);
  }, [profile, user]);

  if (!user) return null;

  const handleSaveSettings = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSaveSuccess(null);
    setSaveError(null);
    try {
      await updateSettings({
        displayName,
        photoURL: profile?.photoURL || user.photoURL || '',
        preferredQuality,
        autoplayTrailers,
      });
      setSaveSuccess('Account settings saved to Firestore.');
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : 'Could not update settings.');
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/', { replace: true });
  };

  const initial = (profile?.displayName || user.displayName || user.email || 'Z')
    .charAt(0)
    .toUpperCase();

  return (
    <div className="max-w-[1200px] mx-auto px-5 sm:px-8 lg:px-10 pt-24 md:pt-28 pb-16">
      <PageMeta
        title="Account Dashboard"
        description="Manage your ZYRO MOVIES profile, Continue Watching history, and My List."
        noIndex
      />
      {/* Account header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 pb-8 border-b border-white/[0.08]">
        <div className="flex items-center gap-4">
          {user.photoURL ? (
            <img
              src={user.photoURL}
              alt={profile?.displayName || 'Profile avatar'}
              referrerPolicy="no-referrer"
              className="w-16 h-16 rounded-lg object-cover ring-1 ring-white/20"
            />
          ) : (
            <div className="w-16 h-16 rounded-lg bg-[#E50914] text-white font-display text-3xl font-bold flex items-center justify-center">
              {initial}
            </div>
          )}
          <div>
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-white">
              {profile?.displayName || user.displayName || 'ZYRO Member'}
            </h1>
            <p className="text-sm text-neutral-400">
              {user.email}
              <span className="mx-2 text-neutral-600" aria-hidden="true">·</span>
              {isAdmin ? 'Administrator' : 'Member'}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {isAdmin ? (
            <Link
              to="/admin"
              className="inline-flex items-center gap-2 bg-[#E50914] hover:bg-[#F6121D] text-white text-xs font-semibold px-4 py-2.5 rounded-md transition-colors whitespace-nowrap"
            >
              <Shield className="w-4 h-4" aria-hidden="true" />
              Admin Studio
            </Link>
          ) : null}
          <button
            type="button"
            onClick={() => void handleLogout()}
            className="inline-flex items-center gap-2 bg-white/[0.08] hover:bg-white/[0.16] text-white text-xs font-semibold px-4 py-2.5 rounded-md transition-colors whitespace-nowrap"
          >
            <LogOut className="w-4 h-4" aria-hidden="true" />
            Sign Out
          </button>
        </div>
      </div>

      {/* Unverified email notice */}
      {!user.emailVerified ? (
        <div className="mt-6 bg-amber-500/10 border border-amber-500/35 rounded-lg p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="text-xs text-amber-100 leading-relaxed">
            <strong>Email verification required:</strong> Please verify your email address before saving movies to My List or updating account preferences.
            {verifyMsg ? <span className="block mt-1 text-white">{verifyMsg}</span> : null}
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() =>
                void resendVerification()
                  .then(() => setVerifyMsg('Verification email sent.'))
                  .catch((e) => setVerifyMsg(e instanceof Error ? e.message : 'Failed to send email.'))
              }
              className="bg-amber-500/20 hover:bg-amber-500/30 text-amber-100 text-xs font-medium px-3 py-1.5 rounded"
            >
              Resend Email
            </button>
            <button
              type="button"
              onClick={() => void refreshProfile()}
              className="bg-white/10 hover:bg-white/20 text-white text-xs font-medium px-3 py-1.5 rounded"
            >
              I Verified
            </button>
          </div>
        </div>
      ) : null}

      {watchlistError ? (
        <div className="mt-6 flex items-center gap-2.5 bg-[#E50914]/15 border border-[#E50914]/40 text-red-100 text-xs px-4 py-3 rounded-lg">
          <AlertCircle className="w-4 h-4 shrink-0 text-[#E50914]" aria-hidden="true" />
          <span>{watchlistError}</span>
        </div>
      ) : null}

      {/* Account metrics strip */}
      <div className="grid grid-cols-3 gap-4 py-6 border-b border-white/[0.08]">
        <div>
          <p className="text-xs text-neutral-400">Watch History</p>
          <p className="font-mono text-2xl sm:text-3xl font-semibold text-white mt-1 tabular-nums">
            {watchHistory.length}
          </p>
        </div>
        <div>
          <p className="text-xs text-neutral-400">My List</p>
          <p className="font-mono text-2xl sm:text-3xl font-semibold text-white mt-1 tabular-nums">
            {watchlist.length}
          </p>
        </div>
        <div>
          <p className="text-xs text-neutral-400">Preferred Quality</p>
          <p className="font-mono text-2xl sm:text-3xl font-semibold text-white mt-1 uppercase">
            {profile?.preferredQuality || 'AUTO'}
          </p>
        </div>
      </div>

      {/* Dashboard tabs */}
      <div className="flex items-center gap-2 mt-6 mb-8 border-b border-white/[0.08] overflow-x-auto no-scrollbar">
        <button
          type="button"
          onClick={() => setTab('history')}
          className={`inline-flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${
            tab === 'history'
              ? 'border-[#E50914] text-white'
              : 'border-transparent text-neutral-400 hover:text-white'
          }`}
        >
          <Clock className="w-4 h-4" aria-hidden="true" />
          Continue Watching
        </button>
        <button
          type="button"
          onClick={() => setTab('watchlist')}
          className={`inline-flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${
            tab === 'watchlist'
              ? 'border-[#E50914] text-white'
              : 'border-transparent text-neutral-400 hover:text-white'
          }`}
        >
          <Bookmark className="w-4 h-4" aria-hidden="true" />
          My List
        </button>
        <button
          type="button"
          onClick={() => setTab('settings')}
          className={`inline-flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${
            tab === 'settings'
              ? 'border-[#E50914] text-white'
              : 'border-transparent text-neutral-400 hover:text-white'
          }`}
        >
          <Settings className="w-4 h-4" aria-hidden="true" />
          Account Settings
        </button>
      </div>

      {tab === 'history' ? (
        watchHistory.length === 0 ? (
          <div className="py-16 text-center bg-[#151515] border border-white/[0.08] rounded-xl">
            <Clock className="w-9 h-9 text-neutral-500 mx-auto mb-3" aria-hidden="true" />
            <h2 className="font-display text-2xl font-bold text-white mb-1">No watch history yet</h2>
            <p className="text-sm text-neutral-400 mb-5">Start watching any film and your progress will sync here automatically.</p>
            <Link
              to="/movies"
              className="inline-flex items-center gap-2 bg-[#E50914] hover:bg-[#F6121D] text-white text-sm font-semibold px-5 py-2.5 rounded-md"
            >
              Browse Movies
            </Link>
          </div>
        ) : (
          <div className="divide-y divide-white/[0.08] border border-white/[0.08] rounded-xl bg-[#151515] overflow-hidden">
            {watchHistory.map((item) => {
              const pct = getProgressPercent(item.progressSeconds, item.totalSeconds);
              return (
                <div key={item.movieId} className="p-4 flex flex-col sm:flex-row sm:items-center gap-4 hover:bg-white/[0.02] transition-colors">
                  <Link
                    to={`/watch/${item.movieId}`}
                    className="w-full sm:w-40 aspect-video rounded-md overflow-hidden bg-[#1D1D1D] shrink-0 relative group"
                  >
                    <PosterArtwork
                      title={item.movieTitle}
                      src={item.backdropUrl || item.posterUrl}
                      theme={item.posterTheme}
                      showTitleOverlay={false}
                      className="w-full h-full"
                    />
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                      <Play className="w-6 h-6 text-white fill-current" />
                    </div>
                    <div className="absolute bottom-0 inset-x-0 h-1 bg-white/20">
                      <div className="h-full bg-[#E50914]" style={{ width: `${pct}%` }} />
                    </div>
                  </Link>

                  <div className="flex-1 min-w-0">
                    <Link
                      to={`/movie/${item.movieId}`}
                      className="text-base font-semibold text-white hover:text-[#E50914] transition-colors truncate block"
                    >
                      {item.movieTitle}
                    </Link>
                    <p className="text-xs text-neutral-400 mt-0.5 tabular-nums">
                      {item.genre} · {formatDuration(item.durationMinutes)} · Watched {formatRelativeTime(item.lastWatchedAt)}
                    </p>
                    <p className="text-xs font-mono text-neutral-300 mt-2 tabular-nums">
                      {item.completed
                        ? 'Completed'
                        : `${formatTimecode(item.progressSeconds)} of ${formatTimecode(item.totalSeconds)} (${pct}%)`}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <Link
                      to={`/watch/${item.movieId}`}
                      className="inline-flex items-center gap-1.5 bg-[#E50914] hover:bg-[#F6121D] text-white text-xs font-semibold px-3.5 py-2 rounded-md transition-colors"
                    >
                      <Play className="w-3.5 h-3.5 fill-current" />
                      {item.completed ? 'Rewatch' : 'Resume'}
                    </Link>
                    <button
                      type="button"
                      onClick={() => void removeHistory(item.movieId)}
                      aria-label={`Remove ${item.movieTitle} from history`}
                      className="w-8 h-8 rounded-md bg-white/[0.06] hover:bg-white/[0.14] text-neutral-300 flex items-center justify-center transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )
      ) : null}

      {/* Also preview My List below Continue Watching for instant access */}
      {tab === 'history' && watchlist.length > 0 ? (
        <section className="mt-10 pt-8 border-t border-white/[0.08]">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-2xl font-bold text-white">My List</h2>
            <button
              type="button"
              onClick={() => setTab('watchlist')}
              className="text-xs font-medium text-neutral-300 hover:text-white transition-colors"
            >
              Manage all ({watchlist.length})
            </button>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {watchlist.slice(0, 4).map((item) => (
              <Link key={item.movieId} to={`/movie/${item.movieId}`} className="group">
                <div className="aspect-[2/3] rounded-lg overflow-hidden ring-1 ring-white/10 group-hover:ring-[#E50914]/55 transition-all">
                  <PosterArtwork
                    title={item.movieTitle}
                    genre={item.genre}
                    year={item.releaseYear}
                    src={item.posterUrl}
                    theme={item.posterTheme}
                    className="w-full h-full"
                    imgClassName="group-hover:scale-105"
                  />
                </div>
                <p className="text-sm font-semibold text-white group-hover:text-[#E50914] transition-colors truncate mt-2">
                  {item.movieTitle}
                </p>
              </Link>
            ))}
          </div>
        </section>
      ) : null}

      {tab === 'watchlist' ? (
        watchlist.length === 0 ? (
          <div className="py-16 text-center bg-[#151515] border border-white/[0.08] rounded-xl">
            <Bookmark className="w-9 h-9 text-neutral-500 mx-auto mb-3" aria-hidden="true" />
            <h2 className="font-display text-2xl font-bold text-white mb-1">My List is empty</h2>
            <p className="text-sm text-neutral-400">Bookmark any film to keep it ready here.</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-5">
            {watchlist.map((item) => (
              <div key={item.movieId} className="group">
                <Link to={`/movie/${item.movieId}`} className="block aspect-[2/3] rounded-lg overflow-hidden ring-1 ring-white/10">
                  <PosterArtwork
                    title={item.movieTitle}
                    genre={item.genre}
                    year={item.releaseYear}
                    src={item.posterUrl}
                    theme={item.posterTheme}
                    className="w-full h-full"
                  />
                </Link>
                <div className="flex items-start justify-between gap-2 pt-2">
                  <div className="min-w-0">
                    <Link to={`/movie/${item.movieId}`} className="text-sm font-semibold text-white hover:text-[#E50914] truncate block">
                      {item.movieTitle}
                    </Link>
                    <p className="text-xs text-neutral-400 tabular-nums">
                      {item.releaseYear} · {item.genre}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      void toggleWatchlist({
                        id: item.movieId,
                        title: item.movieTitle,
                        description: '',
                        posterUrl: item.posterUrl,
                        backdropUrl: item.posterUrl,
                        posterTheme: item.posterTheme,
                        releaseYear: item.releaseYear,
                        genre: item.genre,
                        categories: [],
                        durationMinutes: item.durationMinutes,
                        rating: item.rating,
                        imdbScore: 7,
                        director: '',
                        cast: '',
                        trailerUrl: '',
                        videoUrl: '',
                        featured: false,
                        trending: false,
                        popular: false,
                        published: true,
                        createdBy: '',
                      })
                    }
                    aria-label={`Remove ${item.movieTitle}`}
                    className="text-neutral-500 hover:text-[#E50914] p-1"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )
      ) : null}

      {tab === 'settings' ? (
        <form onSubmit={(e) => void handleSaveSettings(e)} className="max-w-xl bg-[#151515] border border-white/[0.08] rounded-xl p-6 sm:p-8 space-y-5">
          <div>
            <label htmlFor="profile-name" className="block text-xs font-medium text-neutral-300 mb-1.5">
              Display Name
            </label>
            <input
              id="profile-name"
              type="text"
              required
              maxLength={80}
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              className="w-full bg-[#1E1E1E] border border-white/15 focus:border-[#E50914] rounded-md px-3.5 py-2.5 text-sm text-white focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="profile-email" className="block text-xs font-medium text-neutral-300 mb-1.5">
              Email Address (read-only)
            </label>
            <input
              id="profile-email"
              type="email"
              disabled
              value={user.email || ''}
              className="w-full bg-[#141414] border border-white/[0.08] rounded-md px-3.5 py-2.5 text-sm text-neutral-400 cursor-not-allowed"
            />
          </div>

          <div>
            <label htmlFor="profile-quality" className="block text-xs font-medium text-neutral-300 mb-1.5">
              Default Streaming Quality
            </label>
            <select
              id="profile-quality"
              value={preferredQuality}
              onChange={(e) => setPreferredQuality(e.target.value as VideoQuality)}
              className="w-full bg-[#1E1E1E] border border-white/15 focus:border-[#E50914] rounded-md px-3.5 py-2.5 text-sm text-white focus:outline-none"
            >
              <option value="auto">Auto (Recommended)</option>
              <option value="1080p">Full HD (1080p)</option>
              <option value="720p">HD (720p)</option>
              <option value="480p">Data Saver (480p)</option>
            </select>
          </div>

          <label className="flex items-center justify-between gap-4 pt-2 cursor-pointer">
            <div>
              <span className="text-sm font-medium text-white block">Autoplay Trailers</span>
              <span className="text-xs text-neutral-400">Start trailer playback automatically when opening trailers.</span>
            </div>
            <input
              type="checkbox"
              checked={autoplayTrailers}
              onChange={(e) => setAutoplayTrailers(e.target.checked)}
              className="w-4 h-4 accent-[#E50914]"
            />
          </label>

          {saveSuccess ? (
            <p className="inline-flex items-center gap-2 text-xs text-emerald-200">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" aria-hidden="true" />
              {saveSuccess}
            </p>
          ) : null}

          {saveError ? (
            <p className="inline-flex items-center gap-2 text-xs text-red-200">
              <AlertCircle className="w-4 h-4 text-[#E50914] shrink-0" aria-hidden="true" />
              {saveError}
            </p>
          ) : null}

          <div className="pt-2">
            <button
              type="submit"
              disabled={saving || !user.emailVerified}
              className="inline-flex items-center gap-2 bg-[#E50914] hover:bg-[#F6121D] disabled:opacity-60 text-white text-sm font-semibold px-6 py-2.5 rounded-md transition-colors"
            >
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
              Save Settings
            </button>
          </div>
        </form>
      ) : null}
    </div>
  );
}
