import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  startAfter,
  updateDoc,
  where,
  writeBatch,
  type QueryDocumentSnapshot,
} from 'firebase/firestore';
import type { Category, Movie, MovieInput } from '../types';
import { DEFAULT_CATEGORIES, STARTER_MOVIES } from '../utils/catalog';
import { isValidFirestoreId, sanitizeOptionalUrl, slugify } from '../utils/format';
import { auth, db, handleFirestoreError, OperationType } from './firebase';

function normalizeMoviePayload(
  id: string,
  input: MovieInput,
  createdBy: string,
  isCreate: boolean
) {
  const cleanTitle = input.title.trim().slice(0, 120);
  const cleanDesc = input.description.trim().slice(0, 2000);
  const cleanGenre = input.genre.trim().slice(0, 60) || 'Action';
  const cleanCategories = Array.from(
    new Set(
      (input.categories.length > 0 ? input.categories : [slugify(cleanGenre)])
        .map((c) => slugify(c))
        .filter(Boolean)
    )
  ).slice(0, 6);

  if (cleanCategories.length === 0) {
    cleanCategories.push(slugify(cleanGenre));
  }

  const releaseYear = Math.min(2035, Math.max(1900, Math.round(Number(input.releaseYear) || 2025)));
  const durationMinutes = Math.min(600, Math.max(1, Math.round(Number(input.durationMinutes) || 90)));
  const imdbScore = Math.min(10, Math.max(0, Math.round((Number(input.imdbScore) || 7.0) * 10) / 10));

  const shared = {
    title: cleanTitle || 'Untitled Film',
    description: cleanDesc || 'No synopsis available.',
    posterUrl: sanitizeOptionalUrl(input.posterUrl || ''),
    backdropUrl: sanitizeOptionalUrl(input.backdropUrl || ''),
    posterTheme: input.posterTheme,
    releaseYear,
    genre: cleanGenre,
    categories: cleanCategories,
    durationMinutes,
    rating: input.rating,
    imdbScore,
    director: (input.director || '').trim().slice(0, 120),
    cast: (input.cast || '').trim().slice(0, 400),
    trailerUrl: sanitizeOptionalUrl(input.trailerUrl || ''),
    videoUrl: sanitizeOptionalUrl(input.videoUrl || ''),
    subtitleUrl: sanitizeOptionalUrl(input.subtitleUrl || ''),
    subtitleLabel: (input.subtitleLabel || 'English').trim().slice(0, 40),
    featured: Boolean(input.featured),
    trending: Boolean(input.trending),
    popular: Boolean(input.popular),
    published: Boolean(input.published),
    updatedAt: serverTimestamp(),
  };

  if (isCreate) {
    return {
      id,
      ...shared,
      createdBy,
      createdAt: serverTimestamp(),
    };
  }
  return shared;
}

export interface PublishedMoviesPage {
  movies: Movie[];
  lastCursor: QueryDocumentSnapshot | null;
  hasMore: boolean;
}

export async function fetchPublishedMoviesPage(
  pageSize = 24,
  cursor: QueryDocumentSnapshot | null = null
): Promise<PublishedMoviesPage> {
  const path = 'movies';
  try {
    const q = cursor
      ? query(
          collection(db, path),
          where('published', '==', true),
          startAfter(cursor),
          limit(pageSize + 1)
        )
      : query(
          collection(db, path),
          where('published', '==', true),
          limit(pageSize + 1)
        );
    const snap = await getDocs(q);
    const hasMore = snap.docs.length > pageSize;
    const docs = hasMore ? snap.docs.slice(0, pageSize) : snap.docs;
    return {
      movies: docs.map((d) => d.data() as Movie),
      lastCursor: docs.length > 0 ? docs[docs.length - 1] : null,
      hasMore,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchPublishedMovies(maxItems = 60): Promise<Movie[]> {
  const page = await fetchPublishedMoviesPage(maxItems, null);
  return page.movies;
}

export async function fetchAllMoviesAdmin(maxItems = 200): Promise<Movie[]> {
  const path = 'movies';
  try {
    const q = query(collection(db, path), limit(maxItems));
    const snap = await getDocs(q);
    const items = snap.docs.map((d) => d.data() as Movie);
    return items.sort((a, b) => (b.releaseYear || 0) - (a.releaseYear || 0));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchMovieById(movieId: string): Promise<Movie | null> {
  if (!isValidFirestoreId(movieId)) return null;
  const path = `movies/${movieId}`;
  try {
    const snap = await getDoc(doc(db, 'movies', movieId));
    return snap.exists() ? (snap.data() as Movie) : null;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function createMovie(input: MovieInput): Promise<Movie> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('You must be signed in as an administrator.');
  const rawId = input.id?.trim() ? slugify(input.id) : slugify(input.title);
  const movieId = isValidFirestoreId(rawId) ? rawId : `movie-${Date.now()}`;
  const path = `movies/${movieId}`;
  const payload = normalizeMoviePayload(movieId, input, uid, true);
  try {
    await setDoc(doc(db, 'movies', movieId), payload);
    return {
      ...(payload as Omit<Movie, 'createdAt' | 'updatedAt'>),
      createdAt: new Date(),
      updatedAt: new Date(),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateMovie(movieId: string, input: MovieInput): Promise<void> {
  if (!isValidFirestoreId(movieId)) throw new Error('Invalid movie ID.');
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('You must be signed in as an administrator.');
  const path = `movies/${movieId}`;
  const payload = normalizeMoviePayload(movieId, input, uid, false);
  try {
    await updateDoc(doc(db, 'movies', movieId), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function toggleMovieFlag(
  movieId: string,
  field: 'featured' | 'published' | 'trending' | 'popular',
  value: boolean
): Promise<void> {
  if (!isValidFirestoreId(movieId)) throw new Error('Invalid movie ID.');
  const path = `movies/${movieId}`;
  try {
    await updateDoc(doc(db, 'movies', movieId), {
      [field]: Boolean(value),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteMovie(movieId: string): Promise<void> {
  if (!isValidFirestoreId(movieId)) throw new Error('Invalid movie ID.');
  const path = `movies/${movieId}`;
  try {
    await deleteDoc(doc(db, 'movies', movieId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function fetchCategories(maxItems = 40): Promise<Category[]> {
  const path = 'categories';
  try {
    const q = query(collection(db, path), orderBy('displayOrder', 'asc'), limit(maxItems));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as Category);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveCategory(input: {
  id?: string;
  name: string;
  description: string;
  displayOrder: number;
}): Promise<Category> {
  const slug = slugify(input.name);
  const id = input.id && isValidFirestoreId(input.id) ? input.id : slug;
  const path = `categories/${id}`;
  const name = input.name.trim().slice(0, 60);
  const description = input.description.trim().slice(0, 300);
  const displayOrder = Math.min(100, Math.max(0, Math.round(Number(input.displayOrder) || 0)));

  try {
    const ref = doc(db, 'categories', id);
    const existingSnap = await getDoc(ref);
    if (existingSnap.exists()) {
      await updateDoc(ref, {
        name,
        slug,
        description,
        displayOrder,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        id,
        name,
        slug,
        description,
        displayOrder,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    return { id, name, slug, description, displayOrder, createdAt: new Date(), updatedAt: new Date() };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteCategory(categoryId: string): Promise<void> {
  if (!isValidFirestoreId(categoryId)) throw new Error('Invalid category ID.');
  const path = `categories/${categoryId}`;
  try {
    await deleteDoc(doc(db, 'categories', categoryId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

/**
 * Seeds the 6 default categories and 8 starter authorized-stream movies once via explicit admin action.
 */
export async function seedStarterCatalog(): Promise<{ moviesSeeded: number; categoriesSeeded: number }> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('Administrator authentication is required to seed the catalog.');

  const batch = writeBatch(db);
  for (const cat of DEFAULT_CATEGORIES) {
    batch.set(doc(db, 'categories', cat.id), {
      id: cat.id,
      name: cat.name,
      slug: cat.slug,
      description: cat.description,
      displayOrder: cat.displayOrder,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  }

  for (const movie of STARTER_MOVIES) {
    const payload = normalizeMoviePayload(movie.id, movie, uid, true);
    batch.set(doc(db, 'movies', movie.id), payload);
  }

  try {
    await batch.commit();
    return { moviesSeeded: STARTER_MOVIES.length, categoriesSeeded: DEFAULT_CATEGORIES.length };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'movies');
  }
}
