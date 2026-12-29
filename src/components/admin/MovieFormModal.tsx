import { Loader2, Upload, X } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { uploadMediaAsset } from '../../services/adminService';
import type { Category, ContentRating, Movie, MovieInput, PosterTheme } from '../../types';
import { STUDIO_ASSET_OPTIONS } from '../../utils/catalog';
import { slugify } from '../../utils/format';

interface MovieFormModalProps {
  movie: Movie | null;
  categories: Category[];
  onClose: () => void;
  onSave: (input: MovieInput, existingId?: string) => Promise<void>;
}

const RATINGS: ContentRating[] = ['G', 'PG', 'PG-13', 'R', 'NC-17', 'TV-14', 'TV-MA'];
const THEMES: PosterTheme[] = ['crimson', 'amber', 'slate', 'emerald', 'indigo', 'noir'];

export function MovieFormModal({ movie, categories, onClose, onSave }: MovieFormModalProps) {
  const [title, setTitle] = useState(movie?.title || '');
  const [customId, setCustomId] = useState(movie?.id || '');
  const [description, setDescription] = useState(movie?.description || '');
  const [genre, setGenre] = useState(movie?.genre || categories[0]?.name || 'Action');
  const [selectedCats, setSelectedCats] = useState<string[]>(
    movie?.categories && movie.categories.length > 0 ? movie.categories : ['action']
  );
  const [releaseYear, setReleaseYear] = useState(movie?.releaseYear || new Date().getFullYear());
  const [durationMinutes, setDurationMinutes] = useState(movie?.durationMinutes || 110);
  const [rating, setRating] = useState<ContentRating>(movie?.rating || 'PG-13');
  const [imdbScore, setImdbScore] = useState(movie?.imdbScore ?? 7.8);
  const [director, setDirector] = useState(movie?.director || '');
  const [cast, setCast] = useState(movie?.cast || '');
  const [posterUrl, setPosterUrl] = useState(movie?.posterUrl || '');
  const [backdropUrl, setBackdropUrl] = useState(movie?.backdropUrl || '');
  const [posterTheme, setPosterTheme] = useState<PosterTheme>(movie?.posterTheme || 'crimson');
  const [trailerUrl, setTrailerUrl] = useState(movie?.trailerUrl || '');
  const [videoUrl, setVideoUrl] = useState(movie?.videoUrl || '');
  const [subtitleUrl, setSubtitleUrl] = useState(movie?.subtitleUrl || '');
  const [subtitleLabel, setSubtitleLabel] = useState(movie?.subtitleLabel || 'English');
  const [featured, setFeatured] = useState(movie?.featured ?? false);
  const [trending, setTrending] = useState(movie?.trending ?? false);
  const [popular, setPopular] = useState(movie?.popular ?? true);
  const [published, setPublished] = useState(movie?.published ?? true);

  const [uploadingPoster, setUploadingPoster] = useState(false);
  const [uploadingBackdrop, setUploadingBackdrop] = useState(false);
  const [uploadPct, setUploadPct] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const toggleCat = (slug: string) => {
    setSelectedCats((prev) => {
      if (prev.includes(slug)) {
        return prev.length > 1 ? prev.filter((c) => c !== slug) : prev;
      }
      if (prev.length >= 6) return prev;
      return [...prev, slug];
    });
  };

  const handleUpload = async (file: File | null, target: 'poster' | 'backdrop') => {
    if (!file) return;
    setError(null);
    setUploadPct(0);
    if (target === 'poster') setUploadingPoster(true);
    else setUploadingBackdrop(true);

    try {
      const url = await uploadMediaAsset(file, target === 'poster' ? 'posters' : 'backdrops', setUploadPct);
      if (target === 'poster') setPosterUrl(url);
      else setBackdropUrl(url);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Image upload failed.');
    } finally {
      setUploadingPoster(false);
      setUploadingBackdrop(false);
      setUploadPct(0);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!title.trim()) {
      setError('Movie title is required.');
      return;
    }
    if (!description.trim()) {
      setError('Movie description is required.');
      return;
    }

    setSaving(true);
    try {
      await onSave(
        {
          id: movie?.id || (customId.trim() ? slugify(customId) : slugify(title)),
          title: title.trim(),
          description: description.trim(),
          genre: genre.trim(),
          categories: selectedCats.length > 0 ? selectedCats : [slugify(genre)],
          releaseYear: Number(releaseYear),
          durationMinutes: Number(durationMinutes),
          rating,
          imdbScore: Number(imdbScore),
          director: director.trim(),
          cast: cast.trim(),
          posterUrl: posterUrl.trim(),
          backdropUrl: backdropUrl.trim(),
          posterTheme,
          trailerUrl: trailerUrl.trim(),
          videoUrl: videoUrl.trim(),
          subtitleUrl: subtitleUrl.trim(),
          subtitleLabel: subtitleLabel.trim() || 'English',
          featured,
          trending,
          popular,
          published,
        },
        movie?.id
      );
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save movie.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label={movie ? `Edit ${movie.title}` : 'Add new movie'}
    >
      <div className="bg-[#161616] border border-white/15 rounded-xl w-full max-w-3xl max-h-[90vh] flex flex-col overflow-hidden shadow-2xl modal-enter">
        <div className="px-6 py-4 border-b border-white/[0.08] flex items-center justify-between">
          <h2 className="font-display text-2xl font-bold text-white">
            {movie ? `Edit Movie — ${movie.title}` : 'Add New Movie'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="w-8 h-8 rounded-full hover:bg-white/10 text-neutral-300 flex items-center justify-center"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={(e) => void handleSubmit(e)} className="overflow-y-auto p-6 space-y-5 flex-1">
          {error ? (
            <div className="bg-[#E50914]/15 border border-[#E50914]/40 text-red-100 text-xs rounded-md p-3">
              {error}
            </div>
          ) : null}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-neutral-300 mb-1.5">Movie Title *</label>
              <input
                type="text"
                required
                maxLength={120}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Eclipse Protocol"
                className="w-full bg-[#202020] border border-white/15 focus:border-[#E50914] rounded-md px-3 py-2 text-sm text-white focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs text-neutral-300 mb-1.5">URL Slug / Document ID</label>
              <input
                type="text"
                disabled={Boolean(movie)}
                maxLength={60}
                value={movie ? movie.id : customId}
                onChange={(e) => setCustomId(e.target.value)}
                placeholder={slugify(title) || 'auto-generated-from-title'}
                className="w-full bg-[#202020] disabled:bg-[#141414] disabled:text-neutral-500 border border-white/15 focus:border-[#E50914] rounded-md px-3 py-2 text-sm text-white font-mono focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs text-neutral-300 mb-1.5">Description *</label>
            <textarea
              required
              rows={3}
              maxLength={2000}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Write a concise theatrical synopsis..."
              className="w-full bg-[#202020] border border-white/15 focus:border-[#E50914] rounded-md px-3 py-2 text-sm text-white focus:outline-none resize-y"
            />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs text-neutral-300 mb-1.5">Release Year</label>
              <input
                type="number"
                min={1900}
                max={2035}
                value={releaseYear}
                onChange={(e) => setReleaseYear(Number(e.target.value))}
                className="w-full bg-[#202020] border border-white/15 rounded-md px-3 py-2 text-sm text-white tabular-nums focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs text-neutral-300 mb-1.5">Duration (min)</label>
              <input
                type="number"
                min={1}
                max={600}
                value={durationMinutes}
                onChange={(e) => setDurationMinutes(Number(e.target.value))}
                className="w-full bg-[#202020] border border-white/15 rounded-md px-3 py-2 text-sm text-white tabular-nums focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs text-neutral-300 mb-1.5">Rating</label>
              <select
                value={rating}
                onChange={(e) => setRating(e.target.value as ContentRating)}
                className="w-full bg-[#202020] border border-white/15 rounded-md px-3 py-2 text-sm text-white focus:outline-none"
              >
                {RATINGS.map((r) => (
                  <option key={r} value={r}>{r}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs text-neutral-300 mb-1.5">Score (0–10)</label>
              <input
                type="number"
                min={0}
                max={10}
                step={0.1}
                value={imdbScore}
                onChange={(e) => setImdbScore(Number(e.target.value))}
                className="w-full bg-[#202020] border border-white/15 rounded-md px-3 py-2 text-sm text-white tabular-nums focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs text-neutral-300 mb-1.5">Primary Genre</label>
              <input
                type="text"
                maxLength={60}
                value={genre}
                onChange={(e) => setGenre(e.target.value)}
                className="w-full bg-[#202020] border border-white/15 rounded-md px-3 py-2 text-sm text-white focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs text-neutral-300 mb-1.5">Director</label>
              <input
                type="text"
                maxLength={120}
                value={director}
                onChange={(e) => setDirector(e.target.value)}
                className="w-full bg-[#202020] border border-white/15 rounded-md px-3 py-2 text-sm text-white focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs text-neutral-300 mb-1.5">Fallback Poster Theme</label>
              <select
                value={posterTheme}
                onChange={(e) => setPosterTheme(e.target.value as PosterTheme)}
                className="w-full bg-[#202020] border border-white/15 rounded-md px-3 py-2 text-sm text-white capitalize focus:outline-none"
              >
                {THEMES.map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs text-neutral-300 mb-1.5">Cast (comma separated)</label>
            <input
              type="text"
              maxLength={400}
              value={cast}
              onChange={(e) => setCast(e.target.value)}
              placeholder="Actor One, Actor Two, Actor Three"
              className="w-full bg-[#202020] border border-white/15 rounded-md px-3 py-2 text-sm text-white focus:outline-none"
            />
          </div>

          <div>
            <span className="block text-xs text-neutral-300 mb-2">Categories (select up to 6)</span>
            <div className="flex flex-wrap gap-2">
              {categories.map((cat) => {
                const active = selectedCats.includes(cat.slug);
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => toggleCat(cat.slug)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
                      active
                        ? 'bg-[#E50914] text-white'
                        : 'bg-white/[0.06] text-neutral-300 hover:bg-white/[0.12]'
                    }`}
                  >
                    {cat.name}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Poster & Backdrop URL + Upload */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-white/[0.08]">
            <div>
              <label className="block text-xs text-neutral-300 mb-1.5">Poster Image URL (or Upload)</label>
              <input
                type="text"
                maxLength={1000}
                value={posterUrl}
                onChange={(e) => setPosterUrl(e.target.value)}
                placeholder="https://... or /src/assets/images/..."
                className="w-full bg-[#202020] border border-white/15 rounded-md px-3 py-2 text-xs text-white focus:outline-none mb-2"
              />
              <div className="flex items-center gap-2">
                <label className="inline-flex items-center gap-1.5 bg-white/[0.08] hover:bg-white/[0.15] text-white text-xs px-3 py-1.5 rounded cursor-pointer transition-colors">
                  {uploadingPoster ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />}
                  {uploadingPoster ? `${uploadPct}%` : 'Upload Poster'}
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => void handleUpload(e.target.files?.[0] || null, 'poster')}
                  />
                </label>
                <select
                  value=""
                  aria-label="Pick built-in poster artwork"
                  onChange={(e) => {
                    if (e.target.value) setPosterUrl(e.target.value);
                  }}
                  className="bg-[#202020] border border-white/15 text-xs text-neutral-200 rounded px-2 py-1.5"
                >
                  <option value="">Studio Assets...</option>
                  {STUDIO_ASSET_OPTIONS.map((opt) => (
                    <option key={opt.url} value={opt.url}>{opt.label}</option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs text-neutral-300 mb-1.5">Backdrop Image URL (or Upload)</label>
              <input
                type="text"
                maxLength={1000}
                value={backdropUrl}
                onChange={(e) => setBackdropUrl(e.target.value)}
                placeholder="https://... or /src/assets/images/..."
                className="w-full bg-[#202020] border border-white/15 rounded-md px-3 py-2 text-xs text-white focus:outline-none mb-2"
              />
              <div className="flex items-center gap-2">
                <label className="inline-flex items-center gap-1.5 bg-white/[0.08] hover:bg-white/[0.15] text-white text-xs px-3 py-1.5 rounded cursor-pointer transition-colors">
                  {uploadingBackdrop ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />}
                  {uploadingBackdrop ? `${uploadPct}%` : 'Upload Backdrop'}
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => void handleUpload(e.target.files?.[0] || null, 'backdrop')}
                  />
                </label>
                <select
                  value=""
                  aria-label="Pick built-in backdrop artwork"
                  onChange={(e) => {
                    if (e.target.value) setBackdropUrl(e.target.value);
                  }}
                  className="bg-[#202020] border border-white/15 text-xs text-neutral-200 rounded px-2 py-1.5"
                >
                  <option value="">Studio Assets...</option>
                  {STUDIO_ASSET_OPTIONS.map((opt) => (
                    <option key={opt.url} value={opt.url}>{opt.label}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Live artwork preview strip */}
          {posterUrl || backdropUrl ? (
            <div className="grid grid-cols-1 sm:grid-cols-[110px_1fr] gap-4 items-center bg-[#111111] border border-white/[0.08] rounded-lg p-3">
              {posterUrl ? (
                <div className="aspect-[2/3] w-24 rounded overflow-hidden bg-black/50 ring-1 ring-white/10">
                  <img src={posterUrl} alt="Poster preview" referrerPolicy="no-referrer" className="w-full h-full object-cover" />
                </div>
              ) : (
                <div className="aspect-[2/3] w-24 rounded bg-white/[0.04] flex items-center justify-center text-[10px] text-neutral-500">
                  No poster
                </div>
              )}
              {backdropUrl ? (
                <div className="aspect-video max-h-36 w-full rounded overflow-hidden bg-black/50 ring-1 ring-white/10">
                  <img src={backdropUrl} alt="Backdrop preview" referrerPolicy="no-referrer" className="w-full h-full object-cover" />
                </div>
              ) : (
                <div className="aspect-video max-h-36 w-full rounded bg-white/[0.04] flex items-center justify-center text-xs text-neutral-500">
                  No backdrop image selected
                </div>
              )}
            </div>
          ) : null}

          {/* Authorized Video, Trailer & Subtitles */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-white/[0.08]">
            <div>
              <label className="block text-xs text-neutral-300 mb-1.5">Authorized Video URL (HTTPS MP4)</label>
              <input
                type="url"
                maxLength={1000}
                value={videoUrl}
                onChange={(e) => setVideoUrl(e.target.value)}
                placeholder="https://cdn.example.com/movies/film.mp4"
                className="w-full bg-[#202020] border border-white/15 focus:border-[#E50914] rounded-md px-3 py-2 text-xs text-white focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs text-neutral-300 mb-1.5">Authorized Trailer URL (HTTPS MP4)</label>
              <input
                type="url"
                maxLength={1000}
                value={trailerUrl}
                onChange={(e) => setTrailerUrl(e.target.value)}
                placeholder="https://cdn.example.com/trailers/film.mp4"
                className="w-full bg-[#202020] border border-white/15 focus:border-[#E50914] rounded-md px-3 py-2 text-xs text-white focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs text-neutral-300 mb-1.5">Subtitles URL (Optional HTTPS .vtt)</label>
              <input
                type="url"
                maxLength={1000}
                value={subtitleUrl}
                onChange={(e) => setSubtitleUrl(e.target.value)}
                placeholder="https://cdn.example.com/subtitles/film-en.vtt"
                className="w-full bg-[#202020] border border-white/15 focus:border-[#E50914] rounded-md px-3 py-2 text-xs text-white focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs text-neutral-300 mb-1.5">Subtitle Language Label</label>
              <input
                type="text"
                maxLength={40}
                value={subtitleLabel}
                onChange={(e) => setSubtitleLabel(e.target.value)}
                placeholder="English"
                className="w-full bg-[#202020] border border-white/15 focus:border-[#E50914] rounded-md px-3 py-2 text-xs text-white focus:outline-none"
              />
            </div>
          </div>

          {/* Flags */}
          <div className="flex flex-wrap gap-6 pt-2 border-t border-white/[0.08]">
            {[
              { label: 'Published', value: published, set: setPublished },
              { label: 'Featured Hero', value: featured, set: setFeatured },
              { label: 'Trending Now', value: trending, set: setTrending },
              { label: 'Popular Shelf', value: popular, set: setPopular },
            ].map((flag) => (
              <label key={flag.label} className="inline-flex items-center gap-2 text-xs text-neutral-200 cursor-pointer">
                <input
                  type="checkbox"
                  checked={flag.value}
                  onChange={(e) => flag.set(e.target.checked)}
                  className="w-4 h-4 accent-[#E50914]"
                />
                {flag.label}
              </label>
            ))}
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-white/[0.08]">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm text-neutral-300 hover:text-white transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving || uploadingPoster || uploadingBackdrop}
              className="inline-flex items-center gap-2 bg-[#E50914] hover:bg-[#F6121D] disabled:opacity-60 text-white text-sm font-semibold px-6 py-2.5 rounded-md transition-colors"
            >
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
              {movie ? 'Save Changes' : 'Create Movie'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
