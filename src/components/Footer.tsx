import { Link } from 'react-router-dom';

export function Footer() {
  return (
    <footer className="border-t border-white/[0.08] bg-[#0B0B0B] mt-16">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 py-12">
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-5 gap-8 mb-10">
          <div className="col-span-2 sm:col-span-4 lg:col-span-1">
            <Link to="/" className="font-display text-2xl font-extrabold tracking-tight text-white">
              <span className="text-[#E50914]">ZYRO</span> MOVIES
            </Link>
            <p className="text-xs text-neutral-400 leading-relaxed mt-3 max-w-xs">
              A curated streaming catalog featuring authorized open-license cinema, cross-device watchlists, and high-definition playback.
            </p>
          </div>

          <div>
            <h3 className="text-xs font-semibold text-neutral-200 mb-3">Explore</h3>
            <ul className="space-y-2 text-xs text-neutral-400">
              <li><Link to="/" className="hover:text-white transition-colors">Home</Link></li>
              <li><Link to="/movies" className="hover:text-white transition-colors">All Movies</Link></li>
              <li><Link to="/categories" className="hover:text-white transition-colors">Categories</Link></li>
              <li><Link to="/my-list" className="hover:text-white transition-colors">My List</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold text-neutral-200 mb-3">Genres</h3>
            <ul className="space-y-2 text-xs text-neutral-400">
              <li><Link to="/movies?category=action" className="hover:text-white transition-colors">Action</Link></li>
              <li><Link to="/movies?category=sci-fi" className="hover:text-white transition-colors">Sci-Fi</Link></li>
              <li><Link to="/movies?category=horror" className="hover:text-white transition-colors">Horror</Link></li>
              <li><Link to="/movies?category=mystery" className="hover:text-white transition-colors">Mystery</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold text-neutral-200 mb-3">Account &amp; Docs</h3>
            <ul className="space-y-2 text-xs text-neutral-400">
              <li><Link to="/profile" className="hover:text-white transition-colors">Account Dashboard</Link></li>
              <li><Link to="/admin" className="hover:text-white transition-colors">Admin Studio</Link></li>
              <li><Link to="/setup" className="hover:text-white transition-colors">Setup &amp; Deployment</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold text-neutral-200 mb-3">Legal &amp; Support</h3>
            <ul className="space-y-2 text-xs text-neutral-400">
              <li><Link to="/privacy" className="hover:text-white transition-colors">Privacy Policy</Link></li>
              <li><Link to="/terms" className="hover:text-white transition-colors">Terms of Service</Link></li>
              <li><Link to="/contact" className="hover:text-white transition-colors">Contact Us</Link></li>
              <li><Link to="/copyright" className="hover:text-white transition-colors">Copyright &amp; DMCA</Link></li>
            </ul>
          </div>
        </div>

        <div className="pt-6 border-t border-white/[0.06] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs text-neutral-500">
          <p>© {new Date().getFullYear()} ZYRO MOVIES. All rights reserved.</p>
          <p>Authorized open-license &amp; platform-owned streams only.</p>
        </div>
      </div>
    </footer>
  );
}
