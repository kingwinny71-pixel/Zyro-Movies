import { ArrowLeft, Check, Film, Loader2, Play, Plus, Star, X } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { MovieRow } from '../components/MovieRow';
import { PageMeta } from '../components/PageMeta';
import { PosterArtwork } from '../components/PosterArtwork';
import { VideoPlayer } from '../components/VideoPlayer';
import { useCatalog } from '../context/CatalogContext';
import { useWatchlist } from '../context/WatchlistContext';
import { fetchMovieById } from '../services/movieService';
import type { Movie } from '../types';
import { formatDuration, formatTimecode, getProgressPercent, isSafePlayableUrl } from '../utils/format';

export function MovieDetailsPage() {
  const { movieId = '' } = useParams();
  const { movies, loading: catalogLoading } = useCatalog();
  const { isInWatchlist, toggleWatchlist, getHistoryForMovie } = useWatchlist();

  const [fetchedMovie, setFetchedMovie] = useState<Movie | null>(null);
  const [fetching, setFetching] = useState(false);
  const [trailerOpen, setTrailerOpen] = useState(false);

  const catalogMovie = useMemo(() => movies.find((m) => m.id === movieId) || null, [movies, movieId]);
  const movie = catalogMovie || fetchedMovie;

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
    setTrailerOpen(false);
    setFetchedMovie(null);
  }, [movieId]);

  useEffect(() => {
    if (catalogMovie || !movieId || catalogLoading) return;
    let cancelled = false;
    setFetching(true);
    fetchMovieById(movieId)
      .then((res) => {
        if (!cancelled) setFetchedMovie(res);
      })
      .catch(() => {
        if (!cancelled) setFetchedMovie(null);
      })
      .finally(() => {
        if (!cancelled) setFetching(false);
      });
    return () => {
      cancelled = true;
    };
  }, [movieId, catalogMovie, catalogLoading]);

  const similarMovies = useMemo(() => {
    if (!movie) return [];
    return movies
      .filter((m) => m.id !== movie.id)
      .filter(
        (m) =>
          m.genre === movie.genre || m.categories.some((c) => movie.categories.includes(c))
      )
      .slice(0, 6);
  }, [movies, movie]);

  if (catalogLoading || fetching) {
    return (
      <div className="min-h-[75vh] flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-[#E50914] animate-spin" aria-label="Loading film details" />
      </div>
    );
  }

  if (!movie) {
    return (
      <div className="min-h-[75vh] flex flex-col items-center justify-center px-5 text-center">
        <Film className="w-10 h-10 text-neutral-500 mb-3" aria-hidden="true" />
        <h1 className="font-display text-3xl font-bold text-white mb-2">Movie Not Found</h1>
        <p className="text-sm text-neutral-400 max-w-md mb-6">
          This title may have been unpublished or removed from the catalog.
        </p>
        <Link
          to="/movies"
          className="bg-[#E50914] hover:bg-[#F6121D] text-white text-sm font-semibold px-5 py-2.5 rounded-md transition-colors"
        >
          Browse Movies
        </Link>
      </div>
    );
  }

  const saved = isInWatchlist(movie.id);
  const history = getHistoryForMovie(movie.id);
  const progressPct = history ? getProgressPercent(history.progressSeconds, history.totalSeconds) : 0;
  const hasTrailer = isSafePlayableUrl(movie.trailerUrl);

  return (
    <div className="pb-12">
      <PageMeta
        title={movie.title}
        description={movie.description.slice(0, 155)}
      />
      {/* Full-bleed cinematic backdrop */}
      <section className="relative w-full min-h-[72vh] flex items-end overflow-hidden bg-[#101010]">
        <div className="absolute inset-0">
          <PosterArtwork
            title={movie.title}
            src={movie.backdropUrl || movie.posterUrl}
            theme={movie.posterTheme}
            priority
            showTitleOverlay={false}
            className="w-full h-full"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#101010] via-[#101010]/80 to-[#101010]/30" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#101010] via-[#101010]/40 to-[#101010]/65" />
        </div>

        <div className="relative z-10 max-w-[1440px] w-full mx-auto px-5 sm:px-8 lg:px-12 pt-28 pb-12 md:pb-16">
          <Link
            to="/movies"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-neutral-300 hover:text-white mb-6 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            Back to catalog
          </Link>

          <div className="grid grid-cols-1 md:grid-cols-[260px_1fr] lg:grid-cols-[300px_1fr] gap-7 lg:gap-12 items-end">
            <div className="w-[165px] sm:w-[210px] md:w-full aspect-[2/3] rounded-lg overflow-hidden ring-1 ring-white/15 shadow-2xl">
              <PosterArtwork
                title={movie.title}
                genre={movie.genre}
                year={movie.releaseYear}
                src={movie.posterUrl}
                theme={movie.posterTheme}
                priority
                className="w-full h-full"
              />
            </div>

            <div className="max-w-2xl">
              <p className="text-xs sm:text-sm font-medium text-neutral-300 mb-2">
                {movie.genre}
                {movie.categories.length > 1 ? (
                  <>
                    <span className="mx-2 text-neutral-600">·</span>
                    <span className="capitalize">{movie.categories.join(', ').replace(/-/g, ' ')}</span>
                  </>
                ) : null}
              </p>

              <h1 className="font-display text-5xl sm:text-6xl font-extrabold leading-[0.94] tracking-tight text-white text-balance mb-4">
                {movie.title}
              </h1>

              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-neutral-200 mb-5 tabular-nums">
                <span className="inline-flex items-center gap-1 font-semibold text-white">
                  <Star className="w-4 h-4 text-[#E50914] fill-[#E50914]" aria-hidden="true" />
                  {movie.imdbScore.toFixed(1)}
                </span>
                <span className="text-neutral-600" aria-hidden="true">·</span>
                <span>{movie.releaseYear}</span>
                <span className="text-neutral-600" aria-hidden="true">·</span>
                <span>{movie.rating}</span>
                <span className="text-neutral-600" aria-hidden="true">·</span>
                <span>{formatDuration(movie.durationMinutes)}</span>
                {movie.subtitleUrl ? (
                  <>
                    <span className="text-neutral-600" aria-hidden="true">·</span>
                    <span className="text-neutral-300">Subtitles ({movie.subtitleLabel || 'EN'})</span>
                  </>
                ) : null}
              </div>

              <p className="text-sm sm:text-base text-neutral-200 leading-relaxed mb-7">
                {movie.description}
              </p>

              {history && progressPct > 1 && progressPct < 95 ? (
                <div className="mb-6 max-w-sm">
                  <div className="flex items-center justify-between text-xs text-neutral-300 mb-1.5 font-mono tabular-nums">
                    <span>Resume from {formatTimecode(history.progressSeconds)}</span>
                    <span>{progressPct}%</span>
                  </div>
                  <div className="h-1.5 bg-white/15 rounded-full overflow-hidden">
                    <div className="h-full bg-[#E50914]" style={{ width: `${progressPct}%` }} />
                  </div>
                </div>
              ) : null}

              <div className="flex flex-wrap items-center gap-3 mb-8">
                <Link
                  to={`/watch/${movie.id}`}
                  className="inline-flex items-center gap-2 bg-[#E50914] hover:bg-[#F6121D] text-white text-sm font-semibold px-6 py-3 rounded-md transition-colors whitespace-nowrap"
                >
                  <Play className="w-4 h-4 fill-current" aria-hidden="true" />
                  {history && progressPct > 1 && progressPct < 95 ? 'Continue Watching' : 'Watch Now'}
                </Link>

                {hasTrailer ? (
                  <button
                    type="button"
                    onClick={() => setTrailerOpen(true)}
                    className="inline-flex items-center gap-2 bg-white/15 hover:bg-white/25 text-white text-sm font-semibold px-5 py-3 rounded-md transition-colors whitespace-nowrap"
                  >
                    <Film className="w-4 h-4" aria-hidden="true" />
                    Watch Trailer
                  </button>
                ) : null}

                <button
                  type="button"
                  onClick={() => void toggleWatchlist(movie)}
                  className={`inline-flex items-center gap-2 border text-sm font-medium px-5 py-3 rounded-md transition-colors whitespace-nowrap ${
                    saved
                      ? 'bg-white text-[#101010] border-white'
                      : 'border-white/25 hover:border-white bg-black/35 text-white'
                  }`}
                >
                  {saved ? <Check className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                  {saved ? 'Saved in My List' : 'Add to My List'}
                </button>
              </div>

              {/* Credits */}
              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-6 border-t border-white/10 text-sm">
                <div>
                  <dt className="text-xs text-neutral-400 mb-0.5">Director</dt>
                  <dd className="text-white font-medium">{movie.director || 'Uncredited'}</dd>
                </div>
                <div>
                  <dt className="text-xs text-neutral-400 mb-0.5">Starring</dt>
                  <dd className="text-neutral-200">{movie.cast || 'Ensemble Cast'}</dd>
                </div>
              </dl>
            </div>
          </div>
        </div>
      </section>

      {/* Inline Trailer Modal */}
      {trailerOpen ? (
        <div
          className="fixed inset-0 z-50 bg-black/90 backdrop-blur-sm flex items-center justify-center p-4 sm:p-8"
          role="dialog"
          aria-modal="true"
          aria-label={`${movie.title} Trailer`}
        >
          <div className="max-w-4xl w-full modal-enter">
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-display text-2xl font-bold text-white">
                {movie.title} — Official Trailer
              </h2>
              <button
                type="button"
                onClick={() => setTrailerOpen(false)}
                aria-label="Close trailer"
                className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <VideoPlayer
              src={movie.trailerUrl}
              poster={movie.backdropUrl || movie.posterUrl}
              title={`${movie.title} Trailer`}
              subtitleUrl={movie.subtitleUrl}
              subtitleLabel={movie.subtitleLabel}
              autoPlay
            />
          </div>
        </div>
      ) : null}

      {/* Recommended Movies */}
      {similarMovies.length > 0 ? (
        <div className="mt-8 border-t border-white/[0.06] pt-4">
          <MovieRow
            title="Recommended for You"
            subtitle={`More ${movie.genre} and similar picks`}
            movies={similarMovies}
          />
        </div>
      ) : null}
    </div>
  );
}
