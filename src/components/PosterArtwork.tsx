import { useState } from 'react';
import type { PosterTheme } from '../types';

interface PosterArtworkProps {
  title: string;
  genre?: string;
  year?: number;
  src?: string;
  theme?: PosterTheme;
  className?: string;
  imgClassName?: string;
  priority?: boolean;
  showTitleOverlay?: boolean;
}

const THEME_PALETTES: Record<
  PosterTheme,
  { bg: string; accent: string; glow: string; stroke: string }
> = {
  crimson: {
    bg: 'from-[#2A090B] via-[#15080A] to-[#0E0E0E]',
    accent: '#E50914',
    glow: 'rgba(229, 9, 20, 0.28)',
    stroke: 'rgba(229, 9, 20, 0.45)',
  },
  amber: {
    bg: 'from-[#2D1F0D] via-[#16110B] to-[#0F0F0F]',
    accent: '#F59E0B',
    glow: 'rgba(245, 158, 11, 0.22)',
    stroke: 'rgba(245, 158, 11, 0.4)',
  },
  slate: {
    bg: 'from-[#1B242E] via-[#11161C] to-[#0E0E0E]',
    accent: '#94A3B8',
    glow: 'rgba(148, 163, 184, 0.18)',
    stroke: 'rgba(148, 163, 184, 0.35)',
  },
  emerald: {
    bg: 'from-[#0E261E] via-[#0B1612] to-[#0E0E0E]',
    accent: '#34D399',
    glow: 'rgba(52, 211, 153, 0.2)',
    stroke: 'rgba(52, 211, 153, 0.35)',
  },
  indigo: {
    bg: 'from-[#161C38] via-[#0E1120] to-[#0E0E0E]',
    accent: '#818CF8',
    glow: 'rgba(129, 140, 248, 0.24)',
    stroke: 'rgba(129, 140, 248, 0.38)',
  },
  noir: {
    bg: 'from-[#262626] via-[#161616] to-[#0C0C0C]',
    accent: '#E5E5E5',
    glow: 'rgba(255, 255, 255, 0.12)',
    stroke: 'rgba(255, 255, 255, 0.28)',
  },
};

/**
 * Resilient movie poster/backdrop renderer.
 * Displays generated or external artwork with lazy loading, or falls back to
 * a bespoke editorial cinema plate so broken image frames never appear.
 */
export function PosterArtwork({
  title,
  genre,
  year,
  src,
  theme = 'noir',
  className = '',
  imgClassName = '',
  priority = false,
  showTitleOverlay = true,
}: PosterArtworkProps) {
  const [failed, setFailed] = useState(false);
  const palette = THEME_PALETTES[theme] || THEME_PALETTES.noir;
  const hasValidImage = Boolean(src && src.trim() && !failed);

  if (hasValidImage) {
    return (
      <div className={`relative overflow-hidden bg-[#171717] ${className}`}>
        <img
          src={src}
          alt={title}
          loading={priority ? 'eager' : 'lazy'}
          decoding="async"
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className={`w-full h-full object-cover transition-transform duration-300 ease-out ${imgClassName}`}
        />
      </div>
    );
  }

  return (
    <div
      className={`relative overflow-hidden bg-gradient-to-br ${palette.bg} flex flex-col justify-between p-5 select-none ${className}`}
    >
      {/* Subtle geometric cinema plate accent */}
      <svg
        viewBox="0 0 300 400"
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 w-full h-full opacity-70 pointer-events-none"
        aria-hidden="true"
      >
        <defs>
          <radialGradient id={`glow-${theme}-${title.replace(/[^a-zA-Z0-9]/g, '').slice(0, 12)}`} cx="50%" cy="38%" r="55%">
            <stop offset="0%" stopColor={palette.glow} />
            <stop offset="100%" stopColor="transparent" />
          </radialGradient>
        </defs>
        <rect
          width="300"
          height="400"
          fill={`url(#glow-${theme}-${title.replace(/[^a-zA-Z0-9]/g, '').slice(0, 12)})`}
        />
        <circle cx="150" cy="155" r="76" fill="none" stroke={palette.stroke} strokeWidth="1" />
        <circle cx="150" cy="155" r="118" fill="none" stroke={palette.stroke} strokeWidth="0.6" strokeDasharray="3 6" />
        <line x1="28" y1="300" x2="272" y2="300" stroke={palette.stroke} strokeWidth="0.75" />
      </svg>

      {showTitleOverlay ? (
        <>
          <div className="relative z-10 flex items-center justify-between text-[11px] tracking-wider text-neutral-300">
            <span>{genre || 'Feature Film'}</span>
            {year ? <span className="font-mono tabular-nums">{year}</span> : null}
          </div>
          <div className="relative z-10 mt-auto pt-12">
            <div className="w-7 h-0.5 mb-3" style={{ backgroundColor: palette.accent }} />
            <h3 className="font-display text-2xl sm:text-3xl font-bold leading-[0.95] text-white tracking-tight text-balance">
              {title}
            </h3>
          </div>
        </>
      ) : null}
    </div>
  );
}
