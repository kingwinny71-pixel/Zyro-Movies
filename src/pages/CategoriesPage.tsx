import { AlertCircle, ArrowRight, FolderKanban, RefreshCw } from 'lucide-react';
import { Link } from 'react-router-dom';
import { CategoryGridSkeleton } from '../components/LoadingSkeleton';
import { MovieRow } from '../components/MovieRow';
import { PageMeta } from '../components/PageMeta';
import { useCatalog } from '../context/CatalogContext';

export function CategoriesPage() {
  const { categories, movies, loading, error, refreshCatalog } = useCatalog();

  if (loading) {
    return (
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 pt-24 md:pt-28 pb-16">
        <div className="h-10 w-52 rounded skeleton-shimmer mb-3" />
        <div className="h-4 w-80 max-w-full rounded skeleton-shimmer" />
        <CategoryGridSkeleton count={6} />
      </div>
    );
  }

  return (
    <div className="pt-24 md:pt-28 pb-16">
      <PageMeta
        title="Categories"
        description="Explore ZYRO MOVIES by genre including Action, Horror, Adventure, Comedy, Sci-Fi, and Mystery."
      />
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 mb-8">
        <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-white">
          Categories
        </h1>
        <p className="text-sm text-neutral-400 mt-1 max-w-2xl">
          Browse curated cinema shelves across Action, Horror, Adventure, Comedy, Sci-Fi, and Mystery.
        </p>

        {error ? (
          <div className="mt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[#E50914]/15 border border-[#E50914]/40 text-red-100 text-xs px-4 py-3 rounded-lg">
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

        {categories.length === 0 ? (
          <div className="mt-8 py-16 text-center bg-[#151515] border border-white/[0.08] rounded-xl px-6">
            <FolderKanban className="w-10 h-10 text-neutral-500 mx-auto mb-3" aria-hidden="true" />
            <h2 className="font-display text-2xl font-bold text-white mb-1">No categories available</h2>
            <p className="text-sm text-neutral-400 max-w-md mx-auto">
              Categories will appear here once published from the Admin Studio.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-8">
            {categories.map((cat) => {
              const count = movies.filter(
                (m) =>
                  m.categories.includes(cat.slug) ||
                  m.genre.toLowerCase().replace(/\s+/g, '-') === cat.slug
              ).length;
              return (
                <Link
                  key={cat.id}
                  to={`/movies?category=${encodeURIComponent(cat.slug)}`}
                  className="group bg-[#171717] hover:bg-[#1E1E1E] border border-white/[0.08] hover:border-[#E50914]/60 rounded-lg p-6 transition-all flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <h2 className="font-display text-2xl font-bold text-white group-hover:text-[#E50914] transition-colors">
                        {cat.name}
                      </h2>
                      <span className="font-mono text-xs text-neutral-400 tabular-nums">
                        {count} {count === 1 ? 'film' : 'films'}
                      </span>
                    </div>
                    <p className="text-xs sm:text-sm text-neutral-400 leading-relaxed">
                      {cat.description || `Explore all ${cat.name} titles in the ZYRO MOVIES library.`}
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-neutral-200 group-hover:text-white mt-5">
                    Browse {cat.name}
                    <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
                  </span>
                </Link>
              );
            })}
          </div>
        )}
      </div>

      {/* Category shelves */}
      {categories.length > 0 && movies.length > 0 ? (
        <div className="border-t border-white/[0.06] pt-6">
          {categories.map((cat) => {
            const items = movies.filter(
              (m) =>
                m.categories.includes(cat.slug) ||
                m.genre.toLowerCase().replace(/\s+/g, '-') === cat.slug
            );
            if (items.length === 0) return null;
            return (
              <MovieRow
                key={cat.id}
                title={cat.name}
                subtitle={cat.description}
                movies={items}
                seeAllTo={`/movies?category=${encodeURIComponent(cat.slug)}`}
              />
            );
          })}
        </div>
      ) : null}
    </div>
  );
}
