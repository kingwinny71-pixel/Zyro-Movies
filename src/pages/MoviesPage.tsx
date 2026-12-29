import { AlertCircle, Film, Loader2, RefreshCw, Search, X } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { MovieGridSkeleton } from '../components/LoadingSkeleton';
import { MovieCard } from '../components/MovieCard';
import { PageMeta } from '../components/PageMeta';
import { useCatalog } from '../context/CatalogContext';
import { extractTimestampMillis } from '../utils/format';

type SortMode = 'newest' | 'recent' | 'popular' | 'rating' | 'title' | 'trending';

const VALID_SORTS: SortMode[] = ['newest', 'recent', 'popular', 'rating', 'title', 'trending'];
const PAGE_SIZE = 15;

export function MoviesPage() {
  const { movies, categories, loading, loadingMore, hasMore, error, refreshCatalog, loadMoreMovies } =
    useCatalog();
  const [searchParams, setSearchParams] = useSearchParams();

  const paramQuery = searchParams.get('q') || '';
  const paramCategory = searchParams.get('category') || 'all';
  const rawSort = searchParams.get('sort') as SortMode | null;
  const paramSort: SortMode = rawSort && VALID_SORTS.includes(rawSort) ? rawSort : 'newest';

  const [searchText, setSearchText] = useState(paramQuery);
  const [selectedCategory, setSelectedCategory] = useState(paramCategory);
  const [sortBy, setSortBy] = useState<SortMode>(paramSort);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  // Sync local filter controls whenever URL query params change externally (Navbar search, Footer/Category links)
  useEffect(() => {
    setSearchText(paramQuery);
    setSelectedCategory(paramCategory);
    setSortBy(paramSort);
    setVisibleCount(PAGE_SIZE);
  }, [paramQuery, paramCategory, paramSort]);

  const updateParams = (q: string, cat: string, sort: SortMode) => {
    const next = new URLSearchParams();
    if (q.trim()) next.set('q', q.trim());
    if (cat !== 'all') next.set('category', cat);
    if (sort !== 'newest') next.set('sort', sort);
    setSearchParams(next, { replace: true });
    setVisibleCount(PAGE_SIZE);
  };

  const filteredMovies = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    const list = movies.filter((movie) => {
      const matchesCategory =
        selectedCategory === 'all' ||
        movie.categories.includes(selectedCategory) ||
        movie.genre.toLowerCase().replace(/\s+/g, '-') === selectedCategory;

      if (!matchesCategory) return false;
      if (!q) return true;

      return (
        movie.title.toLowerCase().includes(q) ||
        movie.genre.toLowerCase().includes(q) ||
        movie.description.toLowerCase().includes(q) ||
        movie.director.toLowerCase().includes(q) ||
        movie.cast.toLowerCase().includes(q) ||
        movie.categories.some((c) => c.toLowerCase().includes(q))
      );
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'rating') return b.imdbScore - a.imdbScore;
      if (sortBy === 'title') return a.title.localeCompare(b.title);
      if (sortBy === 'trending')
        return Number(b.trending) - Number(a.trending) || b.imdbScore - a.imdbScore;
      if (sortBy === 'popular')
        return Number(b.popular) - Number(a.popular) || b.imdbScore - a.imdbScore;
      if (sortBy === 'recent') {
        const diff = extractTimestampMillis(b.createdAt) - extractTimestampMillis(a.createdAt);
        return diff !== 0 ? diff : b.releaseYear - a.releaseYear;
      }
      return b.releaseYear - a.releaseYear || b.imdbScore - a.imdbScore;
    });
  }, [movies, searchText, selectedCategory, sortBy]);

  const pagedMovies = useMemo(
    () => filteredMovies.slice(0, visibleCount),
    [filteredMovies, visibleCount]
  );

  const canShowMoreLocal = filteredMovies.length > visibleCount;
  const canLoadMore = canShowMoreLocal || hasMore;

  const handleLoadMore = async () => {
    if (canShowMoreLocal) {
      setVisibleCount((prev) => prev + PAGE_SIZE);
    }
    if (hasMore && filteredMovies.length - visibleCount <= PAGE_SIZE) {
      await loadMoreMovies();
      setVisibleCount((prev) => prev + PAGE_SIZE);
    }
  };

  if (loading) {
    return (
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 pt-24 md:pt-28 pb-16">
        <div className="h-10 w-56 rounded skeleton-shimmer mb-3" />
        <div className="h-4 w-36 rounded skeleton-shimmer mb-8" />
        <MovieGridSkeleton count={10} />
      </div>
    );
  }

  return (
    <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 pt-24 md:pt-28 pb-16">
      <PageMeta
        title="Explore Movies"
        description="Browse, search, filter by genre, and sort authorized movies available to stream on ZYRO MOVIES."
      />
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
        <div>
          <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-white">
            Explore Movies
          </h1>
          <p className="text-sm text-neutral-400 mt-1 tabular-nums">
            {filteredMovies.length} {filteredMovies.length === 1 ? 'title' : 'titles'}
            {hasMore ? ' loaded so far' : ' available'}
            {selectedCategory !== 'all'
              ? ` in ${categories.find((c) => c.slug === selectedCategory)?.name || selectedCategory}`
              : ''}
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full md:w-auto">
          <div className="relative flex-1 sm:w-72">
            <Search
              className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="text"
              value={searchText}
              onChange={(e) => {
                setSearchText(e.target.value);
                updateParams(e.target.value, selectedCategory, sortBy);
              }}
              placeholder="Search title, genre, or cast..."
              aria-label="Search movies"
              className="w-full bg-[#171717] border border-white/15 focus:border-[#E50914] rounded-md pl-9 pr-9 py-2.5 text-sm text-white placeholder-neutral-500 transition-colors focus:outline-none"
            />
            {searchText ? (
              <button
                type="button"
                onClick={() => {
                  setSearchText('');
                  updateParams('', selectedCategory, sortBy);
                }}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            ) : null}
          </div>

          <select
            value={sortBy}
            aria-label="Sort movies"
            onChange={(e) => {
              const next = e.target.value as SortMode;
              setSortBy(next);
              updateParams(searchText, selectedCategory, next);
            }}
            className="bg-[#171717] border border-white/15 focus:border-[#E50914] rounded-md px-3.5 py-2.5 text-sm text-white cursor-pointer focus:outline-none"
          >
            <option value="newest">Newest Releases</option>
            <option value="recent">Recently Added</option>
            <option value="popular">Popular First</option>
            <option value="trending">Trending First</option>
            <option value="rating">Highest Rated</option>
            <option value="title">Title (A–Z)</option>
          </select>
        </div>
      </div>

      {error ? (
        <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[#E50914]/15 border border-[#E50914]/40 text-red-100 text-xs px-4 py-3 rounded-lg">
          <span className="inline-flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
            {error}
          </span>
          <button
            type="button"
            onClick={() => void refreshCatalog()}
            className="inline-flex items-center gap-1.5 text-white font-semibold hover:underline self-start sm:self-auto"
          >
            <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
            Retry
          </button>
        </div>
      ) : null}

      {/* Interactive Category Filter Buttons */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-3 mb-8 border-b border-white/[0.08]">
        <button
          type="button"
          onClick={() => {
            setSelectedCategory('all');
            updateParams(searchText, 'all', sortBy);
          }}
          className={`px-3.5 py-1.5 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
            selectedCategory === 'all'
              ? 'bg-[#E50914] text-white'
              : 'bg-white/[0.06] text-neutral-300 hover:bg-white/[0.12] hover:text-white'
          }`}
        >
          All Genres
        </button>
        {categories.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => {
              setSelectedCategory(cat.slug);
              updateParams(searchText, cat.slug, sortBy);
            }}
            className={`px-3.5 py-1.5 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
              selectedCategory === cat.slug
                ? 'bg-[#E50914] text-white'
                : 'bg-white/[0.06] text-neutral-300 hover:bg-white/[0.12] hover:text-white'
            }`}
          >
            {cat.name}
          </button>
        ))}
      </div>

      {movies.length === 0 ? (
        <div className="py-20 text-center bg-[#151515] border border-white/[0.08] rounded-xl px-6">
          <Film className="w-10 h-10 text-neutral-500 mx-auto mb-3" aria-hidden="true" />
          <h2 className="font-display text-2xl font-bold text-white mb-1">
            No movies in the catalog yet
          </h2>
          <p className="text-sm text-neutral-400 max-w-md mx-auto mb-5">
            Once an administrator publishes films to Firestore, they will appear here automatically.
          </p>
          <button
            type="button"
            onClick={() => void refreshCatalog()}
            className="inline-flex items-center gap-2 bg-white/10 hover:bg-white/20 text-white text-xs font-semibold px-5 py-2.5 rounded-md transition-colors"
          >
            <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
            Refresh Catalog
          </button>
        </div>
      ) : filteredMovies.length === 0 ? (
        <div className="py-20 text-center bg-[#151515] border border-white/[0.08] rounded-xl px-6">
          <Film className="w-10 h-10 text-neutral-500 mx-auto mb-3" aria-hidden="true" />
          <h2 className="font-display text-2xl font-bold text-white mb-1">
            No matching movies found
          </h2>
          <p className="text-sm text-neutral-400 max-w-md mx-auto mb-5">
            Try clearing your search query or selecting a different genre filter.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchText('');
              setSelectedCategory('all');
              setSortBy('newest');
              setSearchParams({}, { replace: true });
            }}
            className="bg-[#E50914] hover:bg-[#F6121D] text-white text-xs font-semibold px-5 py-2.5 rounded-md transition-colors"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-x-4 gap-y-8 sm:gap-x-5">
            {pagedMovies.map((movie) => (
              <MovieCard key={movie.id} movie={movie} className="w-full" />
            ))}
          </div>

          {canLoadMore ? (
            <div className="mt-12 flex flex-col items-center gap-3">
              <p className="text-xs text-neutral-500 tabular-nums">
                Showing {pagedMovies.length} of {filteredMovies.length}
                {hasMore ? '+' : ''} titles
              </p>
              <button
                type="button"
                disabled={loadingMore}
                onClick={() => void handleLoadMore()}
                className="inline-flex items-center gap-2 bg-white/[0.08] hover:bg-white/[0.16] disabled:opacity-60 text-white text-sm font-semibold px-6 py-2.5 rounded-md transition-colors"
              >
                {loadingMore ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
                {loadingMore ? 'Loading more...' : 'Load More Movies'}
              </button>
            </div>
          ) : null}
        </>
      )}
    </div>
  );
}
