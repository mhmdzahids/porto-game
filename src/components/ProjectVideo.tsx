import { useEffect, useRef, useState } from 'react';
import { SafeImage } from './SafeImage';

export interface ProjectVideoSources {
  /** Optimized desktop H.264 MP4 (1480x720, muted, faststart) */
  desktopUrl: string;
  /** Lightweight mobile H.264 MP4 (960x468, muted, faststart) */
  mobileUrl: string;
  /** Original uploaded MP4 fallback */
  fallbackUrl: string;
  /** Frame-0 WebP poster shown immediately during freeze / load */
  posterUrl: string;
}

interface ProjectVideoProps {
  sources: ProjectVideoSources;
  alt: string;
  fallbackTitle: string;
  /** Milliseconds to hold frame 1 before playing once focused in viewport */
  freezeDelayMs?: number;
  /** Play only when section is focused in viewport, reset to frame 1 when scrolled away */
  playOnFocus?: boolean;
  /** Apply vertical seam fade mask (for FeaturedProjects hero card) */
  seamFade?: boolean;
  /** Show native video controls (used in ProjectModal detail view) */
  showControls?: boolean;
  /** Fit mode: cover for full-bleed hero, contain for uncropped modal view */
  fit?: 'cover' | 'contain';
  /** Focal alignment class (e.g. object-center, object-[50%_70%]) */
  objectPosition?: string;
  className?: string;
}

interface NetworkInformationLike {
  saveData?: boolean;
  effectiveType?: string;
}

function selectOptimalVideoUrl(sources: ProjectVideoSources): string {
  if (typeof window === 'undefined') return sources.desktopUrl;
  const conn = (navigator as Navigator & { connection?: NetworkInformationLike }).connection;
  const isConstrained =
    Boolean(conn?.saveData) ||
    conn?.effectiveType === '2g' ||
    conn?.effectiveType === 'slow-2g' ||
    conn?.effectiveType === '3g';

  if (window.innerWidth < 768 || isConstrained) {
    return sources.mobileUrl;
  }
  return sources.desktopUrl;
}

export function ProjectVideo({
  sources,
  alt,
  fallbackTitle,
  freezeDelayMs = 1500,
  playOnFocus = true,
  seamFade = false,
  showControls = false,
  fit = 'cover',
  objectPosition = 'object-center',
  className = '',
}: ProjectVideoProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const delayTimerRef = useRef<ReturnType<typeof globalThis.setTimeout> | null>(null);

  const [videoSrc, setVideoSrc] = useState<string>(() => selectOptimalVideoUrl(sources));
  const [hasError, setHasError] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [shouldLoadVideo, setShouldLoadVideo] = useState(!playOnFocus);

  const clearFreezeTimer = () => {
    if (delayTimerRef.current !== null) {
      globalThis.clearTimeout(delayTimerRef.current);
      delayTimerRef.current = null;
    }
  };

  // Switch cleanly between mobile and desktop source if viewport crosses breakpoint before playing
  useEffect(() => {
    const handleResize = () => {
      if (isPlaying) return;
      const next = selectOptimalVideoUrl(sources);
      setVideoSrc((prev) => (prev === next ? prev : next));
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [sources, isPlaying]);

  // Focus-triggered freeze-then-play behavior via IntersectionObserver
  useEffect(() => {
    const container = containerRef.current;
    const video = videoRef.current;
    if (!container) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (!playOnFocus) {
      setShouldLoadVideo(true);
      if (video && !reducedMotion) {
        delayTimerRef.current = globalThis.setTimeout(() => {
          void video.play().catch(() => {
            // Autoplay may be blocked by browser low-power policy; poster remains visible
          });
        }, freezeDelayMs);
      }
      return () => clearFreezeTimer();
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;

        if (entry.isIntersecting && entry.intersectionRatio >= 0.35) {
          setShouldLoadVideo(true);
          if (reducedMotion) return;

          clearFreezeTimer();
          // Hold frame 1 for freezeDelayMs before starting playback
          delayTimerRef.current = globalThis.setTimeout(() => {
            const el = videoRef.current;
            if (!el) return;
            void el.play().catch(() => {
              // Keep crisp frame-1 poster if autoplay is restricted
            });
          }, freezeDelayMs);
        } else {
          clearFreezeTimer();
          const el = videoRef.current;
          if (el) {
            el.pause();
            if (el.currentTime > 0) {
              el.currentTime = 0;
            }
          }
          setIsPlaying(false);
        }
      },
      {
        threshold: [0, 0.35, 0.6],
        rootMargin: '-6% 0px -6% 0px',
      },
    );

    observer.observe(container);
    return () => {
      clearFreezeTimer();
      observer.disconnect();
    };
  }, [playOnFocus, freezeDelayMs]);

  const handleVideoError = () => {
    if (videoSrc !== sources.fallbackUrl) {
      setVideoSrc(sources.fallbackUrl);
      return;
    }
    setHasError(true);
  };

  const fitClass = fit === 'contain' ? 'object-contain' : 'object-cover';

  return (
    <div
      ref={containerRef}
      className={`relative overflow-hidden bg-[#171717] ${seamFade ? 'image-seam-fade' : ''} ${className}`}
    >
      {/* Crisp frame-1 poster layer prevents black flash on mobile/slow connections */}
      <SafeImage
        src={sources.posterUrl}
        alt={alt}
        fallbackTitle={fallbackTitle}
        className={`absolute inset-0 w-full h-full ${fitClass} ${objectPosition} transition-opacity duration-300 ${
          isPlaying ? 'opacity-0 pointer-events-none' : 'opacity-100'
        }`}
      />

      {!hasError && shouldLoadVideo && (
        <video
          ref={videoRef}
          src={videoSrc}
          poster={sources.posterUrl}
          muted
          loop
          playsInline
          preload={playOnFocus ? 'metadata' : 'auto'}
          controls={showControls}
          aria-label={alt}
          onPlay={() => setIsPlaying(true)}
          onPause={() => {
            if (videoRef.current && videoRef.current.currentTime < 0.05) {
              setIsPlaying(false);
            }
          }}
          onError={handleVideoError}
          className={`relative w-full h-full ${fitClass} ${objectPosition} transition-opacity duration-500 ${
            isPlaying || showControls ? 'opacity-100' : 'opacity-0'
          }`}
        />
      )}
    </div>
  );
}
