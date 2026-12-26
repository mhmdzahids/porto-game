import { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { SafeImage } from './SafeImage';

export interface CarouselSlide {
  url: string;
  alt: string;
  objectPosition?: string;
  caption?: string;
}

interface ProjectCarouselProps {
  slides: CarouselSlide[];
  fallbackTitle: string;
  intervalMs?: number;
  seamFade?: boolean;
  /** Controlled index support (optional) */
  activeIndex?: number;
  onActiveIndexChange?: (index: number) => void;
  /** Render built-in prev/next arrows and bottom indicators (used in modal) */
  showControls?: boolean;
  className?: string;
}

export function ProjectCarousel({
  slides,
  fallbackTitle,
  intervalMs = 4500,
  seamFade = false,
  activeIndex: controlledIndex,
  onActiveIndexChange,
  showControls = false,
  className = '',
}: ProjectCarouselProps) {
  const [internalIndex, setInternalIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [inView, setInView] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(false);

  const containerRef = useRef<HTMLDivElement | null>(null);
  const swipeStartRef = useRef<{ x: number; y: number } | null>(null);

  const activeIndex = controlledIndex !== undefined ? controlledIndex : internalIndex;

  const setIndex = useCallback(
    (next: number | ((prev: number) => number)) => {
      if (slides.length === 0) return;
      const compute = (prev: number) => {
        const raw = typeof next === 'function' ? next(prev) : next;
        return ((raw % slides.length) + slides.length) % slides.length;
      };
      if (onActiveIndexChange) {
        onActiveIndexChange(compute(activeIndex));
      } else {
        setInternalIndex((prev) => compute(prev));
      }
    },
    [slides.length, activeIndex, onActiveIndexChange],
  );

  // Respect prefers-reduced-motion
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  // Pause auto-slide when offscreen
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]) setInView(entries[0].isIntersecting);
      },
      { threshold: 0.15 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Automatic sliding timer
  useEffect(() => {
    if (slides.length <= 1 || isPaused || !inView || reducedMotion) return;
    const timer = globalThis.setInterval(() => {
      setIndex((prev) => prev + 1);
    }, intervalMs);
    return () => globalThis.clearInterval(timer);
  }, [slides.length, isPaused, inView, reducedMotion, intervalMs, setIndex]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    swipeStartRef.current = { x: e.clientX, y: e.clientY };
    setIsPaused(true);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const start = swipeStartRef.current;
    swipeStartRef.current = null;
    setIsPaused(false);
    if (!start || slides.length <= 1) return;

    const dx = e.clientX - start.x;
    const dy = e.clientY - start.y;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) {
      setIndex(dx < 0 ? activeIndex + 1 : activeIndex - 1);
    }
  };

  if (slides.length === 0) return null;

  return (
    <div
      ref={containerRef}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      onPointerCancel={() => {
        swipeStartRef.current = null;
        setIsPaused(false);
      }}
      className={`relative overflow-hidden bg-[#171717] touch-pan-y select-none ${
        seamFade ? 'image-seam-fade' : ''
      } ${className}`}
    >
      {/* Horizontal Sliding Track */}
      <div
        className="flex w-full h-full transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] will-change-transform"
        style={{ transform: `translate3d(-${activeIndex * 100}%, 0, 0)` }}
      >
        {slides.map((slide, idx) => (
          <div key={slide.url + idx} className="w-full h-full shrink-0 relative">
            <SafeImage
              src={slide.url}
              alt={slide.alt}
              fallbackTitle={fallbackTitle}
              className={`w-full h-full object-cover ${slide.objectPosition ?? 'object-center'}`}
            />
            {showControls && slide.caption && (
              <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#171717]/85 via-[#171717]/40 to-transparent px-4 pt-8 pb-3">
                <p className="font-mono text-[12px] leading-4 text-[#D4D4D4]">
                  {slide.caption}
                </p>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Optional Embedded Controls (used in Modal view) */}
      {showControls && slides.length > 1 && (
        <>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setIndex(activeIndex - 1);
            }}
            aria-label="Previous slide"
            className="absolute left-3 top-1/2 -translate-y-1/2 z-20 min-w-[44px] min-h-[44px] sm:min-w-[36px] sm:min-h-[36px] inline-flex items-center justify-center bg-[#171717]/75 hover:bg-[#171717] text-[#D4D4D4] hover:text-[#F5F5F4] border border-[#2A2A2A] rounded-[2px] backdrop-blur-xs transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setIndex(activeIndex + 1);
            }}
            aria-label="Next slide"
            className="absolute right-3 top-1/2 -translate-y-1/2 z-20 min-w-[44px] min-h-[44px] sm:min-w-[36px] sm:min-h-[36px] inline-flex items-center justify-center bg-[#171717]/75 hover:bg-[#171717] text-[#D4D4D4] hover:text-[#F5F5F4] border border-[#2A2A2A] rounded-[2px] backdrop-blur-xs transition-colors cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" aria-hidden="true" />
          </button>

          <div
            role="tablist"
            aria-label="Project screenshots"
            className="absolute bottom-3 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2 bg-[#171717]/65 backdrop-blur-xs px-2.5 py-1.5 rounded-[2px] border border-[#2A2A2A]/80"
          >
            {slides.map((_, idx) => {
              const active = idx === activeIndex;
              return (
                <button
                  key={idx}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  aria-label={`Show slide ${idx + 1} of ${slides.length}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    setIndex(idx);
                  }}
                  className={`h-1.5 rounded-[1px] transition-all duration-300 cursor-pointer ${
                    active
                      ? 'w-6 bg-[#F5F5F4]'
                      : 'w-2.5 bg-[#A3A3A3]/55 hover:bg-[#D4D4D4]'
                  }`}
                />
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
