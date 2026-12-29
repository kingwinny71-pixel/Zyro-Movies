import { collection, limit, onSnapshot, query, where } from 'firebase/firestore';
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { db, formatFirestoreErrorLog, OperationType } from '../services/firebase';
import {
  addToWatchlist,
  removeFromWatchlist,
  removeWatchHistoryItem,
  saveWatchProgress,
} from '../services/watchlistService';
import type { Movie, WatchHistoryItem, WatchlistItem } from '../types';
import { extractTimestampMillis } from '../utils/format';
import { useAuth } from './AuthContext';

interface WatchlistContextValue {
  watchlist: WatchlistItem[];
  watchHistory: WatchHistoryItem[];
  loading: boolean;
  error: string | null;
  notice: string | null;
  clearNotice: () => void;
  isInWatchlist: (movieId: string) => boolean;
  toggleWatchlist: (movie: Movie) => Promise<boolean>;
  getHistoryForMovie: (movieId: string) => WatchHistoryItem | undefined;
  recordProgress: (movie: Movie, progressSeconds: number, totalSeconds: number) => Promise<void>;
  removeHistory: (movieId: string) => Promise<void>;
}

const WatchlistContext = createContext<WatchlistContextValue | null>(null);

export function WatchlistProvider({ children }: { children: ReactNode }) {
  const { user, authReady } = useAuth();
  const [watchlist, setWatchlist] = useState<WatchlistItem[]>([]);
  const [watchHistory, setWatchHistory] = useState<WatchHistoryItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const watchlistRef = useRef<WatchlistItem[]>([]);
  watchlistRef.current = watchlist;
  const noticeTimerRef = useRef<number | null>(null);

  const uid = user?.uid;

  useEffect(() => {
    return () => {
      if (noticeTimerRef.current) window.clearTimeout(noticeTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!authReady || !uid) {
      setWatchlist([]);
      setWatchHistory([]);
      setError(null);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);
    const wlQuery = query(collection(db, 'watchlists'), where('userId', '==', uid), limit(100));
    const histQuery = query(collection(db, 'watchHistory'), where('userId', '==', uid), limit(60));

    const unsubWatchlist = onSnapshot(
      wlQuery,
      (snap) => {
        const items = snap.docs.map((d) => d.data() as WatchlistItem);
        items.sort((a, b) => extractTimestampMillis(b.addedAt) - extractTimestampMillis(a.addedAt));
        setWatchlist(items);
        setLoading(false);
      },
      (err) => {
        formatFirestoreErrorLog(err, OperationType.LIST, 'watchlists');
        setError('Could not sync My List right now. Please check your connection and sign-in status.');
        setLoading(false);
      }
    );

    const unsubHistory = onSnapshot(
      histQuery,
      (snap) => {
        const items = snap.docs.map((d) => d.data() as WatchHistoryItem);
        items.sort((a, b) => extractTimestampMillis(b.lastWatchedAt) - extractTimestampMillis(a.lastWatchedAt));
        setWatchHistory(items);
      },
      (err) => {
        formatFirestoreErrorLog(err, OperationType.LIST, 'watchHistory');
        setError('Could not sync watch history right now.');
      }
    );

    return () => {
      unsubWatchlist();
      unsubHistory();
    };
  }, [authReady, uid]);

  const showNotice = useCallback((msg: string) => {
    if (noticeTimerRef.current) window.clearTimeout(noticeTimerRef.current);
    setNotice(msg);
    noticeTimerRef.current = window.setTimeout(() => {
      setNotice(null);
      noticeTimerRef.current = null;
    }, 3500);
  }, []);

  const isInWatchlist = useCallback(
    (movieId: string) => watchlist.some((item) => item.movieId === movieId),
    [watchlist]
  );

  const toggleWatchlist = useCallback(
    async (movie: Movie): Promise<boolean> => {
      if (!user) {
        showNotice('Sign in to save films to My List.');
        return false;
      }
      if (!user.emailVerified) {
        showNotice('Please verify your email address before saving to My List.');
        return false;
      }

      const currentlySaved = watchlistRef.current.some((item) => item.movieId === movie.id);
      try {
        if (currentlySaved) {
          await removeFromWatchlist(movie.id);
          showNotice(`Removed "${movie.title}" from My List.`);
          return false;
        }
        await addToWatchlist(movie);
        showNotice(`Added "${movie.title}" to My List.`);
        return true;
      } catch (err) {
        const message = err instanceof Error ? err.message : '';
        if (message.includes('insufficient permissions') || message.includes('PERMISSION_DENIED')) {
          showNotice('Could not save this title — ensure it is published in Firestore.');
        } else {
          showNotice('Could not update My List right now. Please try again.');
        }
        return currentlySaved;
      }
    },
    [user, showNotice]
  );

  const getHistoryForMovie = useCallback(
    (movieId: string) => watchHistory.find((item) => item.movieId === movieId),
    [watchHistory]
  );

  const recordProgress = useCallback(
    async (movie: Movie, progressSeconds: number, totalSeconds: number) => {
      if (!user || !user.emailVerified) return;
      await saveWatchProgress(movie, progressSeconds, totalSeconds);
    },
    [user]
  );

  const removeHistory = useCallback(
    async (movieId: string) => {
      if (!user) return;
      try {
        await removeWatchHistoryItem(movieId);
        showNotice('Removed entry from watch history.');
      } catch {
        showNotice('Could not remove that watch history item. Please try again.');
      }
    },
    [user, showNotice]
  );

  return (
    <WatchlistContext.Provider
      value={{
        watchlist,
        watchHistory,
        loading,
        error,
        notice,
        clearNotice: () => {
          if (noticeTimerRef.current) window.clearTimeout(noticeTimerRef.current);
          setNotice(null);
        },
        isInWatchlist,
        toggleWatchlist,
        getHistoryForMovie,
        recordProgress,
        removeHistory,
      }}
    >
      {children}
    </WatchlistContext.Provider>
  );
}

export function useWatchlist(): WatchlistContextValue {
  const ctx = useContext(WatchlistContext);
  if (!ctx) throw new Error('useWatchlist must be used inside WatchlistProvider');
  return ctx;
}
