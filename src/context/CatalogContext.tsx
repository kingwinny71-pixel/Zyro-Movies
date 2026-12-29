import type { QueryDocumentSnapshot } from 'firebase/firestore';
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { isFirebaseConfigured } from '../services/firebase';
import { fetchCategories, fetchPublishedMoviesPage } from '../services/movieService';
import type { Category, Movie } from '../types';

const CATALOG_PAGE_SIZE = 24;

interface CatalogContextValue {
  movies: Movie[];
  categories: Category[];
  loading: boolean;
  loadingMore: boolean;
  hasMore: boolean;
  error: string | null;
  refreshCatalog: () => Promise<void>;
  loadMoreMovies: () => Promise<void>;
}

const CatalogContext = createContext<CatalogContextValue | null>(null);

export function CatalogProvider({ children }: { children: ReactNode }) {
  const [movies, setMovies] = useState<Movie[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(false);
  const [lastCursor, setLastCursor] = useState<QueryDocumentSnapshot | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadCatalog = useCallback(async () => {
    setLoading(true);
    setError(null);

    if (!isFirebaseConfigured) {
      setMovies([]);
      setCategories([]);
      setHasMore(false);
      setLastCursor(null);
      setError('Firebase configuration is missing. Configure VITE_FIREBASE_* environment variables or firebase-applet-config.json.');
      setLoading(false);
      return;
    }

    try {
      const [page, dbCategories] = await Promise.all([
        fetchPublishedMoviesPage(CATALOG_PAGE_SIZE, null),
        fetchCategories(40),
      ]);

      setMovies(page.movies);
      setLastCursor(page.lastCursor);
      setHasMore(page.hasMore);
      setCategories(dbCategories);
    } catch (err) {
      console.error('Failed to load catalog from Firestore:', err);
      setMovies([]);
      setCategories([]);
      setLastCursor(null);
      setHasMore(false);
      setError('Unable to load the movie catalog from Firestore. Please check your connection and retry.');
    } finally {
      setLoading(false);
    }
  }, []);

  const loadMoreMovies = useCallback(async () => {
    if (!isFirebaseConfigured || !hasMore || loadingMore || !lastCursor) return;
    setLoadingMore(true);
    try {
      const page = await fetchPublishedMoviesPage(CATALOG_PAGE_SIZE, lastCursor);
      setMovies((prev) => {
        const seen = new Set(prev.map((m) => m.id));
        const additions = page.movies.filter((m) => !seen.has(m.id));
        return [...prev, ...additions];
      });
      setLastCursor(page.lastCursor);
      setHasMore(page.hasMore);
    } catch (err) {
      console.error('Failed to load next page of movies:', err);
      setError('Could not load more movies right now. Please try again.');
    } finally {
      setLoadingMore(false);
    }
  }, [hasMore, loadingMore, lastCursor]);

  useEffect(() => {
    void loadCatalog();
  }, [loadCatalog]);

  return (
    <CatalogContext.Provider
      value={{
        movies,
        categories,
        loading,
        loadingMore,
        hasMore,
        error,
        refreshCatalog: loadCatalog,
        loadMoreMovies,
      }}
    >
      {children}
    </CatalogContext.Provider>
  );
}

export function useCatalog(): CatalogContextValue {
  const ctx = useContext(CatalogContext);
  if (!ctx) throw new Error('useCatalog must be used inside CatalogProvider');
  return ctx;
}
