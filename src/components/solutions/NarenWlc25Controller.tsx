import React from 'react';

export interface NarenWlc25Props {
  /** Physical red rocker switch state (ON = powered, OFF = dead/standby) */
  powerOn: boolean;
  /** Live overhead tank percentage (0–100) */
  overhead: number;
  /** Live underground sump percentage (0–100) */
  sump: number;
  /** True when pump relay is energized and motor is pumping */
  pumpRunning: boolean;
  /** True when sump level fell below dry-run cutoff (<20%) */
  dryRunFault: boolean;
  /** True when continuous run protection tripped */
  maxRunFault: boolean;
  /** AUTO = automatic OH/OL hysteresis, MANUAL = semi-auto manual override */
  mode: 'auto' | 'manual';
  /** Toggle main red rocker switch */
  onTogglePower: () => void;
  /** Toggle AUTO / MANUAL button on controller face */
  onToggleMode: () => void;
  /** Toggle pump directly via ON button in manual mode */
  onManualPumpPress: () => void;
  /** Up arrow button (refill sump step) */
  onUpPress: () => void;
  /** Down arrow button (drain overhead step) */
  onDownPress: () => void;
}

/* Crisp SVG 7-segment LED digit renderer with authentic unlit ghost segments */
const SEGMENT_MAP: Record<string, number[]> = {
  '0': [1, 1, 1, 1, 1, 1, 0],
  '1': [0, 1, 1, 0, 0, 0, 0],
  '2': [1, 1, 0, 1, 1, 0, 1],
  '3': [1, 1, 1, 1, 0, 0, 1],
  '4': [0, 1, 1, 0, 0, 1, 1],
  '5': [1, 0, 1, 1, 0, 1, 1],
  '6': [1, 0, 1, 1, 1, 1, 1],
  '7': [1, 1, 1, 0, 0, 0, 0],
  '8': [1, 1, 1, 1, 1, 1, 1],
  '9': [1, 1, 1, 1, 0, 1, 1],
  ' ': [0, 0, 0, 0, 0, 0, 0],
  '-': [0, 0, 0, 0, 0, 0, 1],
  'O': [1, 1, 1, 1, 1, 1, 0],
  'F': [1, 0, 0, 0, 1, 1, 1],
  'E': [1, 0, 0, 1, 1, 1, 1],
  'r': [0, 0, 0, 0, 1, 0, 1],
  'd': [0, 1, 1, 1, 1, 0, 1],
  'y': [0, 1, 1, 1, 0, 1, 1],
  'P': [1, 1, 0, 0, 1, 1, 1],
};

const SevenSegmentDigit: React.FC<{ char: string; x: number; y: number; powered: boolean; tint?: 'green' | 'red' }> = ({
  char,
  x,
  y,
  powered,
  tint = 'green',
}) => {
  const segs = SEGMENT_MAP[char] ?? SEGMENT_MAP[' '];
  const onColor = tint === 'red' ? '#ff4d4f' : '#3dff82';
  const glowColor = tint === 'red' ? 'rgba(255,77,79,0.65)' : 'rgba(61,255,130,0.65)';
  const offColor = '#1c2620';

  const coords: string[] = [
    // a (top)
    `M ${x + 3} ${y} L ${x + 15} ${y} L ${x + 13} ${y + 3.2} L ${x + 5} ${y + 3.2} Z`,
    // b (top-right)
    `M ${x + 15.8} ${y + 1} L ${x + 18.2} ${y + 3} L ${x + 17} ${y + 14.2} L ${x + 13.8} ${y + 12.2} L ${x + 14.6} ${y + 3.8} Z`,
    // c (bottom-right)
    `M ${x + 13.6} ${y + 17.5} L ${x + 16.8} ${y + 16} L ${x + 15.6} ${y + 27.6} L ${x + 13.2} ${y + 29.4} L ${x + 12.4} ${y + 26} Z`,
    // d (bottom)
    `M ${x + 1.8} ${y + 30} L ${x + 4} ${y + 26.8} L ${x + 11.8} ${y + 26.8} L ${x + 12.8} ${y + 30} Z`,
    // e (bottom-left)
    `M ${x + 1.8} ${y + 16} L ${x + 4.8} ${y + 17.5} L ${x + 3.6} ${y + 26} L ${x + 1} ${y + 29.2} L ${x + 0.4} ${y + 27.4} Z`,
    // f (top-left)
    `M ${x + 3} ${y + 1} L ${x + 5.2} ${y + 3.8} L ${x + 4.2} ${y + 12.2} L ${x + 1.6} ${y + 14.2} L ${x + 1.4} ${y + 3} Z`,
    // g (middle)
    `M ${x + 2.4} ${y + 15.1} L ${x + 5} ${y + 13.4} L ${x + 13.2} ${y + 13.4} L ${x + 15.8} ${y + 15.1} L ${x + 13} ${y + 16.8} L ${x + 4.8} ${y + 16.8} Z`,
  ];

  return (
    <g>
      {coords.map((d, idx) => {
        const lit = powered && segs[idx] === 1;
        return (
          <path
            key={idx}
            d={d}
            fill={lit ? onColor : offColor}
            style={
              lit
                ? { filter: `drop-shadow(0 0 3px ${glowColor})`, transition: 'fill 140ms ease' }
                : { transition: 'fill 140ms ease' }
            }
          />
        );
      })}
    </g>
  );
};

const ThreeDigitDisplay: React.FC<{
  value: string;
  powered: boolean;
  tint?: 'green' | 'red';
  x: number;
  y: number;
}> = ({ value, powered, tint = 'green', x, y }) => {
  const padded = value.slice(-3).padStart(3, ' ');
  return (
    <g>
      {/* Glossy black recessed LED display bezel */}
      <rect x={x} y={y} width="96" height="44" rx="3" fill="#0d110e" stroke="#2c312e" strokeWidth="1.5" />
      <rect x={x + 2} y={y + 2} width="92" height="40" rx="2" fill="#090c0a" />
      {/* Subtle diagonal glass sheen */}
      <polygon points={`${x + 2},${y + 2} ${x + 56},${y + 2} ${x + 30},${y + 42} ${x + 2},${y + 42}`} fill="rgba(255,255,255,0.04)" />
      <SevenSegmentDigit char={padded[0]} x={x + 14} y={y + 7} powered={powered} tint={tint} />
      <SevenSegmentDigit char={padded[1]} x={x + 40} y={y + 7} powered={powered} tint={tint} />
      <SevenSegmentDigit char={padded[2]} x={x + 66} y={y + 7} powered={powered} tint={tint} />
    </g>
  );
};

/* Exact NAREN Electrix® circular red lightning emblem from attached product photo */
const NarenLogoMark: React.FC<{ cx: number; cy: number; r: number }> = ({ cx, cy, r }) => (
  <g>
    <circle cx={cx} cy={cy} r={r} fill="#df2428" />
    <circle cx={cx} cy={cy} r={r * 0.82} fill="none" stroke="#ffffff" strokeWidth={r * 0.12} />
    <path
      d={`M ${cx + r * 0.12} ${cy - r * 0.62} L ${cx - r * 0.34} ${cy + r * 0.06} L ${cx - r * 0.02} ${cy + r * 0.06} L ${cx - r * 0.14} ${cy + r * 0.62} L ${cx + r * 0.36} ${cy - r * 0.08} L ${cx + r * 0.04} ${cy - r * 0.08} Z`}
      fill="#ffffff"
    />
  </g>
);

export const NarenWlc25Controller: React.FC<NarenWlc25Props> = ({
  powerOn,
  overhead,
  sump,
  pumpRunning,
  dryRunFault,
  maxRunFault,
  mode,
  onTogglePower,
  onToggleMode,
  onManualPumpPress,
  onUpPress,
  onDownPress,
}) => {
  const ohtDisplay = !powerOn ? '   ' : String(Math.round(Math.max(0, Math.min(100, overhead))));
  const sumpDisplay = !powerOn
    ? '   '
    : dryRunFault
      ? 'dry'
      : String(Math.round(Math.max(0, Math.min(100, sump))));

  // Active level status dots matching bottom terminal block sensors
  const ohtLevels = [
    { label: '100%', pct: 95 },
    { label: '75%', pct: 75 },
    { label: '50%', pct: 50 },
    { label: '25%', pct: 25 },
    { label: 'C', pct: 3 },
  ];
  const sumpLevels = [
    { label: '100%', pct: 90 },
    { label: '75%', pct: 75 },
    { label: '50%', pct: 50 },
    { label: '25%', pct: 20 },
    { label: 'C', pct: 3 },
  ];

  return (
    <div className="mx-auto w-full max-w-[490px] select-none">
      {/* Realistic 2D Sheet-Metal Front Elevation of NAREN Electrix WLC-25 */}
      <div className="relative rounded-[6px] drop-shadow-[0_22px_34px_rgba(24,20,16,0.22)]">
        <svg
          viewBox="0 0 460 374"
          className="block h-auto w-full overflow-visible"
          role="region"
          aria-label="Interactive Naren Electrix WLC-25 Water Level Controller"
        >
          <defs>
            {/* Enclosure metal bevel gradients */}
            <linearGradient id="naren-body-bg" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#f3f3ef" />
              <stop offset="55%" stopColor="#e8e8e3" />
              <stop offset="100%" stopColor="#d9d8d2" />
            </linearGradient>
            <linearGradient id="naren-orange-bg" x1="0" y1="0" x2="0.8" y2="1">
              <stop offset="0%" stopColor="#f17432" />
              <stop offset="52%" stopColor="#e86626" />
              <stop offset="100%" stopColor="#d4551d" />
            </linearGradient>
            <linearGradient id="naren-top-edge" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="100%" stopColor="#d6d5ce" />
            </linearGradient>
            <linearGradient id="naren-rocker-off" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#c62228" />
              <stop offset="48%" stopColor="#9f161b" />
              <stop offset="52%" stopColor="#e02e34" />
              <stop offset="100%" stopColor="#b11c21" />
            </linearGradient>
            <linearGradient id="naren-rocker-on" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#ff4f45" />
              <stop offset="42%" stopColor="#f02424" />
              <stop offset="48%" stopColor="#b8161a" />
              <stop offset="100%" stopColor="#ff3b30" />
            </linearGradient>
            <linearGradient id="naren-metal-lip" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#efefe9" />
              <stop offset="100%" stopColor="#cbc9c0" />
            </linearGradient>
            <filter id="naren-led-glow" x="-80%" y="-80%" width="260%" height="260%">
              <feGaussianBlur stdDeviation="3.2" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
            <clipPath id="naren-orange-clip">
              <rect x="8" y="10" width="260" height="292" />
            </clipPath>
          </defs>

          {/* Bottom wall-mounting flanges */}
          <path d="M 16 346 L 44 346 L 44 366 Q 44 370 40 370 L 20 370 Q 16 370 16 366 Z" fill="#cfd0c9" stroke="#a6a59e" strokeWidth="1" />
          <circle cx="30" cy="360" r="4" fill="#2b2926" />
          <path d="M 416 346 L 444 346 L 444 366 Q 444 370 440 370 L 420 370 Q 416 370 416 366 Z" fill="#cfd0c9" stroke="#a6a59e" strokeWidth="1" />
          <circle cx="430" cy="360" r="4" fill="#2b2926" />

          {/* Outer metal housing shell */}
          <rect x="6" y="4" width="448" height="346" rx="5" fill="#9a9992" />
          <rect x="8" y="4" width="444" height="8" rx="3" fill="url(#naren-top-edge)" />
          <rect x="8" y="10" width="444" height="292" fill="url(#naren-body-bg)" />

          {/* ─── LEFT 58% SIGNATURE ORANGE FASCIA ─── */}
          <g clipPath="url(#naren-orange-clip)">
            <rect x="8" y="10" width="260" height="292" fill="url(#naren-orange-bg)" />
            {/* Subtle watermark concentric rings matching photo */}
            <circle cx="212" cy="166" r="56" fill="none" stroke="rgba(255,255,255,0.16)" strokeWidth="12" />
            <circle cx="212" cy="166" r="34" fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth="5" />
            {/* Right subtle diagonal divider trim */}
            <polygon points="268,10 268,302 254,302 246,10" fill="rgba(255,255,255,0.08)" />
          </g>

          {/* ─── TOP-LEFT STATUS LEDs: POWER / DRY RUN / MAX RUN ─── */}
          {[
            { label: 'POWER', y: 42, active: powerOn, color: '#28e06c', off: '#5c2a19' },
            { label: 'DRY RUN', y: 72, active: powerOn && dryRunFault, color: '#ff2b2b', off: '#5c2a19' },
            { label: 'MAX RUN', y: 102, active: powerOn && maxRunFault, color: '#ffaa00', off: '#5c2a19' },
          ].map((led) => (
            <g key={led.label}>
              <text
                x="56"
                y={led.y + 3.5}
                textAnchor="end"
                fill="#ffffff"
                fontSize="8.8"
                fontWeight="700"
                fontFamily="Manrope, sans-serif"
                letterSpacing="0.04em"
              >
                {led.label}
              </text>
              {/* Bezel ring */}
              <circle cx="67" cy={led.y} r="6.2" fill="#2a1d17" stroke="#f5dcd0" strokeWidth="1" />
              <circle
                cx="67"
                cy={led.y}
                r="4.2"
                fill={led.active ? led.color : led.off}
                filter={led.active ? 'url(#naren-led-glow)' : undefined}
                className={led.active && led.label !== 'POWER' ? 'animate-pulse' : undefined}
              />
              {/* Tiny specular glint */}
              <circle cx="65.7" cy={led.y - 1.5} r="1.2" fill="rgba(255,255,255,0.55)" />
            </g>
          ))}

          {/* ─── ILLUSTRATED RISER PIPE FROM SUMP → PUMP → OVERHEAD TANK ─── */}
          {/* White pipe elbows */}
          <path
            d="M 102 182 L 102 52 L 122 52"
            fill="none"
            stroke="#f7f7f3"
            strokeWidth="12"
            strokeLinejoin="round"
          />
          <path
            d="M 102 182 L 102 52 L 122 52"
            fill="none"
            stroke="#8e9499"
            strokeWidth="7.5"
            strokeLinejoin="round"
          />
          {/* Live rising animated dashes inside the faceplate diagram pipe when pumping */}
          {powerOn && pumpRunning && (
            <path
              d="M 102 182 L 102 52 L 122 52"
              fill="none"
              stroke="#3dff82"
              strokeWidth="4"
              strokeDasharray="6 6"
              style={{ animation: 'wlc-dash-up 0.45s linear infinite' }}
            />
          )}
          {/* Upward directional arrows beside riser pipe */}
          <path d="M 94 114 L 94 98 M 91 103 L 94 97 L 97 103" fill="none" stroke="#1f1e1c" strokeWidth="1.5" strokeLinecap="round" />
          <path d="M 94 82 L 94 66 M 91 71 L 94 65 L 97 71" fill="none" stroke="#1f1e1c" strokeWidth="1.5" strokeLinecap="round" />

          {/* Pipe between sump tank and pump icon */}
          <path d="M 152 192 L 116 192" fill="none" stroke="#f7f7f3" strokeWidth="10" />
          <path d="M 152 192 L 116 192" fill="none" stroke="#8e9499" strokeWidth="6" />

          {/* ─── OVERHEAD TANK BEZEL + LIVE 3-DIGIT DISPLAY ─── */}
          <g>
            {/* White stylized tank silhouette with corrugated lines */}
            <rect x="116" y="34" width="112" height="72" rx="6" fill="#eceee9" stroke="#2c2a27" strokeWidth="1.5" />
            <line x1="126" y1="30" x2="218" y2="30" stroke="#eceee9" strokeWidth="4" strokeLinecap="round" />
            {/* Tiny animated fill progress bar directly behind glass lip */}
            <rect x="120" y="92" width="104" height="10" rx="1.5" fill="#d5dad4" />
            <rect
              x="120"
              y="92"
              width={powerOn ? (Math.max(0, Math.min(100, overhead)) / 100) * 104 : 0}
              height="10"
              rx="1.5"
              fill={overhead >= 95 ? '#16a34a' : overhead <= 25 ? '#ea580c' : '#0ea5e9'}
              style={{ transition: 'width 180ms ease' }}
            />
            <ThreeDigitDisplay
              value={ohtDisplay}
              powered={powerOn}
              tint="green"
              x={124}
              y={42}
            />
            <text
              x="172"
              y="100"
              textAnchor="middle"
              fill="#232220"
              fontSize="7.4"
              fontWeight="700"
              fontFamily="Manrope, sans-serif"
            >
              Tank Level
            </text>
          </g>

          {/* ─── MODE / MANUAL SELECT BUTTON (Right of Overhead Tank) ─── */}
          <g
            onClick={onToggleMode}
            className="cursor-pointer"
            role="button"
            tabIndex={0}
            aria-label="Toggle Auto or Manual mode"
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onToggleMode();
              }
            }}
          >
            <circle cx="246" cy="70" r="10.5" fill="#1e1c1a" stroke="#f7ece6" strokeWidth="1.4" />
            <circle
              cx="246"
              cy="70"
              r="7.4"
              fill={powerOn && mode === 'manual' ? '#fef08a' : '#f4f4f1'}
              className="transition-colors"
            />
            <circle cx="246" cy="70" r="2.6" fill={powerOn && mode === 'manual' ? '#ca8a04' : '#9ca3af'} />
            <text
              x="246"
              y="88"
              textAnchor="middle"
              fill="#ffffff"
              fontSize="6.4"
              fontWeight="700"
              fontFamily="Manrope, sans-serif"
            >
              {mode === 'manual' ? 'MANUAL' : 'AUTO'}
            </text>
            <text
              x="246"
              y="96"
              textAnchor="middle"
              fill="rgba(255,255,255,0.82)"
              fontSize="5.4"
              fontWeight="600"
              fontFamily="Manrope, sans-serif"
            >
              SELECT
            </text>
          </g>

          {/* ─── MOTOR / PUMP 'ON' BLOCK WITH LIVE INDICATOR ─── */}
          <g
            onClick={onManualPumpPress}
            className="cursor-pointer"
            role="button"
            tabIndex={0}
            aria-label="Pump ON indicator and manual trigger"
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onManualPumpPress();
              }
            }}
          >
            <rect x="86" y="138" width="44" height="28" rx="4" fill="#d9c6ba" stroke="#2a2724" strokeWidth="1.5" />
            <circle
              cx="108"
              cy="152"
              r="7.5"
              fill={powerOn && pumpRunning ? '#22c55e' : '#3d3935'}
              stroke="#1f1d1b"
              strokeWidth="1.2"
              filter={powerOn && pumpRunning ? 'url(#naren-led-glow)' : undefined}
            />
            <text
              x="79"
              y="155"
              textAnchor="end"
              fill="#1f1d1b"
              fontSize="8.8"
              fontWeight="800"
              fontFamily="Manrope, sans-serif"
            >
              ON
            </text>
          </g>

          {/* ─── UNDERGROUND SUMP TANK BEZEL + LIVE 3-DIGIT DISPLAY ─── */}
          <g>
            <rect x="136" y="148" width="112" height="72" rx="6" fill="#eceee9" stroke="#2c2a27" strokeWidth="1.5" />
            {/* Tiny animated sump fill progress bar directly behind glass lip */}
            <rect x="140" y="206" width="104" height="10" rx="1.5" fill="#d5dad4" />
            <rect
              x="140"
              y="206"
              width={powerOn ? (Math.max(0, Math.min(100, sump)) / 100) * 104 : 0}
              height="10"
              rx="1.5"
              fill={dryRunFault ? '#dc2626' : sump <= 35 ? '#f59e0b' : '#0d9488'}
              style={{ transition: 'width 180ms ease' }}
            />
            <ThreeDigitDisplay
              value={sumpDisplay}
              powered={powerOn}
              tint={dryRunFault ? 'red' : 'green'}
              x={144}
              y={156}
            />
            <text
              x="192"
              y="214"
              textAnchor="middle"
              fill="#232220"
              fontSize="7.4"
              fontWeight="700"
              fontFamily="Manrope, sans-serif"
            >
              Sump Level
            </text>
          </g>

          {/* ─── TACTILE ▲ / ▼ BUTTONS BELOW SUMP DISPLAY ─── */}
          <g
            onClick={onUpPress}
            className="cursor-pointer"
            role="button"
            tabIndex={0}
            aria-label="Increase sump water level"
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onUpPress();
              }
            }}
          >
            <circle cx="174" cy="238" r="10.5" fill="#ffffff" stroke="#b95628" strokeWidth="1.4" />
            <polygon points="174,232 180,242 168,242" fill="#2c3e50" />
            <title>Refill Sump (+20%)</title>
          </g>
          <g
            onClick={onDownPress}
            className="cursor-pointer"
            role="button"
            tabIndex={0}
            aria-label="Drain overhead tank level"
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onDownPress();
              }
            }}
          >
            <circle cx="212" cy="238" r="10.5" fill="#ffffff" stroke="#b95628" strokeWidth="1.4" />
            <polygon points="212,244 218,234 206,234" fill="#2c3e50" />
            <title>Drain Overhead Tank (−20%)</title>
          </g>

          {/* ─── BOTTOM-LEFT PRODUCT BRANDING BLOCK ─── */}
          <g>
            <NarenLogoMark cx={36} cy={222} r={10} />
            <text x="51" y="220" fill="#ffffff" fontSize="11" fontWeight="800" fontFamily="Manrope, sans-serif">
              NAREN
            </text>
            <text x="51" y="229" fill="rgba(255,255,255,0.9)" fontSize="8.2" fontWeight="500" fontFamily="Manrope, sans-serif">
              Electrix®
            </text>
            <text x="26" y="250" fill="#ffffff" fontSize="17" fontWeight="800" fontFamily="Manrope, sans-serif" letterSpacing="0.03em">
              NAREN
            </text>
            <text x="26" y="262" fill="#ffffff" fontSize="7.4" fontWeight="700" fontFamily="Manrope, sans-serif" letterSpacing="0.03em">
              WATER LEVEL CONTROLLER
            </text>
            <text x="26" y="272" fill="#ffffff" fontSize="7.4" fontWeight="700" fontFamily="Manrope, sans-serif">
              MODEL : WLC-25
            </text>
            <text x="26" y="282" fill="rgba(255,255,255,0.88)" fontSize="6.7" fontWeight="500" fontFamily="Manrope, sans-serif">
              For Monoblock Pumps
            </text>
            <text x="26" y="291" fill="rgba(255,255,255,0.88)" fontSize="6.7" fontWeight="500" fontFamily="Manrope, sans-serif">
              Rating : Upto 2HP
            </text>
          </g>

          {/* ─── RIGHT 42% OFF-WHITE METAL FACEPLATE ─── */}
          {/* Top NAREN Electrix white badge */}
          <g>
            <rect x="302" y="34" width="112" height="38" rx="3" fill="#ffffff" stroke="#d1d0c9" strokeWidth="1" />
            <NarenLogoMark cx={324} cy={53} r={12.5} />
            <text x="342" y="51" fill="#464542" fontSize="15.5" fontWeight="800" fontFamily="Manrope, sans-serif">
              NAREN
            </text>
            <text x="343" y="63" fill="#5e5d58" fontSize="11" fontWeight="500" fontFamily="Manrope, sans-serif">
              Electrix®
            </text>
            <text x="406" y="45" fill="#777670" fontSize="6" fontWeight="700">®</text>
          </g>

          {/* MADE IN INDIA tricolor badge */}
          <g>
            <rect x="316" y="88" width="84" height="36" rx="2" fill="#ffffff" stroke="#bab8b0" strokeWidth="1" />
            <rect x="317" y="89" width="27.3" height="25" fill="#f18024" />
            <rect x="344.3" y="89" width="27.3" height="25" fill="#f4f5f2" />
            <rect x="371.6" y="89" width="27.4" height="25" fill="#138808" />
            {/* Tiny Ashoka Chakra */}
            <circle cx="358" cy="101.5" r="7" fill="none" stroke="#182a70" strokeWidth="1.2" />
            <circle cx="358" cy="101.5" r="1.4" fill="#182a70" />
            {/* Bottom navy strip */}
            <rect x="317" y="114" width="82" height="9.5" fill="#1b2653" />
            <text
              x="358"
              y="121"
              textAnchor="middle"
              fill="#ffffff"
              fontSize="5.8"
              fontWeight="700"
              fontFamily="Manrope, sans-serif"
              letterSpacing="0.14em"
            >
              MADE IN INDIA
            </text>
          </g>

          {/* ─── SIGNATURE INTERACTIVE RED ROCKER SWITCH (OFF / ON) ─── */}
          <g
            onClick={onTogglePower}
            className="cursor-pointer"
            role="switch"
            aria-checked={powerOn}
            aria-label="WLC-25 Main Power Switch"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onTogglePower();
              }
            }}
          >
            {/* Outer white subtle halo ring when OFF to invite clicking */}
            {!powerOn && (
              <rect
                x="333"
                y="175"
                width="50"
                height="98"
                rx="6"
                fill="none"
                stroke="#087e8b"
                strokeWidth="2.4"
                strokeDasharray="6 4"
                className="animate-pulse"
              />
            )}

            {/* Upper dark navy plate: OFF */}
            <rect x="339" y="182" width="38" height="16" rx="1.5" fill="#1d2433" />
            <text
              x="358"
              y="193.5"
              textAnchor="middle"
              fill={!powerOn ? '#ffffff' : 'rgba(255,255,255,0.65)'}
              fontSize="9.5"
              fontWeight="800"
              fontFamily="Manrope, sans-serif"
            >
              OFF
            </text>

            {/* Dark molded switch bezel housing */}
            <rect x="339" y="198" width="38" height="52" rx="2.5" fill="#151515" stroke="#2d2d2d" strokeWidth="1.5" />

            {/* Illuminated red rocker paddle */}
            <rect
              x="343"
              y={powerOn ? '203' : '201'}
              width="30"
              height="44"
              rx="2"
              fill={powerOn ? 'url(#naren-rocker-on)' : 'url(#naren-rocker-off)'}
              style={{
                filter: powerOn ? 'drop-shadow(0 0 8px rgba(255,58,48,0.65))' : 'none',
                transition: 'all 140ms ease',
              }}
            />
            {/* Top O symbol */}
            <circle
              cx="358"
              cy={powerOn ? '213' : '212'}
              r="4.2"
              fill="none"
              stroke={!powerOn ? '#ffffff' : 'rgba(255,255,255,0.75)'}
              strokeWidth="1.6"
            />
            {/* Mid rocker ridge crease */}
            <line
              x1="343"
              y1={powerOn ? '223' : '225'}
              x2="373"
              y2={powerOn ? '223' : '225'}
              stroke="rgba(0,0,0,0.34)"
              strokeWidth="1.6"
            />
            {/* Bottom I symbol */}
            <line
              x1="358"
              y1={powerOn ? '231' : '232'}
              x2="358"
              y2={powerOn ? '240' : '240'}
              stroke={powerOn ? '#ffffff' : 'rgba(255,255,255,0.75)'}
              strokeWidth="2.1"
              strokeLinecap="round"
            />

            {/* Lower dark navy plate: ON */}
            <rect x="339" y="250" width="38" height="16" rx="1.5" fill={powerOn ? '#0c6c3b' : '#1d2433'} />
            <text
              x="358"
              y="261.5"
              textAnchor="middle"
              fill="#ffffff"
              fontSize="9.5"
              fontWeight="800"
              fontFamily="Manrope, sans-serif"
            >
              ON
            </text>
          </g>

          {/* Subtle helper cue directly underneath rocker switch */}
          <text
            x="358"
            y="282"
            textAnchor="middle"
            fill={powerOn ? '#0c6c3b' : '#6c685f'}
            fontSize="7.4"
            fontWeight="700"
            fontFamily="Manrope, sans-serif"
            letterSpacing="0.06em"
          >
            {powerOn ? 'SWITCH ON · ACTIVE' : 'TAP TO TURN ON'}
          </text>

          {/* ─── LOWER BEVELED METAL LIP & TERMINAL LABELING ─── */}
          <rect x="8" y="302" width="444" height="20" fill="url(#naren-metal-lip)" stroke="#b8b6ae" strokeWidth="0.8" />
          <g fontFamily="Manrope, sans-serif" fontSize="6.4" fontWeight="700" fill="#2b2a27" textAnchor="middle">
            <text x="48" y="311">Incoming</text>
            <text x="48" y="318">Line 230V</text>
            <text x="108" y="311">Outgoing to</text>
            <text x="108" y="318">Motor / Starter</text>
            <text x="166" y="315">By Pass</text>
            <text x="266" y="310" fontSize="6.2" fill="#0d6e68">SUMP PROBES</text>
            <text x="266" y="318" fontSize="5.4">100 · 75 · 50 · 25 · C</text>
            <text x="382" y="310" fontSize="6.2" fill="#0369a1">TANK PROBES</text>
            <text x="382" y="318" fontSize="5.4">100 · 75 · 50 · 25 · C</text>
          </g>

          {/* ─── AUTHENTIC DARK SCREW TERMINAL BLOCK BAR ─── */}
          <rect x="8" y="322" width="444" height="28" fill="#171717" />
          {/* Left 6 AC power & motor screws */}
          {[28, 52, 76, 102, 128, 154, 178].map((tx, idx) => {
            const energized =
              powerOn &&
              ((idx < 2) || // Incoming 230V L/N
                ((idx === 3 || idx === 4) && pumpRunning)); // Motor live output
            return (
              <g key={`pwr-${tx}`}>
                <rect x={tx - 10} y="324" width="20" height="24" fill="#222" stroke="#0c0c0c" strokeWidth="1" />
                <circle cx={tx} cy="336" r="6" fill="#3a3a38" stroke="#5f5f5c" strokeWidth="0.9" />
                <line x1={tx - 4} y1="333" x2={tx + 4} y2="339" stroke="#141414" strokeWidth="1.5" />
                <circle cx={tx} cy="326" r="1.8" fill={energized ? '#fbbf24' : '#333'} />
              </g>
            );
          })}

          {/* Separator wall */}
          <rect x="196" y="322" width="12" height="28" fill="#101010" />

          {/* Right 5 Sump sensor probe screw terminals */}
          {sumpLevels.map((lvl, idx) => {
            const tx = 222 + idx * 22;
            const wet = powerOn && sump >= lvl.pct;
            return (
              <g key={`sump-t-${lvl.label}`}>
                <rect x={tx - 9} y="324" width="18" height="24" fill="#202020" stroke="#0b0b0b" strokeWidth="1" />
                <circle cx={tx} cy="336" r="5.2" fill="#383836" stroke="#5c5c59" strokeWidth="0.8" />
                <line x1={tx - 3.5} y1="336" x2={tx + 3.5} y2="336" stroke="#141414" strokeWidth="1.3" />
                <circle
                  cx={tx}
                  cy="326"
                  r="2.1"
                  fill={wet ? (lvl.label === 'C' ? '#38bdf8' : '#3dff82') : '#3b3b3b'}
                />
              </g>
            );
          })}

          {/* Separator wall between Sump and Overhead terminals */}
          <rect x="326" y="322" width="10" height="28" fill="#101010" />

          {/* Far-Right 5 Overhead Tank sensor probe screw terminals */}
          {ohtLevels.map((lvl, idx) => {
            const tx = 350 + idx * 22;
            const wet = powerOn && overhead >= lvl.pct;
            return (
              <g key={`oht-t-${lvl.label}`}>
                <rect x={tx - 9} y="324" width="18" height="24" fill="#202020" stroke="#0b0b0b" strokeWidth="1" />
                <circle cx={tx} cy="336" r="5.2" fill="#383836" stroke="#5c5c59" strokeWidth="0.8" />
                <line x1={tx - 3.5} y1="336" x2={tx + 3.5} y2="336" stroke="#141414" strokeWidth="1.3" />
                <circle
                  cx={tx}
                  cy="326"
                  r="2.1"
                  fill={wet ? (lvl.label === 'C' ? '#38bdf8' : '#3dff82') : '#3b3b3b'}
                />
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
};
