import { X } from 'lucide-react';
import { Outlet, useLocation } from 'react-router-dom';
import { Footer } from '../components/Footer';
import { Navbar } from '../components/Navbar';
import { useWatchlist } from '../context/WatchlistContext';

export function MainLayout() {
  const { notice, clearNotice } = useWatchlist();
  const location = useLocation();

  return (
    <div className="min-h-screen flex flex-col bg-[#101010] text-white">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[60] focus:bg-[#E50914] focus:text-white focus:px-4 focus:py-2 focus:rounded-md focus:text-xs focus:font-semibold focus:shadow-lg"
      >
        Skip to main content
      </a>
      <Navbar />
      <main id="main-content" tabIndex={-1} key={location.pathname} className="flex-1 w-full page-enter focus:outline-none">
        <Outlet />
      </main>
      <Footer />

      {notice ? (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 flex items-center gap-3 bg-[#1E1E1E] border border-white/15 text-white text-xs sm:text-sm px-4 py-2.5 rounded-md shadow-2xl max-w-[90vw]"
        >
          <span className="truncate">{notice}</span>
          <button
            type="button"
            onClick={clearNotice}
            aria-label="Dismiss message"
            className="text-neutral-400 hover:text-white transition-colors shrink-0"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      ) : null}
    </div>
  );
}
