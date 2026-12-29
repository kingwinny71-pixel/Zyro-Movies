export type PosterTheme = 'crimson' | 'amber' | 'slate' | 'emerald' | 'indigo' | 'noir';

export type ContentRating = 'G' | 'PG' | 'PG-13' | 'R' | 'NC-17' | 'TV-14' | 'TV-MA';

export type VideoQuality = 'auto' | '1080p' | '720p' | '480p';

export interface AdminRecord {
  uid: string;
  email: string;
  grantedAt?: unknown;
}

export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  photoURL: string;
  preferredQuality: VideoQuality;
  autoplayTrailers: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface Movie {
  id: string;
  title: string;
  description: string;
  posterUrl: string;
  backdropUrl: string;
  posterTheme: PosterTheme;
  releaseYear: number;
  genre: string;
  categories: string[];
  durationMinutes: number;
  rating: ContentRating;
  imdbScore: number;
  director: string;
  cast: string;
  trailerUrl: string;
  videoUrl: string;
  subtitleUrl?: string;
  subtitleLabel?: string;
  featured: boolean;
  trending: boolean;
  popular: boolean;
  published: boolean;
  createdBy: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface MovieInput {
  id?: string;
  title: string;
  description: string;
  posterUrl: string;
  backdropUrl: string;
  posterTheme: PosterTheme;
  releaseYear: number;
  genre: string;
  categories: string[];
  durationMinutes: number;
  rating: ContentRating;
  imdbScore: number;
  director: string;
  cast: string;
  trailerUrl: string;
  videoUrl: string;
  subtitleUrl?: string;
  subtitleLabel?: string;
  featured: boolean;
  trending: boolean;
  popular: boolean;
  published: boolean;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  displayOrder: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface WatchlistItem {
  userId: string;
  movieId: string;
  movieTitle: string;
  posterUrl: string;
  posterTheme: PosterTheme;
  genre: string;
  releaseYear: number;
  durationMinutes: number;
  rating: ContentRating;
  addedAt?: unknown;
}

export interface WatchHistoryItem {
  userId: string;
  movieId: string;
  movieTitle: string;
  posterUrl: string;
  backdropUrl: string;
  posterTheme: PosterTheme;
  genre: string;
  durationMinutes: number;
  progressSeconds: number;
  totalSeconds: number;
  completed: boolean;
  lastWatchedAt?: unknown;
}

export interface PlatformStats {
  totalMovies: number;
  publishedMovies: number;
  featuredMovies: number;
  totalCategories: number;
  totalUsers: number;
  totalWatchlistSaves: number;
  totalWatchHistoryEntries: number;
}
