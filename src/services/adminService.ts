import {
  collection,
  deleteDoc,
  doc,
  getCountFromServer,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
} from 'firebase/firestore';
import { getDownloadURL, ref, uploadBytesResumable } from 'firebase/storage';
import type { AdminRecord, PlatformStats, UserProfile } from '../types';
import { isValidFirestoreId } from '../utils/format';
import { db, handleFirestoreError, OperationType, storage } from './firebase';

export async function fetchPlatformStats(movieCounts?: {
  totalMovies: number;
  publishedMovies: number;
  featuredMovies: number;
}): Promise<PlatformStats> {
  try {
    const [
      movieCountSnap,
      categoriesSnap,
      usersSnap,
      watchlistsSnap,
      historySnap,
    ] = await Promise.all([
      movieCounts ? Promise.resolve(null) : getCountFromServer(collection(db, 'movies')),
      getCountFromServer(collection(db, 'categories')),
      getCountFromServer(collection(db, 'users')),
      getCountFromServer(collection(db, 'watchlists')),
      getCountFromServer(collection(db, 'watchHistory')),
    ]);

    return {
      totalMovies: movieCounts ? movieCounts.totalMovies : movieCountSnap?.data().count ?? 0,
      publishedMovies: movieCounts ? movieCounts.publishedMovies : 0,
      featuredMovies: movieCounts ? movieCounts.featuredMovies : 0,
      totalCategories: categoriesSnap.data().count,
      totalUsers: usersSnap.data().count,
      totalWatchlistSaves: watchlistsSnap.data().count,
      totalWatchHistoryEntries: historySnap.data().count,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, 'categories');
  }
}

export async function fetchUsersDirectory(maxItems = 100): Promise<UserProfile[]> {
  const path = 'users';
  try {
    const snap = await getDocs(query(collection(db, path), limit(maxItems)));
    return snap.docs.map((d) => d.data() as UserProfile);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchAdminsList(): Promise<AdminRecord[]> {
  const path = 'admins';
  try {
    const snap = await getDocs(query(collection(db, path), limit(50)));
    return snap.docs.map((d) => d.data() as AdminRecord);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function grantAdminRole(uid: string, email: string): Promise<void> {
  const cleanUid = uid.trim();
  const cleanEmail = email.trim().slice(0, 254);
  if (!isValidFirestoreId(cleanUid)) {
    throw new Error('Invalid Firebase User UID format.');
  }
  if (!cleanEmail || !cleanEmail.includes('@')) {
    throw new Error('Please enter a valid email address.');
  }
  const path = `admins/${cleanUid}`;
  try {
    await setDoc(doc(db, 'admins', cleanUid), {
      uid: cleanUid,
      email: cleanEmail,
      grantedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function revokeAdminRole(uid: string): Promise<void> {
  if (!isValidFirestoreId(uid)) throw new Error('Invalid UID.');
  const path = `admins/${uid}`;
  try {
    await deleteDoc(doc(db, 'admins', uid));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function uploadMediaAsset(
  file: File,
  folder: 'posters' | 'backdrops',
  onProgress?: (percent: number) => void
): Promise<string> {
  const maxBytes = 8 * 1024 * 1024;
  if (!file.type.startsWith('image/')) {
    throw new Error('Only image files (JPG, PNG, WebP) are supported.');
  }
  if (file.size > maxBytes) {
    throw new Error('Image must be 8 MB or smaller.');
  }
  const cleanName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 64);
  const storagePath = `zyro-media/${folder}/${Date.now()}_${cleanName}`;
  const storageRef = ref(storage, storagePath);

  return new Promise((resolve, reject) => {
    const task = uploadBytesResumable(storageRef, file, { contentType: file.type });
    task.on(
      'state_changed',
      (snapshot) => {
        const pct = Math.round((snapshot.bytesTransferred / snapshot.totalBytes) * 100);
        onProgress?.(pct);
      },
      (err) => {
        reject(
          new Error(
            err.code === 'storage/unauthorized'
              ? 'Firebase Storage rules denied this upload. Enable Storage in the Firebase Console or choose a studio asset / HTTPS URL below.'
              : err.message || 'Upload failed. Try using an HTTPS URL or built-in studio asset.'
          )
        );
      },
      async () => {
        try {
          const url = await getDownloadURL(task.snapshot.ref);
          resolve(url);
        } catch (err) {
          reject(err);
        }
      }
    );
  });
}
