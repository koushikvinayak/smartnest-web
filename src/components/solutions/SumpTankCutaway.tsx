import React, { useEffect, useRef } from 'react';
import { getDevicePerfProfile } from '../../utils/deviceTier';

interface SumpTankCutawayProps {
  powerOn: boolean;
  overhead: number;
  sump: number;
  pumpRunning: boolean;
  dryRunFault: boolean;
  draining: boolean;
  refillingSump: boolean;
}

const OHT = { x: 118, y: 76, w: 332, h: 174 };
const SUMP = { x: 118, y: 394, w: 332, h: 186 };
const PUMP = { cx: 300, cy: 528 };
const BUBBLE_INDICES = [0, 1, 2, 3, 4, 5, 6, 7];

const OHT_PROBES = [
  { id: '100', pct: 95, x: 286, label: '100%' },
  { id: '75', pct: 75, x: 320, label: '75%' },
  { id: '50', pct: 50, x: 354, label: '50%' },
  { id: '25', pct: 25, x: 388, label: '25%' },
  { id: 'C', pct: 3, x: 422, label: 'C' },
];

const SUMP_PROBES = [
  { id: '100', pct: 90, x: 152, label: '100%' },
  { id: '75', pct: 75, x: 178, label: '75%' },
  { id: '50', pct: 50, x: 204, label: '50%' },
  { id: '25', pct: 20, x: 230, label: '25%' },
  { id: 'C', pct: 3, x: 256, label: 'C' },
];

export const SumpTankCutaway: React.FC<SumpTankCutawayProps> = ({
  powerOn,
  overhead,
  sump,
  pumpRunning,
  dryRunFault,
  draining,
  refillingSump,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const rafRef = useRef<number | null>(null);
  const wakeRef = useRef<(() => void) | null>(null);
  const impellerAngleRef = useRef(0);
  const impellerVelRef = useRef(0);
  const ohtWaveRef = useRef<SVGPathElement>(null);
  const ohtShimmerRef = useRef<SVGPathElement>(null);
  const sumpWaveRef = useRef<SVGPathElement>(null);
  const sumpShimmerRef = useRef<SVGPathElement>(null);
  const impellerRef = useRef<SVGGElement>(null);
  const splashRef = useRef<SVGGElement>(null);
  const splash1Ref = useRef<SVGEllipseElement>(null);
  const splash2Ref = useRef<SVGEllipseElement>(null);
  const bubbleRefs = useRef<(SVGCircleElement | null)[]>([]);

  const stateRef = useRef({ overhead, sump, pumpRunning, draining, refillingSump });
  stateRef.current = { overhead, sump, pumpRunning, draining, refillingSump };

  useEffect(() => {
    wakeRef.current?.();
  }, [overhead, sump, pumpRunning, draining, refillingSump]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const perf = getDevicePerfProfile();
    const idleFrameMs = perf.enableContinuousWaves ? 45 : 0; // ~22fps idle on capable devices; static when idle on low-tier
    const activeFrameMs = perf.tier === 'low' ? 33 : 0;
    let lastTs = performance.now();
    let lastDrawTs = 0;
    const t0 = lastTs;
    let isVisible = true;
    let isTabVisible = !document.hidden;
    let disposed = false;

    const drawFrame = (ts: number) => {
      const dt = Math.min(0.05, Math.max(0, (ts - lastTs) / 1000));
      lastTs = ts;
      lastDrawTs = ts;
      const elapsed = (ts - t0) / 1000;
      const st = stateRef.current;

      const ohtWaterH = (Math.max(0, Math.min(100, st.overhead)) / 100) * (OHT.h - 6);
      const ohtTopY = OHT.y + OHT.h - ohtWaterH;

      const sumpWaterH = (Math.max(0, Math.min(100, st.sump)) / 100) * (SUMP.h - 6);
      const sumpTopY = SUMP.y + SUMP.h - sumpWaterH;

      // Overhead tank meniscus wave
      const ohtAmp = st.pumpRunning ? 3.5 : st.draining ? 2.1 : perf.enableContinuousWaves ? 0.85 : 0;
      const ohtPts: string[] = [];
      for (let i = 0; i <= 20; i++) {
        const px = OHT.x + (i / 20) * OHT.w;
        const splash = st.pumpRunning
          ? Math.exp(-Math.pow((px - 190) / 36, 2)) * Math.sin(elapsed * 15 + i) * 4.2
          : 0;
        const py = ohtTopY + Math.sin(elapsed * 3.1 + i * 0.68) * ohtAmp + splash;
        ohtPts.push(`${i === 0 ? 'M' : 'L'} ${px.toFixed(1)} ${py.toFixed(1)}`);
      }
      if (ohtWaveRef.current) {
        ohtWaveRef.current.setAttribute(
          'd',
          `${ohtPts.join(' ')} L ${OHT.x + OHT.w} ${OHT.y + OHT.h} L ${OHT.x} ${OHT.y + OHT.h} Z`
        );
      }
      if (ohtShimmerRef.current) {
        ohtShimmerRef.current.setAttribute('d', ohtPts.join(' '));
      }

      // Splash ripples under inlet pour (zero innerHTML parsing)
      if (splashRef.current && splash1Ref.current && splash2Ref.current) {
        if (st.pumpRunning) {
          const r1 = 8 + ((elapsed * 30) % 28);
          const r2 = 8 + ((elapsed * 30 + 14) % 28);
          splashRef.current.setAttribute('opacity', '1');
          splash1Ref.current.setAttribute('cy', ohtTopY.toFixed(1));
          splash1Ref.current.setAttribute('rx', r1.toFixed(1));
          splash1Ref.current.setAttribute('stroke-opacity', (1 - (r1 - 8) / 28).toFixed(2));
          splash2Ref.current.setAttribute('cy', ohtTopY.toFixed(1));
          splash2Ref.current.setAttribute('rx', r2.toFixed(1));
          splash2Ref.current.setAttribute('stroke-opacity', (1 - (r2 - 8) / 28).toFixed(2));
        } else {
          splashRef.current.setAttribute('opacity', '0');
        }
      }

      // Underground sump meniscus wave
      const sumpAmp = st.pumpRunning || st.refillingSump ? 2.8 : perf.enableContinuousWaves ? 0.8 : 0;
      const sumpPts: string[] = [];
      for (let i = 0; i <= 20; i++) {
        const px = SUMP.x + (i / 20) * SUMP.w;
        const py = sumpTopY + Math.sin(elapsed * 2.8 + i * 0.65) * sumpAmp;
        sumpPts.push(`${i === 0 ? 'M' : 'L'} ${px.toFixed(1)} ${py.toFixed(1)}`);
      }
      if (sumpWaveRef.current) {
        sumpWaveRef.current.setAttribute(
          'd',
          `${sumpPts.join(' ')} L ${SUMP.x + SUMP.w} ${SUMP.y + SUMP.h} L ${SUMP.x} ${SUMP.y + SUMP.h} Z`
        );
      }
      if (sumpShimmerRef.current) {
        sumpShimmerRef.current.setAttribute('d', sumpPts.join(' '));
      }

      // Submersible pump impeller spin with smooth inertia
      const targetVel = st.pumpRunning ? 21 : 0;
      const accel = targetVel > impellerVelRef.current ? 4.4 : 1.5;
      impellerVelRef.current += (targetVel - impellerVelRef.current) * Math.min(1, dt * accel);
      if (targetVel === 0 && impellerVelRef.current < 0.05) impellerVelRef.current = 0;
      impellerAngleRef.current = (impellerAngleRef.current + impellerVelRef.current * dt) % (Math.PI * 2);
      if (impellerRef.current) {
        impellerRef.current.setAttribute(
          'transform',
          `rotate(${((impellerAngleRef.current * 180) / Math.PI).toFixed(1)} ${PUMP.cx} ${PUMP.cy})`
        );
      }

      // Rising micro-bubbles inside underground sump (pre-allocated SVG nodes)
      for (let b = 0; b < BUBBLE_INDICES.length; b++) {
        const dot = bubbleRefs.current[b];
        if (!dot) continue;
        if (st.pumpRunning) {
          const p = (elapsed * 1.4 + b * 0.125) % 1;
          const bx = PUMP.cx - 24 + Math.sin(elapsed * 5.2 + b * 2) * 18 + (b % 3) * 12;
          const by = Math.max(sumpTopY + 3, PUMP.cy - 12 - p * Math.max(14, PUMP.cy - sumpTopY - 8));
          if (by > sumpTopY) {
            dot.setAttribute('cx', bx.toFixed(1));
            dot.setAttribute('cy', by.toFixed(1));
            dot.setAttribute('opacity', ((1 - p) * 0.72).toFixed(2));
          } else {
            dot.setAttribute('opacity', '0');
          }
        } else {
          dot.setAttribute('opacity', '0');
        }
      }
    };

    const tick = (ts: number) => {
      rafRef.current = null;
      if (disposed || !isVisible || !isTabVisible) return;
      const st = stateRef.current;
      const isActive = st.pumpRunning || st.draining || st.refillingSump || impellerVelRef.current > 0.05;

      // On low-tier devices, render once and sleep when idle
      if (!isActive && !perf.enableContinuousWaves) {
        drawFrame(ts);
        return;
      }

      const minMs = isActive ? activeFrameMs : idleFrameMs;
      if (minMs > 0 && ts - lastDrawTs < minMs) {
        rafRef.current = requestAnimationFrame(tick);
        return;
      }

      drawFrame(ts);
      rafRef.current = requestAnimationFrame(tick);
    };

    const wake = () => {
      if (disposed || !isVisible || !isTabVisible || rafRef.current !== null) return;
      lastTs = performance.now();
      rafRef.current = requestAnimationFrame(tick);
    };
    wakeRef.current = wake;

    const visObs = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
        if (isVisible) wake();
        else if (rafRef.current !== null) {
          cancelAnimationFrame(rafRef.current);
          rafRef.current = null;
        }
      },
      { threshold: 0.02 }
    );
    visObs.observe(container);

    const onVisibilityChange = () => {
      isTabVisible = !document.hidden;
      if (isTabVisible) wake();
      else if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
    document.addEventListener('visibilitychange', onVisibilityChange);

    drawFrame(performance.now());
    wake();

    return () => {
      disposed = true;
      wakeRef.current = null;
      visObs.disconnect();
      document.removeEventListener('visibilitychange', onVisibilityChange);
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const ohtWaterH = (Math.max(0, Math.min(100, overhead)) / 100) * (OHT.h - 6);
  const ohtTopY = OHT.y + OHT.h - ohtWaterH;
  const sumpWaterH = (Math.max(0, Math.min(100, sump)) / 100) * (SUMP.h - 6);
  const sumpTopY = SUMP.y + SUMP.h - sumpWaterH;

  return (
    <div ref={containerRef} className="relative overflow-hidden rounded-sm border border-border-subtle bg-[#f3f0ea]">
      <svg
        viewBox="0 0 700 630"
        className="block h-auto w-full"
        role="img"
        aria-label="Live overhead water tank and underground sump cross-section wired to WLC-25 controller"
      >
        <defs>
          <linearGradient id="st-sky-bg" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#f6f4ef" />
            <stop offset="100%" stopColor="#ebe6dc" />
          </linearGradient>
          <linearGradient id="st-earth" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#8a725a" />
            <stop offset="30%" stopColor="#6c5642" />
            <stop offset="100%" stopColor="#46372a" />
          </linearGradient>
          <linearGradient id="st-oht-water" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#5ed5ff" />
            <stop offset="48%" stopColor="#0ea5e9" />
            <stop offset="100%" stopColor="#0369a1" />
          </linearGradient>
          <linearGradient id="st-sump-water" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={dryRunFault ? '#f87171' : '#38bdf8'} />
            <stop offset="52%" stopColor={dryRunFault ? '#b91c1c' : '#0d9488'} />
            <stop offset="100%" stopColor={dryRunFault ? '#7f1d1d' : '#0f766e'} />
          </linearGradient>
          <linearGradient id="st-pipe-steel" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#424a54" />
            <stop offset="40%" stopColor="#9aa7b4" />
            <stop offset="70%" stopColor="#d9e2ea" />
            <stop offset="100%" stopColor="#323840" />
          </linearGradient>
          <linearGradient id="st-brass" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#ebd197" />
            <stop offset="50%" stopColor="#b99658" />
            <stop offset="100%" stopColor="#70542c" />
          </linearGradient>
          <clipPath id="st-oht-clip">
            <rect x={OHT.x} y={OHT.y} width={OHT.w} height={OHT.h} rx="6" />
          </clipPath>
          <clipPath id="st-sump-clip">
            <rect x={SUMP.x} y={SUMP.y} width={SUMP.w} height={SUMP.h} rx="4" />
          </clipPath>
        </defs>

        {/* Above-ground architectural backdrop */}
        <rect x="0" y="0" width="700" height="352" fill="url(#st-sky-bg)" />

        {/* Subtle structural grid ticks */}
        {[80, 140, 200, 260, 320].map((gy) => (
          <line key={gy} x1="20" y1={gy} x2="680" y2={gy} stroke="rgba(36,34,31,0.045)" strokeWidth="1" />
        ))}

        {/* Ground level concrete paving slab */}
        <rect x="0" y="348" width="700" height="14" fill="#c7c1b6" stroke="#8f887b" strokeWidth="1" />
        <text x="20" y="341" fill="#5c564c" fontSize="9.5" fontWeight="700" fontFamily="Manrope, sans-serif" letterSpacing="0.14em">
          GROUND LEVEL
        </text>

        {/* Sub-surface earth cutaway */}
        <rect x="0" y="362" width="700" height="268" fill="url(#st-earth)" />
        {/* Subtle stone pebbles texture inside earth */}
        {[
          [42, 420, 6], [68, 496, 8], [32, 560, 5], [520, 412, 7],
          [568, 476, 6], [610, 550, 9], [542, 588, 5], [648, 428, 7],
        ].map(([px, py, pr], i) => (
          <ellipse key={i} cx={px} cy={py} rx={pr} ry={pr * 0.65} fill="rgba(255,244,230,0.09)" />
        ))}

        {/* Elevated concrete/steel stand legs supporting Overhead Tank */}
        <rect x="134" y="254" width="16" height="94" fill="#7c776f" stroke="#4f4a43" strokeWidth="1" />
        <rect x="418" y="254" width="16" height="94" fill="#7c776f" stroke="#4f4a43" strokeWidth="1" />
        <rect x="108" y="250" width="352" height="12" rx="2" fill="#9d978c" stroke="#5f5951" strokeWidth="1" />

        {/* ─── 1. OVERHEAD TANK (Top-Left) ─── */}
        <g>
          {/* Concrete tank outer shell */}
          <rect x={OHT.x - 8} y={OHT.y - 8} width={OHT.w + 16} height={OHT.h + 14} rx="8" fill="#dad5cb" stroke="#5a544c" strokeWidth="2.5" />
          {/* Top inspection lid */}
          <rect x="164" y="56" width="90" height="12" rx="2" fill="#8f897e" stroke="#4f4a43" strokeWidth="1.2" />

          <g clipPath="url(#st-oht-clip)">
            <rect x={OHT.x} y={OHT.y} width={OHT.w} height={OHT.h} fill="#1d2b3a" />

            {/* Subtle horizontal depth guide lines */}
            {[25, 50, 75, 95].map((pct) => {
              const ly = OHT.y + OHT.h - (pct / 100) * (OHT.h - 6);
              return (
                <line
                  key={pct}
                  x1={OHT.x}
                  y1={ly}
                  x2={OHT.x + OHT.w}
                  y2={ly}
                  stroke="rgba(255,255,255,0.14)"
                  strokeWidth="1"
                  strokeDasharray="4 4"
                />
              );
            })}

            {/* Live animated water fill */}
            <path ref={ohtWaveRef} fill="url(#st-oht-water)" />
            <path ref={ohtShimmerRef} fill="none" stroke="rgba(224,248,255,0.92)" strokeWidth="2.6" />

            {/* Pouring water stream from delivery riser gooseneck */}
            {pumpRunning && (
              <g>
                <rect x="184" y="88" width="12" height={Math.max(4, ohtTopY - 86)} rx="5" fill="rgba(186,230,253,0.92)" />
                <line
                  x1="190"
                  y1="88"
                  x2="190"
                  y2={Math.max(92, ohtTopY)}
                  stroke="#ffffff"
                  strokeWidth="2.8"
                  strokeDasharray="10 8"
                  style={{ animation: 'wlc-pour 0.3s linear infinite' }}
                />
              </g>
            )}
            <g ref={splashRef} opacity="0">
              <ellipse ref={splash1Ref} cx="190" cy={ohtTopY} rx="12" ry="3.2" fill="none" stroke="#e0f7ff" strokeWidth="1.8" />
              <ellipse ref={splash2Ref} cx="190" cy={ohtTopY} rx="22" ry="2.4" fill="none" stroke="#e0f7ff" strokeWidth="1.2" />
            </g>

            {/* SS 304 Conductive Overhead Probes */}
            {OHT_PROBES.map((pr) => {
              const wet = overhead >= pr.pct;
              const rodBottom = OHT.y + OHT.h - (pr.pct / 100) * (OHT.h - 8);
              return (
                <g key={pr.id}>
                  <line
                    x1={pr.x}
                    y1={OHT.y}
                    x2={pr.x}
                    y2={rodBottom}
                    stroke={powerOn && wet ? '#6ee7b7' : '#cbd5e1'}
                    strokeWidth="3.2"
                    strokeLinecap="round"
                  />
                  <circle
                    cx={pr.x}
                    cy={rodBottom}
                    r="4.5"
                    fill={powerOn && wet ? '#10b981' : '#64748b'}
                    stroke="#0f172a"
                    strokeWidth="1.2"
                  />
                  <rect x={pr.x - 14} y={OHT.y + 4} width="28" height="14" rx="2" fill="rgba(15,23,42,0.78)" />
                  <text
                    x={pr.x}
                    y={OHT.y + 13.5}
                    textAnchor="middle"
                    fill={powerOn && wet ? '#6ee7b7' : '#cbd5e1'}
                    fontSize="8"
                    fontWeight="700"
                    fontFamily="Manrope, sans-serif"
                  >
                    {pr.label}
                  </text>
                </g>
              );
            })}
          </g>

          {/* Overhead Tank crisp glass rim */}
          <rect x={OHT.x} y={OHT.y} width={OHT.w} height={OHT.h} rx="6" fill="none" stroke="rgba(255,255,255,0.72)" strokeWidth="2" />

          {/* Overhead Header Badge */}
          <rect x={OHT.x} y="30" width="214" height="24" rx="3" fill="#1e1c1a" />
          <text x={OHT.x + 12} y="46" fill="#f8f6f1" fontSize="10.5" fontWeight="700" fontFamily="Manrope, sans-serif" letterSpacing="0.08em">
            OVERHEAD TANK · {Math.round(overhead)}%
          </text>
        </g>

        {/* Gravity Supply Outlet Pipe (Draining House Use) */}
        <g>
          <path d="M 118 228 L 54 228 L 54 274" fill="none" stroke="#313740" strokeWidth="13" strokeLinejoin="round" />
          <path d="M 118 228 L 54 228 L 54 274" fill="none" stroke="url(#st-pipe-steel)" strokeWidth="8.5" strokeLinejoin="round" />
          <path
            d="M 118 228 L 54 228 L 54 274"
            fill="none"
            stroke={draining && overhead > 1 ? '#38bdf8' : 'rgba(186,230,253,0.18)'}
            strokeWidth="4.2"
            strokeDasharray="9 7"
            style={draining && overhead > 1 ? { animation: 'wlc-dash-down 0.42s linear infinite' } : undefined}
          />
          {draining && overhead > 1 && (
            <g>
              <rect x="49" y="274" width="10" height="44" rx="4" fill="rgba(56,189,248,0.85)" />
              <line
                x1="54"
                y1="274"
                x2="54"
                y2="318"
                stroke="#ffffff"
                strokeWidth="2.4"
                strokeDasharray="8 6"
                style={{ animation: 'wlc-pour 0.3s linear infinite' }}
              />
            </g>
          )}
          <rect x="14" y="196" width="84" height="22" rx="2.5" fill="rgba(26,24,22,0.88)" />
          <text x="56" y="210.5" textAnchor="middle" fill={draining ? '#7dd3fc' : '#e5e0d5'} fontSize="8.8" fontWeight="700" fontFamily="Manrope, sans-serif">
            {draining ? 'DRAINING OUT' : 'OUTLET TAP'}
          </text>
        </g>

        {/* ─── 2. UNDERGROUND SUMP TANK (Bottom-Left) ─── */}
        <g>
          {/* Concrete underground chamber walls */}
          <rect x={SUMP.x - 10} y={SUMP.y - 10} width={SUMP.w + 20} height={SUMP.h + 20} rx="5" fill="#7d786f" stroke="#2c2925" strokeWidth="2.5" />

          <g clipPath="url(#st-sump-clip)">
            <rect x={SUMP.x} y={SUMP.y} width={SUMP.w} height={SUMP.h} fill="#141e26" />

            {/* Threshold level guides */}
            {[20, 50, 75, 90].map((pct) => {
              const ly = SUMP.y + SUMP.h - (pct / 100) * (SUMP.h - 6);
              return (
                <line
                  key={pct}
                  x1={SUMP.x}
                  y1={ly}
                  x2={SUMP.x + SUMP.w}
                  y2={ly}
                  stroke={pct === 20 ? 'rgba(248,113,113,0.4)' : 'rgba(255,255,255,0.12)'}
                  strokeWidth="1"
                  strokeDasharray="4 4"
                />
              );
            })}

            {/* Live animated sump water fill */}
            <path ref={sumpWaveRef} fill="url(#st-sump-water)" />
            <path ref={sumpShimmerRef} fill="none" stroke={dryRunFault ? 'rgba(254,202,202,0.88)' : 'rgba(186,248,255,0.88)'} strokeWidth="2.4" />

            {/* Municipal city supply pour */}
            {refillingSump && (
              <g>
                <rect x="132" y="418" width="9" height={Math.max(4, sumpTopY - 416)} rx="4" fill="rgba(186,230,253,0.9)" />
                <line
                  x1="136.5"
                  y1="418"
                  x2="136.5"
                  y2={Math.max(422, sumpTopY)}
                  stroke="#fff"
                  strokeWidth="2.2"
                  strokeDasharray="8 6"
                  style={{ animation: 'wlc-pour 0.28s linear infinite' }}
                />
              </g>
            )}

            {/* SS 304 Conductive Sump Probes */}
            {SUMP_PROBES.map((pr) => {
              const wet = sump >= pr.pct;
              const rodBottom = SUMP.y + SUMP.h - (pr.pct / 100) * (SUMP.h - 10);
              return (
                <g key={pr.id}>
                  <line
                    x1={pr.x}
                    y1={SUMP.y}
                    x2={pr.x}
                    y2={rodBottom}
                    stroke={pr.id === '25' && !wet ? '#f87171' : powerOn && wet ? '#6ee7b7' : '#cbd5e1'}
                    strokeWidth="3"
                    strokeLinecap="round"
                  />
                  <circle
                    cx={pr.x}
                    cy={rodBottom}
                    r="4.2"
                    fill={pr.id === '25' && !wet ? '#ef4444' : powerOn && wet ? '#10b981' : '#64748b'}
                    stroke="#0f172a"
                    strokeWidth="1.2"
                  />
                  <rect x={pr.x - 12} y={SUMP.y + 4} width="24" height="13" rx="2" fill="rgba(15,23,42,0.8)" />
                  <text
                    x={pr.x}
                    y={SUMP.y + 13}
                    textAnchor="middle"
                    fill={pr.id === '25' && !wet ? '#fca5a5' : powerOn && wet ? '#6ee7b7' : '#cbd5e1'}
                    fontSize="7"
                    fontWeight="700"
                    fontFamily="Manrope, sans-serif"
                  >
                    {pr.label}
                  </text>
                </g>
              );
            })}

            {/* Bubbles while pumping (pre-allocated nodes for zero GC) */}
            <g>
              {BUBBLE_INDICES.map((b) => (
                <circle
                  key={b}
                  ref={(el) => {
                    bubbleRefs.current[b] = el;
                  }}
                  cx={PUMP.cx}
                  cy={PUMP.cy - 12}
                  r={2 + (b % 2) * 1.2}
                  fill="#e0f8ff"
                  opacity="0"
                />
              ))}
            </g>

            {/* Submersible Stainless Pump inside Sump */}
            <g>
              <rect x={PUMP.cx - 32} y={PUMP.cy + 18} width="64" height="18" rx="2" fill="#2c323b" stroke="#94a3b8" strokeWidth="1.2" />
              {[0, 1, 2, 3, 4].map((slot) => (
                <line
                  key={slot}
                  x1={PUMP.cx - 22 + slot * 11}
                  y1={PUMP.cy + 21}
                  x2={PUMP.cx - 22 + slot * 11}
                  y2={PUMP.cy + 33}
                  stroke="#0f172a"
                  strokeWidth="2.8"
                />
              ))}
              <rect
                x={PUMP.cx - 28}
                y={PUMP.cy - 28}
                width="56"
                height="48"
                rx="7"
                fill={dryRunFault && powerOn ? '#7f1d1d' : 'url(#st-pipe-steel)'}
                stroke={pumpRunning ? '#34d399' : dryRunFault && powerOn ? '#ef4444' : '#cbd5e1'}
                strokeWidth="2.4"
              />
              <circle cx={PUMP.cx} cy={PUMP.cy - 4} r="16" fill="#131922" stroke="rgba(255,255,255,0.28)" strokeWidth="1.2" />
              <g ref={impellerRef}>
                {[0, 60, 120, 180, 240, 300].map((deg) => (
                  <path
                    key={deg}
                    d={`M ${PUMP.cx} ${PUMP.cy - 4} Q ${PUMP.cx + 6} ${PUMP.cy - 12} ${PUMP.cx + 1} ${PUMP.cy - 17}`}
                    fill="none"
                    stroke={pumpRunning ? '#67e8f9' : dryRunFault && powerOn ? '#fca5a5' : '#94a3b8'}
                    strokeWidth="2.8"
                    strokeLinecap="round"
                    transform={`rotate(${deg} ${PUMP.cx} ${PUMP.cy - 4})`}
                  />
                ))}
                <circle cx={PUMP.cx} cy={PUMP.cy - 4} r="3.6" fill="#e5c78a" />
              </g>
            </g>
          </g>

          <rect x={SUMP.x} y={SUMP.y} width={SUMP.w} height={SUMP.h} rx="4" fill="none" stroke="rgba(255,255,255,0.68)" strokeWidth="2" />

          {/* Sump bottom label */}
          <rect x={SUMP.x} y="592" width="290" height="24" rx="3" fill="#1e1c1a" />
          <text
            x={SUMP.x + 12}
            y="608"
            fill={dryRunFault && powerOn ? '#fca5a5' : '#f8f6f1'}
            fontSize="10.5"
            fontWeight="700"
            fontFamily="Manrope, sans-serif"
            letterSpacing="0.08em"
          >
            UNDERGROUND SUMP · {Math.round(sump)}% {dryRunFault ? '· DRY' : ''}
          </text>
        </g>

        {/* City Supply Incoming Pipe */}
        <g>
          <path d="M 0 416 L 136.5 416 L 136.5 424" fill="none" stroke="#2c323b" strokeWidth="13" strokeLinejoin="round" />
          <path
            d="M 0 416 L 136.5 416 L 136.5 424"
            fill="none"
            stroke={refillingSump ? '#38bdf8' : 'rgba(148,163,184,0.6)'}
            strokeWidth="5"
            strokeDasharray="10 7"
            style={refillingSump ? { animation: 'wlc-dash-down 0.42s linear infinite' } : undefined}
          />
          <rect x="12" y="384" width="90" height="22" rx="2.5" fill="rgba(26,24,22,0.88)" />
          <text x="57" y="398.5" textAnchor="middle" fill={refillingSump ? '#7dd3fc' : '#e5e0d5'} fontSize="8.8" fontWeight="700" fontFamily="Manrope, sans-serif">
            CITY SUPPLY
          </text>
        </g>

        {/* ─── 3. RISER PIPE: PUMP → NRV CHECK VALVE → OVERHEAD TANK ─── */}
        <path
          d="M 300 500 L 300 324 L 478 324 L 478 58 L 190 58 L 190 88"
          fill="none"
          stroke="#272c35"
          strokeWidth="15"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M 300 500 L 300 324 L 478 324 L 478 58 L 190 58 L 190 88"
          fill="none"
          stroke="url(#st-pipe-steel)"
          strokeWidth="9.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M 300 500 L 300 324 L 478 324 L 478 58 L 190 58 L 190 88"
          fill="none"
          stroke={pumpRunning ? '#38bdf8' : 'rgba(186,230,253,0.22)'}
          strokeWidth="4.6"
          strokeDasharray="14 12"
          style={pumpRunning ? { animation: 'wlc-dash-up 0.4s linear infinite' } : undefined}
        />
        <rect x="181" y="84" width="18" height="7" rx="1.5" fill="url(#st-brass)" />

        {/* Brass Non-Return Valve (NRV) */}
        <g transform="translate(478 214)">
          <rect x="-13" y="-13" width="26" height="26" rx="3" fill="url(#st-brass)" stroke="#24221f" strokeWidth="1.5" />
          <path d="M -6 5 L 0 -5 L 6 5 Z" fill={pumpRunning ? '#10b981' : '#f8f6f1'} stroke="#1e1c1a" strokeWidth="1" />
          <rect x="17" y="-9" width="44" height="18" rx="2" fill="#1e1c1a" />
          <text x="39" y="3.5" textAnchor="middle" fill="#e5c78a" fontSize="9" fontWeight="700" fontFamily="Manrope, sans-serif">
            NRV
          </text>
        </g>

        {/* ─── 4. LIVE SIGNAL WIRES EXITING RIGHT → WLC-25 CONTROLLER ─── */}
        {/* Tank probes bundle → right edge */}
        <path
          d="M 354 76 L 354 44 L 690 44 L 690 220"
          fill="none"
          stroke={powerOn && overhead >= 25 ? '#0ea5e9' : '#94a3b8'}
          strokeWidth="2.8"
          strokeDasharray="8 6"
          style={powerOn && overhead >= 25 ? { animation: 'wlc-signal 0.85s linear infinite' } : undefined}
        />
        {/* Sump probes bundle → right edge */}
        <path
          d="M 204 394 L 204 374 L 610 374 L 610 264 L 690 264"
          fill="none"
          stroke={!powerOn ? '#94a3b8' : dryRunFault ? '#ef4444' : '#10b981'}
          strokeWidth="2.8"
          strokeDasharray="8 6"
          style={powerOn && !dryRunFault ? { animation: 'wlc-signal 0.85s linear infinite' } : undefined}
        />
        {/* Switched 230V AC Motor Power Cable from right WLC-25 → pump */}
        <path
          d="M 690 308 L 548 308 L 548 528 L 328 528"
          fill="none"
          stroke={pumpRunning ? '#f59e0b' : powerOn && dryRunFault ? '#ef4444' : '#475569'}
          strokeWidth={pumpRunning ? '3.5' : '2.6'}
          strokeDasharray={pumpRunning ? '10 6' : undefined}
          style={pumpRunning ? { animation: 'wlc-dash-down 0.36s linear infinite' } : undefined}
        />

        {/* Right edge terminal connection tags pointing straight to the WLC-25 */}
        <g fontFamily="Manrope, sans-serif" fontSize="8" fontWeight="700">
          <rect x="556" y="210" width="130" height="22" rx="2.5" fill="#1e1c1a" />
          <text x="621" y="224" textAnchor="middle" fill={powerOn ? '#7dd3fc' : '#a8a29e'}>
            TANK SIGNAL → WLC-25
          </text>
          <rect x="556" y="254" width="130" height="22" rx="2.5" fill="#1e1c1a" />
          <text x="621" y="268" textAnchor="middle" fill={!powerOn ? '#a8a29e' : dryRunFault ? '#fca5a5' : '#6ee7b7'}>
            SUMP SIGNAL → WLC-25
          </text>
          <rect x="556" y="298" width="130" height="22" rx="2.5" fill="#1e1c1a" />
          <text x="621" y="312" textAnchor="middle" fill={pumpRunning ? '#fcd34d' : '#a8a29e'}>
            {pumpRunning ? '230V MOTOR ON ←' : '230V MOTOR OFF ←'}
          </text>
        </g>

        {/* Live Status Pill top-right of diagram */}
        <g>
          <rect x="510" y="14" width="176" height="24" rx="3" fill="#1e1c1a" />
          <circle
            cx="524"
            cy="26"
            r="4.5"
            fill={
              !powerOn
                ? '#78716c'
                : dryRunFault
                  ? '#ef4444'
                  : pumpRunning
                    ? '#22c55e'
                    : draining
                      ? '#38bdf8'
                      : '#d6d3d1'
            }
            className={powerOn && (pumpRunning || dryRunFault) ? 'animate-pulse' : undefined}
          />
          <text x="536" y="29.5" fill="#f8f6f1" fontSize="9.2" fontWeight="700" fontFamily="Manrope, sans-serif" letterSpacing="0.06em">
            {!powerOn
              ? 'CONTROLLER OFF'
              : dryRunFault
                ? 'DRY-RUN LOCKOUT'
                : pumpRunning
                  ? 'PUMPING TO TANK'
                  : overhead >= 99
                    ? 'TANK FULL · STOPPED'
                    : draining
                      ? 'DRAINING TANK'
                      : 'STANDBY'}
          </text>
        </g>
      </svg>
    </div>
  );
};
