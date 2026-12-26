import React, { useEffect, useRef } from 'react';
import { BellRing, ShieldAlert, ShieldCheck, ShieldOff, X } from 'lucide-react';

interface AjaxSpaceControlRemoteProps {
  armMode: 'disarmed' | 'home' | 'away';
  sirenActive: boolean;
  ledFlash: 'none' | 'green' | 'red';
  onArm: () => void;
  onNight: () => void;
  onDisarm: () => void;
  onPanic: () => void;
}

/**
 * Exact visual replica of the oval matte-white Ajax SpaceControl 4-button keyfob
 * (matching attached photo: recessed '+' cross groove, 4 quadrant zones, center LED, bottom loop).
 */
export const AjaxSpaceControlRemote: React.FC<AjaxSpaceControlRemoteProps> = ({
  armMode,
  sirenActive,
  ledFlash,
  onArm,
  onNight,
  onDisarm,
  onPanic,
}) => {
  const ledClass =
    ledFlash === 'red' || sirenActive
      ? 'bg-red-500 shadow-[0_0_12px_4px_rgba(239,68,68,0.85)]'
      : ledFlash === 'green'
        ? 'bg-emerald-400 shadow-[0_0_12px_4px_rgba(52,211,153,0.85)]'
        : armMode === 'away'
          ? 'bg-emerald-500/80 shadow-[0_0_8px_1px_rgba(16,185,129,0.55)]'
          : armMode === 'home'
            ? 'bg-amber-400/85 shadow-[0_0_8px_1px_rgba(251,191,36,0.5)]'
            : 'bg-[#bfc4c9]';

  return (
    <div className="flex flex-col items-center rounded-xl border border-border-subtle bg-[#f3f0ea] px-5 py-6 shadow-md">
      <div className="mb-3 text-center">
        <span className="font-label text-[10px] font-semibold uppercase tracking-[0.22em] text-on-surface-muted">
          Ajax SpaceControl
        </span>
        <p className="mt-0.5 font-body text-[11px] text-on-surface-muted">
          Press Arm to test intruder siren
        </p>
      </div>

      {/* Exact Matte-White Oval Keyfob Body */}
      <div
        role="group"
        aria-label="Ajax SpaceControl 4-button remote"
        className="relative flex h-[288px] w-[178px] flex-col items-center justify-between rounded-[92px] border border-[#d6d7da] px-3 pt-5 pb-4 [background:linear-gradient(148deg,#ffffff_0%,#f1f2f4_55%,#dfe2e6_100%)] [box-shadow:inset_0_3px_5px_rgba(255,255,255,0.95),inset_0_-10px_18px_rgba(130,138,148,0.32),0_20px_34px_rgba(24,22,20,0.22),0_4px_8px_rgba(0,0,0,0.08)]"
      >
        {/* Inner '+' Cross Button Surface */}
        <div className="relative mt-2 h-[196px] w-[144px]">
          {/* Recessed '+' cross divider groove matching exact SpaceControl hardware */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-2 bottom-2 w-[7px] -translate-x-1/2 rounded-full bg-[#c9cdd2] [box-shadow:inset_0_1px_3px_rgba(0,0,0,0.35),1px_0_0_rgba(255,255,255,0.8)]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-1 right-1 h-[7px] -translate-y-1/2 rounded-full bg-[#c9cdd2] [box-shadow:inset_0_1px_3px_rgba(0,0,0,0.35),0_1px_0_rgba(255,255,255,0.8)]"
          />

          {/* Center Status LED Ring */}
          <span
            aria-hidden="true"
            className={`pointer-events-none absolute left-1/2 top-1/2 z-10 h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[#e9ebee] transition-all duration-150 ${ledClass}`}
          />

          {/* TOP: Arm (Solid Circle / Closed Lock) */}
          <button
            type="button"
            onClick={onArm}
            aria-label="Arm Ajax system"
            title="Arm system (starts intruder test)"
            className={`group absolute left-1/2 top-1 z-20 flex h-[62px] w-[76px] -translate-x-1/2 cursor-pointer flex-col items-center justify-center gap-0.5 rounded-t-[44px] rounded-b-[14px] transition-all hover:bg-black/[0.04] active:scale-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-500 ${
              armMode === 'away' ? 'text-emerald-700' : 'text-[#5b626b]'
            }`}
          >
            <span className="h-3.5 w-3.5 rounded-full bg-current shadow-inner transition-transform group-hover:scale-110" />
            <span className="font-label text-[9px] font-bold uppercase tracking-wider">Arm</span>
          </button>

          {/* LEFT: Night Mode (Concentric Circle) */}
          <button
            type="button"
            onClick={onNight}
            aria-label="Night Mode arming"
            title="Night Mode (arms door & tests intruder)"
            className={`group absolute left-0 top-1/2 z-20 flex h-[68px] w-[54px] -translate-y-1/2 cursor-pointer flex-col items-center justify-center gap-0.5 rounded-l-[28px] rounded-r-[12px] transition-all hover:bg-black/[0.04] active:scale-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-amber-500 ${
              armMode === 'home' ? 'text-amber-600' : 'text-[#5b626b]'
            }`}
          >
            <span className="flex h-4 w-4 items-center justify-center rounded-full border-2 border-current">
              <span className="h-1.5 w-1.5 rounded-full bg-current" />
            </span>
            <span className="font-label text-[8px] font-bold uppercase tracking-wider">Night</span>
          </button>

          {/* RIGHT: Disarm (Open Circle) */}
          <button
            type="button"
            onClick={onDisarm}
            aria-label="Disarm Ajax system and silence siren"
            title="Disarm & silence siren"
            className={`group absolute right-0 top-1/2 z-20 flex h-[68px] w-[54px] -translate-y-1/2 cursor-pointer flex-col items-center justify-center gap-0.5 rounded-r-[28px] rounded-l-[12px] transition-all hover:bg-black/[0.04] active:scale-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-slate-600 ${
              armMode === 'disarmed' && !sirenActive ? 'text-[#1e293b]' : 'text-[#5b626b]'
            }`}
          >
            <span className="h-4 w-4 rounded-full border-2 border-current transition-transform group-hover:scale-110" />
            <span className="font-label text-[8px] font-bold uppercase tracking-wider">Disarm</span>
          </button>

          {/* BOTTOM: Panic (!) */}
          <button
            type="button"
            onClick={onPanic}
            aria-label="Trigger panic siren alarm"
            title="Panic siren alarm"
            className={`group absolute bottom-1 left-1/2 z-20 flex h-[62px] w-[76px] -translate-x-1/2 cursor-pointer flex-col items-center justify-center gap-0.5 rounded-b-[44px] rounded-t-[14px] transition-all hover:bg-red-500/10 active:scale-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-red-500 ${
              sirenActive ? 'text-red-600' : 'text-[#5b626b]'
            }`}
          >
            <span className="font-headline text-lg font-extrabold leading-none">!</span>
            <span className="font-label text-[9px] font-bold uppercase tracking-wider">Panic</span>
          </button>
        </div>

        {/* Bottom Keyring Hole */}
        <div
          aria-hidden="true"
          className="h-[18px] w-[30px] rounded-full border border-[#c6cbd0] bg-[#dedbd5] [box-shadow:inset_0_3px_5px_rgba(0,0,0,0.32),0_1px_0_rgba(255,255,255,0.9)]"
        />
      </div>

      {/* Quick status legend under remote */}
      <div className="mt-4 flex w-full items-center justify-between gap-2 rounded-sm border border-border-subtle bg-white px-3 py-2 text-[11px]">
        <span className="inline-flex items-center gap-1.5 font-label uppercase tracking-wider text-on-surface">
          {sirenActive ? (
            <ShieldAlert className="h-3.5 w-3.5 animate-pulse text-red-600" />
          ) : armMode === 'disarmed' ? (
            <ShieldOff className="h-3.5 w-3.5 text-on-surface-muted" />
          ) : (
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
          )}
          {sirenActive
            ? 'Siren Active'
            : armMode === 'away'
              ? 'Armed · Away'
              : armMode === 'home'
                ? 'Night Mode'
                : 'Disarmed'}
        </span>
        {sirenActive && (
          <button
            type="button"
            onClick={onDisarm}
            className="cursor-pointer rounded-sm bg-red-600 px-2 py-0.5 font-label text-[10px] font-semibold text-white hover:bg-red-700"
          >
            Silence
          </button>
        )}
      </div>
    </div>
  );
};

interface AjaxMobileNotificationPopupProps {
  visible: boolean;
  triggerType: 'intruder' | 'panic';
  onDisarm: () => void;
  onDismiss: () => void;
}

/**
 * Floating mobile push notification replicating the real Ajax Security System
 * Critical Alert format: Space/Hub Name -> "Alarm: Front Door" -> Room & Timestamp.
 */
export const AjaxMobileNotificationPopup: React.FC<AjaxMobileNotificationPopupProps> = ({
  visible,
  triggerType,
  onDisarm,
  onDismiss,
}) => {
  if (!visible) return null;

  return (
    <div
      role="alert"
      aria-live="assertive"
      className="fixed bottom-4 right-4 z-[130] w-[calc(100vw-32px)] max-w-[356px] animate-[sn-slide-up_0.35s_cubic-bezier(0.22,1,0.36,1)]"
    >
      <style>{`
        @keyframes sn-slide-up {
          0% { transform: translateY(28px) scale(0.96); opacity: 0; }
          100% { transform: translateY(0) scale(1); opacity: 1; }
        }
      `}</style>

      {/* Sleek iOS/Android phone bezel notification preview */}
      <div className="perf-blur-card overflow-hidden rounded-[22px] border border-red-500/50 bg-[#14161a]/96 p-4 text-white shadow-[0_24px_60px_rgba(0,0,0,0.58),0_0_24px_rgba(239,68,68,0.28)] backdrop-blur-md">
        {/* Top app bar mimicking Ajax Security System mobile notification */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="flex h-6 w-6 items-center justify-center rounded-[7px] bg-white text-[9px] font-black tracking-tighter text-[#111]">
              A
            </span>
            <span className="font-label text-[11px] font-semibold tracking-wide text-white/95">
              Ajax Security System
            </span>
            <span className="rounded-sm bg-red-500/20 px-1.5 py-0.5 font-label text-[9px] font-bold uppercase tracking-wider text-red-400">
              Critical Alert
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="font-body text-[10px] text-white/55">Just now</span>
            <button
              type="button"
              onClick={onDismiss}
              aria-label="Dismiss notification"
              className="cursor-pointer rounded-full p-1 text-white/55 transition-colors hover:bg-white/10 hover:text-white"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Official Ajax Push Alert Text Structure */}
        <div className="mt-3 flex items-start gap-3">
          <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-red-500/20 text-red-400">
            <BellRing className="h-5 w-5 animate-bounce" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="font-label text-[11px] font-semibold text-white/80">
              Home · Hub 2
            </p>
            <p className="mt-0.5 font-headline text-[16px] font-semibold leading-snug text-white">
              {triggerType === 'panic'
                ? 'Alarm: Panic button pressed'
                : 'Alarm: Front Door'}
            </p>
            <p className="mt-0.5 font-body text-[12px] text-white/75">
              {triggerType === 'panic'
                ? 'SpaceControl · Emergency · HomeSiren 105 dB active'
                : 'Opening detected · DoorProtect · Hallway'}
            </p>
            <p className="mt-1 font-label text-[10px] uppercase tracking-wider text-red-300">
              HomeSiren activated · 105 dB alert sounding
            </p>
          </div>
        </div>

        {/* Quick Mobile Action Row */}
        <div className="mt-3.5 grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={onDisarm}
            className="cursor-pointer rounded-lg bg-red-600 py-2 font-label text-[11px] font-semibold text-white transition-colors hover:bg-red-700"
          >
            Disarm &amp; Silence
          </button>
          <button
            type="button"
            onClick={onDismiss}
            className="cursor-pointer rounded-lg border border-white/20 bg-white/10 py-2 font-label text-[11px] font-medium text-white transition-colors hover:bg-white/15"
          >
            Keep Armed
          </button>
        </div>
      </div>
    </div>
  );
};

interface IntruderDoorAttemptProps {
  walkKey: number;
  onDoorAttempt: () => void;
}

/**
 * Articulated intruder figure approaching the villa front oak door
 * and attempting to force/open the handle, triggering DoorProtect + HomeSiren.
 */
export const IntruderDoorAttempt: React.FC<IntruderDoorAttemptProps> = ({
  walkKey,
  onDoorAttempt,
}) => {
  const rafRef = useRef<number | null>(null);
  const startRef = useRef<number>(0);
  const triggeredRef = useRef(false);
  const onDoorAttemptRef = useRef(onDoorAttempt);
  onDoorAttemptRef.current = onDoorAttempt;

  const shadowRef = useRef<SVGEllipseElement>(null);
  const personRef = useRef<SVGGElement>(null);
  const leftLegRef = useRef<SVGPathElement>(null);
  const rightLegRef = useRef<SVGPathElement>(null);
  const leftArmRef = useRef<SVGPathElement>(null);
  const rightArmRef = useRef<SVGPathElement>(null);
  const breachRingRef = useRef<SVGCircleElement>(null);
  const tagRef = useRef<SVGGElement>(null);
  const tagTextRef = useRef<SVGTextElement>(null);

  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    triggeredRef.current = false;
    startRef.current = performance.now();
    const walkDurationMs = 2900;
    let isVisible = true;
    let isTabVisible = !document.hidden;
    let disposed = false;

    const frame = (ts: number) => {
      rafRef.current = null;
      if (disposed || !isVisible || !isTabVisible) return;
      const elapsed = ts - startRef.current;
      const rawT = Math.min(1, elapsed / walkDurationMs);
      const easeT = 1 - Math.pow(1 - rawT, 2.2);
      const isWalking = rawT < 0.995;

      // Walks from foreground path right up to the front oak door handle
      const footX = 885 + (748 - 885) * easeT;
      const footY = 890 + (726 - 890) * easeT;
      const scale = 1.18 + (0.94 - 1.18) * easeT;

      const strideAmp = isWalking ? Math.sin((1 - rawT) * Math.PI * 0.5) : 0;
      const phase = (elapsed / 1000) * 7.2;
      const swing = Math.sin(phase) * strideAmp;
      const bob = isWalking ? Math.abs(Math.cos(phase)) * 4.5 * strideAmp : 0;

      // Once arrived, right arm repeatedly reaches forward trying to pry/open the door handle
      const reachShake = !isWalking ? Math.sin((elapsed - walkDurationMs) / 75) * 7 : 0;

      if (personRef.current) {
        personRef.current.setAttribute(
          'transform',
          `translate(${footX.toFixed(1)} ${(footY - bob).toFixed(1)}) scale(${scale.toFixed(3)})`
        );
      }
      if (shadowRef.current) {
        shadowRef.current.setAttribute('cx', footX.toFixed(1));
        shadowRef.current.setAttribute('cy', (footY + 2).toFixed(1));
        shadowRef.current.setAttribute('rx', (36 * scale).toFixed(1));
        shadowRef.current.setAttribute('ry', (8.5 * scale).toFixed(1));
      }

      const lFootY = -Math.max(0, swing) * 15;
      const rFootY = -Math.max(0, -swing) * 15;
      if (leftLegRef.current) {
        leftLegRef.current.setAttribute(
          'd',
          `M -15 -124 L ${(-11 - swing * 1.8).toFixed(1)} -64 L -12 ${lFootY.toFixed(1)} L -26 ${lFootY.toFixed(1)} L -28 -68 L -28 -124 Z`
        );
      }
      if (rightLegRef.current) {
        rightLegRef.current.setAttribute(
          'd',
          `M 15 -124 L ${(11 + swing * 1.8).toFixed(1)} -64 L 12 ${rFootY.toFixed(1)} L 26 ${rFootY.toFixed(1)} L 28 -68 L 28 -124 Z`
        );
      }
      if (leftArmRef.current) {
        const lArm = -swing * 10;
        leftArmRef.current.setAttribute(
          'd',
          `M -30 -208 Q ${(-43 + lArm * 0.45).toFixed(1)} -164 ${(-36 + lArm * 0.85).toFixed(1)} -120`
        );
      }
      if (rightArmRef.current) {
        if (!isWalking) {
          // Reaching out toward oak door handle trying to open it
          rightArmRef.current.setAttribute(
            'd',
            `M 26 -202 Q 56 ${(-196 + reachShake * 0.6).toFixed(1)} ${(72 + reachShake * 0.4).toFixed(1)} ${(-182 + reachShake).toFixed(1)}`
          );
        } else {
          const rArm = swing * 10;
          rightArmRef.current.setAttribute(
            'd',
            `M 30 -208 Q ${(43 + rArm * 0.45).toFixed(1)} -164 ${(36 + rArm * 0.85).toFixed(1)} -120`
          );
        }
      }

      // Red DoorProtect breach pulse on door frame once intruder attempts door
      if (breachRingRef.current) {
        if (!isWalking) {
          const pulse = ((elapsed - walkDurationMs) % 900) / 900;
          breachRingRef.current.setAttribute('r', (16 + pulse * 52).toFixed(1));
          breachRingRef.current.setAttribute('opacity', (1 - pulse).toFixed(2));
        } else {
          breachRingRef.current.setAttribute('opacity', '0');
        }
      }

      if (tagRef.current && tagTextRef.current) {
        tagRef.current.setAttribute(
          'transform',
          `translate(${(footX - 78).toFixed(1)} ${Math.max(24, footY - 295 * scale).toFixed(1)})`
        );
        tagTextRef.current.textContent = isWalking
          ? 'UNVERIFIED ENTRY APPROACH'
          : 'DOOR BREACH · SIREN ACTIVE';
      }

      if (!isWalking && !triggeredRef.current) {
        triggeredRef.current = true;
        onDoorAttemptRef.current();
      }

      rafRef.current = requestAnimationFrame(frame);
    };

    const resume = () => {
      if (disposed || !isVisible || !isTabVisible || rafRef.current !== null) return;
      rafRef.current = requestAnimationFrame(frame);
    };
    const visObs = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
        if (isVisible) resume();
        else if (rafRef.current !== null) {
          cancelAnimationFrame(rafRef.current);
          rafRef.current = null;
        }
      },
      { threshold: 0.02 }
    );
    visObs.observe(svg);
    const onVisibility = () => {
      isTabVisible = !document.hidden;
      if (isTabVisible) resume();
      else if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
    document.addEventListener('visibilitychange', onVisibility);

    resume();
    return () => {
      disposed = true;
      visObs.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, [walkKey]);

  return (
    <svg
      ref={svgRef}
      aria-hidden="true"
      viewBox="0 0 1600 900"
      className="pointer-events-none absolute inset-0 h-full w-full"
    >
      {/* DoorProtect breach pulse ring at door handle/jamb */}
      <circle
        ref={breachRingRef}
        cx="722"
        cy="548"
        r="20"
        fill="none"
        stroke="#ef4444"
        strokeWidth="5"
        opacity="0"
      />

      <ellipse ref={shadowRef} cx="885" cy="892" rx="40" ry="10" fill="rgba(10,8,6,0.62)" />

      {/* Intruder silhouette in dark hoodie */}
      <g ref={personRef} transform="translate(885 890) scale(1.18)">
        <path ref={leftLegRef} fill="#141619" d="M -15 -124 L -11 -64 L -12 0 L -26 0 L -28 -68 L -28 -124 Z" />
        <path ref={rightLegRef} fill="#141619" d="M 15 -124 L 11 -64 L 12 0 L 26 0 L 28 -68 L 28 -124 Z" />
        <path ref={leftArmRef} d="M -30 -208 Q -43 -164 -36 -120" fill="none" stroke="#1e2228" strokeWidth="15" strokeLinecap="round" />
        <path ref={rightArmRef} d="M 30 -208 Q 43 -164 36 -120" fill="none" stroke="#1e2228" strokeWidth="15" strokeLinecap="round" />
        <path d="M -32 -208 Q 0 -224 32 -208 L 36 -116 Q 0 -110 -36 -116 Z" fill="#1b1e23" />
        {/* Hooded head */}
        <path d="M -20 -230 Q -24 -274 0 -278 Q 24 -274 20 -230 Z" fill="#14171c" />
        <path d="M -16 -262 Q 0 -275 16 -262" fill="none" stroke="#ef4444" strokeOpacity="0.65" strokeWidth="2.5" />
      </g>

      {/* Alert Tag */}
      <g ref={tagRef}>
        <rect x="0" y="0" width="188" height="24" rx="3" fill="#dc2626" />
        <text
          ref={tagTextRef}
          x="9"
          y="15.5"
          fill="#ffffff"
          fontSize="10.5"
          fontWeight="700"
          fontFamily="Manrope, sans-serif"
          letterSpacing="0.06em"
        >
          UNVERIFIED ENTRY APPROACH
        </text>
      </g>
    </svg>
  );
};
