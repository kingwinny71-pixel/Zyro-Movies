import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import type { Movie, WatchHistoryItem, WatchlistItem } from '../types';
import { sanitizeOptionalUrl } from '../utils/format';
import { auth, db, handleFirestoreError, OperationType } from './firebase';

function entryKey(userId: string, movieId: string): string {
  return `${userId}_${movieId}`;
}

export async function fetchUserWatchlist(userId: string): Promise<WatchlistItem[]> {
  const path = 'watchlists';
  try {
    const q = query(
      collection(db, path),
      where('userId', '==', userId),
      limit(100)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as WatchlistItem);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function addToWatchlist(movie: Movie): Promise<WatchlistItem> {
  const user = auth.currentUser;
  if (!user || !user.emailVerified) {
    throw new Error('Please sign in with a verified account to save movies to My List.');
  }
  const id = entryKey(user.uid, movie.id);
  const path = `watchlists/${id}`;
  const payload = {
    userId: user.uid,
    movieId: movie.id,
    movieTitle: movie.title.slice(0, 120),
    posterUrl: sanitizeOptionalUrl(movie.posterUrl || ''),
    posterTheme: movie.posterTheme,
    genre: movie.genre.slice(0, 60),
    releaseYear: Math.round(movie.releaseYear),
    durationMinutes: Math.round(movie.durationMinutes),
    rating: movie.rating,
    addedAt: serverTimestamp(),
  };
  try {
    await setDoc(doc(db, 'watchlists', id), payload);
    return { ...payload, addedAt: new Date() };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function removeFromWatchlist(movieId: string): Promise<void> {
  const user = auth.currentUser;
  if (!user || !user.emailVerified) {
    throw new Error('Please sign in to modify My List.');
  }
  const id = entryKey(user.uid, movieId);
  const path = `watchlists/${id}`;
  try {
    await deleteDoc(doc(db, 'watchlists', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function fetchUserWatchHistory(userId: string): Promise<WatchHistoryItem[]> {
  const path = 'watchHistory';
  try {
    const q = query(
      collection(db, path),
      where('userId', '==', userId),
      limit(60)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as WatchHistoryItem);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveWatchProgress(
  movie: Movie,
  progressSeconds: number,
  totalSeconds: number
): Promise<void> {
  const user = auth.currentUser;
  if (!user || !user.emailVerified) return;
  const id = entryKey(user.uid, movie.id);
  const path = `watchHistory/${id}`;
  const ref = doc(db, 'watchHistory', id);
  const clampedTotal = Math.min(86400, Math.max(0, Number.isFinite(totalSeconds) ? totalSeconds : 0));
  const clampedProgress = Math.min(86400, Math.max(0, Number.isFinite(progressSeconds) ? progressSeconds : 0));
  const completed = clampedTotal > 10 && clampedProgress / clampedTotal >= 0.92;

  const shared = {
    movieTitle: movie.title.slice(0, 120),
    posterUrl: sanitizeOptionalUrl(movie.posterUrl || ''),
    backdropUrl: sanitizeOptionalUrl(movie.backdropUrl || ''),
    posterTheme: movie.posterTheme,
    genre: movie.genre.slice(0, 60),
    durationMinutes: Math.round(movie.durationMinutes),
    progressSeconds: Math.round(clampedProgress * 10) / 10,
    totalSeconds: Math.round(clampedTotal * 10) / 10,
    completed,
    lastWatchedAt: serverTimestamp(),
  };

  try {
    const existingSnap = await getDoc(ref);
    if (existingSnap.exists()) {
      await updateDoc(ref, shared);
    } else {
      await setDoc(ref, {
        userId: user.uid,
        movieId: movie.id,
        ...shared,
      });
    }
  } catch (error) {
    // Do not interrupt active video playback if the movie isn't yet persisted in Firestore
    console.warn('Could not sync watch progress:', error);
  }
}

export async function removeWatchHistoryItem(movieId: string): Promise<void> {
  const user = auth.currentUser;
  if (!user || !user.emailVerified) return;
  const id = entryKey(user.uid, movieId);
  const path = `watchHistory/${id}`;
  try {
    await deleteDoc(doc(db, 'watchHistory', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
