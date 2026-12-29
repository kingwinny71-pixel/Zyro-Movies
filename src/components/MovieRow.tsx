import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useRef } from 'react';
import { Link } from 'react-router-dom';
import type { Movie } from '../types';
import { MovieCard } from './MovieCard';

interface MovieRowProps {
  title: string;
  subtitle?: string;
  movies: Movie[];
  seeAllTo?: string;
  ranked?: boolean;
}

export function MovieRow({ title, subtitle, movies, seeAllTo, ranked = false }: MovieRowProps) {
  const scrollerRef = useRef<HTMLDivElement>(null);

  if (movies.length === 0) return null;

  const scroll = (direction: 'left' | 'right') => {
    const el = scrollerRef.current;
    if (!el) return;
    const distance = Math.max(320, el.clientWidth * 0.78);
    el.scrollBy({ left: direction === 'left' ? -distance : distance, behavior: 'smooth' });
  };

  return (
    <section className="relative py-6 md:py-8">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12">
        <div className="flex items-end justify-between gap-4 mb-4">
          <div className="min-w-0">
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-white">
              {title}
            </h2>
            {subtitle ? (
              <p className="text-xs sm:text-sm text-neutral-400 mt-0.5 truncate">{subtitle}</p>
            ) : null}
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {seeAllTo ? (
              <Link
                to={seeAllTo}
                className="text-xs font-medium text-neutral-300 hover:text-white transition-colors whitespace-nowrap"
              >
                View all
              </Link>
            ) : null}
            <div className="hidden sm:flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => scroll('left')}
                aria-label={`Scroll ${title} left`}
                className="w-8 h-8 rounded-full bg-white/[0.06] hover:bg-white/[0.14] text-neutral-200 flex items-center justify-center transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => scroll('right')}
                aria-label={`Scroll ${title} right`}
                className="w-8 h-8 rounded-full bg-white/[0.06] hover:bg-white/[0.14] text-neutral-200 flex items-center justify-center transition-colors"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        <div
          ref={scrollerRef}
          className="flex gap-4 sm:gap-5 overflow-x-auto no-scrollbar pb-2 -mx-1 px-1 snap-x snap-mandatory"
        >
          {movies.map((movie, index) => (
            <MovieCard
              key={movie.id}
              movie={movie}
              rank={ranked ? index + 1 : undefined}
              className="w-[155px] sm:w-[185px] md:w-[205px] lg:w-[220px] snap-start"
            />
          ))}
        </div>
      </div>
    </section>
  );
}
