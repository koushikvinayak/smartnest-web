import React, { useEffect, useRef, useState } from 'react';

type IntroPhase = 'initial' | 'reveal' | 'split' | 'expand' | 'dock' | 'handoff' | 'done';

interface OpeningSequenceProps {
  logoSrc: string;
  onDock?: () => void;
  onComplete?: () => void;
}

interface DockTarget {
  dx: number;
  dy: number;
  scale: number;
}

const USE_IS_MOBILE_QUERY = '(max-width: 639px)';

export const OpeningSequence: React.FC<OpeningSequenceProps> = ({
  logoSrc,
  onDock,
  onComplete,
}) => {
  const [phase, setPhase] = useState<IntroPhase>('initial');
  const [dockTarget, setDockTarget] = useState<DockTarget | null>(null);
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' && window.matchMedia
      ? window.matchMedia(USE_IS_MOBILE_QUERY).matches
      : false
  );

  const onDockRef = useRef(onDock);
  onDockRef.current = onDock;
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

  // Size logo so it fits comfortably between horizontal SMART and NEST on both desktop and mobile
  const getBaseSize = () => {
    if (typeof window === 'undefined') return isMobile ? 140 : 240;
    if (window.matchMedia?.(USE_IS_MOBILE_QUERY).matches) {
      return Math.min(152, Math.round(window.innerWidth * 0.36));
    }
    return Math.min(256, Math.round(Math.min(window.innerWidth * 0.22, window.innerHeight * 0.3)));
  };

  const baseSize = getBaseSize();
  // Exact outer radius of the circular SmartNest logo so the opening circle matches it 1:1
  const portalRadius = baseSize / 2;

  const measureDockTarget = (currentBaseSize: number): DockTarget => {
    const targetEl = document.getElementById('header-brand-logo');
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    if (!targetEl) {
      return { dx: -vw * 0.38, dy: -vh * 0.44, scale: 40 / currentBaseSize };
    }
    const rect = targetEl.getBoundingClientRect();
    const targetCenterX = rect.left + rect.width / 2;
    const targetCenterY = rect.top + rect.height / 2;
    return {
      dx: targetCenterX - vw / 2,
      dy: targetCenterY - vh / 2,
      scale: rect.width / currentBaseSize,
    };
  };

  useEffect(() => {
    let cancelled = false;
    const timers: number[] = [];
    let raf2 = 0;

    // Pre-decode emblem logo so the circular reveal and dock glide stay smooth
    const preloader = new Image();
    preloader.src = logoSrc;
    preloader.decode?.().catch(() => {});

    // Double rAF guarantees initial masked state paints before animating up
    const raf1 = window.requestAnimationFrame(() => {
      raf2 = window.requestAnimationFrame(() => {
        if (!cancelled) setPhase('reveal');
      });
    });

    // Calm, unhurried horizontal wordmark + exact-logo circle reveal (~6.55s total):
    // 0.00–1.45s: horizontal "SMART  NEST" glides smoothly up on warm-sand backdrop
    // 1.45–3.35s: circle expands automatically from center to the exact logo size while words part horizontally
    // 3.35–4.85s: circle opens across the full viewport & words fade off while logo zooms forward
    // 4.85–6.30s: backdrop fades revealing homepage while logo glides into left side of SMARTNEST™
    // 6.30–6.55s: seamless cross-fade handoff to the live header logo
    // Faster mobile intro (~3.4s) so phone visitors reach interactive content quickly; full calm cadence on desktop
    const mobileFast =
      typeof window !== 'undefined' &&
      window.matchMedia?.(USE_IS_MOBILE_QUERY).matches;
    const tSplit = mobileFast ? 700 : 1450;
    const tExpand = mobileFast ? 1650 : 3350;
    const tDock = mobileFast ? 2450 : 4850;
    const tHandoff = mobileFast ? 3200 : 6300;
    const tDone = mobileFast ? 3420 : 6560;

    timers.push(window.setTimeout(() => setPhase('split'), tSplit));
    timers.push(window.setTimeout(() => setPhase('expand'), tExpand));
    timers.push(
      window.setTimeout(() => {
        if (cancelled) return;
        const sizeNow = getBaseSize();
        setDockTarget(measureDockTarget(sizeNow));
        setPhase('dock');
      }, tDock)
    );
    timers.push(
      window.setTimeout(() => {
        if (cancelled) return;
        onDockRef.current?.();
        setPhase('handoff');
      }, tHandoff)
    );
    timers.push(
      window.setTimeout(() => {
        if (cancelled) return;
        setPhase('done');
        onCompleteRef.current?.();
      }, tDone)
    );

    return () => {
      cancelled = true;
      window.cancelAnimationFrame(raf1);
      if (raf2) window.cancelAnimationFrame(raf2);
      timers.forEach((id) => window.clearTimeout(id));
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [logoSrc]);

  if (phase === 'done') return null;

  const isClosed = phase === 'initial' || phase === 'reveal';
  const isSplit = phase === 'split';
  const isDocking = phase === 'dock' || phase === 'handoff';

  // Circle expands automatically from 0px between SMART and NEST to the exact outer size of the logo
  const portalClipPath = isClosed
    ? 'circle(0px at 50% 50%)'
    : isSplit
      ? `circle(${portalRadius}px at 50% 50%)`
      : 'circle(85vmax at 50% 50%)';

  const portalClipTransition = isSplit
    ? 'clip-path 1700ms cubic-bezier(0.65, 0, 0.35, 1)'
    : 'clip-path 1450ms cubic-bezier(0.65, 0, 0.35, 1)';

  const sandOpacity = isDocking ? 0 : 1;
  const ivoryOpacity = isDocking ? 0 : 1;

  // Circular SmartNest logo scales naturally inside the exact-size circle -> zooms -> docks into header
  let logoTransform = 'translate3d(-50%, -50%, 0) scale3d(1, 1, 1)';
  let logoOpacity = 1;
  let logoTransition = 'transform 1600ms cubic-bezier(0.22, 1, 0.36, 1)';

  if (phase === 'expand') {
    logoTransform = 'translate3d(-50%, -50%, 0) scale3d(1.24, 1.24, 1)';
    logoTransition = 'transform 1450ms cubic-bezier(0.22, 1, 0.36, 1)';
  } else if (phase === 'dock') {
    const t = dockTarget ?? { dx: 0, dy: 0, scale: 40 / baseSize };
    logoTransform = `translate3d(calc(-50% + ${t.dx}px), calc(-50% + ${t.dy}px), 0) scale3d(${t.scale}, ${t.scale}, 1)`;
    logoTransition = 'transform 1400ms cubic-bezier(0.65, 0, 0.35, 1)';
  } else if (phase === 'handoff') {
    const t = dockTarget ?? { dx: 0, dy: 0, scale: 40 / baseSize };
    logoTransform = `translate3d(calc(-50% + ${t.dx}px), calc(-50% + ${t.dy}px), 0) scale3d(${t.scale}, ${t.scale}, 1)`;
    logoOpacity = 0;
    logoTransition = 'opacity 220ms ease';
  }

  // Horizontal side-by-side layout on exact center baseline (-50%)
  const closedGapHalf = isMobile ? 5 : 10;
  const splitGap = isMobile ? 14 : 32;
  const wordSplitOffset = portalRadius + splitGap;

  // "SMART" sits horizontally on the left -> glides left as the circular logo opens between the words
  const leftWordTransform = isClosed
    ? `translate3d(calc(-100% - ${closedGapHalf}px), -50%, 0)`
    : isSplit
      ? `translate3d(calc(-100% - ${wordSplitOffset}px), -50%, 0)`
      : 'translate3d(calc(-100% - 56vw), -50%, 0)';

  // "NEST" sits horizontally on the right -> glides right as the circular logo opens between the words
  const rightWordTransform = isClosed
    ? `translate3d(${closedGapHalf}px, -50%, 0)`
    : isSplit
      ? `translate3d(${wordSplitOffset}px, -50%, 0)`
      : 'translate3d(56vw, -50%, 0)';

  const wordsOpacity = phase === 'expand' || isDocking ? 0 : 1;
  const wordTransition = isSplit
    ? 'transform 1700ms cubic-bezier(0.65, 0, 0.35, 1), opacity 600ms ease'
    : 'transform 1400ms cubic-bezier(0.65, 0, 0.35, 1), opacity 650ms cubic-bezier(0.22, 1, 0.36, 1)';

  const revealInnerStyle = (delayMs: number): React.CSSProperties => ({
    transform:
      phase === 'initial' ? 'translate3d(0, 112%, 0)' : 'translate3d(0, 0%, 0)',
    transition: `transform 1150ms cubic-bezier(0.22, 1, 0.36, 1) ${delayMs}ms`,
    willChange: 'transform',
  });

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[100] overflow-hidden"
    >
      {/* Soft Blue opening canvas behind the expanding circle */}
      <div
        className="fixed inset-0 z-0 bg-[#eaf4f4]"
        style={{
          opacity: sandOpacity,
          transition: 'opacity 950ms cubic-bezier(0.22, 1, 0.36, 1)',
          willChange: 'opacity',
        }}
      />

      {/* Automatically expanding circular portal matching the exact size of the logo */}
      <div
        className="fixed inset-0 z-10 overflow-hidden"
        style={{
          clipPath: portalClipPath,
          transition: portalClipTransition,
          willChange: 'clip-path',
        }}
      >
        {/* Pure White surface revealed when the circle expands past the logo */}
        <div
          className="fixed inset-0 bg-[#ffffff]"
          style={{
            opacity: ivoryOpacity,
            transition: 'opacity 1250ms cubic-bezier(0.22, 1, 0.36, 1)',
            willChange: 'opacity',
          }}
        />

        {/* Circular SmartNest emblem logo — exact fit inside the portal circle -> zooms -> docks into header */}
        <img
          src={logoSrc}
          alt=""
          width={baseSize}
          height={baseSize}
          decoding="async"
          fetchPriority="high"
          className="fixed top-1/2 left-1/2 rounded-full object-contain"
          style={{
            width: `${baseSize}px`,
            height: `${baseSize}px`,
            transform: logoTransform,
            opacity: logoOpacity,
            transition: logoTransition,
            filter:
              phase === 'expand' && !isMobile
                ? 'drop-shadow(0 22px 44px rgba(16, 24, 32, 0.24))'
                : 'none',
            willChange: 'transform, opacity',
            transformOrigin: 'center center',
          }}
        />
      </div>

      {/* Horizontal left serif word ("SMART") */}
      <div
        className="fixed top-1/2 left-1/2 z-20 select-none whitespace-nowrap font-display font-medium uppercase leading-[0.9] tracking-[0.04em] text-[#102a43]"
        style={{
          fontSize: isMobile ? '1.25rem' : 'clamp(2rem, 3.8vw, 3.4rem)',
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

      {/* Horizontal right serif word ("NEST") */}
      <div
        className="fixed top-1/2 left-1/2 z-20 select-none whitespace-nowrap font-display font-medium uppercase leading-[0.9] tracking-[0.04em] text-[#102a43]"
        style={{
          fontSize: isMobile ? '1.25rem' : 'clamp(2rem, 3.8vw, 3.4rem)',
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
