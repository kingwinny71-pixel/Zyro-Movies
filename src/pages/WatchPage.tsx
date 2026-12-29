import { ArrowLeft, Check, Loader2, Plus } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { PageMeta } from '../components/PageMeta';
import { VideoPlayer } from '../components/VideoPlayer';
import { useCatalog } from '../context/CatalogContext';
import { useWatchlist } from '../context/WatchlistContext';
import { fetchMovieById } from '../services/movieService';
import type { Movie } from '../types';
import { formatDuration } from '../utils/format';

export function WatchPage() {
  const { movieId = '' } = useParams();
  const [searchParams] = useSearchParams();
  const mode = searchParams.get('mode') === 'trailer' ? 'trailer' : 'feature';

  const { movies, loading: catalogLoading } = useCatalog();
  const { isInWatchlist, toggleWatchlist, getHistoryForMovie, recordProgress } = useWatchlist();
  const [fetchedMovie, setFetchedMovie] = useState<Movie | null>(null);
  const [fetching, setFetching] = useState(false);

  const catalogMovie = useMemo(() => movies.find((m) => m.id === movieId) || null, [movies, movieId]);
  const movie = catalogMovie || fetchedMovie;

  useEffect(() => {
    setFetchedMovie(null);
  }, [movieId]);

  useEffect(() => {
    if (catalogMovie || !movieId || catalogLoading) return;
    let cancelled = false;
    setFetching(true);
    fetchMovieById(movieId)
      .then((m) => {
        if (!cancelled) setFetchedMovie(m);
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

  const handleProgress = useCallback(
    (current: number, duration: number) => {
      if (!movie || mode !== 'feature') return;
      void recordProgress(movie, current, duration);
    },
    [movie, mode, recordProgress]
  );

  if (catalogLoading || fetching) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-[#E50914] animate-spin" aria-label="Loading player" />
      </div>
    );
  }

  if (!movie) {
    return (
      <div className="min-h-[80vh] flex flex-col items-center justify-center px-5 text-center">
        <h1 className="font-display text-3xl font-bold text-white mb-2">Stream Unavailable</h1>
        <p className="text-sm text-neutral-400 mb-6">We could not find the requested title.</p>
        <Link
          to="/movies"
          className="bg-[#E50914] hover:bg-[#F6121D] text-white text-sm font-semibold px-5 py-2.5 rounded-md"
        >
          Browse Movies
        </Link>
      </div>
    );
  }

  const streamUrl = mode === 'trailer' ? movie.trailerUrl || movie.videoUrl : movie.videoUrl;
  const saved = isInWatchlist(movie.id);
  const history = mode === 'feature' ? getHistoryForMovie(movie.id) : undefined;
  const resumeAt = history && !history.completed ? history.progressSeconds : 0;

  return (
    <div className="min-h-screen bg-[#0A0A0A] pt-20 pb-14">
      <PageMeta
        title={`Watch ${movie.title}`}
        description={`Stream ${movie.title} on ZYRO MOVIES.`}
        noIndex
      />
      <div className="max-w-[1320px] mx-auto px-4 sm:px-8">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
          <Link
            to={`/movie/${movie.id}`}
            className="inline-flex items-center gap-2 text-sm text-neutral-300 hover:text-white transition-colors"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            Back to {movie.title}
          </Link>

          <div className="flex items-center gap-2">
            <Link
              to={`/watch/${movie.id}`}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                mode === 'feature' ? 'bg-[#E50914] text-white' : 'bg-white/10 text-neutral-300 hover:text-white'
              }`}
            >
              Full Film
            </Link>
            {movie.trailerUrl ? (
              <Link
                to={`/watch/${movie.id}?mode=trailer`}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  mode === 'trailer' ? 'bg-[#E50914] text-white' : 'bg-white/10 text-neutral-300 hover:text-white'
                }`}
              >
                Trailer
              </Link>
            ) : null}
          </div>
        </div>

        <VideoPlayer
          src={streamUrl}
          poster={movie.backdropUrl || movie.posterUrl}
          title={mode === 'trailer' ? `${movie.title} Trailer` : movie.title}
          subtitleUrl={movie.subtitleUrl}
          subtitleLabel={movie.subtitleLabel}
          initialTime={resumeAt}
          onProgress={handleProgress}
        />

        <div className="mt-6 flex flex-col md:flex-row md:items-start justify-between gap-6 border-t border-white/[0.08] pt-6">
          <div className="max-w-2xl">
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-white">
              {movie.title} {mode === 'trailer' ? '— Trailer' : ''}
            </h1>
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs sm:text-sm text-neutral-400 mt-1 tabular-nums">
              <span>{movie.releaseYear}</span>
              <span aria-hidden="true">·</span>
              <span>{movie.genre}</span>
              <span aria-hidden="true">·</span>
              <span>{movie.rating}</span>
              <span aria-hidden="true">·</span>
              <span>{formatDuration(movie.durationMinutes)}</span>
              {movie.subtitleUrl ? (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-neutral-200">{movie.subtitleLabel || 'English'} subtitles</span>
                </>
              ) : null}
            </div>
            <p className="text-sm text-neutral-300 leading-relaxed mt-3">
              {movie.description}
            </p>
            <p className="text-xs text-neutral-500 mt-4">
              Keyboard shortcuts: Space/K (Play/Pause), Left/Right arrows (Seek 10s), M (Mute), C (Subtitles), F (Fullscreen).
            </p>
          </div>

          <button
            type="button"
            onClick={() => void toggleWatchlist(movie)}
            className={`inline-flex items-center justify-center gap-2 border text-sm font-medium px-5 py-2.5 rounded-md transition-colors whitespace-nowrap shrink-0 self-start ${
              saved
                ? 'bg-white text-[#101010] border-white'
                : 'border-white/25 hover:border-white bg-white/[0.05] text-white'
            }`}
          >
            {saved ? <Check className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
            {saved ? 'In My List' : 'Add to My List'}
          </button>
        </div>
      </div>
    </div>
  );
}
