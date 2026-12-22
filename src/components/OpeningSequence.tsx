import React, { useEffect, useRef, useState } from 'react';

type IntroPhase = 'initial' | 'reveal' | 'split' | 'expand' | 'fade' | 'done';

interface OpeningSequenceProps {
  heroImage: string;
  onComplete?: () => void;
}

const USE_IS_MOBILE_QUERY = '(max-width: 639px)';

export const OpeningSequence: React.FC<OpeningSequenceProps> = ({
  heroImage,
  onComplete,
}) => {
  const [phase, setPhase] = useState<IntroPhase>('initial');
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' && window.matchMedia
      ? window.matchMedia(USE_IS_MOBILE_QUERY).matches
      : false
  );
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  useEffect(() => {
    const mq = window.matchMedia?.(USE_IS_MOBILE_QUERY);
    if (!mq) return;
    const onChange = (e: MediaQueryListEvent) => setIsMobile(e.matches);
    setIsMobile(mq.matches);
    mq.addEventListener?.('change', onChange);
    return () => mq.removeEventListener?.('change', onChange);
  }, []);

  useEffect(() => {
    let cancelled = false;
    const timers: number[] = [];
    let raf2 = 0;

    // Pre-decode hero photo so the portal reveal never drops frames
    const preloader = new Image();
    preloader.src = heroImage;
    preloader.decode?.().catch(() => {});

    // Double rAF guarantees the masked initial state paints before animating up
    const raf1 = window.requestAnimationFrame(() => {
      raf2 = window.requestAnimationFrame(() => {
        if (!cancelled) setPhase('reveal');
      });
    });

    // Unhurried, velvety pacing (~4.8s total):
    // 0.00–1.25s: stacked serif wordmark glides up smoothly from masks
    // 1.25–2.55s: warm-sand shutters glide apart revealing the framed villa
    // 2.75–3.90s: brief refined hold, then full-viewport expansion
    // 3.85–4.75s: long smooth cross-fade into the live SmartNest homepage
    timers.push(window.setTimeout(() => setPhase('split'), 1250));
    timers.push(window.setTimeout(() => setPhase('expand'), 2750));
    timers.push(window.setTimeout(() => setPhase('fade'), 3850));
    timers.push(
      window.setTimeout(() => {
        setPhase('done');
        onCompleteRef.current?.();
      }, 4800)
    );

    return () => {
      cancelled = true;
      window.cancelAnimationFrame(raf1);
      if (raf2) window.cancelAnimationFrame(raf2);
      timers.forEach((id) => window.clearTimeout(id));
    };
  }, [heroImage]);

  if (phase === 'done') return null;

  // Shutter offsets using pure GPU translate3d() — zero clip-path repaints!
  const halfOpenX = isMobile ? '23vw' : '14vw';
  const halfOpenY = isMobile ? '11vh' : '17vh';

  const isClosed = phase === 'initial' || phase === 'reveal';
  const isSplit = phase === 'split';

  const shutterTransition = isSplit
    ? 'transform 1250ms cubic-bezier(0.65, 0, 0.35, 1)'
    : 'transform 1150ms cubic-bezier(0.65, 0, 0.35, 1)';

  const topTransform = isClosed
    ? 'translate3d(0, 0, 0)'
    : isSplit
      ? `translate3d(0, -${halfOpenY}, 0)`
      : 'translate3d(0, -52vh, 0)';

  const bottomTransform = isClosed
    ? 'translate3d(0, 0, 0)'
    : isSplit
      ? `translate3d(0, ${halfOpenY}, 0)`
      : 'translate3d(0, 52vh, 0)';

  const leftTransform = isClosed
    ? 'translate3d(0, 0, 0)'
    : isSplit
      ? `translate3d(-${halfOpenX}, 0, 0)`
      : 'translate3d(-52vw, 0, 0)';

  const rightTransform = isClosed
    ? 'translate3d(0, 0, 0)'
    : isSplit
      ? `translate3d(${halfOpenX}, 0, 0)`
      : 'translate3d(52vw, 0, 0)';

  const photoScale = isClosed ? 1.12 : isSplit ? 1.05 : 1;

  // Left word ("SMART") anchored at top-1/2 left-1/2; glides to upper-left of window
  const leftWordTransform = isClosed
    ? 'translate3d(-50%, calc(-50% - 0.5em), 0)'
    : isSplit
      ? isMobile
        ? 'translate3d(calc(-100% - 23vw - 10px), calc(-50% - 0.34em), 0)'
        : 'translate3d(calc(-100% - 14vw - 24px), calc(-50% - 0.28em), 0)'
      : 'translate3d(calc(-100% - 56vw), calc(-50% - 0.28em), 0)';

  // Right word ("NEST") anchored at top-1/2 left-1/2; glides to lower-right of window
  const rightWordTransform = isClosed
    ? 'translate3d(-50%, calc(-50% + 0.5em), 0)'
    : isSplit
      ? isMobile
        ? 'translate3d(calc(23vw + 10px), calc(-50% + 0.34em), 0)'
        : 'translate3d(calc(14vw + 24px), calc(-50% + 0.28em), 0)'
      : 'translate3d(56vw, calc(-50% + 0.28em), 0)';

  const wordsOpacity = phase === 'expand' || phase === 'fade' ? 0 : 1;
  const wordTransition = isSplit
    ? 'transform 1250ms cubic-bezier(0.65, 0, 0.35, 1), opacity 500ms ease'
    : 'transform 1050ms cubic-bezier(0.65, 0, 0.35, 1), opacity 600ms cubic-bezier(0.22, 1, 0.36, 1)';

  const revealInnerStyle = (delayMs: number): React.CSSProperties => ({
    transform:
      phase === 'initial' ? 'translate3d(0, 112%, 0)' : 'translate3d(0, 0%, 0)',
    transition: `transform 920ms cubic-bezier(0.22, 1, 0.36, 1) ${delayMs}ms`,
    willChange: 'transform',
  });

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[100] overflow-hidden"
      style={{
        opacity: phase === 'fade' ? 0 : 1,
        transition: 'opacity 900ms cubic-bezier(0.22, 1, 0.36, 1)',
        willChange: 'opacity',
      }}
    >
      {/* Full-screen hero photograph on its own GPU layer (never re-clipped) */}
      <div className="fixed inset-0 bg-[#24221f]">
        <img
          src={heroImage}
          alt=""
          decoding="async"
          fetchPriority="high"
          className="h-full w-full object-cover object-center"
          style={{
            transform: `scale3d(${photoScale}, ${photoScale}, 1)`,
            transition: 'transform 1400ms cubic-bezier(0.22, 1, 0.36, 1)',
            willChange: 'transform',
          }}
        />
      </div>

      {/* Four pure-GPU warm-sand shutters (+2px overlap prevents hairline seams) */}
      <div
        className="fixed inset-x-0 top-0 z-10 h-[calc(50%+2px)] bg-[#dfd7c9]"
        style={{
          transform: topTransform,
          transition: shutterTransition,
          willChange: 'transform',
        }}
      />
      <div
        className="fixed inset-x-0 bottom-0 z-10 h-[calc(50%+2px)] bg-[#dfd7c9]"
        style={{
          transform: bottomTransform,
          transition: shutterTransition,
          willChange: 'transform',
        }}
      />
      <div
        className="fixed inset-y-0 left-0 z-10 w-[calc(50%+2px)] bg-[#dfd7c9]"
        style={{
          transform: leftTransform,
          transition: shutterTransition,
          willChange: 'transform',
        }}
      />
      <div
        className="fixed inset-y-0 right-0 z-10 w-[calc(50%+2px)] bg-[#dfd7c9]"
        style={{
          transform: rightTransform,
          transition: shutterTransition,
          willChange: 'transform',
        }}
      />

      {/* Upper-left split serif word */}
      <div
        className="fixed top-1/2 left-1/2 z-20 select-none font-display font-medium uppercase leading-[0.9] tracking-[0.04em] text-[#1a1816]"
        style={{
          fontSize: isMobile ? '1.35rem' : 'clamp(2rem, 3.8vw, 3.4rem)',
          transform: leftWordTransform,
          opacity: wordsOpacity,
          transition: wordTransition,
          willChange: 'transform, opacity',
        }}
      >
        <span className="block overflow-hidden">
          <span className="block" style={revealInnerStyle(0)}>
            SMART
          </span>
        </span>
      </div>

      {/* Lower-right split serif word */}
      <div
        className="fixed top-1/2 left-1/2 z-20 select-none font-display font-medium uppercase leading-[0.9] tracking-[0.04em] text-[#1a1816]"
        style={{
          fontSize: isMobile ? '1.35rem' : 'clamp(2rem, 3.8vw, 3.4rem)',
          transform: rightWordTransform,
          opacity: wordsOpacity,
          transition: wordTransition,
          willChange: 'transform, opacity',
        }}
      >
        <span className="block overflow-hidden">
          <span className="block" style={revealInnerStyle(140)}>
            NEST
          </span>
        </span>
      </div>
    </div>
  );
};
