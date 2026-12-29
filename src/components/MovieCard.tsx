import { Check, Info, Play, Plus } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useWatchlist } from '../context/WatchlistContext';
import type { Movie } from '../types';
import { formatDuration, getProgressPercent } from '../utils/format';
import { PosterArtwork } from './PosterArtwork';

interface MovieCardProps {
  movie: Movie;
  rank?: number;
  className?: string;
}

export function MovieCard({ movie, rank, className = '' }: MovieCardProps) {
  const { isInWatchlist, toggleWatchlist, getHistoryForMovie } = useWatchlist();
  const saved = isInWatchlist(movie.id);
  const history = getHistoryForMovie(movie.id);
  const progress = history ? getProgressPercent(history.progressSeconds, history.totalSeconds) : 0;

  return (
    <article
      className={`group relative flex flex-col shrink-0 transition-transform duration-200 ease-out hover:-translate-y-1 ${className}`}
    >
      <div className="relative aspect-[2/3] w-full rounded-lg overflow-hidden bg-[#171717] ring-1 ring-white/[0.08] group-hover:ring-[#E50914]/55 group-hover:shadow-[0_12px_32px_rgba(0,0,0,0.65)] transition-all duration-200">
        <Link to={`/movie/${movie.id}`} className="block w-full h-full" aria-label={`View details for ${movie.title}`}>
          <PosterArtwork
            title={movie.title}
            genre={movie.genre}
            year={movie.releaseYear}
            src={movie.posterUrl}
            theme={movie.posterTheme}
            className="w-full h-full"
            imgClassName="group-hover:scale-105"
          />
        </Link>

        {rank !== undefined ? (
          <div className="absolute top-2.5 left-2.5 pointer-events-none">
            <span className="font-mono text-xs font-medium text-white bg-black/80 px-2 py-0.5 rounded tabular-nums">
              #{rank}
            </span>
          </div>
        ) : null}

        {/* Measured hover action scrim */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/45 to-transparent opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity duration-200 flex flex-col justify-end p-3.5 pointer-events-none">
          <div className="pointer-events-auto flex items-center gap-2 mb-2.5">
            <Link
              to={`/watch/${movie.id}`}
              className="flex-1 inline-flex items-center justify-center gap-1.5 bg-[#E50914] hover:bg-[#F6121D] text-white text-xs font-semibold py-2 px-3 rounded transition-colors whitespace-nowrap"
            >
              <Play className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
              Watch
            </Link>
            <button
              type="button"
              onClick={() => void toggleWatchlist(movie)}
              aria-label={saved ? `Remove ${movie.title} from My List` : `Add ${movie.title} to My List`}
              className={`w-8 h-8 rounded flex items-center justify-center border transition-colors shrink-0 ${
                saved
                  ? 'bg-white text-[#101010] border-white'
                  : 'bg-black/60 text-white border-white/30 hover:border-white'
              }`}
            >
              {saved ? <Check className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
            </button>
            <Link
              to={`/movie/${movie.id}`}
              aria-label={`More info about ${movie.title}`}
              className="w-8 h-8 rounded flex items-center justify-center bg-black/60 text-white border border-white/30 hover:border-white transition-colors shrink-0"
            >
              <Info className="w-4 h-4" />
            </Link>
          </div>
          <p className="text-[11px] text-neutral-300 line-clamp-2 leading-snug">
            {movie.description}
          </p>
        </div>

        {/* Resume progress bar */}
        {progress > 1 && progress < 95 ? (
          <div className="absolute bottom-0 inset-x-0 h-1 bg-white/20">
            <div
              className="h-full bg-[#E50914]"
              style={{ width: `${progress}%` }}
            />
          </div>
        ) : null}
      </div>

      {/* Unboxed metadata row (zero pills) */}
      <div className="pt-2.5 px-0.5">
        <Link
          to={`/movie/${movie.id}`}
          className="block text-sm font-semibold text-white group-hover:text-[#E50914] transition-colors truncate"
        >
          {movie.title}
        </Link>
        <div className="flex items-center gap-1.5 text-xs text-neutral-400 mt-0.5 tabular-nums truncate">
          <span>{movie.releaseYear}</span>
          <span aria-hidden="true">·</span>
          <span>{movie.genre}</span>
          <span aria-hidden="true">·</span>
          <span>{formatDuration(movie.durationMinutes)}</span>
          {movie.subtitleUrl ? (
            <>
              <span aria-hidden="true">·</span>
              <span className="text-neutral-300">CC</span>
            </>
          ) : null}
        </div>
      </div>
    </article>
  );
}
