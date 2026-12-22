import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Pause, Play } from 'lucide-react';
import { TESTIMONIALS } from '../data/smartnestData';

const DURATION_MS = 7000;

export const TestimonialCarousel: React.FC = () => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [userStopped, setUserStopped] = useState(false);
  const [manualPlay, setManualPlay] = useState(false);
  const [isInView, setIsInView] = useState(false);
  const [isTabHidden, setIsTabHidden] = useState(
    typeof document !== 'undefined' ? document.hidden : false
  );
  const [reducedMotion, setReducedMotion] = useState(() =>
    typeof window !== 'undefined' && window.matchMedia
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false
  );

  const elapsedRef = useRef(0);
  const lastTickRef = useRef<number | null>(null);
  const barRef = useRef<HTMLSpanElement | null>(null);

  const current = TESTIMONIALS[activeIndex];

  // Respect prefers-reduced-motion
  useEffect(() => {
    if (!window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const handler = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  // Track tab visibility
  useEffect(() => {
    const onVisibility = () => setIsTabHidden(document.hidden);
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, []);

  // Start autoplay when section is ~50% visible in viewport
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        setIsInView(entries[0]?.isIntersecting ?? false);
      },
      { threshold: 0.5 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const canPlay = !userStopped && (!reducedMotion || manualPlay);
  const isPlaying = canPlay && isInView && !isTabHidden;

  // 7-second GPU-only scaleX fill loop; zero React re-renders per frame
  useEffect(() => {
    const syncBar = () => {
      if (!barRef.current) return;
      const ratio = Math.min(1, Math.max(0, elapsedRef.current / DURATION_MS));
      barRef.current.style.transform = `scaleX(${ratio})`;
    };

    syncBar();

    if (!isPlaying) {
      lastTickRef.current = null;
      return;
    }

    let rafId = 0;
    const step = (now: number) => {
      if (lastTickRef.current === null) {
        lastTickRef.current = now;
      }
      const delta = now - lastTickRef.current;
      lastTickRef.current = now;

      elapsedRef.current += delta;
      syncBar();

      if (elapsedRef.current >= DURATION_MS) {
        elapsedRef.current = 0;
        lastTickRef.current = null;
        syncBar();
        setActiveIndex((prev) => (prev + 1) % TESTIMONIALS.length);
        return;
      }

      rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [isPlaying, activeIndex]);

  const resetTimer = () => {
    elapsedRef.current = 0;
    lastTickRef.current = null;
    if (barRef.current) {
      barRef.current.style.transform = 'scaleX(0)';
    }
  };

  const showPrev = () => {
    resetTimer();
    setUserStopped(true);
    setActiveIndex(
      (prev) => (prev - 1 + TESTIMONIALS.length) % TESTIMONIALS.length
    );
  };

  const showNext = () => {
    resetTimer();
    setUserStopped(false);
    setManualPlay(true);
    setActiveIndex((prev) => (prev + 1) % TESTIMONIALS.length);
  };

  const jumpTo = (idx: number) => {
    resetTimer();
    setUserStopped(false);
    setManualPlay(true);
    setActiveIndex(idx);
  };

  const togglePlayPause = () => {
    if (isPlaying) {
      lastTickRef.current = null;
      setUserStopped(true);
    } else {
      resetTimer();
      setUserStopped(false);
      setManualPlay(true);
    }
  };

  return (
    <div ref={containerRef}>
      <div className="mb-gutter-2xl flex flex-col justify-between gap-gutter-lg md:flex-row md:items-end">
        <div className="flex max-w-xl flex-col gap-gutter-sm">
          <span className="font-label text-label-eyebrow uppercase text-primary-text">
            CLIENT EXPERIENCES
          </span>
          <h2 className="text-balance font-display text-display-lg-mobile text-on-surface md:text-display-lg">
            Trusted by people who value intelligent living.
          </h2>
        </div>

        {/* Minimal Carousel Controls */}
        <div className="flex items-center gap-gutter-sm">
          <button
            type="button"
            onClick={showPrev}
            aria-label="Previous testimonial"
            className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-border-subtle bg-surface-white text-on-surface transition-colors duration-state-change ease-state-change hover:border-primary hover:text-primary-text focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"
          >
            <ArrowLeft className="h-[18px] w-[18px]" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={showNext}
            aria-label="Next testimonial"
            className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-border-subtle bg-surface-white text-on-surface transition-colors duration-state-change ease-state-change hover:border-primary hover:text-primary-text focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"
          >
            <ArrowRight className="h-[18px] w-[18px]" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Testimonial Card */}
      <div
        className="rounded-sm border border-border-subtle bg-surface-white p-gutter-xl md:p-gutter-2xl"
        onKeyDown={(e) => {
          if (e.key === 'ArrowLeft') showPrev();
          if (e.key === 'ArrowRight') showNext();
        }}
        tabIndex={0}
        role="region"
        aria-label="Client testimonials"
      >
        <div className="max-w-3xl">
          <span
            className="mb-gutter-sm block select-none font-display text-display-lg leading-none text-secondary"
            aria-hidden="true"
          >
            “
          </span>

          <blockquote
            key={current.id}
            className="flex min-h-[168px] flex-col justify-between gap-gutter-lg"
          >
            <p className="font-headline text-headline-md leading-relaxed text-on-surface">
              {current.quote}
            </p>
            <footer className="flex flex-wrap items-center gap-gutter-md border-t border-border-subtle pt-gutter-sm">
              <span className="font-body text-title-md text-on-surface">
                {current.author}
              </span>
              <span className="text-secondary" aria-hidden="true">
                —
              </span>
              <span className="font-body text-body-sm text-on-surface-muted">
                {current.location}
              </span>
            </footer>
          </blockquote>
        </div>

        {/* Slide Indicator Row */}
        <div className="mt-gutter-xl flex flex-wrap items-center justify-between gap-gutter-md">
          <div className="flex items-center gap-gutter-md">
            <button
              type="button"
              onClick={togglePlayPause}
              aria-label={isPlaying ? 'Pause testimonials' : 'Play testimonials'}
              className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full border border-border-subtle bg-surface-white text-on-surface transition-colors duration-state-change ease-state-change hover:border-primary hover:text-primary-text focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"
            >
              {isPlaying ? (
                <Pause className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
              ) : (
                <Play className="h-3.5 w-3.5 translate-x-[0.5px] fill-current" aria-hidden="true" />
              )}
            </button>

            <div
              className="flex items-center gap-gutter-sm"
              role="tablist"
              aria-label="Testimonial slides"
            >
              {TESTIMONIALS.map((item, idx) => {
                const selected = idx === activeIndex;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-label={`Show testimonial ${idx + 1} from ${item.author}`}
                    aria-selected={selected}
                    onClick={() => jumpTo(idx)}
                    className={`relative h-1.5 cursor-pointer overflow-hidden rounded-full transition-[width,background-color] duration-state-change ${
                      selected
                        ? 'w-14 bg-border-subtle'
                        : 'w-4 bg-border-subtle hover:bg-secondary'
                    }`}
                  >
                    {selected && (
                      <span
                        ref={barRef}
                        aria-hidden="true"
                        className="absolute inset-0 origin-left rounded-full bg-primary will-change-transform"
                        style={{
                          transform: `scaleX(${Math.min(1, Math.max(0, elapsedRef.current / DURATION_MS))})`,
                        }}
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
          <span className="font-label text-body-sm tabular-nums text-on-surface-muted">
            {activeIndex + 1} / {TESTIMONIALS.length}
          </span>
        </div>
      </div>
    </div>
  );
};
