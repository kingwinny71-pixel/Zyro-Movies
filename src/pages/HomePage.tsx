import { AlertCircle, Film, Loader2, Play, RefreshCw, Sparkles } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { HeroBanner } from '../components/HeroBanner';
import { HeroSkeleton, MovieRowSkeleton } from '../components/LoadingSkeleton';
import { MovieRow } from '../components/MovieRow';
import { PageMeta } from '../components/PageMeta';
import { PosterArtwork } from '../components/PosterArtwork';
import { useAuth } from '../context/AuthContext';
import { useCatalog } from '../context/CatalogContext';
import { useWatchlist } from '../context/WatchlistContext';
import { seedStarterCatalog } from '../services/movieService';
import type { Movie } from '../types';
import { extractTimestampMillis, formatTimecode, getProgressPercent } from '../utils/format';

export function HomePage() {
  const { movies, categories, loading, error, refreshCatalog } = useCatalog();
  const { watchHistory } = useWatchlist();
  const { isAdmin } = useAuth();
  const [seeding, setSeeding] = useState(false);
  const [seedMessage, setSeedMessage] = useState<string | null>(null);
  const [seedError, setSeedError] = useState<string | null>(null);

  const featuredMovies = useMemo(() => {
    const picked = movies.filter((m) => m.featured);
    if (picked.length > 0) return picked;
    const trending = movies.filter((m) => m.trending);
    return trending.slice(0, 3).length > 0 ? trending.slice(0, 3) : movies.slice(0, 3);
  }, [movies]);

  const popularMovies = useMemo(
    () => movies.filter((m) => m.popular).sort((a, b) => b.imdbScore - a.imdbScore),
    [movies]
  );

  const trendingMovies = useMemo(
    () => movies.filter((m) => m.trending),
    [movies]
  );

  const recentMovies = useMemo(
    () =>
      [...movies].sort((a, b) => {
        const diff = extractTimestampMillis(b.createdAt) - extractTimestampMillis(a.createdAt);
        if (diff !== 0) return diff;
        return b.releaseYear - a.releaseYear || b.imdbScore - a.imdbScore;
      }),
    [movies]
  );

  const continueWatching = useMemo(() => {
    const mapped: Movie[] = [];
    for (const h of watchHistory) {
      if (h.completed) continue;
      const found = movies.find((m) => m.id === h.movieId);
      if (found) mapped.push(found);
    }
    return mapped;
  }, [watchHistory, movies]);

  const genreShelves = useMemo(() => {
    const orderedSlugs =
      categories.length > 0
        ? categories.map((c) => c.slug)
        : ['action', 'horror', 'adventure', 'comedy', 'sci-fi', 'mystery'];
    return orderedSlugs
      .map((slug) => {
        const cat = categories.find((c) => c.slug === slug);
        const list = movies.filter(
          (m) =>
            m.categories.includes(slug) ||
            m.genre.toLowerCase().replace(/\s+/g, '-') === slug
        );
        return {
          slug,
          name: cat?.name || slug.replace(/-/g, ' ').replace(/\b\w/g, (l) => l.toUpperCase()),
          description: cat?.description || '',
          movies: list,
        };
      })
      .filter((shelf) => shelf.movies.length > 0);
  }, [movies, categories]);

  const handleSeed = async () => {
    setSeeding(true);
    setSeedMessage(null);
    setSeedError(null);
    try {
      const res = await seedStarterCatalog();
      setSeedMessage(`Published ${res.moviesSeeded} movies and ${res.categoriesSeeded} categories to Firestore.`);
      await refreshCatalog();
    } catch (err) {
      setSeedError(err instanceof Error ? err.message : 'Failed to publish starter catalog.');
    } finally {
      setSeeding(false);
    }
  };

  if (loading) {
    return (
      <div>
        <HeroSkeleton />
        <MovieRowSkeleton count={6} />
        <MovieRowSkeleton count={6} />
      </div>
    );
  }

  if (movies.length === 0) {
    return (
      <div className="min-h-[82vh] flex items-center justify-center px-5 sm:px-8 pt-24 pb-16">
        <div className="max-w-xl w-full bg-[#151515] border border-white/[0.08] rounded-xl p-8 sm:p-10 text-center">
          {error ? (
            <AlertCircle className="w-11 h-11 text-[#E50914] mx-auto mb-4" aria-hidden="true" />
          ) : (
            <Film className="w-11 h-11 text-[#E50914] mx-auto mb-4" aria-hidden="true" />
          )}
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-white mb-2">
            {error ? 'Catalog Unavailable' : 'No Movies Published Yet'}
          </h1>
          <p className="text-sm text-neutral-300 leading-relaxed mb-6">
            {error
              ? error
              : isAdmin
                ? 'Your Firestore catalog is currently empty. Publish the 8 authorized starter films and 6 genres in one click, or open Admin Studio to add your own movies.'
                : 'New titles are being added to the ZYRO MOVIES library. Check back shortly.'}
          </p>

          {seedMessage ? (
            <p className="text-xs text-emerald-200 bg-emerald-500/15 border border-emerald-500/35 rounded-md px-3 py-2 mb-5">
              {seedMessage}
            </p>
          ) : null}

          {seedError ? (
            <p className="text-xs text-red-200 bg-[#E50914]/15 border border-[#E50914]/40 rounded-md px-3 py-2 mb-5 break-words">
              {seedError}
            </p>
          ) : null}

          <div className="flex flex-wrap items-center justify-center gap-3">
            {error ? (
              <button
                type="button"
                onClick={() => void refreshCatalog()}
                className="inline-flex items-center gap-2 bg-[#E50914] hover:bg-[#F6121D] text-white text-sm font-semibold px-5 py-2.5 rounded-md transition-colors"
              >
                <RefreshCw className="w-4 h-4" aria-hidden="true" />
                Retry Connection
              </button>
            ) : isAdmin ? (
              <>
                <button
                  type="button"
                  onClick={() => void handleSeed()}
                  disabled={seeding}
                  className="inline-flex items-center gap-2 bg-[#E50914] hover:bg-[#F6121D] disabled:opacity-60 text-white text-sm font-semibold px-5 py-2.5 rounded-md transition-colors"
                >
                  {seeding ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                  Publish Starter Catalog
                </button>
                <Link
                  to="/admin"
                  className="inline-flex items-center gap-2 bg-white/10 hover:bg-white/20 text-white text-sm font-semibold px-5 py-2.5 rounded-md transition-colors"
                >
                  Open Admin Studio
                </Link>
              </>
            ) : (
              <button
                type="button"
                onClick={() => void refreshCatalog()}
                className="inline-flex items-center gap-2 bg-white/10 hover:bg-white/20 text-white text-sm font-semibold px-5 py-2.5 rounded-md transition-colors"
              >
                <RefreshCw className="w-4 h-4" aria-hidden="true" />
                Refresh Catalog
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="pb-6">
      <PageMeta
        title="ZYRO MOVIES — Stream Curated Cinema & Watchlists"
        description="Stream authorized cinema in high definition, sync your personal watchlist across devices, and pick up right where you left off on ZYRO MOVIES."
      />
      <HeroBanner featuredMovies={featuredMovies} />

      {error ? (
        <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 mt-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[#E50914]/15 border border-[#E50914]/40 text-red-100 text-xs px-4 py-3 rounded-lg">
            <span>{error}</span>
            <button
              type="button"
              onClick={() => void refreshCatalog()}
              className="text-white font-semibold hover:underline whitespace-nowrap self-start sm:self-auto"
            >
              Retry
            </button>
          </div>
        </div>
      ) : null}

      {/* Continue Watching row for signed-in viewers with playback progress */}
      {continueWatching.length > 0 ? (
        <section className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 pt-8 pb-2">
          <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-white mb-4">
            Continue Watching
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {continueWatching.slice(0, 4).map((movie) => {
              const hist = watchHistory.find((h) => h.movieId === movie.id);
              const pct = hist ? getProgressPercent(hist.progressSeconds, hist.totalSeconds) : 0;
              const hasDuration = Boolean(hist && hist.totalSeconds > 0);
              return (
                <Link
                  key={movie.id}
                  to={`/watch/${movie.id}`}
                  className="group relative rounded-lg overflow-hidden bg-[#171717] ring-1 ring-white/10 hover:ring-white/30 transition-all"
                >
                  <div className="aspect-video w-full relative overflow-hidden">
                    <PosterArtwork
                      title={movie.title}
                      src={movie.backdropUrl || movie.posterUrl}
                      theme={movie.posterTheme}
                      showTitleOverlay={false}
                      className="w-full h-full"
                      imgClassName="group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent" />
                    <span className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-black/65 group-hover:bg-[#E50914] text-white flex items-center justify-center transition-colors">
                      <Play className="w-4 h-4 fill-current ml-0.5" />
                    </span>
                    <div className="absolute bottom-2.5 inset-x-3 flex items-end justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-white truncate">{movie.title}</p>
                        <p className="text-[11px] font-mono text-neutral-300 tabular-nums">
                          {hasDuration && hist
                            ? `${formatTimecode(Math.max(0, hist.totalSeconds - hist.progressSeconds))} left`
                            : 'In progress'}
                        </p>
                      </div>
                      <span className="text-[11px] font-mono text-neutral-200 tabular-nums shrink-0">{pct}%</span>
                    </div>
                  </div>
                  <div className="h-1 w-full bg-white/15">
                    <div className="h-full bg-[#E50914]" style={{ width: `${pct}%` }} />
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      ) : null}

      <MovieRow
        title="Trending Now"
        subtitle="Most streamed selections on ZYRO MOVIES"
        movies={trendingMovies.length > 0 ? trendingMovies : movies.slice(0, 6)}
        seeAllTo="/movies?sort=trending"
        ranked
      />

      <MovieRow
        title="Popular Movies"
        subtitle="Highest-rated feature films from our collection"
        movies={popularMovies.length > 0 ? popularMovies : [...movies].sort((a, b) => b.imdbScore - a.imdbScore)}
        seeAllTo="/movies?sort=popular"
      />

      <MovieRow
        title="Recently Added"
        subtitle="Fresh premieres and newly added Firestore releases"
        movies={recentMovies}
        seeAllTo="/movies?sort=recent"
      />

      {genreShelves.length > 0 ? (
        <div className="border-t border-white/[0.06] mt-6 pt-4">
          {genreShelves.map((shelf) => (
            <MovieRow
              key={shelf.slug}
              title={shelf.name}
              subtitle={shelf.description}
              movies={shelf.movies}
              seeAllTo={`/movies?category=${encodeURIComponent(shelf.slug)}`}
            />
          ))}
        </div>
      ) : null}
    </div>
  );
}
