import { AlertCircle, Bookmark, Play, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { MovieGridSkeleton } from '../components/LoadingSkeleton';
import { PageMeta } from '../components/PageMeta';
import { PosterArtwork } from '../components/PosterArtwork';
import { useCatalog } from '../context/CatalogContext';
import { useWatchlist } from '../context/WatchlistContext';
import { formatDuration } from '../utils/format';

export function MyListPage() {
  const { watchlist, loading, error, toggleWatchlist } = useWatchlist();
  const { movies } = useCatalog();

  return (
    <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 pt-24 md:pt-28 pb-16">
      <PageMeta
        title="My List"
        description="Your personal saved watchlist synced across devices on ZYRO MOVIES."
        noIndex
      />
      <div className="mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-white/[0.08] pb-6">
        <div>
          <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-white">
            My List
          </h1>
          <p className="text-sm text-neutral-400 mt-1 tabular-nums">
            {watchlist.length} saved {watchlist.length === 1 ? 'movie' : 'movies'} synced across your devices
          </p>
        </div>
        <Link
          to="/movies"
          className="text-sm font-medium text-neutral-300 hover:text-white transition-colors whitespace-nowrap"
        >
          Browse more titles
        </Link>
      </div>

      {error ? (
        <div className="mb-6 flex items-center gap-2.5 bg-[#E50914]/15 border border-[#E50914]/40 text-red-100 text-xs px-4 py-3 rounded-lg">
          <AlertCircle className="w-4 h-4 shrink-0 text-[#E50914]" aria-hidden="true" />
          <span>{error}</span>
        </div>
      ) : null}

      {loading ? (
        <MovieGridSkeleton count={5} />
      ) : watchlist.length === 0 ? (
        <div className="py-20 text-center bg-[#151515] border border-white/[0.08] rounded-xl px-6">
          <Bookmark className="w-10 h-10 text-neutral-500 mx-auto mb-3" aria-hidden="true" />
          <h2 className="font-display text-2xl font-bold text-white mb-1">Your list is empty</h2>
          <p className="text-sm text-neutral-400 max-w-md mx-auto mb-6">
            Save films you want to watch later and they will stay synced with your ZYRO MOVIES account.
          </p>
          <Link
            to="/movies"
            className="inline-flex items-center justify-center bg-[#E50914] hover:bg-[#F6121D] text-white text-sm font-semibold px-6 py-2.5 rounded-md transition-colors"
          >
            Discover Movies
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-x-4 gap-y-8 sm:gap-x-5">
          {watchlist.map((item) => {
            const fullMovie = movies.find((m) => m.id === item.movieId);
            return (
              <article key={item.movieId} className="group flex flex-col">
                <div className="relative aspect-[2/3] w-full rounded-lg overflow-hidden bg-[#171717] ring-1 ring-white/[0.08] group-hover:ring-white/25 transition-all">
                  <Link to={`/movie/${item.movieId}`} className="block w-full h-full">
                    <PosterArtwork
                      title={item.movieTitle}
                      genre={item.genre}
                      year={item.releaseYear}
                      src={item.posterUrl}
                      theme={item.posterTheme}
                      className="w-full h-full"
                      imgClassName="group-hover:scale-105"
                    />
                  </Link>
                  <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/35 to-transparent opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity flex items-end p-3 gap-2">
                    <Link
                      to={`/watch/${item.movieId}`}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 bg-[#E50914] hover:bg-[#F6121D] text-white text-xs font-semibold py-2 px-3 rounded transition-colors"
                    >
                      <Play className="w-3.5 h-3.5 fill-current" />
                      Play
                    </Link>
                    <button
                      type="button"
                      onClick={() =>
                        void toggleWatchlist(
                          fullMovie || {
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
                            imdbScore: 7.5,
                            director: '',
                            cast: '',
                            trailerUrl: '',
                            videoUrl: '',
                            featured: false,
                            trending: false,
                            popular: false,
                            published: true,
                            createdBy: '',
                          }
                        )
                      }
                      aria-label={`Remove ${item.movieTitle} from My List`}
                      className="w-8 h-8 rounded bg-black/70 hover:bg-[#E50914] text-white flex items-center justify-center transition-colors border border-white/25"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
                <div className="pt-2.5">
                  <Link
                    to={`/movie/${item.movieId}`}
                    className="block text-sm font-semibold text-white group-hover:text-[#E50914] transition-colors truncate"
                  >
                    {item.movieTitle}
                  </Link>
                  <div className="flex items-center gap-1.5 text-xs text-neutral-400 mt-0.5 tabular-nums truncate">
                    <span>{item.releaseYear}</span>
                    <span aria-hidden="true">·</span>
                    <span>{item.genre}</span>
                    <span aria-hidden="true">·</span>
                    <span>{formatDuration(item.durationMinutes)}</span>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
