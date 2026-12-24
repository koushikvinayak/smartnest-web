import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, CheckCircle2 } from 'lucide-react';
import hallSceneImg from '../../assets/images/knx_hall_clean_ceiling_1798023410010.jpg';

interface KnxSolutionStudioProps {
  eyebrow: string;
  title: string;
  onBackToSolutions: () => void;
}

type SwitchId =
  | 'cove'
  | 'pendant'
  | 'curtains'
  | 'chandelier'
  | 'ac'
  | 'sconce'
  | 'fan'
  | 'floorLamp'
  | 'cinema'
  | 'allOff';

interface SwitchMeta {
  id: SwitchId;
  label: string;
  ga: string;
  watts: number;
  defaultColor: 'cyan' | 'red';
  role: string;
}

const SWITCH_LIST: SwitchMeta[] = [
  // Row 1 (5 icons — matching attached gold-framed 10-switch glass panel)
  { id: 'cove', label: 'Cove Light', ga: '0/0/1', watts: 96, defaultColor: 'cyan', role: 'Recessed ceiling warm LED cove & hall brightness' },
  { id: 'pendant', label: 'Pendant', ga: '0/0/2', watts: 45, defaultColor: 'red', role: 'Designer brass dining pendant beam (left zone)' },
  { id: 'curtains', label: 'Curtains', ga: '1/1/1', watts: 60, defaultColor: 'cyan', role: 'Motorized linen drapes across glass garden doors' },
  { id: 'chandelier', label: 'Accent Glow', ga: '0/0/3', watts: 110, defaultColor: 'red', role: 'Upper ambient wash across travertine feature wall' },
  { id: 'ac', label: 'Split AC', ga: '2/0/1', watts: 1280, defaultColor: 'cyan', role: 'Wall-mounted AC unit with cool airflow & thermostat' },
  // Row 2 (5 icons)
  { id: 'sconce', label: 'Wall Sconces', ga: '0/0/4', watts: 36, defaultColor: 'red', role: 'Architectural twin plaster sconces flanking TV wall' },
  { id: 'fan', label: 'Ceiling Fan', ga: '3/0/1', watts: 52, defaultColor: 'cyan', role: 'Minimalist brass & walnut ceiling fan rotation' },
  { id: 'floorLamp', label: 'Floor Lamp', ga: '0/0/5', watts: 28, defaultColor: 'cyan', role: 'Cozy reading lamp beside oatmeal linen sofa' },
  { id: 'cinema', label: 'TV / Cinema', ga: '4/0/1', watts: 180, defaultColor: 'red', role: 'Activates backlit media display & dims room glare' },
  { id: 'allOff', label: 'Master Off', ga: '0/0/9', watts: 0, defaultColor: 'red', role: 'Shuts off all hall lights, fan, TV & AC into night mode' },
];

/* Crisp minimalist neon-outline line icons matching the attached glass panel */
const GlassSwitchIcon: React.FC<{ id: SwitchId; active: boolean }> = ({ id, active }) => {
  const stroke = active ? '#ff6b57' : '#4ce6ff';
  const common = {
    viewBox: '0 0 28 28',
    className: 'h-6 w-6 sm:h-7 sm:w-7 transition-colors duration-200',
    fill: 'none',
    stroke,
    strokeWidth: 1.75,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
  };

  switch (id) {
    case 'cove': // Bulb
      return (
        <svg {...common}>
          <path d="M14 4v2M6.8 7l1.4 1.4M21.2 7l-1.4 1.4M4 14h2M22 14h2" />
          <path d="M10.5 18a5 5 0 1 1 7 0c-.6.6-1 1.4-1 2.2h-5c0-.8-.4-1.6-1-2.2Z" />
          <path d="M11.5 23h5" />
        </svg>
      );
    case 'pendant': // Hanging dome lamp
      return (
        <svg {...common}>
          <path d="M14 4v6" />
          <path d="M7 18a7 7 0 0 1 14 0H7Z" />
          <path d="M12 20a2 2 0 0 0 4 0" />
        </svg>
      );
    case 'curtains': // Split drapes
      return (
        <svg {...common}>
          <path d="M4 6h20" />
          <path d="M6 6v16M11 6c0 6-2 11-5 16M22 6v16M17 6c0 6 2 11 5 16" />
          <path d="M6 15h3M19 15h3" />
        </svg>
      );
    case 'chandelier': // Triple chandelier / ambient wash
      return (
        <svg {...common}>
          <path d="M14 4v11" />
          <path d="M6 12c0 4 3 6 8 6s8-2 8-6" />
          <path d="M6 11v-2M14 10V8M22 11v-2M9 22h10" />
        </svg>
      );
    case 'ac': // Snowflake / Climate ring
      return (
        <svg {...common}>
          <circle cx="14" cy="14" r="8" />
          <path d="M14 9v10M9 14h10M10.5 10.5l7 7M17.5 10.5l-7 7" />
        </svg>
      );
    case 'sconce': // Twin wall uplight / spot
      return (
        <svg {...common}>
          <path d="M9 10L6 17h6L9 10ZM19 10l-3 7h6l-3-7Z" />
          <path d="M9 10V6h10v4" />
        </svg>
      );
    case 'fan': // Ceiling fan blades
      return (
        <svg {...common}>
          <circle cx="14" cy="14" r="2.2" />
          <path d="M14 11.8c0-3 2-5.8 0-6.8s-3.5 3-1 6.8ZM16.2 14c3 0 5.8 2 6.8 0s-3-3.5-6.8-1ZM14 16.2c0 3-2 5.8 0 6.8s3.5-3 1-6.8ZM11.8 14c-3 0-5.8-2-6.8 0s3 3.5 6.8 1Z" />
        </svg>
      );
    case 'floorLamp': // Side floor lamp
      return (
        <svg {...common}>
          <path d="M10 7h8l2 6H8l2-6Z" />
          <path d="M14 13v9M10 22h8" />
        </svg>
      );
    case 'cinema': // Smart TV / Scene
      return (
        <svg {...common}>
          <rect x="5" y="7" width="18" height="12" rx="1.5" />
          <path d="M10 22h8M14 19v3" />
          <path d="M12.5 11l4 2-4 2v-4Z" />
        </svg>
      );
    case 'allOff': // Master Power
      return (
        <svg {...common}>
          <path d="M14 6v7" />
          <path d="M9 8.5a7.5 7.5 0 1 0 10 0" />
        </svg>
      );
  }
};

/* Realistic 3D-perspective ceiling fan with rAF momentum physics (zero per-frame React re-renders) */
type FanSpeed = 1 | 2 | 3;

const FAN_OMEGA: Record<FanSpeed, number> = {
  1: 5.2,  // Low gentle breeze (rad/s)
  2: 9.8,  // Medium comfort
  3: 15.2, // High turbo
};

const CeilingFan3D: React.FC<{ on: boolean; speed: FanSpeed; lightLevel: number }> = ({
  on,
  speed,
  lightLevel,
}) => {
  const angleRef = useRef(0.45);
  const velRef = useRef(on ? FAN_OMEGA[speed] * 0.85 : 0);
  const targetRef = useRef(on ? FAN_OMEGA[speed] : 0);
  const rafRef = useRef<number | null>(null);
  const lastTsRef = useRef<number>(0);

  const blurRingRef = useRef<SVGEllipseElement>(null);
  const blurStreakRef = useRef<SVGEllipseElement>(null);
  const bladePathsBack = useRef<(SVGPathElement | null)[]>([]);
  const bladePathsFront = useRef<(SVGPathElement | null)[]>([]);
  const bladeHighlightsBack = useRef<(SVGPathElement | null)[]>([]);
  const bladeHighlightsFront = useRef<(SVGPathElement | null)[]>([]);
  const armLinesBack = useRef<(SVGLineElement | null)[]>([]);
  const armLinesFront = useRef<(SVGLineElement | null)[]>([]);
  const shadowBlades = useRef<(SVGPathElement | null)[]>([]);

  const renderFrame = (theta: number, omega: number) => {
    const cx = 790;
    const cy = 132;
    const rx = 172;
    const ry = 33; // perspective foreshortening for natural ~79° viewing angle
    const blurAlpha = Math.max(0, Math.min(1, (omega - 4.2) / 9.5));

    if (blurRingRef.current) {
      blurRingRef.current.setAttribute('opacity', (blurAlpha * 0.24).toFixed(3));
    }
    if (blurStreakRef.current) {
      blurStreakRef.current.setAttribute('opacity', (blurAlpha * 0.14).toFixed(3));
    }

    const bladeOpacity = 1 - blurAlpha * 0.42;

    for (let i = 0; i < 3; i++) {
      const a = theta + (i * Math.PI * 2) / 3;
      const cosA = Math.cos(a);
      const sinA = Math.sin(a);
      const isFront = sinA >= 0;

      const tx = -sinA * 0.14;
      const ty = cosA * 0.14;
      const rootW = 0.085;
      const tipW = 0.185;
      const rootR = 0.19;
      const tipR = 1.0;

      const xRoot = cx + cosA * rx * rootR;
      const yRoot = cy + sinA * ry * rootR;
      const xTip = cx + cosA * rx * tipR;
      const yTip = cy + sinA * ry * tipR;

      const pitchShiftY = Math.abs(cosA) * 5.2 + 1.8;

      const p1x = xRoot + tx * rx * rootW;
      const p1y = yRoot + ty * ry * rootW - pitchShiftY * 0.45;
      const p2x = xTip + tx * rx * tipW;
      const p2y = yTip + ty * ry * tipW - pitchShiftY * 0.55;
      const p3x = xTip - tx * rx * tipW;
      const p3y = yTip - ty * ry * tipW + pitchShiftY * 0.55;
      const p4x = xRoot - tx * rx * rootW;
      const p4y = yRoot - ty * ry * rootW + pitchShiftY * 0.45;

      const tipCtrlX = cx + cosA * rx * 1.045;
      const tipCtrlY = cy + sinA * ry * 1.045;

      const d = `M ${p1x.toFixed(1)} ${p1y.toFixed(1)} L ${p2x.toFixed(1)} ${p2y.toFixed(1)} Q ${tipCtrlX.toFixed(1)} ${tipCtrlY.toFixed(1)} ${p3x.toFixed(1)} ${p3y.toFixed(1)} L ${p4x.toFixed(1)} ${p4y.toFixed(1)} Z`;
      const edgeD = `M ${p1x.toFixed(1)} ${p1y.toFixed(1)} L ${p2x.toFixed(1)} ${p2y.toFixed(1)}`;

      const shadeMix = sinA * 0.5 + 0.5;
      const bladeFill = isFront
        ? `rgb(${Math.round(58 + shadeMix * 24)}, ${Math.round(39 + shadeMix * 17)}, ${Math.round(25 + shadeMix * 12)})`
        : `rgb(${Math.round(74 + shadeMix * 18)}, ${Math.round(51 + shadeMix * 13)}, ${Math.round(33 + shadeMix * 9)})`;

      const backPath = bladePathsBack.current[i];
      const frontPath = bladePathsFront.current[i];
      const backHL = bladeHighlightsBack.current[i];
      const frontHL = bladeHighlightsFront.current[i];
      const backArm = armLinesBack.current[i];
      const frontArm = armLinesFront.current[i];

      if (backPath && frontPath && backHL && frontHL && backArm && frontArm) {
        if (isFront) {
          backPath.setAttribute('opacity', '0');
          backHL.setAttribute('opacity', '0');
          backArm.setAttribute('opacity', '0');
          frontPath.setAttribute('d', d);
          frontPath.setAttribute('fill', bladeFill);
          frontPath.setAttribute('opacity', bladeOpacity.toFixed(3));
          frontHL.setAttribute('d', edgeD);
          frontHL.setAttribute('opacity', (bladeOpacity * 0.44).toFixed(3));
          frontArm.setAttribute('x1', cx.toString());
          frontArm.setAttribute('y1', (cy + 3).toString());
          frontArm.setAttribute('x2', xRoot.toFixed(1));
          frontArm.setAttribute('y2', (yRoot + 1).toFixed(1));
          frontArm.setAttribute('opacity', '0.95');
        } else {
          frontPath.setAttribute('opacity', '0');
          frontHL.setAttribute('opacity', '0');
          frontArm.setAttribute('opacity', '0');
          backPath.setAttribute('d', d);
          backPath.setAttribute('fill', bladeFill);
          backPath.setAttribute('opacity', bladeOpacity.toFixed(3));
          backHL.setAttribute('d', edgeD);
          backHL.setAttribute('opacity', (bladeOpacity * 0.36).toFixed(3));
          backArm.setAttribute('x1', cx.toString());
          backArm.setAttribute('y1', (cy + 1).toString());
          backArm.setAttribute('x2', xRoot.toFixed(1));
          backArm.setAttribute('y2', yRoot.toFixed(1));
          backArm.setAttribute('opacity', '0.9');
        }
      }

      const sPath = shadowBlades.current[i];
      if (sPath) {
        const syOffset = -32;
        const sScale = 0.88;
        const sx1 = cx + (p1x - cx) * sScale;
        const sy1 = cy + syOffset + (p1y - cy) * sScale;
        const sx2 = cx + (p2x - cx) * sScale;
        const sy2 = cy + syOffset + (p2y - cy) * sScale;
        const sx3 = cx + (p3x - cx) * sScale;
        const sy3 = cy + syOffset + (p3y - cy) * sScale;
        const sx4 = cx + (p4x - cx) * sScale;
        const sy4 = cy + syOffset + (p4y - cy) * sScale;
        sPath.setAttribute(
          'd',
          `M ${sx1.toFixed(1)} ${sy1.toFixed(1)} L ${sx2.toFixed(1)} ${sy2.toFixed(1)} L ${sx3.toFixed(1)} ${sy3.toFixed(1)} L ${sx4.toFixed(1)} ${sy4.toFixed(1)} Z`
        );
        sPath.setAttribute('opacity', (0.09 * (1 - blurAlpha * 0.55)).toFixed(3));
      }
    }
  };

  useEffect(() => {
    targetRef.current = on ? FAN_OMEGA[speed] : 0;
    renderFrame(angleRef.current, velRef.current);

    if (rafRef.current !== null) return;
    lastTsRef.current = performance.now();

    const step = (ts: number) => {
      const dt = Math.min(0.05, (ts - lastTsRef.current) / 1000);
      lastTsRef.current = ts;

      const target = targetRef.current;
      const prevVel = velRef.current;
      const accelRate = target > prevVel ? 2.1 : 0.9;
      velRef.current = prevVel + (target - prevVel) * Math.min(1, dt * accelRate);

      if (target === 0 && Math.abs(velRef.current) < 0.04) {
        velRef.current = 0;
        renderFrame(angleRef.current, 0);
        rafRef.current = null;
        return;
      }

      angleRef.current = (angleRef.current + velRef.current * dt) % (Math.PI * 2);
      renderFrame(angleRef.current, velRef.current);
      rafRef.current = requestAnimationFrame(step);
    };

    rafRef.current = requestAnimationFrame(step);
  }, [on, speed]);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, []);

  const brightness = (0.34 + lightLevel * 0.72).toFixed(2);

  return (
    <g style={{ filter: `brightness(${brightness})`, transition: 'filter 500ms ease' }}>
      {/* Soft cast shadow on ceiling plaster tray */}
      <g filter="url(#knx-fan-shadow-blur)">
        <ellipse cx="790" cy="96" rx="142" ry="23" fill="rgba(42,28,14,0.08)" />
        {[0, 1, 2].map((i) => (
          <path
            key={i}
            ref={(el) => {
              shadowBlades.current[i] = el;
            }}
            fill="rgba(38,24,12,0.75)"
            opacity="0.08"
          />
        ))}
      </g>

      {/* Motion-blur swept disc at higher RPM */}
      <ellipse
        ref={blurRingRef}
        cx="790"
        cy="132"
        rx="172"
        ry="33"
        fill="none"
        stroke="url(#knx-fan-blur-stroke)"
        strokeWidth="22"
        opacity="0"
        filter="url(#knx-fan-blur)"
      />
      <ellipse
        ref={blurStreakRef}
        cx="790"
        cy="132"
        rx="132"
        ry="25"
        fill="none"
        stroke="rgba(68,46,28,0.6)"
        strokeWidth="12"
        strokeDasharray="65 85"
        opacity="0"
        filter="url(#knx-fan-blur)"
      />

      {/* Ceiling canopy & slender brushed-brass downrod */}
      <ellipse cx="790" cy="69" rx="22" ry="6.5" fill="rgba(34,24,14,0.34)" filter="url(#knx-soft-xs)" />
      <path d="M 769 65 Q 790 79 811 65 L 814 58 Q 790 67 766 58 Z" fill="url(#knx-brass-metal)" />
      <ellipse cx="790" cy="58" rx="24" ry="5" fill="#d5b884" opacity="0.65" />
      <rect x="786.2" y="66" width="7.6" height="58" fill="url(#knx-brass-rod)" />
      <line x1="788.3" y1="67" x2="788.3" y2="123" stroke="rgba(255,244,215,0.55)" strokeWidth="1.2" />

      {/* Back blades (behind motor drum) */}
      <g>
        {[0, 1, 2].map((i) => (
          <g key={`back-${i}`}>
            <line
              ref={(el) => {
                armLinesBack.current[i] = el;
              }}
              stroke="#9e7f50"
              strokeWidth="4.2"
              strokeLinecap="round"
              opacity="0"
            />
            <path
              ref={(el) => {
                bladePathsBack.current[i] = el;
              }}
              opacity="0"
            />
            <path
              ref={(el) => {
                bladeHighlightsBack.current[i] = el;
              }}
              fill="none"
              stroke="rgba(218,186,140,0.65)"
              strokeWidth="1.4"
              strokeLinecap="round"
              opacity="0"
            />
          </g>
        ))}
      </g>

      {/* Cylindrical brushed-brass & walnut motor housing */}
      <ellipse cx="790" cy="123" rx="33" ry="8.5" fill="url(#knx-brass-metal)" />
      <rect x="757" y="123" width="66" height="19" fill="url(#knx-brass-metal)" />
      <line x1="760" y1="128" x2="820" y2="128" stroke="rgba(48,32,16,0.32)" strokeWidth="1.2" />
      <ellipse cx="790" cy="142" rx="33" ry="9" fill="#6b5031" />
      <ellipse cx="790" cy="143.5" rx="22" ry="6" fill="url(#knx-brass-cap)" />
      <ellipse cx="790" cy="145.5" rx="10" ry="3.2" fill="#e7cfa0" opacity="0.7" />

      {/* Front blades (in front of motor drum) */}
      <g>
        {[0, 1, 2].map((i) => (
          <g key={`front-${i}`}>
            <line
              ref={(el) => {
                armLinesFront.current[i] = el;
              }}
              stroke="#b79662"
              strokeWidth="4.5"
              strokeLinecap="round"
              opacity="0"
            />
            <path
              ref={(el) => {
                bladePathsFront.current[i] = el;
              }}
              opacity="0"
            />
            <path
              ref={(el) => {
                bladeHighlightsFront.current[i] = el;
              }}
              fill="none"
              stroke="rgba(235,204,155,0.65)"
              strokeWidth="1.5"
              strokeLinecap="round"
              opacity="0"
            />
          </g>
        ))}
      </g>
    </g>
  );
};

export const KnxSolutionStudio: React.FC<KnxSolutionStudioProps> = ({
  eyebrow,
  title,
  onBackToSolutions,
}) => {
  const [state, setState] = useState<Record<Exclude<SwitchId, 'allOff'>, boolean>>({
    cove: true,
    pendant: true,
    curtains: false, // false = open daylight, true = closed linen drapes
    chandelier: true,
    ac: false,
    sconce: true,
    fan: true,
    floorLamp: false,
    cinema: false,
  });

  const acTemp = 22;
  const fanSpeed: FanSpeed = 2;
  const [sceneLabel, setSceneLabel] = useState('Daylight Welcome');

  const toggleSwitch = (id: SwitchId) => {
    if (id === 'allOff') {
      setState({
        cove: false,
        pendant: false,
        curtains: true,
        chandelier: false,
        ac: false,
        sconce: false,
        fan: false,
        floorLamp: false,
        cinema: false,
      });
      setSceneLabel('Master All Off · Night Mode');
      return;
    }

    setState((prev) => {
      const nextVal = !prev[id];
      setSceneLabel('Custom Switch Control');
      return { ...prev, [id]: nextVal };
    });
  };

  const applyScene = (mode: 'welcome' | 'movie' | 'night' | 'cool') => {
    if (mode === 'welcome') {
      setState({
        cove: true, pendant: true, curtains: false, chandelier: true,
        ac: false, sconce: true, fan: true, floorLamp: false, cinema: false,
      });
      setSceneLabel('Daylight Welcome');
    } else if (mode === 'movie') {
      setState({
        cove: false, pendant: false, curtains: true, chandelier: false,
        ac: true, sconce: true, fan: false, floorLamp: true, cinema: true,
      });
      setSceneLabel('Cinema Night');
    } else if (mode === 'cool') {
      setState({
        cove: true, pendant: false, curtains: true, chandelier: false,
        ac: true, sconce: false, fan: true, floorLamp: false, cinema: false,
      });
      setSceneLabel('Eco Cooling (Solar Block)');
    } else {
      toggleSwitch('allOff');
    }
  };

  // Compute realistic hall illumination level so turning lights OFF genuinely darkens the room!
  const lightLevel = useMemo(() => {
    let lum = 0.08; // faint twilight floor so shapes stay legible
    if (!state.curtains) lum += 0.24; // natural garden daylight when drapes open
    if (state.cove) lum += 0.28;
    if (state.chandelier) lum += 0.2;
    if (state.pendant) lum += 0.09;
    if (state.sconce) lum += 0.08;
    if (state.floorLamp) lum += 0.09;
    if (state.cinema) lum += 0.05;
    return Math.min(1, lum);
  }, [state]);

  const activeCount = Object.values(state).filter(Boolean).length;

  return (
    <div className="bg-surface">
      {/* Inline keyframes scoped purely for smooth AC mist & subtle SmartNest cinema ambience */}
      <style>{`
        @keyframes knx-ac-flow {
          0% { transform: translateY(0px) translateX(0px); opacity: 0; }
          25% { opacity: 0.72; }
          100% { transform: translateY(155px) translateX(68px); opacity: 0; }
        }
        @keyframes knx-tv-progress {
          0% { transform: scaleX(0.18); }
          50% { transform: scaleX(0.68); }
          100% { transform: scaleX(0.18); }
        }
        @keyframes knx-tv-drift {
          0% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
          100% { background-position: 0% 50%; }
        }
      `}</style>

      {/* ─── TOP INTERACTIVE KNX LIVING HALL STUDIO ─── */}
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
                  Tap any icon on the replicated 10-switch gold-framed glass touch panel to control lights, curtains, AC airflow, ceiling fan, TV cinema mode, and Master All-Off live in the hall.
                </p>
              </div>

              <div className="page-cta-1 flex flex-wrap gap-2">
                {['ISO/IEC 14543', 'Partner No. 153229', 'Up to 30% Savings'].map((chip) => (
                  <span
                    key={chip}
                    className="rounded-sm border border-border-subtle bg-surface px-3 py-1.5 font-label text-[11px] text-on-surface-muted"
                  >
                    {chip}
                  </span>
                ))}
              </div>
            </div>

            {/* Scene Preset Selector Bar */}
            <div className="mt-gutter-lg flex flex-wrap items-center justify-between gap-3 px-2 sm:px-0">
              <div className="flex flex-wrap gap-2" role="tablist" aria-label="KNX living hall scenes">
                {[
                  { id: 'welcome' as const, label: 'Daylight Welcome' },
                  { id: 'movie' as const, label: 'Cinema Night' },
                  { id: 'cool' as const, label: 'Eco Cooling' },
                  { id: 'night' as const, label: 'Master All Off' },
                ].map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => applyScene(s.id)}
                    className={`cursor-pointer rounded-sm border px-3.5 py-2 font-label text-xs transition-colors ${
                      sceneLabel.toLowerCase().includes(s.label.split(' ')[0].toLowerCase())
                        ? 'border-on-surface bg-on-surface text-surface-white'
                        : 'border-border-subtle bg-surface text-on-surface hover:border-primary'
                    }`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-2 font-label text-xs text-primary-text">
                <span className="h-2 w-2 rounded-full bg-primary" />
                {sceneLabel}
              </div>
            </div>

            {/* ─── LIVE ANIMATED LIVING HALL STAGE ─── */}
            <div className="page-stage-reveal mt-5 relative -mx-2 aspect-[16/9] w-[calc(100%+16px)] overflow-hidden bg-[#11100e] sm:mx-0 sm:w-full sm:rounded-sm">
              <img
                src={hallSceneImg}
                alt="Luxury minimalist living hall controlled by KNX 10-switch panel"
                className="h-full w-full object-cover transition-all duration-500"
                style={{
                  filter: `brightness(${(0.2 + lightLevel * 0.85).toFixed(2)}) contrast(${(1.06 - lightLevel * 0.06).toFixed(2)})`,
                }}
              />

              {/* Cool AC subtle atmospheric room tint */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-sky-400 transition-opacity duration-700"
                style={{ opacity: state.ac ? 0.09 : 0 }}
              />

              {/* Animated Split AC cool airflow ribbons streaming from upper-left AC unit */}
              {state.ac && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute left-[18%] top-[28%] h-[42%] w-[26%] overflow-hidden"
                >
                  {[0, 0.35, 0.7, 1.05].map((delay, i) => (
                    <span
                      key={i}
                      className="absolute h-[2.5px] rounded-full bg-gradient-to-r from-sky-200/0 via-sky-200/90 to-cyan-100/0"
                      style={{
                        left: `${8 + i * 16}%`,
                        top: `${i * 4}%`,
                        width: '68%',
                        transform: 'rotate(24deg)',
                        animation: `knx-ac-flow 1.85s ease-out ${delay}s infinite`,
                      }}
                    />
                  ))}
                  <span className="absolute left-1 top-0 rounded-sm bg-[#0f1f2b]/80 px-2 py-0.5 font-label text-[10px] text-sky-200">
                    COOL {acTemp}°C
                  </span>
                </div>
              )}

              {/* Recessed Warm Ceiling Cove Glow */}
              {state.cove && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-[15%] top-0 h-[28%] mix-blend-screen transition-opacity duration-500"
                  style={{
                    background:
                      'radial-gradient(ellipse at 50% 35%, rgba(255,204,122,0.42), rgba(255,190,100,0.08) 65%, transparent 80%)',
                  }}
                />
              )}

              {/* Upper Ambient Wall Wash / Chandelier Bloom */}
              {state.chandelier && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute left-[28%] top-[18%] h-[42%] w-[46%] mix-blend-screen transition-opacity duration-500"
                  style={{
                    background:
                      'radial-gradient(circle, rgba(255,215,140,0.34), rgba(255,195,110,0) 70%)',
                  }}
                />
              )}

              {/* Twin Wall Sconces Glow */}
              {state.sconce && (
                <>
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute left-[28%] top-[36%] h-[28%] w-[12%] mix-blend-screen"
                    style={{
                      background: 'radial-gradient(circle, rgba(255,206,118,0.62), transparent 68%)',
                    }}
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute left-[62%] top-[36%] h-[28%] w-[12%] mix-blend-screen"
                    style={{
                      background: 'radial-gradient(circle, rgba(255,206,118,0.62), transparent 68%)',
                    }}
                  />
                </>
              )}

              {/* Subtle TV Ambient Bias Light Halo behind the TV on travertine wall */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute left-[40.5%] top-[43.5%] h-[21%] w-[19.2%] mix-blend-screen transition-opacity duration-500"
                style={{
                  opacity: state.cinema ? 0.55 : 0,
                  background:
                    'radial-gradient(ellipse at 50% 50%, rgba(160,192,228,0.58) 0%, rgba(181,154,112,0.28) 45%, transparent 72%)',
                }}
              />

              {/* Realistic Full-Stage SVG Layer: Volumetric Pendant Cone, Lampshade Light Physics & 3D Ceiling Fan */}
              <svg
                aria-hidden="true"
                viewBox="0 0 1600 900"
                className="pointer-events-none absolute inset-0 h-full w-full"
              >
                <defs>
                  {/* Soft Gaussian filters for physically convincing light falloff & fan motion blur */}
                  <filter id="knx-pendant-blur" x="-40%" y="-20%" width="180%" height="160%">
                    <feGaussianBlur stdDeviation="20" />
                  </filter>
                  <filter id="knx-shade-blur" x="-60%" y="-60%" width="220%" height="220%">
                    <feGaussianBlur stdDeviation="15" />
                  </filter>
                  <filter id="knx-bulb-blur" x="-100%" y="-100%" width="300%" height="300%">
                    <feGaussianBlur stdDeviation="4.5" />
                  </filter>
                  <filter id="knx-fan-blur" x="-30%" y="-60%" width="160%" height="220%">
                    <feGaussianBlur stdDeviation="5.5" />
                  </filter>
                  <filter id="knx-fan-shadow-blur" x="-25%" y="-60%" width="150%" height="220%">
                    <feGaussianBlur stdDeviation="11" />
                  </filter>
                  <filter id="knx-soft-xs" x="-50%" y="-50%" width="200%" height="200%">
                    <feGaussianBlur stdDeviation="2.5" />
                  </filter>

                  {/* Clip pendant light strictly to left dining room opening (stops cleanly at partition wall x=152) */}
                  <clipPath id="knx-dining-clip">
                    <rect x="0" y="420" width="152" height="320" />
                  </clipPath>

                  {/* Natural feathered pendant light cone gradient */}
                  <linearGradient id="knx-pendant-cone-grad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="rgba(255,232,178,0.82)" />
                    <stop offset="22%" stopColor="rgba(255,208,128,0.48)" />
                    <stop offset="62%" stopColor="rgba(255,190,104,0.16)" />
                    <stop offset="100%" stopColor="rgba(255,180,90,0)" />
                  </linearGradient>

                  {/* Linen drum lampshade interior glowing diffuser */}
                  <radialGradient id="knx-shade-core" cx="50%" cy="52%" r="62%">
                    <stop offset="0%" stopColor="rgba(255,248,220,0.96)" />
                    <stop offset="48%" stopColor="rgba(255,216,138,0.78)" />
                    <stop offset="88%" stopColor="rgba(232,176,92,0.52)" />
                    <stop offset="100%" stopColor="rgba(218,158,76,0.3)" />
                  </radialGradient>

                  {/* Upward & downward wall-wash cones emerging strictly from lampshade rims */}
                  <linearGradient id="knx-shade-up-grad" x1="0" y1="1" x2="0" y2="0">
                    <stop offset="0%" stopColor="rgba(255,218,142,0.72)" />
                    <stop offset="42%" stopColor="rgba(255,198,112,0.28)" />
                    <stop offset="100%" stopColor="rgba(255,188,96,0)" />
                  </linearGradient>
                  <linearGradient id="knx-shade-down-grad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="rgba(255,216,136,0.68)" />
                    <stop offset="38%" stopColor="rgba(255,194,104,0.24)" />
                    <stop offset="100%" stopColor="rgba(255,182,88,0)" />
                  </linearGradient>

                  {/* Brushed brass metallic gradients for realistic 3D ceiling fan */}
                  <linearGradient id="knx-brass-metal" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#6c5332" />
                    <stop offset="28%" stopColor="#c9a870" />
                    <stop offset="48%" stopColor="#ead3a2" />
                    <stop offset="72%" stopColor="#a7854f" />
                    <stop offset="100%" stopColor="#5c4528" />
                  </linearGradient>
                  <linearGradient id="knx-brass-rod" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#6b5130" />
                    <stop offset="40%" stopColor="#d9ba82" />
                    <stop offset="100%" stopColor="#594225" />
                  </linearGradient>
                  <linearGradient id="knx-brass-cap" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#9c7c4a" />
                    <stop offset="60%" stopColor="#d4b57e" />
                    <stop offset="100%" stopColor="#6f5534" />
                  </linearGradient>
                  <linearGradient id="knx-fan-blur-stroke" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="rgba(68,46,28,0.68)" />
                    <stop offset="50%" stopColor="rgba(116,86,58,0.42)" />
                    <stop offset="100%" stopColor="rgba(54,36,20,0.72)" />
                  </linearGradient>
                </defs>

                {/* 1. PENDANT LIGHT — Realistic Feathered Volumetric Cone (Zero Box Edge!) */}
                <g
                  style={{
                    opacity: state.pendant ? 1 : 0,
                    transition: 'opacity 450ms ease',
                    mixBlendMode: 'screen',
                  }}
                >
                  <g clipPath="url(#knx-dining-clip)">
                    {/* Wide soft ambient conical beam pouring down from beneath brass shade lip */}
                    <path
                      d="M 18 422 L 116 422 L 166 640 L -32 640 Z"
                      fill="url(#knx-pendant-cone-grad)"
                      filter="url(#knx-pendant-blur)"
                    />
                    {/* Tighter warm filament core near top inner edge */}
                    <path
                      d="M 38 421 L 94 421 L 128 538 L 4 538 Z"
                      fill="url(#knx-pendant-cone-grad)"
                      opacity="0.58"
                      filter="url(#knx-shade-blur)"
                    />
                    {/* Subtle tabletop bounce pool across the left dining table */}
                    <ellipse
                      cx="64"
                      cy="588"
                      rx="82"
                      ry="20"
                      fill="rgba(255,212,138,0.34)"
                      filter="url(#knx-pendant-blur)"
                    />
                  </g>
                  {/* Pinpoint warm bulb glow nestled right underneath the trumpet rim */}
                  <ellipse
                    cx="65"
                    cy="423"
                    rx="18"
                    ry="5.5"
                    fill="rgba(255,244,208,0.92)"
                    filter="url(#knx-bulb-blur)"
                  />
                </g>

                {/* 2. FLOOR LAMP — Realistic Lampshade-Cover Light Physics (Stand stays unlit!) */}
                <g
                  style={{
                    opacity: state.floorLamp ? 1 : 0,
                    transition: 'opacity 450ms ease',
                    mixBlendMode: 'screen',
                  }}
                >
                  {/* Upward warm cone washing travertine wall directly above top rim (x=1076..1161, y=439) */}
                  <path
                    d="M 1079 441 L 1158 441 L 1222 250 L 1015 250 Z"
                    fill="url(#knx-shade-up-grad)"
                    filter="url(#knx-shade-blur)"
                  />
                  {/* Soft downward cone escaping lower rim (y=494) — fades naturally before lower brass stand */}
                  <path
                    d="M 1079 492 L 1158 492 L 1208 612 L 1028 612 Z"
                    fill="url(#knx-shade-down-grad)"
                    filter="url(#knx-shade-blur)"
                  />
                  {/* Inner illuminated drum lampshade cover (exact pixel-locked coordinates) */}
                  <rect
                    x="1075"
                    y="439"
                    width="86"
                    height="56"
                    rx="4"
                    fill="url(#knx-shade-core)"
                  />
                  {/* Subtle top & bottom glowing diffuser rim bounce */}
                  <ellipse
                    cx="1118"
                    cy="441"
                    rx="40"
                    ry="3.5"
                    fill="rgba(255,242,202,0.55)"
                    filter="url(#knx-bulb-blur)"
                  />
                  <ellipse
                    cx="1118"
                    cy="493"
                    rx="40"
                    ry="4.5"
                    fill="rgba(255,232,175,0.68)"
                    filter="url(#knx-bulb-blur)"
                  />
                </g>

                {/* 3. CEILING FAN — Sculpted 3D Brushed Brass & Walnut Fan on Clean Plaster Ceiling */}
                <CeilingFan3D on={state.fan} speed={fanSpeed} lightLevel={lightLevel} />
              </svg>

              {/* 4. TV / CINEMA — Locked Strictly Inside Exact Bezel (43.56%..56.69%, 47.11%..61.00%) */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute left-[43.65%] top-[47.25%] flex h-[13.6%] w-[12.95%] flex-col items-center justify-center overflow-hidden rounded-[1.5px] bg-[#07090d] transition-opacity duration-500"
                style={{ opacity: state.cinema ? 1 : 0 }}
              >
                {/* Moody animated OLED cinema ambient scene */}
                <div
                  className="absolute inset-0"
                  style={{
                    background:
                      'linear-gradient(125deg, #0b1624 0%, #162b44 34%, #2b3f54 58%, #8f744c 100%)',
                    backgroundSize: '200% 200%',
                    animation: state.cinema ? 'knx-tv-drift 9s ease-in-out infinite' : 'none',
                  }}
                />
                {/* Soft radial vignette for authentic cinema depth */}
                <div
                  className="absolute inset-0"
                  style={{
                    background:
                      'radial-gradient(ellipse at 50% 48%, rgba(255,238,204,0.12) 0%, rgba(5,8,14,0.55) 100%)',
                  }}
                />
                {/* Crisp subtle glossy TV panel diagonal sheen */}
                <div
                  className="absolute inset-0"
                  style={{
                    background:
                      'linear-gradient(112deg, rgba(255,255,255,0.11) 0%, rgba(255,255,255,0.02) 32%, transparent 33%)',
                  }}
                />
                {/* SmartNest Cinema Wordmark */}
                <div className="relative z-10 flex flex-col items-center px-1 text-center">
                  <span className="font-display text-[9px] sm:text-xs md:text-sm font-medium tracking-[0.16em] text-white/95 drop-shadow-[0_1px_6px_rgba(0,0,0,0.65)]">
                    SmartNest
                  </span>
                  <span className="mt-0.5 hidden font-label text-[6px] uppercase tracking-[0.26em] text-[#e7d1a3]/85 sm:block">
                    Living Cinema
                  </span>
                </div>
                {/* Minimalist OLED playback progress bar */}
                <div className="absolute inset-x-[10%] bottom-[8%] z-10 h-[1.5px] overflow-hidden rounded-full bg-white/20">
                  <div
                    className="h-full w-full origin-left rounded-full bg-[#e6c88e]"
                    style={{
                      animation: state.cinema ? 'knx-tv-progress 14s ease-in-out infinite' : 'none',
                    }}
                  />
                </div>
              </div>

              {/* 5. CURTAINS — Strictly Perspective-Clipped Inside the Angled Glass Garden Door Quad */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0"
                style={{
                  clipPath: 'polygon(80.69% 22.89%, 98.75% 5.11%, 98.75% 98.00%, 80.69% 79.89%)',
                }}
              >
                {/* Sliding pleated linen drapery travelling cleanly from left bronze jamb across the glass */}
                <div
                  className="absolute bottom-0 left-[80.69%] top-[4.5%] w-[18.2%] origin-left transition-transform duration-700 ease-in-out"
                  style={{
                    transform: state.curtains ? 'scaleX(1)' : 'scaleX(0.055)',
                    filter: `brightness(${(0.32 + lightLevel * 0.72).toFixed(2)})`,
                  }}
                >
                  {/* Realistic vertical sheer-linen wave pleats with sunlit center warmth & deep valley shadows */}
                  <div
                    className="h-full w-full"
                    style={{
                      backgroundImage: `
                        linear-gradient(180deg, rgba(64,56,44,0.34) 0%, rgba(255,248,232,0.08) 12%, rgba(255,244,220,0.22) 50%, rgba(48,40,30,0.24) 94%, rgba(30,24,18,0.42) 100%),
                        repeating-linear-gradient(90deg,
                          rgba(148,136,118,0.95) 0%,
                          rgba(222,211,192,0.93) 3.4%,
                          rgba(244,237,223,0.92) 5.6%,
                          rgba(186,174,154,0.95) 8.4%,
                          rgba(128,116,99,0.96) 11.2%,
                          rgba(208,197,178,0.93) 14.3%
                        )
                      `,
                      boxShadow:
                        'inset 14px 0 24px rgba(32,24,14,0.34), inset -6px 0 14px rgba(42,34,24,0.22)',
                    }}
                  />
                  {/* Subtle sunlit sheen filtering softly through woven sheer linen when curtains close during day */}
                  <div
                    className="absolute inset-0 transition-opacity duration-500"
                    style={{
                      opacity: state.curtains ? 0.3 : 0,
                      background:
                        'radial-gradient(ellipse at 52% 46%, rgba(255,246,214,0.65) 0%, rgba(255,236,195,0.12) 58%, transparent 82%)',
                      mixBlendMode: 'soft-light',
                    }}
                  />
                  {/* Fine stitched double bottom hem shadow */}
                  <div className="absolute inset-x-0 bottom-0 h-[5%] bg-gradient-to-t from-black/28 to-transparent" />
                </div>

                {/* Crisp thin leading edge of the bronze curtain rail shadow along upper glass frame */}
                <div
                  className="h-full w-full transition-opacity duration-700"
                  style={{
                    opacity: state.curtains ? 0.42 : 0.14,
                    background:
                      'linear-gradient(151deg, rgba(20,16,12,0.55) 0%, transparent 18%)',
                  }}
                />
              </div>

              {/* Subtle status badge inside hall corner */}
              <div className="absolute left-3 top-3 flex items-center gap-2 rounded-sm bg-[#161513]/80 px-3 py-1.5 text-[11px] font-label text-white/90">
                <span className={`h-2 w-2 rounded-full ${activeCount > 0 ? 'bg-[#ff6b57]' : 'bg-[#4ce6ff]'}`} />
                {activeCount === 0 ? 'HALL DARK · ALL OFF' : `${activeCount} CIRCUITS ACTIVE`}
              </div>
            </div>

            {/* ─── EXACT REPLICATED 10-SWITCH GOLD-FRAMED BLACK GLASS PANEL ─── */}
            <div className="mt-gutter-xl flex flex-col items-center">
              <div
                role="group"
                aria-label="Smart 10-switch gold-framed glass touch panel"
                  className="relative w-full max-w-[780px] rounded-[22px] border-[4px] border-[#d8b865] bg-[#08080a] p-4 sm:p-6 [box-shadow:inset_0_2px_4px_rgba(255,255,255,0.22),inset_0_-12px_26px_rgba(0,0,0,0.85),0_22px_40px_rgba(24,22,20,0.34)]"
                >
                  {/* Subtle diagonal glossy tempered-glass reflection */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 rounded-[18px] bg-gradient-to-tr from-transparent via-white/[0.03] to-white/[0.08]"
                  />

                  <div className="relative grid grid-cols-2 gap-3 sm:grid-cols-5 sm:gap-4">
                    {SWITCH_LIST.map((sw) => {
                      const isActive =
                        sw.id === 'allOff' ? activeCount === 0 : state[sw.id];
                      const borderCol = isActive
                        ? 'border-[#ff6b57] [box-shadow:0_0_16px_rgba(255,107,87,0.45),inset_0_0_12px_rgba(255,107,87,0.18)]'
                        : 'border-[#33d6f5]/80 [box-shadow:0_0_10px_rgba(51,214,245,0.22)]';

                      return (
                        <button
                          key={sw.id}
                          type="button"
                          aria-pressed={isActive}
                          onClick={() => toggleSwitch(sw.id)}
                          className={`group flex h-[86px] sm:h-[94px] cursor-pointer flex-col items-center justify-center gap-1.5 rounded-[12px] border bg-[#0c0d10]/90 px-2 transition-all duration-150 hover:scale-[1.03] active:scale-[0.97] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d8b865] ${borderCol}`}
                        >
                          <GlassSwitchIcon id={sw.id} active={isActive} />
                          <span
                            className={`font-label text-[10px] tracking-wider ${
                              isActive ? 'text-[#ff9c8e]' : 'text-[#89ecff]'
                            }`}
                          >
                            {sw.label}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Subtle corner mark replicating reference panel */}
                  <div className="mt-4 flex items-center justify-between px-1">
                    <span className="font-label text-[10px] uppercase tracking-[0.2em] text-[#d8b865]/80">
                      Smart 10-Module Glass Panel · Cyan = Standby · Red = Active
                    </span>
                    <span className="font-display text-sm font-semibold tracking-widest text-white/80">
                      SN
                    </span>
                  </div>
                </div>
              </div>
          </div>
        </div>
      </section>

      {/* ─── 10-SWITCH ICON GUIDE ─── */}
      <section className="border-b border-border-subtle bg-surface-white py-section-sm">
        <div className="mx-auto max-w-[1360px] px-gutter-lg md:px-gutter-2xl">
          <div className="anim-up mb-gutter-lg">
            <span className="mb-2 block font-label text-label-eyebrow uppercase text-primary-text">
              Panel Architecture
            </span>
            <h2 className="font-headline text-headline-lg text-on-surface">
              10-Module KNX Switch Icon Functions
            </h2>
          </div>

          <div className="anim-card anim-d1 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {SWITCH_LIST.map((sw) => {
              const active = sw.id === 'allOff' ? activeCount === 0 : state[sw.id];
              return (
                <button
                  key={sw.id}
                  type="button"
                  onClick={() => toggleSwitch(sw.id)}
                  className={`flex cursor-pointer flex-col gap-2 rounded-sm border p-4 text-left transition-colors ${
                    active
                      ? 'border-primary bg-primary/5'
                      : 'border-border-subtle bg-surface hover:border-primary/60'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-label text-[10px] uppercase tracking-wider text-primary-text">
                      GA {sw.ga}
                    </span>
                    <span className="font-label text-[10px] text-on-surface-muted tabular-nums">
                      {sw.watts > 0 ? `${sw.watts}W` : 'Scene'}
                    </span>
                  </div>
                  <p className="font-headline text-base text-on-surface">{sw.label}</p>
                  <p className="font-body text-xs text-on-surface-muted">{sw.role}</p>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* ─── KNX BENEFITS & CTA ─── */}
      <section className="bg-surface py-section-sm">
        <div className="mx-auto max-w-[1360px] px-gutter-lg md:px-gutter-2xl">
          <div className="anim-fan-grid grid grid-cols-1 gap-gutter-lg md:grid-cols-3">
            {[
              {
                title: 'Zero Vendor Lock-In',
                body: 'Programmed in ETS software across 500+ certified global manufacturers with decentralized peer-to-peer bus stability.',
              },
              {
                title: 'Coordinated Energy Savings',
                body: 'Link motorized linen curtains, daylight sensors, and AC setpoints to reduce peak cooling waste by up to 30%.',
              },
              {
                title: 'Architectural Glass Aesthetics',
                body: 'Replace cluttered switchboards with one custom laser-etched gold-framed glass panel tailored to every room.',
              },
            ].map((card, idx) => {
              const fanClass =
                idx === 0 ? 'anim-fan-left' : idx === 1 ? 'anim-fan-center' : 'anim-fan-right';
              return (
              <div
                key={card.title}
                className={`anim-fan-card ${fanClass} rounded-sm border border-border-subtle bg-surface-white p-gutter-lg`}
              >
                <CheckCircle2 className="mb-3 h-5 w-5 text-primary-text" />
                <h3 className="font-headline text-headline-md text-on-surface">
                  {card.title}
                </h3>
                <p className="mt-2 font-body text-sm text-on-surface-muted">{card.body}</p>
              </div>
              );
            })}
          </div>

          <div className="anim-up mt-gutter-xl flex flex-wrap items-center justify-between gap-4 border-t border-border-subtle pt-gutter-lg">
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
              Book KNX Design Review
            </a>
          </div>
        </div>
      </section>
    </div>
  );
};
