import { ArrowLeft, Film } from 'lucide-react';
import { Link } from 'react-router-dom';
import { PageMeta } from '../components/PageMeta';

export function NotFoundPage() {
  return (
    <div className="min-h-[78vh] flex items-center justify-center px-5 pt-24 pb-16">
      <PageMeta
        title="Page Not Found"
        description="The page you requested could not be found on ZYRO MOVIES."
        noIndex
      />
      <div className="max-w-lg w-full text-center bg-[#151515] border border-white/[0.08] rounded-xl p-8 sm:p-12">
        <p className="font-mono text-sm text-[#E50914] tracking-[0.2em] uppercase mb-3">
          Error 404
        </p>
        <h1 className="font-display text-4xl sm:text-5xl font-bold text-white mb-3">
          Lost in the Reels
        </h1>
        <p className="text-sm text-neutral-400 leading-relaxed mb-8">
          We couldn&apos;t find the page you were looking for. It may have been moved, unpublished, or the address may be incorrect.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <Link
            to="/"
            className="inline-flex items-center gap-2 bg-[#E50914] hover:bg-[#F6121D] text-white text-sm font-semibold px-5 py-2.5 rounded-md transition-colors"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            Back to Home
          </Link>
          <Link
            to="/movies"
            className="inline-flex items-center gap-2 bg-white/10 hover:bg-white/20 text-white text-sm font-semibold px-5 py-2.5 rounded-md transition-colors"
          >
            <Film className="w-4 h-4" aria-hidden="true" />
            Explore Movies
          </Link>
        </div>
      </div>
    </div>
  );
}
