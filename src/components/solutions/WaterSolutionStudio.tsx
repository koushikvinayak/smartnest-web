import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Droplets,
  Play,
  RotateCcw,
  ShowerHead,
  Square,
  Waves,
  Zap,
} from 'lucide-react';
import waterCutawayImg from '../../assets/images/water_villa_cutaway_1798024746507.jpg';

interface WaterSolutionStudioProps {
  eyebrow: string;
  title: string;
  onBackToSolutions: () => void;
}

type WaterModel = 'wlc' | 'relay' | 'probes';

type SequenceStage =
  | 'standby-full'
  | 'consuming'
  | 'interlock-check'
  | 'pumping'
  | 'dry-cutoff'
  | 'relay-trip'
  | 'standby-mid';

const SEQUENCE_STEPS: { id: number; key: string; label: string; desc: string }[] = [
  { id: 1, key: 'standby-full', label: 'Idle Full', desc: 'OHT touches OH (100%). Relay open, pump OFF.' },
  { id: 2, key: 'consuming', label: 'Usage Drain', desc: 'Bathroom & kitchen taps lower OHT below OL (25%).' },
  { id: 3, key: 'interlock-check', label: 'Sump Check', desc: 'Controller verifies water covers Sump UL & UH probes.' },
  { id: 4, key: 'pumping', label: 'Pump & Fill', desc: 'Contactor closes; impeller lifts water via NRV to roof.' },
  { id: 5, key: 'auto-stop', label: 'Auto Cut-Off', desc: 'Water bridges OH ↔ C; instant stop, zero overflow.' },
];

/* Exact architectural cutaway coordinates mapped to 1600×900 water_villa_cutaway_1798024746507.jpg */
const OHT = { x: 680, y: 132, w: 234, h: 96 };
const SUMP = { x: 554, y: 686, w: 324, h: 142 };
const PUMP = { cx: 768, cy: 790 };
const CTRL = { x: 604, y: 518, w: 96, h: 112 };

const OHT_PROBES = [
  { id: 'OH', pct: 95, x: 798, label: 'OH (100%)' },
  { id: '75', pct: 75, x: 820, label: '75%' },
  { id: '50', pct: 50, x: 842, label: '50%' },
  { id: 'OL', pct: 25, x: 864, label: 'OL (25%)' },
  { id: 'C', pct: 3, x: 888, label: 'C (Ref)' },
];

const SUMP_PROBES = [
  { id: 'C', pct: 3, x: 598, label: 'C (Ref)' },
  { id: 'UL', pct: 20, x: 632, label: 'UL (Dry)' },
  { id: 'UH', pct: 45, x: 666, label: 'UH (Safe)' },
];

/* Live 60fps SVG hydraulic physics overlay (ripples, waterfall pour, spinning impeller, gauge, signals) */
const HydraulicAnimationLayer: React.FC<{
  overhead: number;
  sump: number;
  pumpRunning: boolean;
  sumpDry: boolean;
  houseDraining: boolean;
  municipalFilling: boolean;
  relayFault: string | null;
  model: WaterModel;
}> = ({
  overhead,
  sump,
  pumpRunning,
  sumpDry,
  houseDraining,
  municipalFilling,
  relayFault,
  model,
}) => {
  const rafRef = useRef<number | null>(null);
  const impellerAngleRef = useRef(0);
  const impellerVelRef = useRef(0);
  const gaugeAngleRef = useRef(-120);

  const ohtWaveRef = useRef<SVGPathElement>(null);
  const ohtShimmerRef = useRef<SVGPathElement>(null);
  const sumpWaveRef = useRef<SVGPathElement>(null);
  const sumpShimmerRef = useRef<SVGPathElement>(null);
  const impellerRef = useRef<SVGGElement>(null);
  const gaugeNeedleRef = useRef<SVGLineElement>(null);
  const bubblesRef = useRef<SVGGElement>(null);
  const rippleRef = useRef<SVGEllipseElement>(null);
  const ohtSplashRef = useRef<SVGGElement>(null);

  // Sync live props into refs so rAF never restarts or stutters
  const stateRef = useRef({ overhead, sump, pumpRunning, sumpDry, houseDraining, municipalFilling, relayFault });
  stateRef.current = { overhead, sump, pumpRunning, sumpDry, houseDraining, municipalFilling, relayFault };

  useEffect(() => {
    let lastTs = performance.now();
    const t0 = lastTs;

    const tick = (ts: number) => {
      const dt = Math.min(0.05, (ts - lastTs) / 1000);
      lastTs = ts;
      const elapsed = (ts - t0) / 1000;
      const st = stateRef.current;

      const ohtWaterH = (Math.max(0, Math.min(100, st.overhead)) / 100) * (OHT.h - 4);
      const ohtTopY = OHT.y + OHT.h - ohtWaterH;

      const sumpWaterH = (Math.max(0, Math.min(100, st.sump)) / 100) * (SUMP.h - 6);
      const sumpTopY = SUMP.y + SUMP.h - sumpWaterH;

      // 1. Live Overhead Tank animated meniscus wave
      const ohtAmp = st.pumpRunning ? 3.2 : st.houseDraining ? 1.8 : 0.7;
      const ohtPts: string[] = [];
      for (let i = 0; i <= 18; i++) {
        const px = OHT.x + (i / 18) * OHT.w;
        const splash = st.pumpRunning ? Math.exp(-Math.pow((px - 716) / 30, 2)) * Math.sin(elapsed * 14 + i) * 3.8 : 0;
        const py = ohtTopY + Math.sin(elapsed * 3.4 + i * 0.7) * ohtAmp + splash;
        ohtPts.push(`${i === 0 ? 'M' : 'L'} ${px.toFixed(1)} ${py.toFixed(1)}`);
      }
      if (ohtWaveRef.current) {
        ohtWaveRef.current.setAttribute('d', `${ohtPts.join(' ')} L ${OHT.x + OHT.w} ${OHT.y + OHT.h} L ${OHT.x} ${OHT.y + OHT.h} Z`);
      }
      if (ohtShimmerRef.current) {
        ohtShimmerRef.current.setAttribute('d', ohtPts.join(' '));
      }

      // Splash ring right under roof gooseneck inlet
      if (ohtSplashRef.current) {
        if (st.pumpRunning) {
          const r1 = 6 + ((elapsed * 26) % 24);
          const r2 = 6 + (((elapsed * 26) + 12) % 24);
          ohtSplashRef.current.setAttribute('opacity', '1');
          ohtSplashRef.current.innerHTML = `
            <ellipse cx="716" cy="${ohtTopY.toFixed(1)}" rx="${r1.toFixed(1)}" ry="2.8" fill="none" stroke="rgba(224,247,255,${(1 - (r1 - 6) / 24).toFixed(2)})" stroke-width="1.6"/>
            <ellipse cx="716" cy="${ohtTopY.toFixed(1)}" rx="${r2.toFixed(1)}" ry="2.2" fill="none" stroke="rgba(224,247,255,${(1 - (r2 - 6) / 24).toFixed(2)})" stroke-width="1.2"/>
          `;
        } else {
          ohtSplashRef.current.setAttribute('opacity', '0');
        }
      }

      // 2. Live Sump Cistern animated meniscus wave
      const sumpAmp = st.pumpRunning || st.municipalFilling ? 2.4 : 0.7;
      const sumpPts: string[] = [];
      for (let i = 0; i <= 22; i++) {
        const px = SUMP.x + (i / 22) * SUMP.w;
        const py = sumpTopY + Math.sin(elapsed * 2.8 + i * 0.65) * sumpAmp;
        sumpPts.push(`${i === 0 ? 'M' : 'L'} ${px.toFixed(1)} ${py.toFixed(1)}`);
      }
      if (sumpWaveRef.current) {
        sumpWaveRef.current.setAttribute('d', `${sumpPts.join(' ')} L ${SUMP.x + SUMP.w} ${SUMP.y + SUMP.h} L ${SUMP.x} ${SUMP.y + SUMP.h} Z`);
      }
      if (sumpShimmerRef.current) {
        sumpShimmerRef.current.setAttribute('d', sumpPts.join(' '));
      }

      // 3. Smooth inertial spinning submersible pump impeller
      const targetVel = st.pumpRunning ? 19.5 : 0;
      const accel = targetVel > impellerVelRef.current ? 4.2 : 1.4;
      impellerVelRef.current += (targetVel - impellerVelRef.current) * Math.min(1, dt * accel);
      impellerAngleRef.current = (impellerAngleRef.current + impellerVelRef.current * dt) % (Math.PI * 2);
      if (impellerRef.current) {
        impellerRef.current.setAttribute(
          'transform',
          `rotate(${((impellerAngleRef.current * 180) / Math.PI).toFixed(1)} ${PUMP.cx} ${PUMP.cy})`
        );
      }

      // Subtle vibration pressure ring around running pump
      if (rippleRef.current) {
        if (st.pumpRunning) {
          const rad = 22 + ((elapsed * 32) % 24);
          rippleRef.current.setAttribute('rx', rad.toFixed(1));
          rippleRef.current.setAttribute('ry', (rad * 0.86).toFixed(1));
          rippleRef.current.setAttribute('opacity', ((1 - (rad - 22) / 24) * 0.55).toFixed(2));
        } else {
          rippleRef.current.setAttribute('opacity', '0');
        }
      }

      // 4. Analog brass pressure gauge needle (-120° idle 0 bar → +58° pumping 2.8 bar)
      const targetGauge = st.pumpRunning ? 48 + Math.sin(elapsed * 9) * 3.5 : st.overhead > 25 ? -72 : -120;
      gaugeAngleRef.current += (targetGauge - gaugeAngleRef.current) * Math.min(1, dt * 4.5);
      if (gaugeNeedleRef.current) {
        gaugeNeedleRef.current.setAttribute(
          'transform',
          `rotate(${gaugeAngleRef.current.toFixed(1)} 806 560)`
        );
      }

      // 5. Rising cavitation micro-bubbles inside sump when pumping
      if (bubblesRef.current) {
        if (st.pumpRunning) {
          const dots: string[] = [];
          for (let b = 0; b < 7; b++) {
            const p = ((elapsed * 1.45 + b * 0.143) % 1);
            const bx = PUMP.cx - 18 + Math.sin(elapsed * 5 + b * 2.1) * 14 + (b % 3) * 10;
            const by = Math.max(sumpTopY + 3, PUMP.cy - 10 - p * Math.max(12, PUMP.cy - sumpTopY - 8));
            if (by > sumpTopY) {
              dots.push(
                `<circle cx="${bx.toFixed(1)}" cy="${by.toFixed(1)}" r="${(1.8 + (b % 2) * 1.1).toFixed(1)}" fill="rgba(224,248,255,${((1 - p) * 0.72).toFixed(2)})" />`
              );
            }
          }
          bubblesRef.current.innerHTML = dots.join('');
        } else {
          bubblesRef.current.innerHTML = '';
        }
      }

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const ohtWaterH = (Math.max(0, Math.min(100, overhead)) / 100) * (OHT.h - 4);
  const ohtTopY = OHT.y + OHT.h - ohtWaterH;
  const sumpWaterH = (Math.max(0, Math.min(100, sump)) / 100) * (SUMP.h - 6);
  const sumpTopY = SUMP.y + SUMP.h - sumpWaterH;

  const isProbeMode = model === 'probes';
  const isRelayMode = model === 'relay';
  const showRelayOpen = !pumpRunning || !!relayFault || sumpDry;

  return (
    <svg
      aria-label="Live villa hydraulic water level automation cutaway"
      viewBox="0 0 1600 900"
      className="absolute inset-0 h-full w-full"
    >
      <defs>
        <linearGradient id="wt-oht-water" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="rgba(103,216,255,0.88)" />
          <stop offset="45%" stopColor="rgba(14,165,233,0.82)" />
          <stop offset="100%" stopColor="rgba(3,105,161,0.9)" />
        </linearGradient>
        <linearGradient id="wt-sump-water" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={sumpDry ? 'rgba(248,113,113,0.78)' : 'rgba(56,189,248,0.82)'} />
          <stop offset="55%" stopColor={sumpDry ? 'rgba(185,28,28,0.84)' : 'rgba(13,148,136,0.84)'} />
          <stop offset="100%" stopColor={sumpDry ? 'rgba(127,29,29,0.9)' : 'rgba(15,118,110,0.92)'} />
        </linearGradient>
        <linearGradient id="wt-pipe-metal" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#3c434d" />
          <stop offset="35%" stopColor="#8d99a6" />
          <stop offset="65%" stopColor="#d4dde6" />
          <stop offset="100%" stopColor="#2e343c" />
        </linearGradient>
        <linearGradient id="wt-brass" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#e5c78a" />
          <stop offset="50%" stopColor="#b59257" />
          <stop offset="100%" stopColor="#725731" />
        </linearGradient>
        <linearGradient id="wt-stream" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="rgba(224,247,255,0.95)" />
          <stop offset="60%" stopColor="rgba(56,189,248,0.88)" />
          <stop offset="100%" stopColor="rgba(186,230,253,0.38)" />
        </linearGradient>
        <clipPath id="wt-oht-clip">
          <rect x={OHT.x} y={OHT.y} width={OHT.w} height={OHT.h} rx="2" />
        </clipPath>
        <clipPath id="wt-sump-clip">
          <rect x={SUMP.x} y={SUMP.y} width={SUMP.w} height={SUMP.h} rx="2" />
        </clipPath>
      </defs>

      {/* ─── 1. ROOFTOP OVERHEAD TANK (Inside Concrete Glass Bay) ─── */}
      <g clipPath="url(#wt-oht-clip)">
        <rect x={OHT.x} y={OHT.y} width={OHT.w} height={OHT.h} fill="rgba(14,22,32,0.34)" />
        {/* Animated water volume & crest shimmer */}
        <path ref={ohtWaveRef} fill="url(#wt-oht-water)" />
        <path ref={ohtShimmerRef} fill="none" stroke="rgba(224,248,255,0.92)" strokeWidth="2.2" />

        {/* Pouring pressurized water stream from gooseneck inlet elbow */}
        {pumpRunning && (
          <g>
            <rect
              x="711"
              y="150"
              width="10"
              height={Math.max(4, ohtTopY - 148)}
              rx="4"
              fill="url(#wt-stream)"
            />
            <line
              x1="716"
              y1="150"
              x2="716"
              y2={Math.max(152, ohtTopY)}
              stroke="#ffffff"
              strokeWidth="2.5"
              strokeDasharray="10 8"
              style={{ animation: 'wt-pour 0.32s linear infinite' }}
            />
          </g>
        )}
        <g ref={ohtSplashRef} opacity="0" />

        {/* Conductive SS 304 Overhead Tank Probes */}
        {OHT_PROBES.map((pr) => {
          const wet = overhead >= pr.pct;
          const rodBottom = OHT.y + OHT.h - (pr.pct / 100) * (OHT.h - 6);
          return (
            <g key={pr.id}>
              <line
                x1={pr.x}
                y1={OHT.y}
                x2={pr.x}
                y2={rodBottom}
                stroke={isProbeMode || wet ? (wet ? '#6ee7b7' : '#e2e8f0') : 'rgba(226,232,240,0.72)'}
                strokeWidth={isProbeMode ? '3.5' : '2.4'}
                strokeLinecap="round"
              />
              {/* Insulated ceramic probe tip */}
              <circle
                cx={pr.x}
                cy={rodBottom}
                r={isProbeMode ? '4.5' : '3'}
                fill={wet ? '#10b981' : '#94a3b8'}
                stroke="#0f172a"
                strokeWidth="1"
              />
            </g>
          );
        })}

        {/* Anti-electrolysis micro-current arc indicator in Probe Kit mode */}
        {isProbeMode && overhead >= 25 && (
          <path
            d={`M 888 ${Math.max(ohtTopY + 6, 198)} Q 852 ${Math.max(ohtTopY + 2, 186)} ${
              overhead >= 95 ? 798 : overhead >= 75 ? 820 : overhead >= 50 ? 842 : 864
            } ${Math.max(ohtTopY + 6, 198)}`}
            fill="none"
            stroke="#34d399"
            strokeWidth="1.8"
            strokeDasharray="5 5"
            style={{ animation: 'wt-signal 0.8s linear infinite' }}
          />
        )}
      </g>
      {/* Crisp rooftop bay glass border */}
      <rect x={OHT.x} y={OHT.y} width={OHT.w} height={OHT.h} fill="none" stroke="rgba(248,246,241,0.75)" strokeWidth="2.2" />

      {/* ─── 2. UNDERGROUND SUMP CISTERN (Inside Concrete Soil Chamber) ─── */}
      <g clipPath="url(#wt-sump-clip)">
        <rect x={SUMP.x} y={SUMP.y} width={SUMP.w} height={SUMP.h} fill="rgba(12,18,24,0.42)" />
        {/* Animated sump water level */}
        <path ref={sumpWaveRef} fill="url(#wt-sump-water)" />
        <path ref={sumpShimmerRef} fill="none" stroke={sumpDry ? 'rgba(254,202,202,0.85)' : 'rgba(186,248,255,0.85)'} strokeWidth="2" />

        {/* Municipal supply incoming water pour */}
        {municipalFilling && (
          <g>
            <rect
              x="568"
              y="704"
              width="7"
              height={Math.max(4, sumpTopY - 702)}
              rx="3"
              fill="url(#wt-stream)"
            />
            <line
              x1="571.5"
              y1="704"
              x2="571.5"
              y2={Math.max(706, sumpTopY)}
              stroke="#fff"
              strokeWidth="2"
              strokeDasharray="8 6"
              style={{ animation: 'wt-pour 0.3s linear infinite' }}
            />
          </g>
        )}

        {/* Conductive Sump Dry-Run Probes (C, UL, UH) */}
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
                stroke={pr.id === 'UL' && !wet ? '#f87171' : wet ? '#6ee7b7' : '#cbd5e1'}
                strokeWidth={isProbeMode ? '3.5' : '2.5'}
                strokeLinecap="round"
              />
              <circle
                cx={pr.x}
                cy={rodBottom}
                r={isProbeMode ? '4.5' : '3.2'}
                fill={pr.id === 'UL' && !wet ? '#ef4444' : wet ? '#10b981' : '#94a3b8'}
                stroke="#0f172a"
                strokeWidth="1"
              />
            </g>
          );
        })}

        {/* Rising bubbles around running submersible pump */}
        <g ref={bubblesRef} />

        {/* Vibration pressure halo */}
        <ellipse
          ref={rippleRef}
          cx={PUMP.cx}
          cy={PUMP.cy}
          rx="26"
          ry="22"
          fill="none"
          stroke={pumpRunning ? '#6ee7b7' : '#ef4444'}
          strokeWidth="2"
          opacity="0"
        />

        {/* Detailed Submersible Stainless-Steel Pump + Impeller */}
        <g>
          {/* Intake strainer base & foot valve */}
          <rect x={PUMP.cx - 28} y={PUMP.cy + 14} width="56" height="16" rx="2" fill="#2c323b" stroke="#94a3b8" strokeWidth="1.2" />
          {[0, 1, 2, 3, 4].map((slot) => (
            <line
              key={slot}
              x1={PUMP.cx - 20 + slot * 10}
              y1={PUMP.cy + 17}
              x2={PUMP.cx - 20 + slot * 10}
              y2={PUMP.cy + 27}
              stroke="#0f172a"
              strokeWidth="2.5"
            />
          ))}
          {/* Main motor casing */}
          <rect
            x={PUMP.cx - 24}
            y={PUMP.cy - 24}
            width="48"
            height="40"
            rx="6"
            fill={sumpDry || relayFault ? '#7f1d1d' : 'url(#wt-pipe-metal)'}
            stroke={pumpRunning ? '#34d399' : sumpDry || relayFault ? '#ef4444' : '#cbd5e1'}
            strokeWidth="2"
          />
          {/* Spinning Impeller Rotor Window */}
          <circle cx={PUMP.cx} cy={PUMP.cy - 2} r="14" fill="#131922" stroke="rgba(255,255,255,0.28)" strokeWidth="1" />
          <g ref={impellerRef}>
            {[0, 60, 120, 180, 240, 300].map((deg) => (
              <path
                key={deg}
                d={`M ${PUMP.cx} ${PUMP.cy - 2} Q ${PUMP.cx + 5} ${PUMP.cy - 9} ${PUMP.cx + 1} ${PUMP.cy - 13}`}
                fill="none"
                stroke={pumpRunning ? '#67e8f9' : sumpDry ? '#fca5a5' : '#94a3b8'}
                strokeWidth="2.6"
                strokeLinecap="round"
                transform={`rotate(${deg} ${PUMP.cx} ${PUMP.cy - 2})`}
              />
            ))}
            <circle cx={PUMP.cx} cy={PUMP.cy - 2} r="3.2" fill="#e5c78a" />
          </g>
        </g>
      </g>
      <rect x={SUMP.x} y={SUMP.y} width={SUMP.w} height={SUMP.h} fill="none" stroke="rgba(248,246,241,0.65)" strokeWidth="2.2" />

      {/* ─── 3. ARCHITECTURAL PIPING, NRV VALVE & ANALOG PRESSURE GAUGE ─── */}
      {/* Municipal inlet line entering left wall of underground sump */}
      <path d="M 435 702 L 571.5 702 L 571.5 710" fill="none" stroke="#2c323b" strokeWidth="12" strokeLinejoin="round" />
      <path
        d="M 435 702 L 571.5 702 L 571.5 710"
        fill="none"
        stroke={municipalFilling ? '#38bdf8' : 'rgba(148,163,184,0.6)'}
        strokeWidth="5"
        strokeDasharray="10 8"
        style={municipalFilling ? { animation: 'wt-flow-rev 0.45s linear infinite' } : undefined}
      />

      {/* Pressurized Delivery Riser Pipe: Submersible Pump -> NRV -> Roof Gooseneck Elbow -> Overhead Tank */}
      <path
        d="M 768 766 L 768 118 L 716 118 L 716 150"
        fill="none"
        stroke="#272c35"
        strokeWidth="15"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M 768 766 L 768 118 L 716 118 L 716 150"
        fill="none"
        stroke="url(#wt-pipe-metal)"
        strokeWidth="10"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M 768 766 L 768 118 L 716 118 L 716 150"
        fill="none"
        stroke={pumpRunning ? '#38bdf8' : 'rgba(186,230,253,0.22)'}
        strokeWidth="4.8"
        strokeDasharray="14 14"
        style={pumpRunning ? { animation: 'wt-rise 0.45s linear infinite' } : undefined}
      />
      {/* Brass gooseneck nozzle collar */}
      <rect x="708" y="146" width="16" height="6" rx="1.5" fill="url(#wt-brass)" />

      {/* Brass Non-Return Check Valve (NRV) on Riser */}
      <g transform="translate(768 632)">
        <rect x="-13" y="-12" width="26" height="24" rx="3" fill="url(#wt-brass)" stroke="#24221f" strokeWidth="1.4" />
        <path
          d="M -6 5 L 0 -5 L 6 5 Z"
          fill={pumpRunning ? '#10b981' : '#f8f6f1'}
          stroke="#1e1c1a"
          strokeWidth="1"
        />
        <rect x="17" y="-8" width="46" height="16" rx="2" fill="rgba(18,17,15,0.82)" />
        <text x="40" y="3.5" textAnchor="middle" fill="#e5c78a" fontSize="9" fontWeight="700" fontFamily="Manrope, sans-serif">
          NRV
        </text>
      </g>

      {/* Analog Brass Pressure Gauge mounted on Riser */}
      <g>
        <line x1="774" y1="560" x2="788" y2="560" stroke="#b59257" strokeWidth="4" />
        <circle cx="806" cy="560" r="19" fill="#1b1a18" stroke="url(#wt-brass)" strokeWidth="3.5" />
        <circle cx="806" cy="560" r="14.5" fill="#f8f6f1" />
        <path d="M 796 565 A 11 11 0 1 1 816 565" fill="none" stroke="#94a3b8" strokeWidth="1.4" />
        <path d="M 811 551 A 11 11 0 0 1 816 565" fill="none" stroke="#ef4444" strokeWidth="1.8" />
        <line
          ref={gaugeNeedleRef}
          x1="806"
          y1="560"
          x2="806"
          y2="548"
          stroke="#b91c1c"
          strokeWidth="2"
          strokeLinecap="round"
          transform="rotate(-120 806 560)"
        />
        <circle cx="806" cy="560" r="2.5" fill="#24221f" />
        <text x="806" y="590" textAnchor="middle" fill="#f8f6f1" fontSize="9" fontWeight="700" fontFamily="Manrope, sans-serif">
          {pumpRunning ? '2.8 BAR' : '0.0 BAR'}
        </text>
      </g>

      {/* Gravity Supply Downcomer Pipe to 2nd Floor Bathroom & Ground Floor Kitchen */}
      <path
        d="M 856 228 L 856 300 L 664 300 L 664 352"
        fill="none"
        stroke="#272c35"
        strokeWidth="9"
        strokeLinejoin="round"
      />
      <path
        d="M 856 300 L 1066 300 L 1066 562"
        fill="none"
        stroke="#272c35"
        strokeWidth="8"
        strokeLinejoin="round"
      />
      <path
        d="M 856 228 L 856 300 L 664 300 L 664 352"
        fill="none"
        stroke={houseDraining && overhead > 2 ? '#38bdf8' : 'rgba(186,230,253,0.18)'}
        strokeWidth="3.8"
        strokeDasharray="9 8"
        style={houseDraining && overhead > 2 ? { animation: 'wt-flow-rev 0.48s linear infinite' } : undefined}
      />
      <path
        d="M 856 300 L 1066 300 L 1066 562"
        fill="none"
        stroke={houseDraining && overhead > 2 ? '#38bdf8' : 'rgba(186,230,253,0.18)'}
        strokeWidth="3.4"
        strokeDasharray="9 8"
        style={houseDraining && overhead > 2 ? { animation: 'wt-flow-rev 0.48s linear infinite' } : undefined}
      />

      {/* Animated Shower Spray & Kitchen Faucet Stream during Usage Drain */}
      {houseDraining && overhead > 2 && (
        <g>
          {/* 2nd-floor bathroom shower head spray */}
          {[0, 1, 2, 3, 4].map((d) => (
            <line
              key={d}
              x1={658 + d * 4}
              y1="358"
              x2={648 + d * 8}
              y2="438"
              stroke="rgba(125,211,252,0.82)"
              strokeWidth="1.6"
              strokeDasharray="6 6"
              style={{ animation: 'wt-pour 0.35s linear infinite' }}
            />
          ))}
          {/* Ground-floor kitchen sink tap stream */}
          <line
            x1="1066"
            y1="564"
            x2="1066"
            y2="594"
            stroke="rgba(125,211,252,0.9)"
            strokeWidth="2.6"
            strokeDasharray="6 5"
            style={{ animation: 'wt-pour 0.28s linear infinite' }}
          />
        </g>
      )}

      {/* ─── 4. LOW-VOLTAGE SENSOR CABLES & 230V PUMP POWER LINE ─── */}
      {/* Overhead probe cable bundle -> WLC-2T Controller */}
      <path
        d="M 842 132 L 842 100 L 580 100 L 580 546 L 604 546"
        fill="none"
        stroke={isProbeMode ? '#10b981' : 'rgba(229,199,138,0.65)'}
        strokeWidth={isProbeMode ? '2.8' : '2'}
        strokeDasharray="8 10"
        style={overhead >= 25 ? { animation: 'wt-signal 1.1s linear infinite' } : undefined}
      />
      {/* Sump probe cable bundle -> WLC-2T Controller */}
      <path
        d="M 632 686 L 632 630"
        fill="none"
        stroke={sumpDry ? '#ef4444' : isProbeMode ? '#10b981' : 'rgba(229,199,138,0.65)'}
        strokeWidth={isProbeMode ? '2.8' : '2'}
        strokeDasharray="7 8"
        style={!sumpDry ? { animation: 'wt-signal 0.9s linear infinite' } : undefined}
      />
      {/* Switched 230V AC Power Cable: Controller Relay -> Submersible Pump */}
      <path
        d="M 700 582 L 750 582 L 750 768"
        fill="none"
        stroke={pumpRunning ? '#f59e0b' : relayFault || sumpDry ? '#ef4444' : '#475569'}
        strokeWidth={pumpRunning ? '3.4' : '2.6'}
        strokeDasharray={pumpRunning ? '10 6' : undefined}
        style={pumpRunning ? { animation: 'wt-rise 0.36s linear infinite' } : undefined}
      />

      {/* ─── 5. WALL-MOUNTED WLC-2T CONTROLLER & RELAY CONTACTOR (Utility Plaster Wall) ─── */}
      <g>
        <rect
          x={CTRL.x}
          y={CTRL.y}
          width={CTRL.w}
          height={CTRL.h}
          rx="6"
          fill="#f2ede3"
          stroke={isRelayMode ? '#087e8b' : '#4e4940'}
          strokeWidth={isRelayMode ? '3' : '2.4'}
        />
        <rect x={CTRL.x + 8} y={CTRL.y + 8} width={CTRL.w - 16} height="16" rx="2" fill="#24221f" />
        <text x={CTRL.x + CTRL.w / 2} y={CTRL.y + 19.5} textAnchor="middle" fill="#e5c78a" fontSize="8" fontWeight="700" fontFamily="Manrope, sans-serif">
          {isRelayMode ? 'OLDRT RELAY' : 'WLC-2T'}
        </text>
        {/* LED Status Indicators inside wall controller */}
        <circle cx={CTRL.x + 22} cy={CTRL.y + 42} r="5" fill={pumpRunning ? '#10b981' : '#cbd5e1'} />
        <text x={CTRL.x + 32} y={CTRL.y + 45} fill="#24221f" fontSize="7.5" fontWeight="700">PUMP</text>
        <circle cx={CTRL.x + 22} cy={CTRL.y + 58} r="5" fill={sumpDry || relayFault ? '#ef4444' : '#cbd5e1'} />
        <text x={CTRL.x + 32} y={CTRL.y + 61} fill="#24221f" fontSize="7.5" fontWeight="700">{relayFault ? 'TRIP' : 'DRY'}</text>

        {/* Visual Electromagnetic Relay Contactor Blade (physically snaps open/closed!) */}
        <rect x={CTRL.x + 12} y={CTRL.y + 72} width={CTRL.w - 24} height="30" rx="3" fill="#1b1a18" />
        <circle cx={CTRL.x + 28} cy={CTRL.y + 87} r="3.5" fill="#e5c78a" />
        <circle cx={CTRL.x + 68} cy={CTRL.y + 87} r="3.5" fill="#e5c78a" />
        <line
          x1={CTRL.x + 28}
          y1={CTRL.y + 87}
          x2={showRelayOpen ? CTRL.x + 61 : CTRL.x + 68}
          y2={showRelayOpen ? CTRL.y + 76 : CTRL.y + 87}
          stroke={showRelayOpen ? '#f87171' : '#34d399'}
          strokeWidth="3"
          strokeLinecap="round"
          style={{ transition: 'all 220ms ease' }}
        />
      </g>

      {/* ─── 6. CLEAN ARCHITECTURAL CALLOUT BADGES ─── */}
      <g>
        <rect x="680" y="96" width="234" height="24" rx="3" fill="rgba(22,20,18,0.88)" />
        <text x="797" y="112" textAnchor="middle" fill="#f8f6f1" fontSize="11.5" fontWeight="700" fontFamily="Manrope, sans-serif" letterSpacing="0.06em">
          OVERHEAD TANK · {Math.round(overhead)}%
        </text>
      </g>
      <g>
        <rect x="554" y="838" width="324" height="24" rx="3" fill="rgba(22,20,18,0.88)" />
        <text x="716" y="854" textAnchor="middle" fill={sumpDry ? '#fca5a5' : '#f8f6f1'} fontSize="11.5" fontWeight="700" fontFamily="Manrope, sans-serif" letterSpacing="0.06em">
          UNDERGROUND SUMP · {Math.round(sump)}% {sumpDry ? '· DRY CUTOFF' : ''}
        </text>
      </g>
      <g>
        <rect x="330" y="688" width="102" height="26" rx="3" fill="rgba(22,20,18,0.84)" />
        <text x="381" y="704" textAnchor="middle" fill="#93c5fd" fontSize="9.5" fontWeight="700" fontFamily="Manrope, sans-serif">
          CITY SUPPLY
        </text>
      </g>
      {/* Probe Mode depth labels right on the cutaway */}
      {isProbeMode && (
        <g fontFamily="Manrope, sans-serif" fontSize="9" fontWeight="700">
          <rect x="922" y="136" width="76" height="18" rx="2" fill="rgba(16,15,13,0.86)" />
          <text x="960" y="148" textAnchor="middle" fill={overhead >= 95 ? '#6ee7b7' : '#cbd5e1'}>OH · 100%</text>
          <rect x="922" y="200" width="76" height="18" rx="2" fill="rgba(16,15,13,0.86)" />
          <text x="960" y="212" textAnchor="middle" fill={overhead >= 25 ? '#6ee7b7' : '#cbd5e1'}>OL · 25%</text>
          <rect x="468" y="790" width="78" height="18" rx="2" fill="rgba(16,15,13,0.86)" />
          <text x="507" y="802" textAnchor="middle" fill={sump >= 20 ? '#6ee7b7' : '#fca5a5'}>UL · 20% DRY</text>
          <rect x="468" y="756" width="78" height="18" rx="2" fill="rgba(16,15,13,0.86)" />
          <text x="507" y="768" textAnchor="middle" fill={sump >= 45 ? '#6ee7b7' : '#cbd5e1'}>UH · 45%</text>
        </g>
      )}
    </svg>
  );
};

export const WaterSolutionStudio: React.FC<WaterSolutionStudioProps> = ({
  eyebrow,
  title,
  onBackToSolutions,
}) => {
  const [model, setModel] = useState<WaterModel>('wlc');

  // Realistic dual-tank hydraulic state
  const [overhead, setOverhead] = useState(64);
  const [sump, setSump] = useState(78);
  const [autoMode, setAutoMode] = useState(true);
  const [needPressed, setNeedPressed] = useState(false);
  const [houseDraining, setHouseDraining] = useState(false);
  const [municipalFilling, setMunicipalFilling] = useState(false);
  const [demoActive, setDemoActive] = useState(false);

  // Hysteresis latch: real WLC-2T turns ON below OL (25%) and STAYS ON until OH (100%)
  const [autoLatch, setAutoLatch] = useState(false);

  // OLDRT digital motor protection relay state
  const [amps, setAmps] = useState(6.2);
  const [voltage, setVoltage] = useState(230);

  const relayFault =
    amps < 2.2
      ? 'DRY-RUN FAULT (<2.2A)'
      : amps > 10.5
        ? 'OVERLOAD FAULT (>10.5A)'
        : voltage < 185 || voltage > 255
          ? 'VOLTAGE FAULT'
          : null;

  const sumpDry = sump < 20;

  // Hysteresis logic matching real Naren WLC-2T controller sequence
  useEffect(() => {
    if (sumpDry || relayFault || overhead >= 100) {
      if (autoLatch) setAutoLatch(false);
      if (overhead >= 100 && needPressed) setNeedPressed(false);
      return;
    }
    if (autoMode && overhead <= 25 && !autoLatch) {
      setAutoLatch(true);
    }
  }, [overhead, sumpDry, relayFault, autoMode, autoLatch, needPressed]);

  const pumpRunning = !sumpDry && !relayFault && overhead < 100 && (autoLatch || needPressed);

  // Unified hydraulic physics timer (draining, municipal sump fill, and automated pumping)
  useEffect(() => {
    if (!pumpRunning && !houseDraining && !municipalFilling) return;
    const id = window.setInterval(() => {
      if (pumpRunning) {
        setOverhead((oh) => Math.min(100, oh + 1.8));
        setSump((sp) => Math.max(12, sp - 0.55));
      }
      if (houseDraining) {
        setOverhead((oh) => {
          const next = Math.max(0, oh - (pumpRunning ? 0.6 : 2.1));
          return next;
        });
      }
      if (municipalFilling) {
        setSump((sp) => {
          const next = Math.min(100, sp + 2.2);
          if (next >= 100) setMunicipalFilling(false);
          return next;
        });
      }
    }, 180);
    return () => window.clearInterval(id);
  }, [pumpRunning, houseDraining, municipalFilling]);

  // One-click full realistic 5-step sequence demo: Drain -> Sump Interlock -> Pump Fill -> Auto Cut-Off
  useEffect(() => {
    if (!demoActive) return;
    if (overhead >= 100 && !houseDraining) {
      setDemoActive(false);
      return;
    }
    if (houseDraining && overhead <= 22) {
      setHouseDraining(false); // Stop taps right as OL triggers auto pumping
    }
  }, [demoActive, houseDraining, overhead]);

  const startFullSequence = () => {
    setModel('wlc');
    setAutoMode(true);
    setNeedPressed(false);
    setAmps(6.2);
    setVoltage(230);
    setSump(82);
    setOverhead(68);
    setAutoLatch(false);
    setMunicipalFilling(false);
    setHouseDraining(true);
    setDemoActive(true);
  };

  const stopSimulation = () => {
    setDemoActive(false);
    setHouseDraining(false);
    setNeedPressed(false);
    setMunicipalFilling(false);
  };

  const triggerDryRunTest = () => {
    setDemoActive(false);
    setHouseDraining(false);
    setOverhead(35);
    setSump(14);
    setAutoLatch(false);
    setNeedPressed(true);
  };

  // Current active sequence step for the live stepper UI
  const activeStage: SequenceStage = useMemo(() => {
    if (relayFault) return 'relay-trip';
    if (sumpDry) return 'dry-cutoff';
    if (pumpRunning) return 'pumping';
    if (houseDraining) return overhead <= 28 ? 'interlock-check' : 'consuming';
    if (overhead >= 99) return 'standby-full';
    return 'standby-mid';
  }, [relayFault, sumpDry, pumpRunning, houseDraining, overhead]);

  const activeStepIndex = useMemo(() => {
    if (activeStage === 'standby-full') return 1;
    if (activeStage === 'consuming') return 2;
    if (activeStage === 'interlock-check' || activeStage === 'dry-cutoff') return 3;
    if (activeStage === 'pumping') return 4;
    return 0;
  }, [activeStage]);

  const probeLevels = [
    { lvl: 95, label: 'OH · 100% Full Cutoff' },
    { lvl: 75, label: '75% Mid-High' },
    { lvl: 50, label: '50% Mid Level' },
    { lvl: 25, label: 'OL · 25% Start Trigger' },
  ];

  return (
    <div className="bg-surface">
      <style>{`
        @keyframes wt-rise {
          from { stroke-dashoffset: 28; }
          to { stroke-dashoffset: 0; }
        }
        @keyframes wt-flow-rev {
          from { stroke-dashoffset: 0; }
          to { stroke-dashoffset: 18; }
        }
        @keyframes wt-pour {
          from { stroke-dashoffset: 0; }
          to { stroke-dashoffset: -18; }
        }
        @keyframes wt-signal {
          from { stroke-dashoffset: 36; }
          to { stroke-dashoffset: 0; }
        }
      `}</style>

      <section className="border-b border-border-subtle bg-surface py-gutter-xl sm:py-section-sm">
        <div className="mx-auto max-w-[1360px] px-2 sm:px-gutter-lg md:px-gutter-2xl">
          <button
            type="button"
            onClick={onBackToSolutions}
            className="page-eyebrow mb-gutter-lg inline-flex cursor-pointer touch-manipulation items-center gap-2 px-2 font-label text-label-lg text-on-surface-muted transition-colors hover:text-primary-text sm:px-0"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to Solutions
          </button>

          <div className="rounded-sm border border-border-subtle bg-surface-white px-2 py-gutter-lg sm:p-gutter-xl md:p-gutter-2xl">
            <div className="flex flex-col justify-between gap-4 border-b border-border-subtle pb-gutter-lg px-2 sm:px-0 lg:flex-row lg:items-end">
              <div className="max-w-2xl">
                <span className="page-eyebrow mb-2 block font-label text-label-eyebrow uppercase text-primary-text">
                  {eyebrow}
                </span>
                <h1 className="font-display text-display-lg-mobile text-on-surface md:text-display-lg">
                  <span className="page-line-mask">
                    <span className="page-line-inner page-line-1">
                      {title}
                    </span>
                  </span>
                </h1>
                <p className="page-desc mt-2 font-body text-body-md text-on-surface-muted sm:text-body-lg">
                  Architectural cutaway simulation of an automatic dual-tank water controller: watch live household drain, sump probe interlock, submersible impeller pumping, check valve sealing, and automatic OH cut-off.
                </p>
              </div>
              <div className="page-cta-1 flex flex-wrap gap-2">
                {['Auto OH/OL Hysteresis', 'Sump Dry-Run Guard', 'SS 304 Probes'].map((chip) => (
                  <span
                    key={chip}
                    className="rounded-sm border border-border-subtle bg-surface px-3 py-1.5 font-label text-[11px] text-on-surface-muted"
                  >
                    {chip}
                  </span>
                ))}
              </div>
            </div>

            {/* ─── SELECT WATER CONTROL MODEL ─── */}
            <div className="mt-gutter-lg px-2 sm:px-0">
              <span className="page-eyebrow mb-3 block font-label text-label-eyebrow uppercase text-primary-text">
                Select Water Control System
              </span>
              <div className="anim-fan-grid grid grid-cols-1 gap-3 md:grid-cols-3" role="tablist">
                {[
                  { id: 'wlc' as const, brand: 'NAREEN ELECTRIC', label: 'Dual-Tank Auto WLC', sub: 'WLC-2T overhead & sump controller with NRV sequence' },
                  { id: 'relay' as const, brand: 'NAREEN ELECTRIC', label: 'OLDRT Dry-Run Relay', sub: 'Contactor trip on dry-run (<2.2A), overload & voltage' },
                  { id: 'probes' as const, brand: 'SS 304 KIT', label: 'Multi-Level Probe Kit', sub: 'Live OH/OL/UL/UH conductive sensing & micro-current loop' },
                ].map((item, idx) => {
                  const active = item.id === model;
                  const fanClass = idx === 0 ? 'anim-fan-left' : idx === 1 ? 'anim-fan-center' : 'anim-fan-right';
                  return (
                    <button
                      key={item.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setModel(item.id)}
                      className={`anim-fan-card ${fanClass} flex cursor-pointer flex-col gap-1 rounded-sm border p-4 text-left transition-all ${
                        active
                          ? 'border-on-surface bg-on-surface text-surface-white shadow-sm'
                          : 'border-border-subtle bg-surface text-on-surface hover:border-primary'
                      }`}
                    >
                      <span className={`font-label text-[10px] uppercase tracking-wider ${active ? 'text-[#e5c998]' : 'text-primary-text'}`}>
                        {item.brand}
                      </span>
                      <span className="font-headline text-xl">{item.label}</span>
                      <span className={`font-body text-xs ${active ? 'text-white/75' : 'text-on-surface-muted'}`}>
                        {item.sub}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* ─── QUICK SEQUENCE CONTROLS ─── */}
            <div className="mt-5 flex flex-wrap items-center gap-2 px-2 sm:px-0">
              <button
                type="button"
                onClick={startFullSequence}
                className="inline-flex cursor-pointer items-center gap-2 rounded-sm bg-on-surface px-4 py-2 font-label text-xs text-surface-white transition-colors hover:bg-primary"
              >
                <Play className="h-3.5 w-3.5" /> Run Full Sequence
              </button>
              <button
                type="button"
                onClick={() => setHouseDraining((v) => !v)}
                className={`inline-flex cursor-pointer items-center gap-2 rounded-sm border px-3.5 py-2 font-label text-xs transition-colors ${
                  houseDraining
                    ? 'border-sky-600 bg-sky-600 text-white'
                    : 'border-border-subtle bg-surface text-on-surface hover:border-primary'
                }`}
              >
                <ShowerHead className="h-3.5 w-3.5" /> {houseDraining ? 'Taps Running' : 'Use House Water'}
              </button>
              <button
                type="button"
                onClick={() => setMunicipalFilling((v) => !v)}
                className={`inline-flex cursor-pointer items-center gap-2 rounded-sm border px-3.5 py-2 font-label text-xs transition-colors ${
                  municipalFilling
                    ? 'border-teal-600 bg-teal-600 text-white'
                    : 'border-border-subtle bg-surface text-on-surface hover:border-primary'
                }`}
              >
                <Droplets className="h-3.5 w-3.5" /> {municipalFilling ? 'City Supply ON' : 'Refill Sump'}
              </button>
              <button
                type="button"
                onClick={triggerDryRunTest}
                className="inline-flex cursor-pointer items-center gap-2 rounded-sm border border-red-300 bg-red-50 px-3.5 py-2 font-label text-xs text-red-800 transition-colors hover:bg-red-100"
              >
                <AlertTriangle className="h-3.5 w-3.5" /> Test Dry-Run Cutoff
              </button>
              {(demoActive || houseDraining || municipalFilling || needPressed) && (
                <button
                  type="button"
                  onClick={stopSimulation}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-sm border border-border-subtle bg-white px-3 py-2 font-label text-xs text-on-surface-muted hover:border-on-surface"
                >
                  <Square className="h-3 w-3" /> Stop
                </button>
              )}
            </div>

            {/* ─── ARCHITECTURAL CROSS-SECTION STAGE + MATCHING CONTROLLER ─── */}
            <div className="mt-5 grid grid-cols-1 items-center gap-gutter-xl lg:grid-cols-[minmax(0,1fr)_316px]">
              <div className="page-stage-reveal relative -mx-2 aspect-[16/9] w-[calc(100%+16px)] overflow-hidden bg-[#1e1d1b] sm:mx-0 sm:w-full sm:rounded-sm">
                <img
                  src={waterCutawayImg}
                  alt="Orthographic architectural cutaway of villa showing rooftop overhead tank, utility room controller, and underground sump cistern"
                  className="h-full w-full object-cover"
                />

                <HydraulicAnimationLayer
                  overhead={overhead}
                  sump={sump}
                  pumpRunning={pumpRunning}
                  sumpDry={sumpDry}
                  houseDraining={houseDraining}
                  municipalFilling={municipalFilling}
                  relayFault={relayFault}
                  model={model}
                />

                {/* Top-left live system status indicator */}
                <div className="absolute left-3 top-3 flex items-center gap-2 rounded-sm bg-[#141311]/88 px-3 py-1.5 font-label text-[10px] uppercase tracking-wider text-white">
                  <span
                    className={`h-2 w-2 rounded-full ${
                      relayFault || sumpDry
                        ? 'animate-ping bg-red-500'
                        : pumpRunning
                          ? 'animate-pulse bg-emerald-400'
                          : houseDraining
                            ? 'animate-pulse bg-sky-400'
                            : 'bg-stone-400'
                    }`}
                  />
                  {relayFault
                    ? relayFault
                    : sumpDry
                      ? 'DRY-RUN INTERLOCK · PUMP BLOCKED'
                      : pumpRunning
                        ? 'PUMPING · 2.8 BAR · FILLING OHT'
                        : houseDraining
                          ? 'CONSUMING · GRAVITY DOWNCOMER ACTIVE'
                          : overhead >= 99
                            ? 'OH 100% · AUTO CUT-OFF'
                            : 'SYSTEM STANDBY'}
                </div>
              </div>

              {/* Right: Replicated Physical Hardware Controller */}
              <div className="flex flex-col gap-3">
                {model === 'wlc' && (
                  <div className="rounded-xl border-[3px] border-[#b7b1a5] bg-[#f4f1ea] p-5 text-[#24221f] shadow-xl">
                    <div className="mb-3 flex items-center justify-between border-b border-border-subtle pb-2">
                      <div>
                        <span className="block font-label text-[10px] uppercase tracking-[0.18em] text-primary-text">
                          Naren Electrix
                        </span>
                        <span className="font-headline text-base font-semibold">WLC-2T Controller</span>
                      </div>
                      <span
                        className={`h-3 w-3 rounded-full ${
                          sumpDry || relayFault
                            ? 'animate-pulse bg-red-600'
                            : pumpRunning
                              ? 'animate-pulse bg-emerald-500'
                              : 'bg-stone-400'
                        }`}
                      />
                    </div>

                    <div className="mb-4 grid grid-cols-2 gap-3 text-center">
                      {[
                        { name: 'Overhead', val: overhead, levels: [{ n: 95, t: 'OH 100%' }, { n: 75, t: '75%' }, { n: 50, t: '50%' }, { n: 25, t: 'OL 25%' }] },
                        { name: 'Sump', val: sump, levels: [{ n: 80, t: 'FULL' }, { n: 45, t: 'UH 45%' }, { n: 20, t: 'UL 20%' }] },
                      ].map((col) => (
                        <div key={col.name} className="rounded-sm border border-border-subtle bg-white p-2">
                          <span className="mb-1.5 block font-label text-[10px] uppercase text-on-surface-muted">
                            {col.name}
                          </span>
                          <div className="flex flex-col items-center gap-1">
                            {col.levels.map((lvl) => (
                              <span
                                key={lvl.t}
                                className={`flex h-4 w-full items-center justify-center rounded-[2px] text-[8.5px] font-bold ${
                                  col.val >= lvl.n
                                    ? lvl.n === 20
                                      ? 'bg-emerald-600 text-white'
                                      : 'bg-emerald-500 text-white'
                                    : lvl.n === 20
                                      ? 'bg-red-100 text-red-700'
                                      : 'bg-stone-200 text-stone-500'
                                }`}
                              >
                                {lvl.t}
                              </span>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="space-y-2 text-xs">
                      <label className="block">
                        <span className="flex justify-between text-on-surface-muted">
                          <span>Overhead Level</span>
                          <span className="font-medium tabular-nums">{Math.round(overhead)}%</span>
                        </span>
                        <input
                          type="range"
                          min={0}
                          max={100}
                          value={overhead}
                          onChange={(e) => {
                            setDemoActive(false);
                            setOverhead(Number(e.target.value));
                          }}
                          className="w-full accent-[#087e8b]"
                        />
                      </label>
                      <label className="block">
                        <span className="flex justify-between text-on-surface-muted">
                          <span>Sump Level</span>
                          <span className="font-medium tabular-nums">{Math.round(sump)}%</span>
                        </span>
                        <input
                          type="range"
                          min={0}
                          max={100}
                          value={sump}
                          onChange={(e) => {
                            setDemoActive(false);
                            setSump(Number(e.target.value));
                          }}
                          className="w-full accent-[#087e8b]"
                        />
                      </label>
                    </div>

                    <div className="mt-4 grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setAutoMode((v) => !v)}
                        className={`cursor-pointer rounded-sm border py-2 font-label text-xs ${
                          autoMode ? 'border-on-surface bg-on-surface text-white' : 'border-border-subtle bg-white'
                        }`}
                      >
                        {autoMode ? 'AUTO' : 'MANUAL'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setNeedPressed((v) => !v)}
                        className={`cursor-pointer rounded-sm border py-2 font-label text-xs ${
                          needPressed ? 'border-primary bg-primary text-white' : 'border-border-subtle bg-white'
                        }`}
                      >
                        NEED: {needPressed ? 'ON' : 'OFF'}
                      </button>
                    </div>
                  </div>
                )}

                {model === 'relay' && (
                  <div className="rounded-xl border-[3px] border-[#3d3f44] bg-[#1a1b1f] p-5 text-white shadow-xl">
                    <div className="flex items-center justify-between">
                      <span className="font-label text-[10px] uppercase tracking-[0.2em] text-[#d9a441]">
                        OLDRT Digital Relay
                      </span>
                      <Zap className={`h-4 w-4 ${relayFault ? 'animate-pulse text-red-500' : 'text-emerald-400'}`} />
                    </div>
                    <div className="my-3 rounded-sm bg-black p-4 text-center">
                      <p className={`font-mono text-4xl font-bold tabular-nums ${relayFault ? 'animate-pulse text-red-500' : 'text-emerald-400'}`}>
                        {amps.toFixed(1)} A
                      </p>
                      <p className="mt-1 font-mono text-xs text-white/70">{voltage} V AC · Contactor {relayFault ? 'OPEN' : pumpRunning ? 'CLOSED' : 'READY'}</p>
                    </div>
                    <p className={`mb-3 text-center font-label text-[11px] uppercase ${relayFault ? 'text-red-400' : 'text-emerald-400'}`}>
                      {relayFault ?? 'Normal Load · Motor Protected'}
                    </p>
                    <label className="mb-2 block text-xs text-white/75">
                      Motor Current: {amps.toFixed(1)} A
                      <input
                        type="range"
                        min={0.5}
                        max={13}
                        step={0.1}
                        value={amps}
                        onChange={(e) => setAmps(Number(e.target.value))}
                        className="w-full accent-[#087e8b]"
                      />
                    </label>
                    <label className="mb-3 block text-xs text-white/75">
                      Line Voltage: {voltage} V
                      <input
                        type="range"
                        min={160}
                        max={275}
                        value={voltage}
                        onChange={(e) => setVoltage(Number(e.target.value))}
                        className="w-full accent-[#087e8b]"
                      />
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setAmps(1.4)}
                        className="cursor-pointer rounded-sm border border-red-400/40 bg-red-950/40 py-2 font-label text-[11px] text-red-200 hover:bg-red-900/50"
                      >
                        Sim Dry-Run
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setAmps(6.2);
                          setVoltage(230);
                        }}
                        className="inline-flex cursor-pointer items-center justify-center gap-1 rounded-sm bg-[#087e8b] py-2 font-label text-[11px] font-semibold text-white"
                      >
                        <RotateCcw className="h-3.5 w-3.5" /> Reset
                      </button>
                    </div>
                  </div>
                )}

                {model === 'probes' && (
                  <div className="rounded-xl border border-border-subtle bg-surface p-5">
                    <span className="mb-3 block font-label text-[10px] uppercase tracking-[0.2em] text-primary-text">
                      SS 304 Conductive Probe Circuit
                    </span>
                    <div className="space-y-2">
                      {probeLevels.map((item) => {
                        const wet = overhead >= item.lvl;
                        return (
                          <div
                            key={item.lvl}
                            className="flex items-center justify-between rounded-sm border border-border-subtle bg-white px-3 py-2 text-xs"
                          >
                            <span className="flex items-center gap-2 font-medium text-on-surface">
                              <Waves className={`h-4 w-4 ${wet ? 'text-emerald-600' : 'text-stone-400'}`} />
                              {item.label}
                            </span>
                            <span className={`font-label text-[10px] ${wet ? 'text-emerald-700' : 'text-on-surface-muted'}`}>
                              {wet ? 'BRIDGED ↔ C' : 'OPEN'}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                    <label className="mt-4 block text-xs text-on-surface-muted">
                      Drag Water Depth: {Math.round(overhead)}%
                      <input
                        type="range"
                        min={0}
                        max={100}
                        value={overhead}
                        onChange={(e) => setOverhead(Number(e.target.value))}
                        className="mt-1 w-full accent-[#087e8b]"
                      />
                    </label>
                  </div>
                )}
              </div>
            </div>

            {/* ─── LIVE 5-STAGE AUTOMATIC CONTROL SEQUENCE ─── */}
            <div className="anim-up mt-gutter-xl border-t border-border-subtle pt-gutter-lg">
              <span className="mb-3 block font-label text-[10px] uppercase tracking-[0.18em] text-primary-text">
                Automatic WLC-2T Operating Sequence
              </span>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-5">
                {SEQUENCE_STEPS.map((step) => {
                  const isCurrent = activeStepIndex === step.id;
                  return (
                    <div
                      key={step.id}
                      className={`rounded-sm border p-3 transition-colors ${
                        isCurrent
                          ? 'border-on-surface bg-on-surface text-surface-white'
                          : 'border-border-subtle bg-surface text-on-surface'
                      }`}
                    >
                      <span className={`font-label text-[10px] tracking-wider ${isCurrent ? 'text-[#e5c998]' : 'text-primary-text'}`}>
                        0{step.id} · {step.label}
                      </span>
                      <p className={`mt-1 font-body text-[11px] leading-snug ${isCurrent ? 'text-white/80' : 'text-on-surface-muted'}`}>
                        {step.desc}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-surface-white py-section-sm">
        <div className="mx-auto max-w-[1360px] px-gutter-lg md:px-gutter-2xl">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <button
              type="button"
              onClick={onBackToSolutions}
              className="inline-flex cursor-pointer items-center gap-2 font-label text-label-lg text-on-surface-muted transition-colors hover:text-primary-text"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Back to Solutions
            </button>
            <a
              href="#contact"
              className="inline-flex items-center justify-center rounded-sm bg-primary px-gutter-lg py-3 font-label text-label-lg text-on-primary transition-colors hover:bg-primary-hover"
            >
              Book Tank Assessment
            </a>
          </div>
        </div>
      </section>
    </div>
  );
};
