import { Menu, Search, User, X } from 'lucide-react';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export function Navbar() {
  const { user, profile, isAdmin } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');
  const searchInputRef = useRef<HTMLInputElement>(null);
  const headerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    if (searchOpen) {
      window.setTimeout(() => searchInputRef.current?.focus(), 60);
    }
  }, [searchOpen]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileOpen(false);
        setSearchOpen(false);
      }
    };
    const onPointerDown = (e: MouseEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        setMobileOpen(false);
        setSearchOpen(false);
      }
    };
    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('mousedown', onPointerDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('mousedown', onPointerDown);
    };
  }, []);

  const handleSearchSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (trimmed) {
      navigate(`/movies?q=${encodeURIComponent(trimmed)}`);
      setSearchOpen(false);
      setMobileOpen(false);
    } else {
      navigate('/movies');
      setSearchOpen(false);
    }
  };

  const navLinks = [
    { label: 'Home', to: '/' },
    { label: 'Movies', to: '/movies' },
    { label: 'Categories', to: '/categories' },
    { label: 'My List', to: '/my-list' },
    ...(isAdmin ? [{ label: 'Admin', to: '/admin' }] : []),
  ];

  const isOverlayHeader = location.pathname === '/' || location.pathname.startsWith('/movie/');
  const displayInitial = (profile?.displayName || user?.displayName || user?.email || 'Z')
    .charAt(0)
    .toUpperCase();

  return (
    <header
      ref={headerRef}
      className={`fixed top-0 inset-x-0 z-50 transition-colors duration-200 ${
        scrolled || !isOverlayHeader || mobileOpen
          ? 'bg-[#101010]/95 backdrop-blur-md border-b border-white/[0.08]'
          : 'bg-gradient-to-b from-black/90 via-black/45 to-transparent'
      }`}
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 h-14 md:h-16 flex items-center justify-between gap-3 sm:gap-6">
        {/* Zone 1: Brand Wordmark */}
        <Link
          to="/"
          className="font-display text-xl sm:text-2xl md:text-[26px] font-extrabold tracking-tight text-white whitespace-nowrap shrink-0"
        >
          <span className="text-[#E50914]">ZYRO</span> MOVIES
        </Link>

        {/* Zone 2: Primary Navigation Links */}
        <nav className="hidden md:flex items-center gap-7 text-sm font-medium" aria-label="Primary navigation">
          {navLinks.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.to === '/'}
              className={({ isActive }) =>
                `relative py-1 whitespace-nowrap shrink-0 transition-colors ${
                  isActive
                    ? 'text-white after:absolute after:inset-x-0 after:-bottom-0.5 after:h-0.5 after:bg-[#E50914]'
                    : 'text-neutral-300 hover:text-white'
                }`
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>

        {/* Zone 3: Search & Primary Account Action */}
        <div className="flex items-center gap-3 shrink-0">
          {searchOpen ? (
            <form onSubmit={handleSearchSubmit} className="hidden sm:flex items-center bg-[#171717] border border-white/20 rounded-md overflow-hidden">
              <Search className="w-4 h-4 text-neutral-400 ml-2.5 shrink-0" aria-hidden="true" />
              <input
                ref={searchInputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search titles or genres..."
                aria-label="Search movies"
                className="w-44 lg:w-56 bg-transparent text-sm text-white placeholder-neutral-500 px-2.5 py-1.5 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => {
                  setSearchOpen(false);
                  setQuery('');
                }}
                aria-label="Close search"
                className="p-1.5 text-neutral-400 hover:text-white transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </form>
          ) : (
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Open search"
              className="hidden sm:inline-flex items-center justify-center w-9 h-9 rounded-md text-neutral-200 hover:text-white hover:bg-white/10 transition-colors"
            >
              <Search className="w-[18px] h-[18px]" />
            </button>
          )}

          {user ? (
            <Link
              to="/profile"
              aria-label="Open account profile"
              className="inline-flex items-center gap-2 text-sm font-medium text-white hover:text-neutral-200 transition-colors whitespace-nowrap shrink-0"
            >
              {user.photoURL ? (
                <img
                  src={user.photoURL}
                  alt={profile?.displayName || 'Profile'}
                  referrerPolicy="no-referrer"
                  className="w-8 h-8 rounded object-cover ring-1 ring-white/20"
                />
              ) : (
                <span className="w-8 h-8 rounded bg-[#E50914] text-white text-xs font-bold flex items-center justify-center">
                  {displayInitial}
                </span>
              )}
              <span className="hidden lg:inline max-w-[110px] truncate">
                {profile?.displayName || user.displayName || 'Account'}
              </span>
            </Link>
          ) : (
            <Link
              to="/login"
              className="inline-flex items-center gap-1.5 bg-[#E50914] hover:bg-[#F6121D] text-white text-xs sm:text-sm font-semibold px-4 py-2 rounded-md transition-colors whitespace-nowrap shrink-0"
            >
              <User className="w-3.5 h-3.5 hidden sm:inline" aria-hidden="true" />
              Sign In
            </Link>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileOpen}
            className="md:hidden inline-flex items-center justify-center w-9 h-9 rounded-md text-neutral-200 hover:bg-white/10 transition-colors"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen ? (
        <div className="md:hidden bg-[#101010] border-t border-white/[0.08] px-5 py-4 space-y-4">
          <form onSubmit={handleSearchSubmit} className="flex items-center bg-[#171717] border border-white/15 rounded-md px-3 py-2">
            <Search className="w-4 h-4 text-neutral-400 mr-2 shrink-0" aria-hidden="true" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search titles, genres..."
              aria-label="Search movies"
              className="w-full bg-transparent text-sm text-white placeholder-neutral-500 focus:outline-none"
            />
            {query ? (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Clear search"
                className="p-1 text-neutral-400 hover:text-white shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            ) : null}
          </form>
          <nav className="flex flex-col space-y-1" aria-label="Mobile navigation">
            {navLinks.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.to === '/'}
                className={({ isActive }) =>
                  `px-2 py-2.5 text-sm font-medium rounded-md transition-colors ${
                    isActive ? 'text-white bg-white/[0.08]' : 'text-neutral-300 hover:text-white'
                  }`
                }
              >
                {link.label}
              </NavLink>
            ))}
          </nav>
        </div>
      ) : null}
    </header>
  );
}
