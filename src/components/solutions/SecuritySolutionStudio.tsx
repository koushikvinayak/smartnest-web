import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Bell,
  Camera,
  CreditCard,
  Eye,
  Fingerprint,
  KeyRound,
  Lock,
  Moon,
  RotateCcw,
  Sun,
  Unlock,
  User,
} from 'lucide-react';
import securitySceneImg from '../../assets/images/security_entry_scene_1798022195753.jpg';
import securityOpenBgImg from '../../assets/images/security_door_open_bg_1798024378124.jpg';
import ajaxHub2HdImg from '../../assets/images/ajax_hub2_hd_1798111995476.jpg';
import ajaxHomeSirenHdImg from '../../assets/images/ajax_homesiren_hd_1798111995094.jpg';
import ajaxMotionProtectHdImg from '../../assets/images/ajax_motionprotect_hd_1798111996490.jpg';
import ajaxDoorProtectHdImg from '../../assets/images/ajax_doorprotect_hd_1798111996524.jpg';
import ajaxSpaceControlHdImg from '../../assets/images/ajax_spacecontrol_hd_1798111996441.jpg';
import {
  AjaxMobileNotificationPopup,
  AjaxSpaceControlRemote,
  IntruderDoorAttempt,
} from './AjaxSpaceControlRemote';
import { VideoDoorPhoneStage } from './VideoDoorPhoneStage';

const BIOMETRIC_CLOSEUP_DOOR_IMG =
  '/assets/aistudio/Screenshot_2026-12-24_at_4.22.13_PM_d08784b3.png';

interface BiometricLockCatalogItem {
  model: string;
  brand: string;
  style: string;
  summary: string;
  openings: string[];
  highlight: string;
}

const BIOMETRIC_LOCK_MODELS: BiometricLockCatalogItem[] = [
  {
    model: 'Yale Luna Pro+',
    brand: 'Yale',
    style: 'Push-Pull Mortise',
    summary: 'Flagship motorized push-pull smart lock combining instant biometric scan with encrypted PIN and RFID access.',
    openings: ['Fingerprint', 'PIN Number Lock', 'RFID Card', 'Wi-Fi / BLE App'],
    highlight: 'Auto-locking mortise · Anti-peep PIN',
  },
  {
    model: 'Yale YDME 100 NxT',
    brand: 'Yale',
    style: 'Lever Mortise',
    summary: 'Sleek architectural lever lock built for wooden main doors with fast semiconductor fingerprint and keyfob entry.',
    openings: ['Fingerprint', 'PIN Number Lock', 'RFID Tag', 'Mechanical Key'],
    highlight: 'Voice guide · Scramble PIN code',
  },
  {
    model: 'OneTouch OT-630 Pro',
    brand: 'OneTouch',
    style: 'Push-Pull Mortise',
    summary: 'Heavy-duty SS304 mortise smart lock offering biometric fingerprint, facial & palm recognition, PIN code, and RFID card access.',
    openings: ['Fingerprint', 'Face / Palm ID', 'PIN Number Lock', 'RFID Card'],
    highlight: 'Multi-bolt latch · Anti-tamper alarm',
  },
  {
    model: 'OneTouch OT-500 BLE / RF',
    brand: 'OneTouch',
    style: 'Lever Mortise',
    summary: 'Architectural main-door lock combining capacitive fingerprint scanning with scramble PIN, RFID tags, and mobile monitoring.',
    openings: ['Fingerprint', 'PIN Number Lock', 'RFID Tag', 'BLE App'],
    highlight: 'Auto-lock · USB emergency power',
  },
  {
    model: 'OneTouch OT-160',
    brand: 'OneTouch',
    style: '6-in-1 Main Door Lock',
    summary: 'Compact residential lock engineered for Indian doors with six independent entry methods and guest OTP access.',
    openings: ['Fingerprint', 'PIN Number Lock', 'RFID Card', 'OTP / Key'],
    highlight: '6-in-1 access · Weather-sealed body',
  },
];

interface AjaxProductItem {
  name: string;
  role: string;
  image: string;
  description: string;
  spec: string;
}

const AJAX_SIREN_KIT_PRODUCTS: AjaxProductItem[] = [
  {
    name: 'Ajax Hub 2',
    role: 'Central Security Control Panel',
    image: ajaxHub2HdImg,
    description:
      'Coordinates all Ajax detectors and sirens over encrypted Jeweller radio, instantly pushing critical intrusion alerts to your phone via Ethernet and dual SIM.',
    spec: '2,000 m Jeweller · Up to 100 devices',
  },
  {
    name: 'Ajax HomeSiren',
    role: 'Wireless Indoor Siren',
    image: ajaxHomeSirenHdImg,
    description:
      'Acoustic fabric-front indoor siren that sounds a piercing alarm the instant a door or motion detector triggers, with adjustable volume and visual LED feedback.',
    spec: '81–105 dB · 5-year battery',
  },
  {
    name: 'Ajax MotionProtect',
    role: 'Wireless PIR Motion Detector',
    image: ajaxMotionProtectHdImg,
    description:
      'Detects human intrusion across rooms within milliseconds using dual infrared optics while ignoring pets up to 20 kg and air-conditioner drafts.',
    spec: '12 m range · Pet immune',
  },
  {
    name: 'Ajax DoorProtect',
    role: 'Magnetic Opening Detector',
    image: ajaxDoorProtectHdImg,
    description:
      'Slim two-piece magnetic contact mounted on main wooden doors or windows to immediately catch unauthorized opening attempts and trigger the siren.',
    spec: 'Reed switch · Instant breach alert',
  },
  {
    name: 'Ajax SpaceControl',
    role: '4-Button Keyfob Remote',
    image: ajaxSpaceControlHdImg,
    description:
      'Tactile oval wireless remote with recessed cross divider for one-press Arm, Night Mode, Disarm, and Panic siren activation with LED confirmation.',
    spec: 'Encrypted rolling code · 1,300 m',
  },
];

interface SecuritySolutionStudioProps {
  eyebrow: string;
  title: string;
  onBackToSolutions: () => void;
}

type SecurityModel = 'lock' | 'alarm' | 'cctv' | 'vdp';

const SECURITY_MODELS: {
  id: SecurityModel;
  label: string;
  brand: string;
  subtitle: string;
  specBadge: string;
}[] = [
  {
    id: 'lock',
    label: 'Biometric Smart Lock',
    brand: 'YALE · ONETOUCH',
    subtitle: 'Green biometric fingerprint scan that unlocks & opens your main oak door',
    specBadge: 'Biometric Scan',
  },
  {
    id: 'alarm',
    label: 'Ajax Siren System',
    brand: 'AJAX',
    subtitle: 'SpaceControl remote, intruder attempt simulation, 105 dB siren & app alert',
    specBadge: 'HomeSiren 105 dB',
  },
  {
    id: 'cctv',
    label: 'Hikvision 360° CCTV',
    brand: 'HIKVISION',
    subtitle: '360° PTZ dome camera on the right eave actively tracking walking visitors',
    specBadge: '360° PTZ AI',
  },
  {
    id: 'vdp',
    label: 'Video Door Phone',
    brand: 'ONETOUCH',
    subtitle: 'Outdoor bell station & 7" indoor monitor showing company logo on ring',
    specBadge: '7" HD Intercom',
  },
];

/* Real-time articulated walking human + pixel-locked Hikvision AcuSense AI tracking HUD */
const AcuSenseHumanTracker: React.FC<{
  walkKey: number;
  camMode: 'colorvu' | 'ir' | 'day';
  onArrive?: () => void;
}> = ({ walkKey, camMode, onArrive }) => {
  const rafRef = useRef<number | null>(null);
  const startRef = useRef<number>(0);
  const arrivedRef = useRef(false);
  const onArriveRef = useRef(onArrive);
  onArriveRef.current = onArrive;

  // Direct SVG/DOM refs for silky 60fps tracking with zero React re-renders per frame
  const shadowRef = useRef<SVGEllipseElement>(null);
  const personRef = useRef<SVGGElement>(null);
  const leftLegRef = useRef<SVGPathElement>(null);
  const rightLegRef = useRef<SVGPathElement>(null);
  const leftShoeRef = useRef<SVGEllipseElement>(null);
  const rightShoeRef = useRef<SVGEllipseElement>(null);
  const leftArmRef = useRef<SVGPathElement>(null);
  const rightArmRef = useRef<SVGPathElement>(null);
  const boxRef = useRef<SVGRectElement>(null);
  const fillRef = useRef<SVGRectElement>(null);
  const bracketsRef = useRef<SVGPathElement>(null);
  const topTagRef = useRef<SVGGElement>(null);
  const topTagTextRef = useRef<SVGTextElement>(null);
  const botTagRef = useRef<SVGGElement>(null);
  const botTagTextRef = useRef<SVGTextElement>(null);
  const trailRef = useRef<SVGGElement>(null);
  const scanLineRef = useRef<SVGLineElement>(null);
  // 360° PTZ camera refs on the right side of the house
  const ptzHeadRef = useRef<SVGGElement>(null);
  const ptzConeRef = useRef<SVGPolygonElement>(null);
  const ptzLabelRef = useRef<SVGTextElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    arrivedRef.current = false;
    startRef.current = performance.now();
    const walkDurationMs = 3800;
    const trailDots: { x: number; y: number }[] = [];
    let isVisible = true;
    let isTabVisible = !document.hidden;
    let disposed = false;

    const drawFrame = (ts: number) => {
      rafRef.current = null;
      if (disposed || !isVisible || !isTabVisible) return;
      const elapsed = ts - startRef.current;
      const rawT = Math.min(1, elapsed / walkDurationMs);
      // Smooth deceleration approaching the oak door landing
      const easeT = 1 - Math.pow(1 - rawT, 2.35);
      const isWalking = rawT < 0.995;

      // Trajectory: bottom center porch walkway -> top landing facing oak door & Yale handle
      const footX = 838 + (778 - 838) * easeT;
      const footY = 892 + (724 - 892) * easeT;
      // Realistic perspective scale: 1.78m visitor standing in front of 2.55m luxury door
      const scale = 1.18 + (0.94 - 1.18) * easeT;

      // Stride oscillation slows gracefully to neutral standing pose upon arrival
      const strideAmp = isWalking ? Math.sin((1 - rawT) * Math.PI * 0.5) * 1.0 : 0;
      const phase = (elapsed / 1000) * 6.4;
      const swing = Math.sin(phase) * strideAmp;
      const bob = isWalking ? Math.abs(Math.cos(phase)) * 4.2 * strideAmp : Math.sin((elapsed / 1000) * 2.2) * 1.1;

      if (personRef.current) {
        personRef.current.setAttribute(
          'transform',
          `translate(${footX.toFixed(1)} ${(footY - bob).toFixed(1)}) scale(${scale.toFixed(3)})`
        );
      }

      // Grounded porch contact shadow beneath feet
      if (shadowRef.current) {
        shadowRef.current.setAttribute('cx', footX.toFixed(1));
        shadowRef.current.setAttribute('cy', (footY + 2).toFixed(1));
        shadowRef.current.setAttribute('rx', (36 * scale).toFixed(1));
        shadowRef.current.setAttribute('ry', (8.5 * scale).toFixed(1));
      }

      // Articulated back-view legs & feet (local origin 0,0 is ground between shoes)
      const lFootY = -Math.max(0, swing) * 15;
      const rFootY = -Math.max(0, -swing) * 15;
      const lKneeX = -11 - swing * 1.8;
      const rKneeX = 11 + swing * 1.8;

      if (leftLegRef.current) {
        leftLegRef.current.setAttribute(
          'd',
          `M -16 -124 L ${lKneeX.toFixed(1)} -64 L -12 ${lFootY.toFixed(1)} L -26 ${lFootY.toFixed(1)} L -28 -68 L -28 -124 Z`
        );
      }
      if (rightLegRef.current) {
        rightLegRef.current.setAttribute(
          'd',
          `M 16 -124 L ${rKneeX.toFixed(1)} -64 L 12 ${rFootY.toFixed(1)} L 26 ${rFootY.toFixed(1)} L 28 -68 L 28 -124 Z`
        );
      }
      if (leftShoeRef.current) {
        leftShoeRef.current.setAttribute('cy', (lFootY - 2).toFixed(1));
      }
      if (rightShoeRef.current) {
        rightShoeRef.current.setAttribute('cy', (rFootY - 2).toFixed(1));
      }

      // Articulated swinging arms (natural counter-phase with legs)
      const lArmSwing = -swing * 10;
      const rArmSwing = swing * 10;
      if (leftArmRef.current) {
        leftArmRef.current.setAttribute(
          'd',
          `M -30 -208 Q ${(-43 + lArmSwing * 0.45).toFixed(1)} -164 ${(-36 + lArmSwing * 0.85).toFixed(1)} -120`
        );
      }
      if (rightArmRef.current) {
        rightArmRef.current.setAttribute(
          'd',
          `M 30 -208 Q ${(43 + rArmSwing * 0.45).toFixed(1)} -164 ${(36 + rArmSwing * 0.85).toFixed(1)} -120`
        );
      }

      // Live AcuSense AI bounding box strictly locked to human silhouette bounds
      const halfW = 54 * scale;
      const headTop = footY - bob - 278 * scale;
      const boxX = footX - halfW;
      const boxY = Math.max(20, headTop);
      const boxW = halfW * 2;
      const boxH = Math.min(896 - boxY, footY + 8 - boxY);
      const c = 18; // corner bracket length

      if (boxRef.current && fillRef.current && bracketsRef.current) {
        boxRef.current.setAttribute('x', boxX.toFixed(1));
        boxRef.current.setAttribute('y', boxY.toFixed(1));
        boxRef.current.setAttribute('width', boxW.toFixed(1));
        boxRef.current.setAttribute('height', boxH.toFixed(1));

        fillRef.current.setAttribute('x', boxX.toFixed(1));
        fillRef.current.setAttribute('y', boxY.toFixed(1));
        fillRef.current.setAttribute('width', boxW.toFixed(1));
        fillRef.current.setAttribute('height', boxH.toFixed(1));

        bracketsRef.current.setAttribute(
          'd',
          [
            `M ${boxX} ${boxY + c} V ${boxY} H ${boxX + c}`,
            `M ${boxX + boxW - c} ${boxY} H ${boxX + boxW} V ${boxY + c}`,
            `M ${boxX} ${boxY + boxH - c} V ${boxY + boxH} H ${boxX + c}`,
            `M ${boxX + boxW - c} ${boxY + boxH} H ${boxX + boxW} V ${boxY + boxH - c}`,
          ].join(' ')
        );
      }

      // Subtle vertical radar scanline gliding inside bounding box
      if (scanLineRef.current) {
        const scanPct = (elapsed % 1800) / 1800;
        const sy = boxY + scanPct * boxH;
        scanLineRef.current.setAttribute('x1', (boxX + 4).toFixed(1));
        scanLineRef.current.setAttribute('x2', (boxX + boxW - 4).toFixed(1));
        scanLineRef.current.setAttribute('y1', sy.toFixed(1));
        scanLineRef.current.setAttribute('y2', sy.toFixed(1));
      }

      // Confidence & live distance telemetry pinned to bounding box
      const conf = Math.min(99, Math.round(94 + easeT * 5));
      const dist = (4.6 - easeT * 3.9).toFixed(1);
      if (topTagRef.current && topTagTextRef.current) {
        topTagRef.current.setAttribute('transform', `translate(${boxX.toFixed(1)} ${Math.max(24, boxY - 26).toFixed(1)})`);
        topTagTextRef.current.textContent = `HUMAN ${conf}% · ID #01`;
      }
      if (botTagRef.current && botTagTextRef.current) {
        botTagRef.current.setAttribute(
          'transform',
          `translate(${boxX.toFixed(1)} ${Math.min(872, boxY + boxH + 6).toFixed(1)})`
        );
        botTagTextRef.current.textContent = isWalking
          ? `${dist}m · APPROACHING`
          : `AT DOOR · TRACK LOCKED`;
      }

      // Subtle trajectory breadcrumb dots behind walking human
      if (isWalking && trailRef.current && (trailDots.length === 0 || Math.hypot(footX - trailDots[trailDots.length - 1].x, footY - trailDots[trailDots.length - 1].y) > 22)) {
        trailDots.push({ x: footX, y: footY });
        if (trailDots.length > 9) trailDots.shift();
        trailRef.current.innerHTML = trailDots
          .map(
            (pt, idx) =>
              `<circle cx="${pt.x.toFixed(1)}" cy="${pt.y.toFixed(1)}" r="${(2.5 + idx * 0.45).toFixed(1)}" fill="#fbbf24" opacity="${(0.18 + (idx / trailDots.length) * 0.65).toFixed(2)}" />`
          )
          .join('');
      }

      // Live 360° PTZ camera tracking mounted on the right side eave (1272, 224)
      const camX = 1272;
      const camY = 224;
      const targetX = footX;
      const targetY = footY - 140 * scale;
      const dx = targetX - camX;
      const dy = targetY - camY;
      const len = Math.max(1, Math.hypot(dx, dy));
      const ux = dx / len;
      const uy = dy / len;
      // Normal perpendicular to cone ray for FOV spread
      const nx = -uy;
      const ny = ux;
      const angleDeg = (Math.atan2(dy, dx) * 180) / Math.PI;
      const panDisplay = Math.round(angleDeg - 135);

      if (ptzHeadRef.current) {
        ptzHeadRef.current.setAttribute(
          'transform',
          `translate(${camX} ${camY}) rotate(${(angleDeg - 90).toFixed(1)})`
        );
      }
      if (ptzConeRef.current) {
        const halfSpread = 52 * scale;
        const p1x = (targetX + nx * halfSpread).toFixed(1);
        const p1y = (targetY + ny * halfSpread).toFixed(1);
        const p2x = (targetX - nx * halfSpread).toFixed(1);
        const p2y = (targetY - ny * halfSpread).toFixed(1);
        ptzConeRef.current.setAttribute(
          'points',
          `${camX + ux * 20},${camY + uy * 20} ${p1x},${p1y} ${p2x},${p2y}`
        );
      }
      if (ptzLabelRef.current) {
        ptzLabelRef.current.textContent = `PTZ 360° · PAN ${panDisplay >= 0 ? '+' : ''}${panDisplay}°`;
      }

      if (!isWalking && !arrivedRef.current) {
        arrivedRef.current = true;
        onArriveRef.current?.();
      }

      rafRef.current = requestAnimationFrame(drawFrame);
    };

    const resume = () => {
      if (disposed || !isVisible || !isTabVisible || rafRef.current !== null) return;
      rafRef.current = requestAnimationFrame(drawFrame);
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
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [walkKey]);

  const jacketColor = camMode === 'ir' ? '#2c2c2c' : '#262930';
  const jacketHighlight = camMode === 'ir' ? '#7a7a7a' : '#8e7d63';
  const trouserColor = camMode === 'ir' ? '#1e1e1e' : '#1b1d22';
  const accentColor = camMode === 'ir' ? '#38bdf8' : '#fbbf24';

  return (
    <svg
      ref={svgRef}
      aria-hidden="true"
      viewBox="0 0 1600 900"
      className="pointer-events-none absolute inset-0 h-full w-full"
    >
      <defs>
        <filter id="sec-shadow-blur" x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="8" />
        </filter>
        <linearGradient id="sec-coat-grad" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor={camMode === 'ir' ? '#3d3d3d' : '#3a342c'} />
          <stop offset="50%" stopColor={jacketColor} />
          <stop offset="100%" stopColor={camMode === 'ir' ? '#222' : '#1c1d22'} />
        </linearGradient>
        <linearGradient id="sec-rim-top" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={camMode === 'ir' ? 'rgba(220,220,220,0.45)' : 'rgba(255,222,162,0.52)'} />
          <stop offset="35%" stopColor="rgba(255,222,162,0)" />
        </linearGradient>
      </defs>

      {/* Motion trajectory dots along stone path */}
      <g ref={trailRef} />

      {/* Ground contact shadow under human's shoes */}
      <ellipse ref={shadowRef} cx="838" cy="894" rx="42" ry="10" fill="rgba(12,10,8,0.55)" filter="url(#sec-shadow-blur)" />

      {/* Articulated Human Figure (rear view walking toward front oak door) */}
      <g ref={personRef} transform="translate(838 892) scale(1.18)">
        {/* Legs */}
        <path ref={leftLegRef} fill={trouserColor} d="M -16 -124 L -11 -64 L -12 0 L -26 0 L -28 -68 L -28 -124 Z" />
        <path ref={rightLegRef} fill={trouserColor} d="M 16 -124 L 11 -64 L 12 0 L 26 0 L 28 -68 L 28 -124 Z" />
        {/* Shoes */}
        <ellipse ref={leftShoeRef} cx="-19" cy="-2" rx="10" ry="5" fill="#121213" />
        <ellipse ref={rightShoeRef} cx="19" cy="-2" rx="10" ry="5" fill="#121213" />

        {/* Swinging tailored sleeves */}
        <path
          ref={leftArmRef}
          d="M -30 -208 Q -43 -164 -36 -120"
          fill="none"
          stroke={jacketColor}
          strokeWidth="15"
          strokeLinecap="round"
        />
        <path
          ref={rightArmRef}
          d="M 30 -208 Q 43 -164 36 -120"
          fill="none"
          stroke={jacketColor}
          strokeWidth="15"
          strokeLinecap="round"
        />

        {/* Tailored wool coat torso (rear silhouette) */}
        <path
          d="M -32 -208 Q 0 -221 32 -208 L 36 -116 Q 0 -110 -36 -116 Z"
          fill="url(#sec-coat-grad)"
        />
        {/* Warm soffit downlight rim along shoulders */}
        <path
          d="M -32 -208 Q 0 -221 32 -208 L 30 -184 Q 0 -192 -30 -184 Z"
          fill="url(#sec-rim-top)"
        />
        {/* Subtle rear seam & collar */}
        <line x1="0" y1="-212" x2="0" y2="-116" stroke={jacketHighlight} strokeOpacity="0.22" strokeWidth="1.5" />
        <path d="M -12 -215 Q 0 -208 12 -215" fill="none" stroke={jacketHighlight} strokeOpacity="0.45" strokeWidth="2.4" />

        {/* Neck & Head (rear view with warm overhead soffit hair highlight) */}
        <rect x="-8" y="-232" width="16" height="18" rx="4" fill={camMode === 'ir' ? '#8c8c8c' : '#a88367'} />
        <ellipse cx="0" cy="-250" rx="17" ry="22" fill={camMode === 'ir' ? '#242424' : '#241e19'} />
        <path
          d="M -14 -261 Q 0 -274 14 -261"
          fill="none"
          stroke={camMode === 'ir' ? 'rgba(220,220,220,0.45)' : 'rgba(255,220,160,0.4)'}
          strokeWidth="2.2"
          strokeLinecap="round"
        />
      </g>

      {/* AcuSense AI Real-Time Tracking Reticle */}
      <rect ref={fillRef} fill={accentColor} fillOpacity="0.08" />
      <rect
        ref={boxRef}
        fill="none"
        stroke={accentColor}
        strokeOpacity="0.48"
        strokeWidth="1.5"
        strokeDasharray="6 4"
      />
      <path ref={bracketsRef} fill="none" stroke={accentColor} strokeWidth="4" strokeLinecap="square" />
      <line ref={scanLineRef} stroke={accentColor} strokeOpacity="0.42" strokeWidth="1.5" />

      {/* Top Tracking Classification Chip */}
      <g ref={topTagRef}>
        <rect x="0" y="0" width="156" height="22" rx="2" fill={accentColor} />
        <text
          ref={topTagTextRef}
          x="8"
          y="15"
          fill="#12110f"
          fontSize="11.5"
          fontWeight="700"
          fontFamily="Manrope, sans-serif"
          letterSpacing="0.06em"
        >
          HUMAN 94% · ID #01
        </text>
      </g>

      {/* Bottom Live Distance / Tracking Status Chip */}
      <g ref={botTagRef}>
        <rect x="0" y="0" width="156" height="20" rx="2" fill="rgba(16,15,13,0.88)" stroke={accentColor} strokeWidth="1" />
        <text
          ref={botTagTextRef}
          x="8"
          y="13.5"
          fill={accentColor}
          fontSize="10"
          fontWeight="600"
          fontFamily="Manrope, sans-serif"
          letterSpacing="0.06em"
        >
          4.6m · APPROACHING
        </text>
      </g>

      {/* Dynamic 360° PTZ Tracking FOV Cone from Right-Side House Camera */}
      <polygon
        ref={ptzConeRef}
        points="1272,224 838,700 890,760"
        fill={camMode === 'ir' ? 'rgba(56,189,248,0.16)' : 'rgba(251,191,36,0.14)'}
        stroke={accentColor}
        strokeOpacity="0.38"
        strokeWidth="1.5"
        strokeDasharray="8 6"
      />

      {/* Right-Side 360° Dome PTZ Camera Mount & Rotating Turret */}
      <g>
        {/* Architectural wall/soffit bracket */}
        <path d="M 1244 176 H 1300 V 196 H 1244 Z" fill="#f3f4f6" stroke="#9ca3af" strokeWidth="1.5" />
        <rect x="1256" y="194" width="32" height="14" rx="3" fill="#e5e7eb" />
        {/* Fixed outer white 360° collar */}
        <ellipse cx="1272" cy="212" rx="34" ry="12" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="2" />
        {/* Dark recessed optical track ring */}
        <circle cx="1272" cy="224" r="27" fill="#111827" stroke="#334155" strokeWidth="2.5" />
        {/* Rotating PTZ Lens Eyeball locked onto walking human */}
        <g ref={ptzHeadRef} transform="translate(1272 224) rotate(35)">
          <circle cx="0" cy="0" r="22" fill="#1e293b" />
          {/* Optical lens barrel pointing downward (+Y in local coords) */}
          <ellipse cx="0" cy="10" rx="10" ry="8" fill="#0f172a" stroke="#64748b" strokeWidth="1.5" />
          <circle cx="0" cy="11" r="5" fill="#020617" stroke={accentColor} strokeWidth="1.6" />
          <circle cx="-2" cy="9" r="1.5" fill="rgba(255,255,255,0.85)" />
          {/* Active IR / Tracking LED dots */}
          <circle cx="-11" cy="7" r="1.8" fill="#ef4444" />
          <circle cx="11" cy="7" r="1.8" fill="#22c55e" />
        </g>
        {/* Live PTZ Pan Telemetry Pill */}
        <rect x="1196" y="258" width="152" height="22" rx="3" fill="rgba(15,17,20,0.88)" stroke={accentColor} strokeWidth="1.2" />
        <text
          ref={ptzLabelRef}
          x="1272"
          y="273"
          textAnchor="middle"
          fill={accentColor}
          fontSize="10"
          fontWeight="700"
          fontFamily="Manrope, sans-serif"
          letterSpacing="0.06em"
        >
          PTZ 360° · PAN +0°
        </text>
      </g>
    </svg>
  );
};

export const SecuritySolutionStudio: React.FC<SecuritySolutionStudioProps> = ({
  eyebrow,
  title,
  onBackToSolutions,
}) => {
  const [model, setModel] = useState<SecurityModel>('lock');

  // Smart lock state (green biometric scan ONLY on the live lock)
  const [doorUnlocked, setDoorUnlocked] = useState(false);
  const [isScanning, setIsScanning] = useState(false);
  const [lockNote, setLockNote] = useState('Touch green fingerprint sensor or door handle to scan');
  const scanTimerRef = useRef<number | null>(null);

  // Ajax Siren System state
  const [armMode, setArmMode] = useState<'disarmed' | 'home' | 'away'>('disarmed');
  const [sirenActive, setSirenActive] = useState(false);
  const [intruderWalkKey, setIntruderWalkKey] = useState(0);
  const [showIntruder, setShowIntruder] = useState(false);
  const [ajaxPopupOpen, setAjaxPopupOpen] = useState(false);
  const [ajaxPopupType, setAjaxPopupType] = useState<'intruder' | 'panic'>('intruder');
  const [remoteLedFlash, setRemoteLedFlash] = useState<'none' | 'green' | 'red'>('none');
  const ledFlashTimerRef = useRef<number | null>(null);
  const sirenAudioRef = useRef<AudioContext | null>(null);

  // CCTV state — AcuSense AI defaults OFF so customer triggers walk & 360° tracking manually
  const [camMode, setCamMode] = useState<'colorvu' | 'ir' | 'day'>('colorvu');
  const [aiBoxes, setAiBoxes] = useState(false);
  const [walkKey, setWalkKey] = useState(0);

  // Activity feed
  const [logs, setLogs] = useState<string[]>([
    'Main oak door locked · Touch green scanner to unlock',
  ]);

  useEffect(() => {
    return () => {
      if (scanTimerRef.current !== null) window.clearTimeout(scanTimerRef.current);
      if (ledFlashTimerRef.current !== null) window.clearTimeout(ledFlashTimerRef.current);
    };
  }, []);

  const flashRemoteLed = (color: 'green' | 'red') => {
    setRemoteLedFlash(color);
    if (ledFlashTimerRef.current !== null) window.clearTimeout(ledFlashTimerRef.current);
    ledFlashTimerRef.current = window.setTimeout(() => {
      setRemoteLedFlash('none');
      ledFlashTimerRef.current = null;
    }, 520);
  };

  const playSirenPulse = () => {
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = sirenAudioRef.current ?? new AudioCtx();
      sirenAudioRef.current = ctx;
      if (ctx.state === 'suspended') void ctx.resume();
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(760, now);
      osc.frequency.linearRampToValueAtTime(1180, now + 0.35);
      osc.frequency.linearRampToValueAtTime(760, now + 0.7);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.06, now + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.75);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.8);
    } catch {
      // Safe fallback when browser blocks Web Audio
    }
  };

  const addLog = (msg: string) =>
    setLogs((prev) => [msg, ...prev].slice(0, 4));

  const handleSelectModel = (next: SecurityModel) => {
    if (scanTimerRef.current !== null) {
      window.clearTimeout(scanTimerRef.current);
      scanTimerRef.current = null;
    }
    setIsScanning(false);
    setModel(next);
    if (next !== 'alarm') {
      setSirenActive(false);
      setShowIntruder(false);
      setAjaxPopupOpen(false);
    }
    if (next === 'alarm' && doorUnlocked) {
      setDoorUnlocked(false);
      setLockNote('Door auto-locked for Ajax Siren System');
      addLog('Oak door closed & locked for Ajax Siren System');
    }
  };

  const handleAjaxArm = (mode: 'away' | 'home') => {
    setArmMode(mode);
    setSirenActive(false);
    setAjaxPopupOpen(false);
    setDoorUnlocked(false);
    flashRemoteLed('green');
    setShowIntruder(true);
    setIntruderWalkKey((k) => k + 1);
    addLog(
      mode === 'away'
        ? 'Ajax Armed (Away) via SpaceControl — simulating intruder entry attempt'
        : 'Ajax Night Mode active — monitoring front door breach'
    );
  };

  const handleAjaxDisarm = () => {
    setArmMode('disarmed');
    setSirenActive(false);
    setShowIntruder(false);
    setAjaxPopupOpen(false);
    flashRemoteLed('green');
    addLog('Ajax Disarmed via SpaceControl — HomeSiren silenced');
  };

  const handleAjaxPanic = () => {
    setSirenActive(true);
    setAjaxPopupType('panic');
    setAjaxPopupOpen(true);
    flashRemoteLed('red');
    playSirenPulse();
    addLog('PANIC pressed on SpaceControl — HomeSiren 105 dB active!');
  };

  const handleIntruderDoorBreach = () => {
    setSirenActive(true);
    setAjaxPopupType('intruder');
    setAjaxPopupOpen(true);
    flashRemoteLed('red');
    playSirenPulse();
    addLog('Alarm: Front Door — DoorProtect breach triggered HomeSiren (105 dB)');
  };

  const unlockDoor = (via: string) => {
    setIsScanning(false);
    setDoorUnlocked(true);
    setLockNote(`Verified via ${via} — oak door swung open`);
    addLog(`Door unlocked & opened via ${via}`);
    if (armMode !== 'disarmed') {
      setArmMode('disarmed');
      setSirenActive(false);
      setShowIntruder(false);
      setAjaxPopupOpen(false);
      addLog('Ajax auto-disarmed by authorized entry');
    }
  };

  const triggerBiometricScan = (sourceLabel = 'Biometric Fingerprint') => {
    if (isScanning) return;
    if (doorUnlocked) return;
    setIsScanning(true);
    setLockNote('Scanning green fingerprint ridges...');
    addLog('Green biometric sensor scanning fingerprint...');
    if (scanTimerRef.current !== null) {
      window.clearTimeout(scanTimerRef.current);
    }
    scanTimerRef.current = window.setTimeout(() => {
      scanTimerRef.current = null;
      unlockDoor(sourceLabel);
    }, 1050);
  };

  const relockDoor = () => {
    if (scanTimerRef.current !== null) {
      window.clearTimeout(scanTimerRef.current);
      scanTimerRef.current = null;
    }
    setIsScanning(false);
    setDoorUnlocked(false);
    setLockNote('Door re-locked · Touch green sensor to scan');
    addLog('Oak door closed & locked securely');
  };

  return (
    <div className="bg-surface">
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
                  Switch between Biometric Smart Lock, Ajax Siren System, Hikvision 360° CCTV, and OneTouch Video Door Phone to test every security layer live.
                </p>
              </div>
              <div className="page-cta-1 flex flex-wrap gap-2">
                {['Biometric Access', 'Ajax Siren Kit', '360° PTZ AI', 'Video Door Phone'].map((chip) => (
                  <span
                    key={chip}
                    className="rounded-sm border border-border-subtle bg-surface px-3 py-1.5 font-label text-[11px] text-on-surface-muted"
                  >
                    {chip}
                  </span>
                ))}
              </div>
            </div>

            {/* ─── SELECT SECURITY MODEL TABS (4 Models) ─── */}
            <div className="mt-gutter-lg px-2 sm:px-0">
              <span className="page-eyebrow mb-3 block font-label text-label-eyebrow uppercase text-primary-text">
                Select Security System Model
              </span>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4" role="tablist">
                {SECURITY_MODELS.map((item) => {
                  const active = item.id === model;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => handleSelectModel(item.id)}
                      className={`flex cursor-pointer flex-col gap-1.5 rounded-sm border p-4 text-left transition-all ${
                        active
                          ? 'border-on-surface bg-on-surface text-surface-white shadow-sm'
                          : 'border-border-subtle bg-surface text-on-surface hover:border-primary'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className={`font-label text-[10px] uppercase tracking-wider ${active ? 'text-[#e5c998]' : 'text-primary-text'}`}>
                          {item.brand}
                        </span>
                        <span className={`rounded-sm px-2 py-0.5 font-label text-[10px] ${active ? 'bg-primary/20 text-[#e7cba0]' : 'border border-border-subtle bg-white text-on-surface-muted'}`}>
                          {item.specBadge}
                        </span>
                      </div>
                      <span className="font-headline text-xl">{item.label}</span>
                      <span className={`font-body text-xs ${active ? 'text-white/75' : 'text-on-surface-muted'}`}>
                        {item.subtitle}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* ─── INLINE KEYFRAMES FOR GREEN BIOMETRIC LASER SWEEP ─── */}
            <style>{`
              @keyframes sn-bio-sweep {
                0% { top: 10%; opacity: 0.25; }
                50% { top: 86%; opacity: 1; }
                100% { top: 10%; opacity: 0.25; }
              }
            `}</style>

            {/* ─── LIVE INTERACTIVE STAGE ─── */}
            {model === 'vdp' ? (
              <div className="mt-gutter-xl">
                <VideoDoorPhoneStage onEvent={addLog} />
              </div>
            ) : (
            <div className="mt-gutter-xl grid grid-cols-1 items-center gap-gutter-xl lg:grid-cols-[minmax(0,1fr)_310px]">
              {/* Left: Zoomed-in Oak Door (Biometric Lock) OR Wide Dusk Villa Portico (Ajax / CCTV) */}
              {model === 'lock' ? (
                <div className="page-stage-reveal relative -mx-2 aspect-[560/394] w-[calc(100%+16px)] overflow-hidden bg-[#1e1710] sm:mx-0 sm:w-full sm:rounded-sm">
                  {/* Base zoomed-in attached oak door photograph */}
                  <img
                    src={BIOMETRIC_CLOSEUP_DOOR_IMG}
                    alt="Close-up architectural fluted oak entry door with smart biometric lock"
                    className="h-full w-full select-none object-cover"
                  />

                  {/* Warm interior foyer light spilling naturally across stone threshold when door opens */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute left-[32%] top-[87%] h-[13%] w-[40%] mix-blend-screen transition-opacity duration-700"
                    style={{
                      opacity: doorUnlocked ? 0.78 : 0,
                      background:
                        'radial-gradient(ellipse at 50% 0%, rgba(255,220,148,0.92) 0%, rgba(255,194,102,0.34) 55%, transparent 80%)',
                    }}
                  />

                  {/* Exact doorway frame: sunlit house interior revealed behind swinging oak door leaf */}
                  <div
                    className="absolute left-[34.4%] top-[2.3%] h-[88.6%] w-[35.1%]"
                    style={{ perspective: '1250px' }}
                  >
                    {/* Interior Foyer Layer (exact matched open-door view of the same villa) */}
                    <div className="absolute inset-0 overflow-hidden bg-[#2b2116]">
                      <img
                        src={securityOpenBgImg}
                        alt="Warm sunlit interior foyer revealed when the biometric smart door opens"
                        className="absolute max-w-none select-none"
                        style={{
                          width: '672.27%',
                          height: '211.27%',
                          left: '-291.60%',
                          top: '-69.01%',
                        }}
                      />
                      {/* Soft architectural hinge & top jamb depth shadow inside open doorway */}
                      <div className="pointer-events-none absolute inset-x-0 top-0 h-[10%] bg-gradient-to-b from-black/28 to-transparent" />
                      <div className="pointer-events-none absolute inset-y-0 left-0 w-[6%] bg-gradient-to-r from-black/24 to-transparent" />
                      <div className="pointer-events-none absolute inset-y-0 right-0 w-[10%] bg-gradient-to-l from-black/32 to-transparent" />
                    </div>

                    {/* Swinging fluted oak door leaf cropped cleanly from attached photo */}
                    <div
                      className="absolute inset-0 origin-right overflow-hidden transition-all ease-[cubic-bezier(0.22,0.75,0.25,1)]"
                      style={{
                        transform: doorUnlocked ? 'rotateY(-84deg)' : 'rotateY(0deg)',
                        opacity: doorUnlocked ? 0 : 1,
                        transitionDuration: doorUnlocked ? '920ms' : '740ms',
                        boxShadow: doorUnlocked
                          ? '-22px 0 38px rgba(0,0,0,0.52)'
                          : 'none',
                      }}
                    >
                      <img
                        src={BIOMETRIC_CLOSEUP_DOOR_IMG}
                        alt=""
                        className="absolute max-w-none select-none"
                        style={{
                          width: '284.90%',
                          height: '112.87%',
                          left: '-98.01%',
                          top: '-2.60%',
                        }}
                      />
                      {/* Wood rotation shading */}
                      <div
                        className="pointer-events-none absolute inset-0 transition-opacity duration-700"
                        style={{
                          opacity: doorUnlocked ? 0.5 : 0,
                          background:
                            'linear-gradient(90deg, rgba(18,12,6,0.58) 0%, rgba(18,12,6,0.16) 32%, transparent 72%)',
                        }}
                      />
                      <div className="pointer-events-none absolute inset-y-0 left-0 w-[3px] bg-[#3f2d1c]" />
                    </div>

                    {/* Full-door clean interactive touch target (no stuck floating fingerprint icon) */}
                    <button
                      type="button"
                      onClick={() => {
                        if (doorUnlocked) relockDoor();
                        else triggerBiometricScan('Door Biometric Lock');
                      }}
                      aria-label={
                        doorUnlocked
                          ? 'Click to close and re-lock oak door'
                          : 'Touch door to scan fingerprint and open'
                      }
                      className="absolute inset-0 cursor-pointer touch-manipulation bg-transparent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-emerald-400"
                    />
                  </div>

                  {/* Top-left subtle status badge */}
                  <div className="pointer-events-none absolute left-3 top-3 flex items-center gap-2 rounded-sm bg-[#141311]/85 px-3 py-1.5 font-label text-[10px] uppercase tracking-wider text-white">
                    <span
                      className={`h-2 w-2 rounded-full ${
                        isScanning
                          ? 'animate-ping bg-emerald-400'
                          : doorUnlocked
                            ? 'bg-emerald-400'
                            : 'bg-emerald-500'
                      }`}
                    />
                    {isScanning
                      ? 'SCANNING BIOMETRIC...'
                      : doorUnlocked
                        ? 'OAK DOOR OPEN · INTERIOR VIEW'
                        : 'TOUCH DOOR TO SCAN'}
                  </div>
                </div>
              ) : (
                <div className="page-stage-reveal relative -mx-2 aspect-[16/9] w-[calc(100%+16px)] overflow-hidden bg-[#161513] sm:mx-0 sm:w-full sm:rounded-sm">
                  <img
                    src={securitySceneImg}
                    alt="Luxury villa oak entrance door monitored by smart security"
                    className="h-full w-full object-cover transition-all duration-500"
                    style={{
                      filter:
                        model === 'cctv' && camMode === 'ir'
                          ? 'grayscale(1) contrast(1.22) brightness(0.76)'
                          : model === 'cctv' && camMode === 'day'
                            ? 'brightness(1.22) saturate(1.1)'
                            : 'brightness(1)',
                    }}
                  />

                  {/* Siren Red Deterrence Strobe across portico */}
                  {sirenActive && (
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 animate-pulse bg-red-600/25 mix-blend-screen"
                    />
                  )}

                  {/* Warm interior foyer light spilling naturally across top porch step when door opens */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute left-[38%] top-[78%] h-[16%] w-[26%] mix-blend-screen transition-opacity duration-700"
                    style={{
                      opacity: doorUnlocked ? 0.65 : 0,
                      background:
                        'radial-gradient(ellipse at 50% 0%, rgba(255,214,132,0.85) 0%, rgba(255,194,102,0.28) 55%, transparent 78%)',
                    }}
                  />

                  {/* Real 3D Inward-Swinging Fluted Oak Door & Warm Open Foyer Reveal */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute left-[43.38%] top-[32.67%] h-[47.33%] w-[14.88%]"
                    style={{
                      perspective: '1050px',
                      filter:
                        model === 'cctv' && camMode === 'ir'
                          ? 'grayscale(1) contrast(1.22) brightness(0.76)'
                          : model === 'cctv' && camMode === 'day'
                            ? 'brightness(1.22) saturate(1.1)'
                            : 'brightness(1)',
                    }}
                  >
                    <div className="absolute inset-0 overflow-hidden bg-[#1e1710]">
                      <img
                        src={securityOpenBgImg}
                        alt=""
                        className="absolute max-w-none select-none"
                        style={{
                          width: '672.27%',
                          height: '211.27%',
                          left: '-291.60%',
                          top: '-69.01%',
                        }}
                      />
                      <div className="pointer-events-none absolute inset-y-0 right-0 w-[12%] bg-gradient-to-l from-black/35 to-transparent" />
                    </div>

                    <div
                      className="absolute inset-0 origin-right overflow-hidden transition-all ease-[cubic-bezier(0.22,0.75,0.25,1)]"
                      style={{
                        transform: doorUnlocked ? 'rotateY(-84deg)' : 'rotateY(0deg)',
                        opacity: doorUnlocked ? 0 : 1,
                        transitionDuration: doorUnlocked ? '850ms' : '720ms',
                        boxShadow: doorUnlocked
                          ? '-18px 0 32px rgba(0,0,0,0.52)'
                          : 'none',
                      }}
                    >
                      <img
                        src={securitySceneImg}
                        alt=""
                        className="absolute max-w-none select-none"
                        style={{
                          width: '672.27%',
                          height: '211.27%',
                          left: '-291.60%',
                          top: '-69.01%',
                        }}
                      />
                      <div
                        className="pointer-events-none absolute inset-0 transition-opacity duration-700"
                        style={{
                          opacity: doorUnlocked ? 0.45 : 0,
                          background:
                            'linear-gradient(90deg, rgba(18,12,6,0.55) 0%, rgba(18,12,6,0.12) 28%, transparent 70%)',
                        }}
                      />
                      <div className="pointer-events-none absolute inset-y-0 left-0 w-[3px] bg-[#3f2d1c]" />
                    </div>
                  </div>

                  {/* Overhead Eave Camera Live Recording Badge */}
                  <div className="absolute left-3 top-3 flex items-center gap-2 rounded-sm bg-[#141311]/85 px-3 py-1.5 font-label text-[10px] uppercase tracking-wider text-white">
                    <span className={`h-2 w-2 rounded-full ${sirenActive ? 'animate-ping bg-red-500' : 'bg-emerald-400'}`} />
                    {sirenActive
                      ? 'HOMESIREN 105 dB · INTRUDER ALERT'
                      : doorUnlocked
                        ? 'OAK DOOR OPEN'
                        : armMode === 'away'
                          ? 'AJAX ARMED · AWAY'
                          : armMode === 'home'
                            ? 'AJAX NIGHT MODE'
                            : 'DISARMED'}
                  </div>

                  {/* Permanent Static 360° PTZ Camera Badge on CCTV view (when AI is off) */}
                  {model === 'cctv' && !aiBoxes && (
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 1600 900"
                      className="pointer-events-none absolute inset-0 h-full w-full"
                    >
                      <g>
                        <path d="M 1244 176 H 1300 V 196 H 1244 Z" fill="#f3f4f6" stroke="#9ca3af" strokeWidth="1.5" />
                        <rect x="1256" y="194" width="32" height="14" rx="3" fill="#e5e7eb" />
                        <ellipse cx="1272" cy="212" rx="34" ry="12" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="2" />
                        <circle cx="1272" cy="224" r="27" fill="#111827" stroke="#334155" strokeWidth="2.5" />
                        <g transform="translate(1272 224)">
                          <circle cx="0" cy="0" r="22" fill="#1e293b" />
                          <ellipse cx="0" cy="10" rx="10" ry="8" fill="#0f172a" stroke="#64748b" strokeWidth="1.5" />
                          <circle cx="0" cy="11" r="5" fill="#020617" stroke="#38bdf8" strokeWidth="1.6" />
                          <circle cx="-2" cy="9" r="1.5" fill="rgba(255,255,255,0.85)" />
                          <circle cx="11" cy="7" r="1.8" fill="#22c55e" />
                        </g>
                        <rect x="1202" y="258" width="140" height="22" rx="3" fill="rgba(15,17,20,0.82)" stroke="#38bdf8" strokeWidth="1" />
                        <text
                          x="1272"
                          y="273"
                          textAnchor="middle"
                          fill="#bae6fd"
                          fontSize="10"
                          fontWeight="600"
                          fontFamily="Manrope, sans-serif"
                          letterSpacing="0.06em"
                        >
                          360° PTZ STANDBY
                        </text>
                      </g>
                    </svg>
                  )}

                  {model === 'cctv' && (
                    <div className="pointer-events-none absolute right-3 top-3 flex items-center gap-1 rounded-sm bg-black/75 px-2 py-1 font-label text-[9px] text-sky-300">
                      <Camera className="h-3 w-3" />{' '}
                      {camMode === 'colorvu' ? 'ColorVu Warm Light' : camMode === 'ir' ? 'IR Night' : 'Day WDR'}
                    </div>
                  )}

                  {model === 'alarm' && showIntruder && (
                    <IntruderDoorAttempt
                      walkKey={intruderWalkKey}
                      onDoorAttempt={handleIntruderDoorBreach}
                    />
                  )}

                  {model === 'cctv' && aiBoxes && (
                    <AcuSenseHumanTracker
                      walkKey={walkKey}
                      camMode={camMode}
                      onArrive={() => addLog('360° PTZ camera locked human target at main oak door')}
                    />
                  )}
                </div>
              )}

              {/* Right: Authentic Replicated Security Controller */}
              <div className="flex flex-col gap-3">
                {model === 'lock' && (
                  <div className="rounded-xl border-[3px] border-emerald-700/70 bg-[#121614] p-5 text-white shadow-xl">
                    <div className="flex items-center justify-between">
                      <span className="font-label text-[10px] uppercase tracking-[0.2em] text-emerald-400">
                        Biometric Fingerprint Lock
                      </span>
                      {doorUnlocked ? (
                        <Unlock className="h-4 w-4 text-emerald-400" />
                      ) : (
                        <Lock className="h-4 w-4 text-emerald-500/80" />
                      )}
                    </div>

                    <div className="my-3 rounded-sm border border-emerald-900/60 bg-black/55 py-2.5 text-center">
                      <span
                        className={`font-display text-xl tracking-[0.22em] ${
                          isScanning
                            ? 'text-emerald-300'
                            : doorUnlocked
                              ? 'text-emerald-400'
                              : 'text-white'
                        }`}
                      >
                        {isScanning ? 'SCANNING' : doorUnlocked ? 'OPEN' : 'LOCKED'}
                      </span>
                      <p className="mt-1 px-2 font-body text-[11px] text-emerald-100/70">
                        {lockNote}
                      </p>
                    </div>

                    {/* Green-Only Biometric Fingerprint Touch Pad */}
                    <button
                      type="button"
                      disabled={isScanning}
                      onClick={() => triggerBiometricScan('Biometric Fingerprint')}
                      aria-label="Touch green fingerprint scanner to scan and open door"
                      className={`group relative mx-auto flex h-44 w-full cursor-pointer flex-col items-center justify-center gap-3 overflow-hidden rounded-xl border-2 transition-all duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-400 ${
                        isScanning
                          ? 'border-emerald-300 bg-emerald-950/90 shadow-[0_0_28px_rgba(16,185,129,0.55),inset_0_0_24px_rgba(16,185,129,0.3)]'
                          : doorUnlocked
                            ? 'border-emerald-400 bg-emerald-900/55 shadow-[0_0_22px_rgba(16,185,129,0.42)]'
                            : 'border-emerald-500/75 bg-gradient-to-b from-[#0b1f17] to-[#081611] shadow-[0_0_16px_rgba(16,185,129,0.22)] hover:border-emerald-400 hover:shadow-[0_0_24px_rgba(16,185,129,0.4)]'
                      }`}
                    >
                      {/* Animated emerald laser scan bar while scanning */}
                      {isScanning && (
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-x-4 h-[3px] rounded-full bg-emerald-300 shadow-[0_0_14px_4px_rgba(52,211,153,0.95)]"
                          style={{ animation: 'sn-bio-sweep 0.9s ease-in-out infinite' }}
                        />
                      )}

                      <span
                        className={`relative flex h-24 w-24 items-center justify-center rounded-full border-2 transition-transform duration-200 ${
                          isScanning
                            ? 'scale-105 border-emerald-300 bg-emerald-500/20'
                            : doorUnlocked
                              ? 'border-emerald-300 bg-emerald-500/25'
                              : 'border-emerald-500/60 bg-emerald-500/10 group-hover:scale-105'
                        }`}
                      >
                        <Fingerprint
                          className={`h-14 w-14 transition-colors ${
                            isScanning
                              ? 'text-emerald-200 drop-shadow-[0_0_12px_rgba(52,211,153,0.95)]'
                              : doorUnlocked
                                ? 'text-emerald-300 drop-shadow-[0_0_10px_rgba(52,211,153,0.8)]'
                                : 'text-emerald-400 drop-shadow-[0_0_8px_rgba(16,185,129,0.65)]'
                          }`}
                        />
                      </span>

                      <span className="font-label text-[11px] font-semibold uppercase tracking-[0.18em] text-emerald-300">
                        {isScanning
                          ? 'Verifying Print...'
                          : doorUnlocked
                            ? 'Fingerprint Verified'
                            : 'Touch to Scan Fingerprint'}
                      </span>
                    </button>

                    {doorUnlocked && (
                      <button
                        type="button"
                        onClick={relockDoor}
                        className="mt-3 w-full cursor-pointer rounded-sm border border-emerald-500/50 bg-emerald-950/60 py-2 font-label text-[11px] font-medium uppercase tracking-wider text-emerald-200 transition-colors hover:border-emerald-400 hover:bg-emerald-900/60"
                      >
                        Re-lock Door
                      </button>
                    )}
                  </div>
                )}

                {model === 'alarm' && (
                  <AjaxSpaceControlRemote
                    armMode={armMode}
                    sirenActive={sirenActive}
                    ledFlash={remoteLedFlash}
                    onArm={() => handleAjaxArm('away')}
                    onNight={() => handleAjaxArm('home')}
                    onDisarm={handleAjaxDisarm}
                    onPanic={handleAjaxPanic}
                  />
                )}

                {model === 'cctv' && (
                  <div className="rounded-xl border-[3px] border-[#3a3834] bg-[#181715] p-5 text-white shadow-xl">
                    <span className="mb-3 block font-label text-[10px] uppercase tracking-[0.2em] text-[#d9a441]">
                      Hikvision · OneTouch Panel
                    </span>
                    <div className="grid grid-cols-3 gap-2">
                      {[
                        { id: 'colorvu' as const, label: 'ColorVu', icon: Eye },
                        { id: 'ir' as const, label: 'IR Night', icon: Moon },
                        { id: 'day' as const, label: 'Day', icon: Sun },
                      ].map(({ id, label, icon: Icon }) => (
                        <button
                          key={id}
                          type="button"
                          onClick={() => setCamMode(id)}
                          className={`flex cursor-pointer flex-col items-center gap-1 rounded-sm border py-2.5 font-label text-[10px] ${
                            camMode === id
                              ? 'border-[#087e8b] bg-[#087e8b] text-white'
                              : 'border-white/15 bg-[#252320] text-white/80'
                          }`}
                        >
                          <Icon className="h-4 w-4" />
                          {label}
                        </button>
                      ))}
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setAiBoxes((prev) => {
                          const next = !prev;
                          if (next) {
                            setWalkKey((k) => k + 1);
                            addLog('AcuSense AI ON — tracking approaching visitor');
                          } else {
                            addLog('AcuSense AI OFF — detection & tracking disabled');
                          }
                          return next;
                        });
                      }}
                      className={`mt-3 flex w-full cursor-pointer items-center justify-center gap-2 rounded-sm border py-2.5 font-label text-xs transition-colors ${
                        aiBoxes ? 'border-amber-400 bg-amber-400/15 text-amber-200' : 'border-white/15 bg-[#252320] hover:border-amber-400/60'
                      }`}
                    >
                      <User className="h-3.5 w-3.5" /> AcuSense AI: {aiBoxes ? 'ON' : 'OFF'}
                    </button>

                    {aiBoxes && (
                      <button
                        type="button"
                        onClick={() => {
                          setWalkKey((k) => k + 1);
                          addLog('Replaying visitor walk & AcuSense tracking');
                        }}
                        className="mt-2 flex w-full cursor-pointer items-center justify-center gap-2 rounded-sm border border-white/20 bg-[#1a344c] py-2 font-label text-[11px] text-white/85 hover:border-[#087e8b]"
                      >
                        <RotateCcw className="h-3.5 w-3.5" /> Replay Human Walk
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => {
                        setModel('vdp');
                        addLog('Switched to OneTouch Video Door Phone replica');
                      }}
                      className="mt-2 flex w-full cursor-pointer items-center justify-center gap-2 rounded-sm bg-[#087e8b] py-2.5 font-label text-xs font-semibold text-white hover:bg-[#076a75]"
                    >
                      <Bell className="h-3.5 w-3.5" /> Open Video Door Phone
                    </button>
                  </div>
                )}

                {/* Shared Live Security Event Log */}
                <div className="rounded-sm border border-border-subtle bg-surface p-3.5">
                  <span className="mb-1.5 block font-label text-[10px] uppercase tracking-wider text-primary-text">
                    Security Event Feed
                  </span>
                  <ul className="space-y-1">
                    {logs.map((line, i) => (
                      <li key={i} className="font-body text-xs text-on-surface-muted">
                        • {line}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
            )}

            {/* Additional Smart Lock Features: PIN Number Lock & RFID Tag Models */}
            {model === 'lock' && (
              <div className="mt-gutter-xl border-t border-border-subtle pt-gutter-xl">
                <div className="mb-gutter-lg max-w-2xl">
                  <span className="mb-2 block font-label text-label-eyebrow uppercase text-primary-text">
                    Additional Access Modes &amp; Models
                  </span>
                  <h2 className="font-headline text-headline-lg text-on-surface">
                    Smart Locks with Number Lock &amp; RFID Tag Openings
                  </h2>
                  <p className="mt-2 font-body text-sm text-on-surface-muted">
                    Every model below pairs instant biometric fingerprint entry with backup PIN number lock codes and encrypted RFID tags or cards for family, staff, and guests.
                  </p>
                </div>

                {/* Two Opening Feature Highlights */}
                <div className="mb-gutter-lg grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div className="rounded-sm border border-border-subtle bg-surface p-5">
                    <div className="mb-2 flex items-center gap-2 text-primary-text">
                      <KeyRound className="h-4 w-4" aria-hidden="true" />
                      <span className="font-label text-[11px] font-semibold uppercase tracking-[0.16em]">
                        Number Lock (PIN Keypad)
                      </span>
                    </div>
                    <p className="font-body text-sm leading-relaxed text-on-surface-muted">
                      Supports anti-peep decoy digits before or after your real code, scheduled visitor PINs, and one-time guest passwords with instant auto-lock after entry.
                    </p>
                  </div>

                  <div className="rounded-sm border border-border-subtle bg-surface p-5">
                    <div className="mb-2 flex items-center gap-2 text-primary-text">
                      <CreditCard className="h-4 w-4" aria-hidden="true" />
                      <span className="font-label text-[11px] font-semibold uppercase tracking-[0.16em]">
                        RFID Tag &amp; Card Access
                      </span>
                    </div>
                    <p className="font-body text-sm leading-relaxed text-on-surface-muted">
                      Tap encrypted Mifare keyfobs or wallet cards for quick hands-free unlocking—ideal for children, elderly parents, and easily revocable staff credentials.
                    </p>
                  </div>
                </div>

                {/* Researched Smart Lock Models Grid */}
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {BIOMETRIC_LOCK_MODELS.map((item) => (
                    <div
                      key={item.model}
                      className="flex flex-col rounded-sm border border-border-subtle bg-surface p-5 transition-colors hover:border-primary/60"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-label text-[10px] font-semibold uppercase tracking-[0.18em] text-primary-text">
                          {item.brand}
                        </span>
                        <span className="rounded-sm border border-border-subtle bg-surface-white px-2 py-0.5 font-label text-[10px] text-on-surface-muted">
                          {item.style}
                        </span>
                      </div>
                      <h3 className="mt-2 font-headline text-xl text-on-surface">
                        {item.model}
                      </h3>
                      <p className="mt-1.5 font-body text-xs leading-relaxed text-on-surface-muted">
                        {item.summary}
                      </p>
                      <div className="mt-4 flex flex-wrap gap-1.5">
                        {item.openings.map((opening) => (
                          <span
                            key={opening}
                            className="rounded-sm border border-emerald-700/25 bg-emerald-500/10 px-2 py-1 font-label text-[10px] font-medium text-emerald-900"
                          >
                            {opening}
                          </span>
                        ))}
                      </div>
                      <span className="mt-auto border-t border-border-subtle pt-3 font-label text-[10px] uppercase tracking-wider text-on-surface-muted">
                        {item.highlight}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* HD Studio Product Showcase Under Ajax Siren System Demonstration */}
            {model === 'alarm' && (
              <div className="mt-gutter-xl border-t border-border-subtle pt-gutter-xl">
                <div className="mb-gutter-lg max-w-2xl">
                  <span className="mb-2 block font-label text-label-eyebrow uppercase text-primary-text">
                    Ajax Siren System Hardware
                  </span>
                  <h2 className="font-headline text-headline-lg text-on-surface">
                    Inside the Exact Ajax Security Kit
                  </h2>
                  <p className="mt-2 font-body text-sm text-on-surface-muted">
                    Every component works together over encrypted Jeweller wireless radio—from instant door-opening detection and indoor siren deterrence to one-press SpaceControl remote arming.
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {AJAX_SIREN_KIT_PRODUCTS.map((product) => (
                    <div
                      key={product.name}
                      className="flex flex-col overflow-hidden rounded-sm border border-border-subtle bg-surface-white transition-colors hover:border-primary/60"
                    >
                      <div className="flex aspect-square w-full items-center justify-center overflow-hidden bg-[#f3f0ea] p-6">
                        <img
                          src={product.image}
                          alt={product.name}
                          referrerPolicy="no-referrer"
                          className="h-full w-full object-contain transition-transform duration-300 hover:scale-105"
                        />
                      </div>
                      <div className="flex flex-1 flex-col p-5">
                        <span className="font-label text-[10px] font-semibold uppercase tracking-[0.16em] text-primary-text">
                          {product.role}
                        </span>
                        <h3 className="mt-1 font-headline text-xl text-on-surface">
                          {product.name}
                        </h3>
                        <p className="mt-1.5 font-body text-xs leading-relaxed text-on-surface-muted">
                          {product.description}
                        </p>
                        <span className="mt-auto border-t border-border-subtle pt-3 font-label text-[10px] uppercase tracking-wider text-on-surface-muted">
                          {product.spec}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Floating Realistic Ajax Mobile App Critical Alert Notification */}
            <AjaxMobileNotificationPopup
              visible={ajaxPopupOpen && model === 'alarm'}
              triggerType={ajaxPopupType}
              onDisarm={handleAjaxDisarm}
              onDismiss={() => setAjaxPopupOpen(false)}
            />
          </div>
        </div>
      </section>

      {/* Footer CTA */}
      <section className="bg-surface-white py-section-sm">
        <div className="anim-up mx-auto max-w-[1360px] px-gutter-lg md:px-gutter-2xl">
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
              Book Security Audit
            </a>
          </div>
        </div>
      </section>
    </div>
  );
};
