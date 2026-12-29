import { Check, Info, Play, Plus, Star } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useWatchlist } from '../context/WatchlistContext';
import type { Movie } from '../types';
import { formatDuration } from '../utils/format';
import { PosterArtwork } from './PosterArtwork';

interface HeroBannerProps {
  featuredMovies: Movie[];
}

export function HeroBanner({ featuredMovies }: HeroBannerProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const { isInWatchlist, toggleWatchlist } = useWatchlist();

  useEffect(() => {
    if (featuredMovies.length <= 1) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % featuredMovies.length);
    }, 9000);
    return () => window.clearInterval(timer);
  }, [featuredMovies.length]);

  const movie = featuredMovies[activeIndex] || featuredMovies[0];
  if (!movie) return null;

  const saved = isInWatchlist(movie.id);
  const backdropSource = movie.backdropUrl || movie.posterUrl;

  return (
    <section className="relative w-full min-h-[72vh] md:min-h-[82vh] flex items-end overflow-hidden bg-[#101010]">
      {/* Full-bleed theatrical backdrop */}
      <div className="absolute inset-0">
        <PosterArtwork
          key={movie.id}
          title={movie.title}
          src={backdropSource}
          theme={movie.posterTheme}
          priority
          showTitleOverlay={false}
          className="w-full h-full"
          imgClassName="scale-[1.01] object-center"
        />
        {/* Measured dual contrast scrims */}
        <div
          className="absolute inset-0 bg-gradient-to-r from-[#101010] via-[#101010]/70 to-transparent"
          aria-hidden="true"
        />
        <div
          className="absolute inset-0 bg-gradient-to-t from-[#101010] via-[#101010]/25 to-[#101010]/55"
          aria-hidden="true"
        />
      </div>

      {/* Hero foreground content */}
      <div className="relative z-10 w-full max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 pt-28 pb-16 md:pb-20">
        <div className="max-w-2xl">
          <p className="text-xs sm:text-sm font-medium tracking-wider text-neutral-200 mb-3">
            Featured Original
            <span className="mx-2 text-[#E50914]" aria-hidden="true">
              ·
            </span>
            {movie.genre}
          </p>

          <h1 className="font-display text-5xl sm:text-6xl md:text-7xl font-extrabold leading-[0.94] tracking-tight text-white text-balance mb-4">
            {movie.title}
          </h1>

          {/* Unboxed metadata row */}
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs sm:text-sm text-neutral-200 mb-5 tabular-nums">
            <span className="inline-flex items-center gap-1 font-semibold text-white">
              <Star className="w-3.5 h-3.5 text-[#E50914] fill-[#E50914]" aria-hidden="true" />
              {movie.imdbScore.toFixed(1)}
            </span>
            <span aria-hidden="true" className="text-neutral-500">
              ·
            </span>
            <span>{movie.releaseYear}</span>
            <span aria-hidden="true" className="text-neutral-500">
              ·
            </span>
            <span>{movie.rating}</span>
            <span aria-hidden="true" className="text-neutral-500">
              ·
            </span>
            <span>{formatDuration(movie.durationMinutes)}</span>
            {movie.director ? (
              <>
                <span aria-hidden="true" className="text-neutral-500">
                  ·
                </span>
                <span className="text-neutral-300">Directed by {movie.director}</span>
              </>
            ) : null}
          </div>

          <p className="text-sm sm:text-base text-neutral-200 leading-relaxed max-w-xl mb-8 line-clamp-3">
            {movie.description}
          </p>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              to={`/watch/${movie.id}`}
              className="inline-flex items-center gap-2.5 bg-[#E50914] hover:bg-[#F6121D] text-white text-sm font-semibold px-6 py-3 rounded-md transition-colors whitespace-nowrap"
            >
              <Play className="w-4 h-4 fill-current" aria-hidden="true" />
              Play Now
            </Link>

            <Link
              to={`/movie/${movie.id}`}
              className="inline-flex items-center gap-2 bg-white/15 hover:bg-white/25 text-white text-sm font-semibold px-5 py-3 rounded-md backdrop-blur-sm transition-colors whitespace-nowrap"
            >
              <Info className="w-4 h-4" aria-hidden="true" />
              More Info
            </Link>

            <button
              type="button"
              onClick={() => void toggleWatchlist(movie)}
              className="inline-flex items-center gap-2 border border-white/25 hover:border-white/60 bg-black/35 text-white text-sm font-medium px-4 py-3 rounded-md transition-colors whitespace-nowrap"
            >
              {saved ? (
                <>
                  <Check className="w-4 h-4 text-[#E50914]" aria-hidden="true" />
                  In My List
                </>
              ) : (
                <>
                  <Plus className="w-4 h-4" aria-hidden="true" />
                  My List
                </>
              )}
            </button>
          </div>
        </div>

        {/* Subtle carousel selector for multiple spotlight titles */}
        {featuredMovies.length > 1 ? (
          <div className="flex items-center gap-2 mt-10" role="tablist" aria-label="Featured films">
            {featuredMovies.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={idx === activeIndex}
                aria-label={`Show featured movie ${item.title}`}
                onClick={() => setActiveIndex(idx)}
                className={`h-1 rounded-full transition-all duration-300 ${
                  idx === activeIndex ? 'w-10 bg-[#E50914]' : 'w-4 bg-white/30 hover:bg-white/60'
                }`}
              />
            ))}
          </div>
        ) : null}
      </div>
    </section>
  );
}
