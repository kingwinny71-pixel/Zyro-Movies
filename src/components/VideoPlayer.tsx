import {
  AlertCircle,
  Loader2,
  Maximize,
  Minimize,
  Pause,
  PictureInPicture2,
  Play,
  RotateCcw,
  RotateCw,
  Subtitles,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useCallback, useEffect, useRef, useState, type MouseEvent } from 'react';
import { formatTimecode, isSafePlayableUrl } from '../utils/format';

interface VideoPlayerProps {
  src: string;
  poster?: string;
  title: string;
  subtitleUrl?: string;
  subtitleLabel?: string;
  initialTime?: number;
  autoPlay?: boolean;
  onProgress?: (currentSeconds: number, durationSeconds: number) => void;
}

const SPEED_OPTIONS = [0.75, 1, 1.25, 1.5, 2];

export function VideoPlayer({
  src,
  poster,
  title,
  subtitleUrl = '',
  subtitleLabel = 'English',
  initialTime = 0,
  autoPlay = false,
  onProgress,
}: VideoPlayerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const hideTimerRef = useRef<number | null>(null);
  const lastReportedRef = useRef<number>(0);
  const onProgressRef = useRef(onProgress);
  onProgressRef.current = onProgress;

  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [bufferedPercent, setBufferedPercent] = useState(0);
  const [hoverTime, setHoverTime] = useState<number | null>(null);
  const [hoverPct, setHoverPct] = useState(0);
  const [volume, setVolume] = useState(1);
  const [isMuted, setIsMuted] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [subtitlesEnabled, setSubtitlesEnabled] = useState(true);
  const [isBuffering, setIsBuffering] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [controlsVisible, setControlsVisible] = useState(true);
  const [hasAppliedInitialTime, setHasAppliedInitialTime] = useState(false);
  const [pipSupported, setPipSupported] = useState(false);

  const validSource = isSafePlayableUrl(src);
  const hasSubtitles = isSafePlayableUrl(subtitleUrl);

  useEffect(() => {
    setPipSupported(
      typeof document !== 'undefined' &&
        'pictureInPictureEnabled' in document &&
        Boolean(document.pictureInPictureEnabled)
    );
  }, []);

  // Reset applied initial time when stream URL changes
  useEffect(() => {
    setHasAppliedInitialTime(false);
    setCurrentTime(0);
    setDuration(0);
    setBufferedPercent(0);
    setErrorMsg(null);
    setIsBuffering(validSource);
  }, [src, validSource]);

  // Sync WebVTT textTrack display mode when toggled
  useEffect(() => {
    const video = videoRef.current;
    if (!video || !video.textTracks) return;
    for (let i = 0; i < video.textTracks.length; i += 1) {
      video.textTracks[i].mode = hasSubtitles && subtitlesEnabled ? 'showing' : 'hidden';
    }
  }, [hasSubtitles, subtitlesEnabled]);

  // Persist watch progress only when leaving the player page
  useEffect(() => {
    const videoEl = videoRef.current;
    return () => {
      if (hideTimerRef.current) window.clearTimeout(hideTimerRef.current);
      if (onProgressRef.current && videoEl && videoEl.duration > 0 && videoEl.currentTime > 1) {
        onProgressRef.current(videoEl.currentTime, videoEl.duration);
      }
    };
  }, []);

  const scheduleHideControls = useCallback(() => {
    setControlsVisible(true);
    if (hideTimerRef.current) window.clearTimeout(hideTimerRef.current);
    hideTimerRef.current = window.setTimeout(() => {
      if (videoRef.current && !videoRef.current.paused) {
        setControlsVisible(false);
      }
    }, 3000);
  }, []);

  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const togglePlay = useCallback(async () => {
    const video = videoRef.current;
    if (!video || !validSource) return;
    if (video.paused || video.ended) {
      try {
        await video.play();
        setErrorMsg(null);
      } catch {
        setErrorMsg('Playback could not start automatically. Click Play again or verify the authorized stream URL.');
      }
    } else {
      video.pause();
    }
    scheduleHideControls();
  }, [validSource, scheduleHideControls]);

  const seekBy = useCallback(
    (delta: number) => {
      const video = videoRef.current;
      if (!video || !duration) return;
      const next = Math.min(duration, Math.max(0, video.currentTime + delta));
      video.currentTime = next;
      setCurrentTime(next);
      scheduleHideControls();
    },
    [duration, scheduleHideControls]
  );

  const toggleMute = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    const nextMuted = !video.muted;
    video.muted = nextMuted;
    setIsMuted(nextMuted);
    scheduleHideControls();
  }, [scheduleHideControls]);

  const toggleSubtitles = useCallback(() => {
    if (!hasSubtitles) return;
    setSubtitlesEnabled((prev) => !prev);
    scheduleHideControls();
  }, [hasSubtitles, scheduleHideControls]);

  const togglePiP = useCallback(async () => {
    const video = videoRef.current;
    if (!video || !pipSupported) return;
    try {
      if (document.pictureInPictureElement) {
        await document.exitPictureInPicture();
      } else {
        await video.requestPictureInPicture();
      }
    } catch {
      // Picture-in-Picture may be restricted in some browsers
    }
  }, [pipSupported]);

  const toggleFullscreen = useCallback(async () => {
    const container = containerRef.current;
    if (!container) return;
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      } else {
        await container.requestFullscreen();
      }
    } catch {
      // Fullscreen may be restricted in sandboxed iframes
    }
  }, []);

  // Keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || tag === 'BUTTON' || tag === 'A') return;

      if (e.code === 'Space' || e.key.toLowerCase() === 'k') {
        e.preventDefault();
        void togglePlay();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        seekBy(-10);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        seekBy(10);
      } else if (e.key.toLowerCase() === 'm') {
        toggleMute();
      } else if (e.key.toLowerCase() === 'c' && hasSubtitles) {
        toggleSubtitles();
      } else if (e.key.toLowerCase() === 'f') {
        void toggleFullscreen();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [togglePlay, seekBy, toggleMute, toggleSubtitles, toggleFullscreen, hasSubtitles]);

  const handleLoadedMetadata = () => {
    const video = videoRef.current;
    if (!video) return;
    setDuration(video.duration || 0);
    setIsBuffering(false);

    if (video.textTracks) {
      for (let i = 0; i < video.textTracks.length; i += 1) {
        video.textTracks[i].mode = hasSubtitles && subtitlesEnabled ? 'showing' : 'hidden';
      }
    }

    if (!hasAppliedInitialTime && initialTime > 3 && initialTime < (video.duration || 0) - 5) {
      video.currentTime = initialTime;
      setCurrentTime(initialTime);
      setHasAppliedInitialTime(true);
    }
  };

  const handleTimeUpdate = () => {
    const video = videoRef.current;
    if (!video) return;
    setCurrentTime(video.currentTime);

    if (video.buffered.length > 0 && video.duration > 0) {
      const end = video.buffered.end(video.buffered.length - 1);
      setBufferedPercent(Math.min(100, (end / video.duration) * 100));
    }

    const now = Date.now();
    if (onProgress && video.duration > 0 && now - lastReportedRef.current >= 10000) {
      lastReportedRef.current = now;
      onProgress(video.currentTime, video.duration);
    }
  };

  const handlePause = () => {
    setIsPlaying(false);
    setControlsVisible(true);
    const video = videoRef.current;
    if (onProgress && video && video.duration > 0) {
      onProgress(video.currentTime, video.duration);
    }
  };

  const handleRetry = () => {
    setErrorMsg(null);
    setIsBuffering(true);
    const video = videoRef.current;
    if (video) {
      video.load();
      void video.play().catch(() => {
        setIsBuffering(false);
      });
    }
  };

  const handleScrubHover = (e: MouseEvent<HTMLDivElement>) => {
    if (!duration) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const ratio = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
    setHoverPct(ratio * 100);
    setHoverTime(ratio * duration);
  };

  const progressPct = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;

  return (
    <div
      ref={containerRef}
      onMouseMove={scheduleHideControls}
      onTouchStart={scheduleHideControls}
      className="relative w-full aspect-video bg-black rounded-lg overflow-hidden select-none group ring-1 ring-white/10 shadow-2xl"
    >
      {validSource ? (
        <video
          ref={videoRef}
          src={src}
          poster={poster || undefined}
          autoPlay={autoPlay}
          playsInline
          preload="metadata"
          crossOrigin={hasSubtitles ? 'anonymous' : undefined}
          onClick={() => void togglePlay()}
          onDoubleClick={() => void toggleFullscreen()}
          onLoadedMetadata={handleLoadedMetadata}
          onPlay={() => {
            setIsPlaying(true);
            setIsBuffering(false);
            setErrorMsg(null);
            scheduleHideControls();
          }}
          onPause={handlePause}
          onWaiting={() => setIsBuffering(true)}
          onCanPlay={() => setIsBuffering(false)}
          onTimeUpdate={handleTimeUpdate}
          onEnded={() => {
            setIsPlaying(false);
            setControlsVisible(true);
            const v = videoRef.current;
            if (onProgress && v && v.duration > 0) {
              onProgress(v.duration, v.duration);
            }
          }}
          onError={() => {
            setIsBuffering(false);
            setErrorMsg(
              'This video stream could not be loaded. Confirm the authorized HTTPS video URL is reachable and CORS-enabled.'
            );
          }}
          className="w-full h-full object-contain bg-black cursor-pointer"
        >
          {hasSubtitles ? (
            <track
              kind="subtitles"
              src={subtitleUrl}
              srcLang="en"
              label={subtitleLabel || 'English'}
              default={subtitlesEnabled}
            />
          ) : null}
        </video>
      ) : (
        <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-[#141414]">
          <AlertCircle className="w-10 h-10 text-[#E50914] mb-3" aria-hidden="true" />
          <h3 className="text-lg font-semibold text-white mb-1">No Authorized Stream Configured</h3>
          <p className="text-sm text-neutral-400 max-w-md">
            An administrator can add an authorized HTTPS video URL for &ldquo;{title}&rdquo; in the Admin Studio.
          </p>
        </div>
      )}

      {/* Buffering spinner */}
      {validSource && isBuffering && !errorMsg ? (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none bg-black/25">
          <Loader2 className="w-10 h-10 text-[#E50914] animate-spin" aria-label="Loading video" />
        </div>
      ) : null}

      {/* Error overlay */}
      {errorMsg ? (
        <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center bg-black/85">
          <AlertCircle className="w-10 h-10 text-[#E50914] mb-3" aria-hidden="true" />
          <p className="text-sm text-neutral-200 max-w-md mb-4 leading-relaxed">{errorMsg}</p>
          <button
            type="button"
            onClick={handleRetry}
            className="inline-flex items-center gap-2 bg-[#E50914] hover:bg-[#F6121D] text-white text-xs font-semibold px-4 py-2 rounded-md transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            Retry Playback
          </button>
        </div>
      ) : null}

      {/* Center play trigger when paused */}
      {validSource && !isPlaying && !isBuffering && !errorMsg ? (
        <button
          type="button"
          onClick={() => void togglePlay()}
          aria-label={`Play ${title}`}
          className="absolute inset-0 flex items-center justify-center bg-black/20 transition-opacity"
        >
          <span className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-[#E50914]/95 hover:bg-[#F6121D] text-white flex items-center justify-center shadow-2xl transition-transform duration-200 hover:scale-105">
            <Play className="w-7 h-7 sm:w-8 sm:h-8 fill-current ml-1" />
          </span>
        </button>
      ) : null}

      {/* Bottom control bar */}
      {validSource && !errorMsg ? (
        <div
          className={`absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/95 via-black/75 to-transparent px-4 sm:px-6 pt-12 pb-4 transition-opacity duration-200 ${
            controlsVisible || !isPlaying ? 'opacity-100' : 'opacity-0 pointer-events-none'
          }`}
        >
          {/* Timeline scrubber with hover timecode preview */}
          <div
            className="relative flex items-center h-5 mb-2"
            onMouseMove={handleScrubHover}
            onMouseLeave={() => setHoverTime(null)}
          >
            {hoverTime !== null ? (
              <div
                className="absolute -top-7 -translate-x-1/2 bg-[#141414]/95 border border-white/15 text-white font-mono text-[11px] px-2 py-0.5 rounded pointer-events-none tabular-nums"
                style={{ left: `${Math.min(96, Math.max(4, hoverPct))}%` }}
              >
                {formatTimecode(hoverTime)}
              </div>
            ) : null}

            <div className="absolute inset-x-0 h-1 bg-white/25 rounded-full overflow-hidden">
              <div
                className="absolute inset-y-0 left-0 bg-white/35"
                style={{ width: `${bufferedPercent}%` }}
              />
              <div
                className="absolute inset-y-0 left-0 bg-[#E50914]"
                style={{ width: `${progressPct}%` }}
              />
            </div>
            <input
              type="range"
              min={0}
              max={duration || 100}
              step={0.5}
              value={currentTime}
              aria-label="Seek video timeline"
              onChange={(e) => {
                const target = Number(e.target.value);
                if (videoRef.current) {
                  videoRef.current.currentTime = target;
                  setCurrentTime(target);
                }
              }}
              className="zyro-slider relative z-10 w-full h-5"
            />
          </div>

          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 sm:gap-3">
              <button
                type="button"
                onClick={() => void togglePlay()}
                aria-label={isPlaying ? 'Pause' : 'Play'}
                className="text-white hover:text-[#E50914] transition-colors p-1"
              >
                {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 fill-current" />}
              </button>

              <button
                type="button"
                onClick={() => seekBy(-10)}
                aria-label="Rewind 10 seconds"
                className="text-neutral-200 hover:text-white transition-colors p-1 hidden sm:inline-flex"
              >
                <RotateCcw className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => seekBy(10)}
                aria-label="Forward 10 seconds"
                className="text-neutral-200 hover:text-white transition-colors p-1 hidden sm:inline-flex"
              >
                <RotateCw className="w-4 h-4" />
              </button>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={toggleMute}
                  aria-label={isMuted || volume === 0 ? 'Unmute' : 'Mute'}
                  className="text-neutral-200 hover:text-white transition-colors p-1"
                >
                  {isMuted || volume === 0 ? (
                    <VolumeX className="w-5 h-5" />
                  ) : (
                    <Volume2 className="w-5 h-5" />
                  )}
                </button>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={isMuted ? 0 : volume}
                  aria-label="Volume"
                  onChange={(e) => {
                    const v = Number(e.target.value);
                    setVolume(v);
                    setIsMuted(v === 0);
                    if (videoRef.current) {
                      videoRef.current.volume = v;
                      videoRef.current.muted = v === 0;
                    }
                  }}
                  className="zyro-slider w-16 sm:w-20 hidden sm:block"
                />
              </div>

              <span className="font-mono text-xs text-neutral-200 tabular-nums whitespace-nowrap ml-1">
                {formatTimecode(currentTime)} / {formatTimecode(duration)}
              </span>
            </div>

            <div className="flex items-center gap-2 sm:gap-2.5">
              {hasSubtitles ? (
                <button
                  type="button"
                  onClick={toggleSubtitles}
                  aria-pressed={subtitlesEnabled}
                  aria-label={subtitlesEnabled ? 'Disable subtitles' : 'Enable subtitles'}
                  title={`${subtitleLabel} subtitles (C)`}
                  className={`inline-flex items-center gap-1 px-2 py-1 rounded text-xs font-medium transition-colors ${
                    subtitlesEnabled
                      ? 'bg-[#E50914] text-white'
                      : 'bg-white/10 text-neutral-300 hover:text-white'
                  }`}
                >
                  <Subtitles className="w-3.5 h-3.5" aria-hidden="true" />
                  <span className="hidden sm:inline">CC</span>
                </button>
              ) : null}

              <select
                value={speed}
                aria-label="Playback speed"
                onChange={(e) => {
                  const next = Number(e.target.value);
                  setSpeed(next);
                  if (videoRef.current) videoRef.current.playbackRate = next;
                }}
                className="bg-black/60 border border-white/20 text-white text-xs rounded px-2 py-1 focus:border-[#E50914] cursor-pointer"
              >
                {SPEED_OPTIONS.map((opt) => (
                  <option key={opt} value={opt} className="bg-[#171717]">
                    {opt}x
                  </option>
                ))}
              </select>

              {pipSupported ? (
                <button
                  type="button"
                  onClick={() => void togglePiP()}
                  aria-label="Toggle picture-in-picture"
                  className="text-neutral-200 hover:text-white transition-colors p-1 hidden sm:inline-flex"
                >
                  <PictureInPicture2 className="w-4 h-4" />
                </button>
              ) : null}

              <button
                type="button"
                onClick={() => void toggleFullscreen()}
                aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
                className="text-neutral-200 hover:text-white transition-colors p-1"
              >
                {isFullscreen ? <Minimize className="w-5 h-5" /> : <Maximize className="w-5 h-5" />}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
