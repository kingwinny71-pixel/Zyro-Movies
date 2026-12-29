import {
  Edit2,
  Eye,
  EyeOff,
  Film,
  FolderKanban,
  Loader2,
  Plus,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { MovieFormModal } from '../components/admin/MovieFormModal';
import { PageMeta } from '../components/PageMeta';
import { useCatalog } from '../context/CatalogContext';
import {
  fetchAdminsList,
  fetchPlatformStats,
  fetchUsersDirectory,
  grantAdminRole,
  revokeAdminRole,
} from '../services/adminService';
import {
  createMovie,
  deleteCategory,
  deleteMovie,
  fetchAllMoviesAdmin,
  fetchCategories,
  saveCategory,
  seedStarterCatalog,
  toggleMovieFlag,
  updateMovie,
} from '../services/movieService';
import type { AdminRecord, Category, Movie, MovieInput, PlatformStats, UserProfile } from '../types';
import { BOOTSTRAP_ADMIN_EMAIL } from '../utils/catalog';
import { formatDuration, formatRelativeTime, isSafePlayableUrl } from '../utils/format';

type AdminTab = 'overview' | 'movies' | 'categories' | 'users' | 'admins';

export function AdminPage() {
  const { refreshCatalog } = useCatalog();
  const [tab, setTab] = useState<AdminTab>('movies');
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [stats, setStats] = useState<PlatformStats | null>(null);
  const [movies, setMovies] = useState<Movie[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [admins, setAdmins] = useState<AdminRecord[]>([]);

  const [movieSearch, setMovieSearch] = useState('');
  const [editingMovie, setEditingMovie] = useState<Movie | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [seeding, setSeeding] = useState(false);

  // Inline confirmation states (avoid window.confirm in embedded iframes)
  const [confirmDeleteMovieId, setConfirmDeleteMovieId] = useState<string | null>(null);
  const [confirmDeleteCatId, setConfirmDeleteCatId] = useState<string | null>(null);
  const [confirmRevokeUid, setConfirmRevokeUid] = useState<string | null>(null);

  // Category form state
  const [catName, setCatName] = useState('');
  const [catDesc, setCatDesc] = useState('');
  const [catOrder, setCatOrder] = useState(1);

  // Admin grant form state
  const [grantUid, setGrantUid] = useState('');
  const [grantEmail, setGrantEmail] = useState('');

  const toastTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  const loadAll = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      // Fetch movies once, then pass computed counts into fetchPlatformStats to avoid duplicate collection reads
      const [m, c, u, a] = await Promise.all([
        fetchAllMoviesAdmin(200),
        fetchCategories(50),
        fetchUsersDirectory(100),
        fetchAdminsList(),
      ]);
      const movieCounts = {
        totalMovies: m.length,
        publishedMovies: m.filter((item) => item.published).length,
        featuredMovies: m.filter((item) => item.featured).length,
      };
      const s = await fetchPlatformStats(movieCounts);
      setStats(s);
      setMovies(m);
      setCategories(c);
      setCatOrder(c.length + 1);
      setUsers(u);
      setAdmins(a);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load admin data.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  const showToast = useCallback((msg: string) => {
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    setFeedback(msg);
    toastTimerRef.current = window.setTimeout(() => {
      setFeedback(null);
      toastTimerRef.current = null;
    }, 4000);
  }, []);

  const filteredMovies = useMemo(() => {
    const q = movieSearch.trim().toLowerCase();
    if (!q) return movies;
    return movies.filter(
      (m) =>
        m.title.toLowerCase().includes(q) ||
        m.genre.toLowerCase().includes(q) ||
        m.director.toLowerCase().includes(q)
    );
  }, [movies, movieSearch]);

  const handleSaveMovie = async (input: MovieInput, existingId?: string) => {
    if (existingId) {
      await updateMovie(existingId, input);
      showToast(`Updated "${input.title}".`);
    } else {
      await createMovie(input);
      showToast(`Added "${input.title}" to the catalog.`);
    }
    await Promise.all([loadAll(), refreshCatalog()]);
  };

  const handleDeleteMovie = async (movie: Movie) => {
    try {
      await deleteMovie(movie.id);
      setConfirmDeleteMovieId(null);
      showToast(`Deleted "${movie.title}".`);
      await Promise.all([loadAll(), refreshCatalog()]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Delete failed.');
    }
  };

  const handleToggleFlag = async (movie: Movie, field: 'featured' | 'published') => {
    try {
      await toggleMovieFlag(movie.id, field, !movie[field]);
      showToast(`${movie.title}: ${field} set to ${!movie[field] ? 'ON' : 'OFF'}.`);
      await Promise.all([loadAll(), refreshCatalog()]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Update failed.');
    }
  };

  const handleSeedCatalog = async () => {
    setSeeding(true);
    setError(null);
    try {
      const res = await seedStarterCatalog();
      showToast(`Seeded ${res.moviesSeeded} movies and ${res.categoriesSeeded} categories.`);
      await Promise.all([loadAll(), refreshCatalog()]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to seed catalog.');
    } finally {
      setSeeding(false);
    }
  };

  const handleAddCategory = async (e: FormEvent) => {
    e.preventDefault();
    if (!catName.trim()) return;
    setError(null);
    try {
      await saveCategory({
        name: catName,
        description: catDesc,
        displayOrder: catOrder,
      });
      setCatName('');
      setCatDesc('');
      showToast('Category saved.');
      await Promise.all([loadAll(), refreshCatalog()]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save category.');
    }
  };

  const handleDeleteCategory = async (cat: Category) => {
    try {
      await deleteCategory(cat.id);
      setConfirmDeleteCatId(null);
      showToast(`Removed category "${cat.name}".`);
      await Promise.all([loadAll(), refreshCatalog()]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not delete category.');
    }
  };

  const handleGrantAdmin = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      await grantAdminRole(grantUid, grantEmail);
      setGrantUid('');
      setGrantEmail('');
      showToast('Administrator privileges granted.');
      await loadAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not grant admin role.');
    }
  };

  const handleRevokeAdmin = async (uid: string) => {
    try {
      await revokeAdminRole(uid);
      setConfirmRevokeUid(null);
      showToast('Administrator privileges revoked.');
      await loadAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not revoke admin role.');
    }
  };

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 pt-24 md:pt-28 pb-16">
      <PageMeta
        title="Admin Studio"
        description="Protected catalog management and role administration console for ZYRO MOVIES."
        noIndex
      />
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-white/[0.08]">
        <div>
          <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-white">
            Admin Studio
          </h1>
          <p className="text-sm text-neutral-400 mt-1">
            Manage catalog titles, featured placements, categories, and role-based access enforced by Firestore Rules.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            disabled={seeding}
            onClick={() => void handleSeedCatalog()}
            className="inline-flex items-center gap-2 bg-white/[0.08] hover:bg-white/[0.16] disabled:opacity-60 text-white text-xs font-semibold px-4 py-2.5 rounded-md transition-colors whitespace-nowrap"
          >
            {seeding ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5 text-[#E50914]" />}
            Seed Sample Catalog
          </button>
          <button
            type="button"
            onClick={() => {
              setEditingMovie(null);
              setModalOpen(true);
            }}
            className="inline-flex items-center gap-2 bg-[#E50914] hover:bg-[#F6121D] text-white text-xs font-semibold px-4 py-2.5 rounded-md transition-colors whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            Add Movie
          </button>
        </div>
      </div>

      {feedback ? (
        <div className="mt-4 bg-emerald-500/15 border border-emerald-500/35 text-emerald-100 text-xs px-4 py-2.5 rounded-md">
          {feedback}
        </div>
      ) : null}

      {error ? (
        <div className="mt-4 flex items-start justify-between gap-3 bg-[#E50914]/15 border border-[#E50914]/40 text-red-100 text-xs px-4 py-2.5 rounded-md break-words">
          <span>{error}</span>
          <button
            type="button"
            onClick={() => setError(null)}
            aria-label="Dismiss error"
            className="text-red-200 hover:text-white shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      ) : null}

      {/* Admin Tabs */}
      <div className="flex items-center gap-1 mt-6 mb-8 border-b border-white/[0.08] overflow-x-auto no-scrollbar">
        {[
          { id: 'overview', label: 'Overview', icon: Sparkles },
          { id: 'movies', label: 'Movies', icon: Film },
          { id: 'categories', label: 'Categories', icon: FolderKanban },
          { id: 'users', label: 'Users', icon: Users },
          { id: 'admins', label: 'Admin Access', icon: ShieldCheck },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id as AdminTab)}
              className={`inline-flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${
                tab === item.id
                  ? 'border-[#E50914] text-white'
                  : 'border-transparent text-neutral-400 hover:text-white'
              }`}
            >
              <Icon className="w-4 h-4" aria-hidden="true" />
              {item.label}
            </button>
          );
        })}
      </div>

      {loading ? (
        <div className="py-20 flex items-center justify-center">
          <Loader2 className="w-7 h-7 text-[#E50914] animate-spin" aria-label="Loading admin data" />
        </div>
      ) : null}

      {/* OVERVIEW */}
      {!loading && tab === 'overview' && stats ? (
        <div className="space-y-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { label: 'Total Movies', value: stats.totalMovies, detail: `${stats.publishedMovies} published` },
              { label: 'Featured Spotlights', value: stats.featuredMovies, detail: 'Hero rotation' },
              { label: 'Registered Users', value: stats.totalUsers, detail: 'Verified profiles' },
              { label: 'Watchlist Saves', value: stats.totalWatchlistSaves, detail: `${stats.totalWatchHistoryEntries} playback logs` },
            ].map((card) => (
              <div key={card.label} className="bg-[#151515] border border-white/[0.08] rounded-lg p-5">
                <p className="text-xs text-neutral-400">{card.label}</p>
                <p className="font-mono text-3xl font-semibold text-white mt-2 tabular-nums">
                  {card.value}
                </p>
                <p className="text-xs text-neutral-500 mt-1">{card.detail}</p>
              </div>
            ))}
          </div>

          <div className="bg-[#151515] border border-white/[0.08] rounded-xl p-6">
            <h2 className="font-display text-2xl font-bold text-white mb-2">Security Architecture</h2>
            <p className="text-sm text-neutral-300 leading-relaxed max-w-3xl">
              Every catalog mutation, category update, user directory listing, and role change is enforced server-side by Cloud Firestore Security Rules. Client UI checks only control navigation visibility.
            </p>
          </div>
        </div>
      ) : null}

      {/* MOVIES CRUD */}
      {!loading && tab === 'movies' ? (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="relative w-full sm:w-80">
              <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
              <input
                type="text"
                value={movieSearch}
                onChange={(e) => setMovieSearch(e.target.value)}
                placeholder="Filter movies by title or genre..."
                className="w-full bg-[#171717] border border-white/15 focus:border-[#E50914] rounded-md pl-9 pr-8 py-2 text-sm text-white focus:outline-none"
              />
              {movieSearch ? (
                <button
                  type="button"
                  onClick={() => setMovieSearch('')}
                  aria-label="Clear movie filter"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              ) : null}
            </div>
            <p className="text-xs text-neutral-400 tabular-nums">
              Showing {filteredMovies.length} of {movies.length} movies
            </p>
          </div>

          {filteredMovies.length === 0 ? (
            <div className="py-16 text-center bg-[#151515] border border-white/[0.08] rounded-xl px-6">
              <Film className="w-9 h-9 text-neutral-500 mx-auto mb-3" />
              <h3 className="font-display text-2xl font-bold text-white mb-1">
                {movies.length === 0 ? 'No movies in Firestore yet' : 'No movies match your filter'}
              </h3>
              <p className="text-sm text-neutral-400 mb-5">
                {movies.length === 0
                  ? 'Click "Seed Sample Catalog" above to publish the 8 starter films, or add your first movie manually.'
                  : 'Try clearing your filter query to view all catalog titles.'}
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto bg-[#151515] border border-white/[0.08] rounded-xl">
              <table className="w-full min-w-[760px] text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-white/[0.08] text-xs text-neutral-400">
                    <th className="py-3 px-4 font-medium">Title</th>
                    <th className="py-3 px-4 font-medium">Genre</th>
                    <th className="py-3 px-4 font-medium">Year</th>
                    <th className="py-3 px-4 font-medium">Runtime</th>
                    <th className="py-3 px-4 font-medium">Stream</th>
                    <th className="py-3 px-4 font-medium">Status</th>
                    <th className="py-3 px-4 font-medium">Featured</th>
                    <th className="py-3 px-4 font-medium text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.06]">
                  {filteredMovies.map((movie) => (
                    <tr key={movie.id} className="hover:bg-white/[0.02] transition-colors">
                      <td className="py-3 px-4">
                        <div className="font-semibold text-white">{movie.title}</div>
                        <div className="text-xs font-mono text-neutral-500 truncate max-w-[200px]">{movie.id}</div>
                      </td>
                      <td className="py-3 px-4 text-neutral-300">{movie.genre}</td>
                      <td className="py-3 px-4 font-mono text-neutral-300 tabular-nums">{movie.releaseYear}</td>
                      <td className="py-3 px-4 font-mono text-neutral-300 tabular-nums">{formatDuration(movie.durationMinutes)}</td>
                      <td className="py-3 px-4 text-xs text-neutral-300 whitespace-nowrap">
                        {isSafePlayableUrl(movie.videoUrl) ? 'HTTPS Ready' : 'Missing URL'}
                        {isSafePlayableUrl(movie.subtitleUrl || '') ? ' · CC' : ''}
                      </td>
                      <td className="py-3 px-4">
                        <button
                          type="button"
                          onClick={() => void handleToggleFlag(movie, 'published')}
                          className={`inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded transition-colors ${
                            movie.published
                              ? 'bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/25'
                              : 'bg-white/10 text-neutral-300 hover:bg-white/20'
                          }`}
                        >
                          {movie.published ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                          {movie.published ? 'Published' : 'Draft'}
                        </button>
                      </td>
                      <td className="py-3 px-4">
                        <button
                          type="button"
                          onClick={() => void handleToggleFlag(movie, 'featured')}
                          className={`inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded transition-colors ${
                            movie.featured
                              ? 'bg-[#E50914]/20 text-red-200 hover:bg-[#E50914]/30'
                              : 'bg-white/[0.06] text-neutral-400 hover:text-white'
                          }`}
                        >
                          <Star className={`w-3.5 h-3.5 ${movie.featured ? 'fill-current' : ''}`} />
                          {movie.featured ? 'Featured' : 'Standard'}
                        </button>
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        {confirmDeleteMovieId === movie.id ? (
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => void handleDeleteMovie(movie)}
                              className="px-2.5 py-1 rounded bg-[#E50914] hover:bg-[#F6121D] text-white text-xs font-semibold"
                            >
                              Delete
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteMovieId(null)}
                              className="px-2 py-1 rounded bg-white/10 hover:bg-white/20 text-neutral-200 text-xs"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <>
                            <button
                              type="button"
                              onClick={() => {
                                setEditingMovie(movie);
                                setModalOpen(true);
                              }}
                              aria-label={`Edit ${movie.title}`}
                              className="inline-flex items-center justify-center w-8 h-8 rounded hover:bg-white/10 text-neutral-300 hover:text-white mr-1"
                            >
                              <Edit2 className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteMovieId(movie.id)}
                              aria-label={`Delete ${movie.title}`}
                              className="inline-flex items-center justify-center w-8 h-8 rounded hover:bg-[#E50914]/20 text-neutral-400 hover:text-[#E50914]"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      ) : null}

      {/* CATEGORIES */}
      {!loading && tab === 'categories' ? (
        <div className="grid grid-cols-1 lg:grid-cols-[360px_1fr] gap-8 items-start">
          <form onSubmit={(e) => void handleAddCategory(e)} className="bg-[#151515] border border-white/[0.08] rounded-xl p-6 space-y-4">
            <h2 className="font-display text-2xl font-bold text-white">Add or Update Category</h2>
            <div>
              <label className="block text-xs text-neutral-300 mb-1.5">Category Name</label>
              <input
                type="text"
                required
                maxLength={60}
                value={catName}
                onChange={(e) => setCatName(e.target.value)}
                placeholder="Documentary"
                className="w-full bg-[#202020] border border-white/15 rounded-md px-3 py-2 text-sm text-white focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs text-neutral-300 mb-1.5">Description</label>
              <textarea
                rows={2}
                maxLength={300}
                value={catDesc}
                onChange={(e) => setCatDesc(e.target.value)}
                placeholder="Short shelf description..."
                className="w-full bg-[#202020] border border-white/15 rounded-md px-3 py-2 text-sm text-white focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs text-neutral-300 mb-1.5">Display Order</label>
              <input
                type="number"
                min={0}
                max={100}
                value={catOrder}
                onChange={(e) => setCatOrder(Number(e.target.value))}
                className="w-full bg-[#202020] border border-white/15 rounded-md px-3 py-2 text-sm text-white tabular-nums focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className="w-full bg-[#E50914] hover:bg-[#F6121D] text-white text-sm font-semibold py-2.5 rounded-md transition-colors"
            >
              Save Category
            </button>
          </form>

          <div className="bg-[#151515] border border-white/[0.08] rounded-xl overflow-x-auto">
            <table className="w-full min-w-[540px] text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-white/[0.08] text-xs text-neutral-400">
                  <th className="py-3 px-4 font-medium">Order</th>
                  <th className="py-3 px-4 font-medium">Name</th>
                  <th className="py-3 px-4 font-medium">Slug</th>
                  <th className="py-3 px-4 font-medium">Description</th>
                  <th className="py-3 px-4 font-medium text-right">Remove</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {categories.map((cat) => (
                  <tr key={cat.id}>
                    <td className="py-3 px-4 font-mono text-neutral-400 tabular-nums">{cat.displayOrder}</td>
                    <td className="py-3 px-4 font-semibold text-white">{cat.name}</td>
                    <td className="py-3 px-4 font-mono text-xs text-neutral-400">{cat.slug}</td>
                    <td className="py-3 px-4 text-neutral-300 text-xs max-w-xs truncate">{cat.description}</td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      {confirmDeleteCatId === cat.id ? (
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => void handleDeleteCategory(cat)}
                            className="px-2.5 py-1 rounded bg-[#E50914] hover:bg-[#F6121D] text-white text-xs font-semibold"
                          >
                            Remove
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteCatId(null)}
                            className="px-2 py-1 rounded bg-white/10 hover:bg-white/20 text-neutral-200 text-xs"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteCatId(cat.id)}
                          aria-label={`Delete ${cat.name}`}
                          className="w-8 h-8 rounded hover:bg-[#E50914]/20 text-neutral-400 hover:text-[#E50914] inline-flex items-center justify-center"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
                {categories.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-10 text-center text-neutral-400 text-sm">
                      No categories stored in Firestore yet.
                    </td>
                  </tr>
                ) : null}
              </tbody>
            </table>
          </div>
        </div>
      ) : null}

      {/* USERS DIRECTORY */}
      {!loading && tab === 'users' ? (
        <div className="bg-[#151515] border border-white/[0.08] rounded-xl overflow-x-auto">
          <table className="w-full min-w-[640px] text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-white/[0.08] text-xs text-neutral-400">
                <th className="py-3 px-4 font-medium">Member</th>
                <th className="py-3 px-4 font-medium">Email</th>
                <th className="py-3 px-4 font-medium">User UID</th>
                <th className="py-3 px-4 font-medium">Quality</th>
                <th className="py-3 px-4 font-medium">Joined</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.06]">
              {users.map((u) => (
                <tr key={u.uid}>
                  <td className="py-3 px-4 font-medium text-white">{u.displayName}</td>
                  <td className="py-3 px-4 text-neutral-300">{u.email}</td>
                  <td className="py-3 px-4 font-mono text-xs text-neutral-500">{u.uid}</td>
                  <td className="py-3 px-4 font-mono text-xs text-neutral-300 uppercase">{u.preferredQuality}</td>
                  <td className="py-3 px-4 text-xs text-neutral-400">{formatRelativeTime(u.createdAt)}</td>
                </tr>
              ))}
              {users.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-10 text-center text-neutral-400 text-sm">
                    No user profiles recorded yet.
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      ) : null}

      {/* ADMIN ACCESS */}
      {!loading && tab === 'admins' ? (
        <div className="grid grid-cols-1 lg:grid-cols-[360px_1fr] gap-8 items-start">
          <form onSubmit={(e) => void handleGrantAdmin(e)} className="bg-[#151515] border border-white/[0.08] rounded-xl p-6 space-y-4">
            <h2 className="font-display text-2xl font-bold text-white">Grant Admin Role</h2>
            <p className="text-xs text-neutral-400 leading-relaxed">
              Copy a member's Firebase UID from the Users tab to add them to the <code className="font-mono text-neutral-200">/admins</code> allowlist collection.
            </p>
            <div>
              <label className="block text-xs text-neutral-300 mb-1.5">Firebase User UID</label>
              <input
                type="text"
                required
                value={grantUid}
                onChange={(e) => setGrantUid(e.target.value)}
                placeholder="Paste user UID"
                className="w-full bg-[#202020] border border-white/15 rounded-md px-3 py-2 text-xs text-white font-mono focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs text-neutral-300 mb-1.5">Email Address</label>
              <input
                type="email"
                required
                value={grantEmail}
                onChange={(e) => setGrantEmail(e.target.value)}
                placeholder="admin@example.com"
                className="w-full bg-[#202020] border border-white/15 rounded-md px-3 py-2 text-sm text-white focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className="w-full bg-[#E50914] hover:bg-[#F6121D] text-white text-sm font-semibold py-2.5 rounded-md transition-colors"
            >
              Add Administrator
            </button>
          </form>

          <div className="bg-[#151515] border border-white/[0.08] rounded-xl overflow-x-auto">
            <div className="p-4 border-b border-white/[0.08] text-xs text-neutral-300">
              Primary verified bootstrap admin: <span className="font-mono text-white">{BOOTSTRAP_ADMIN_EMAIL}</span>
            </div>
            <table className="w-full min-w-[520px] text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-white/[0.08] text-xs text-neutral-400">
                  <th className="py-3 px-4 font-medium">Email</th>
                  <th className="py-3 px-4 font-medium">UID</th>
                  <th className="py-3 px-4 font-medium">Granted</th>
                  <th className="py-3 px-4 font-medium text-right">Revoke</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {admins.map((a) => (
                  <tr key={a.uid}>
                    <td className="py-3 px-4 text-white">{a.email}</td>
                    <td className="py-3 px-4 font-mono text-xs text-neutral-400">{a.uid}</td>
                    <td className="py-3 px-4 text-xs text-neutral-400">{formatRelativeTime(a.grantedAt)}</td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      {confirmRevokeUid === a.uid ? (
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => void handleRevokeAdmin(a.uid)}
                            className="px-2.5 py-1 rounded bg-[#E50914] hover:bg-[#F6121D] text-white text-xs font-semibold"
                          >
                            Revoke
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmRevokeUid(null)}
                            className="px-2 py-1 rounded bg-white/10 hover:bg-white/20 text-neutral-200 text-xs"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmRevokeUid(a.uid)}
                          aria-label={`Revoke ${a.email}`}
                          className="w-8 h-8 rounded hover:bg-[#E50914]/20 text-neutral-400 hover:text-[#E50914] inline-flex items-center justify-center"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
                {admins.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="py-10 text-center text-neutral-400 text-sm">
                      No additional delegated administrators configured yet.
                    </td>
                  </tr>
                ) : null}
              </tbody>
            </table>
          </div>
        </div>
      ) : null}

      {modalOpen ? (
        <MovieFormModal
          movie={editingMovie}
          categories={categories}
          onClose={() => setModalOpen(false)}
          onSave={handleSaveMovie}
        />
      ) : null}
    </div>
  );
}
