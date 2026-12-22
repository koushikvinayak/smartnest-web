import React from 'react';

interface SectorArtworkProps {
  variant: 'hotel' | 'hospital';
  className?: string;
}

export const SectorArtwork: React.FC<SectorArtworkProps> = ({
  variant,
  className = '',
}) => {
  if (variant === 'hotel') {
    return (
      <div
        className={`flex h-full w-full flex-col justify-between bg-gradient-to-b from-primary-tint via-surface to-warm-sand p-6 md:p-8 ${className}`}
        role="img"
        aria-label="Architectural elevation schematic of a luxury automated hotel suite with bedside smart glass panel and motorized drapery"
      >
        <div className="flex items-center justify-between font-label text-[11px] uppercase tracking-[1.6px] text-primary-text">
          <span>GRMS Suite Plan</span>
          <span className="tabular-nums">02</span>
        </div>

        <svg
          viewBox="0 0 280 300"
          fill="none"
          aria-hidden="true"
          className="my-auto h-auto w-full text-on-surface"
        >
          {/* Outer frame */}
          <rect
            x="24"
            y="24"
            width="232"
            height="252"
            stroke="#9A9286"
            strokeWidth="1"
          />
          {/* Window sheer curtains */}
          <line
            x1="44"
            y1="24"
            x2="44"
            y2="200"
            stroke="#B59A70"
            strokeWidth="1.2"
          />
          <line
            x1="56"
            y1="24"
            x2="56"
            y2="200"
            stroke="#B59A70"
            strokeWidth="0.8"
            strokeDasharray="4 4"
          />
          <line
            x1="224"
            y1="24"
            x2="224"
            y2="200"
            stroke="#B59A70"
            strokeWidth="1.2"
          />
          <line
            x1="236"
            y1="24"
            x2="236"
            y2="200"
            stroke="#B59A70"
            strokeWidth="0.8"
            strokeDasharray="4 4"
          />
          {/* Headboard arch */}
          <rect
            x="78"
            y="108"
            width="124"
            height="86"
            rx="2"
            fill="#FFFFFF"
            fillOpacity="0.65"
            stroke="#735D3A"
            strokeWidth="1.1"
          />
          {/* Pillows */}
          <rect
            x="92"
            y="124"
            width="44"
            height="26"
            rx="2"
            stroke="#9A9286"
            strokeWidth="1"
          />
          <rect
            x="144"
            y="124"
            width="44"
            height="26"
            rx="2"
            stroke="#9A9286"
            strokeWidth="1"
          />
          {/* Bed throw line */}
          <line
            x1="78"
            y1="168"
            x2="202"
            y2="168"
            stroke="#B59A70"
            strokeWidth="1.2"
          />
          {/* Bedside tables + smart glass touch panel */}
          <rect
            x="44"
            y="120"
            width="24"
            height="32"
            stroke="#9A9286"
            strokeWidth="1"
          />
          <rect
            x="212"
            y="120"
            width="24"
            height="32"
            stroke="#9A9286"
            strokeWidth="1"
          />
          <rect
            x="217"
            y="96"
            width="14"
            height="18"
            rx="1"
            fill="#F4EFE6"
            stroke="#735D3A"
            strokeWidth="1.1"
          />
          <circle cx="224" cy="103" r="1.5" fill="#B59A70" />
          <circle cx="224" cy="109" r="1.5" fill="#B59A70" />
          {/* Ambient ceiling cove light rings */}
          <rect
            x="64"
            y="50"
            width="152"
            height="34"
            stroke="#B59A70"
            strokeWidth="1"
            strokeDasharray="6 4"
          />
          <circle
            cx="140"
            cy="67"
            r="7"
            fill="#B59A70"
            fillOpacity="0.22"
            stroke="#B59A70"
            strokeWidth="1"
          />
          {/* Entry corridor DND/MUR zone */}
          <line
            x1="24"
            y1="224"
            x2="256"
            y2="224"
            stroke="#E8E2D8"
            strokeWidth="1"
          />
          <rect
            x="104"
            y="240"
            width="72"
            height="18"
            rx="1"
            fill="#FFFFFF"
            fillOpacity="0.6"
            stroke="#9A9286"
            strokeWidth="0.9"
          />
          <circle cx="122" cy="249" r="2.2" fill="#B59A70" />
          <line
            x1="132"
            y1="249"
            x2="164"
            y2="249"
            stroke="#735D3A"
            strokeWidth="1"
          />
        </svg>

        <div className="flex items-center justify-between border-t border-secondary/30 pt-3 font-body text-[12px] text-on-surface-muted">
          <span>Keycard Logic</span>
          <span aria-hidden="true">·</span>
          <span>DND / MUR</span>
          <span aria-hidden="true">·</span>
          <span>Scenes</span>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`flex h-full w-full flex-col justify-between bg-gradient-to-b from-surface-sage via-surface to-warm-sand p-6 md:p-8 ${className}`}
      role="img"
      aria-label="Architectural elevation schematic of a calm private healthcare suite with circadian lighting curves and touchless access"
    >
      <div className="flex items-center justify-between font-label text-[11px] uppercase tracking-[1.6px] text-primary-text">
        <span>Circadian Suite Plan</span>
        <span className="tabular-nums">03</span>
      </div>

      <svg
        viewBox="0 0 280 300"
        fill="none"
        aria-hidden="true"
        className="my-auto h-auto w-full text-on-surface"
      >
        {/* Outer architectural frame */}
        <rect
          x="24"
          y="24"
          width="232"
          height="252"
          stroke="#9A9286"
          strokeWidth="1"
        />
        {/* Circadian daylight curve */}
        <path
          d="M44 106 C88 44, 192 44, 236 106"
          stroke="#B59A70"
          strokeWidth="1.4"
        />
        <path
          d="M44 116 C88 62, 192 62, 236 116"
          stroke="#9A9286"
          strokeWidth="0.9"
          strokeDasharray="4 4"
        />
        <circle
          cx="140"
          cy="60"
          r="9"
          fill="#B59A70"
          fillOpacity="0.24"
          stroke="#735D3A"
          strokeWidth="1"
        />
        {/* Linear ceiling fixture */}
        <line
          x1="76"
          y1="126"
          x2="204"
          y2="126"
          stroke="#735D3A"
          strokeWidth="1.8"
        />
        {/* Care room zoning */}
        <rect
          x="56"
          y="150"
          width="168"
          height="64"
          rx="2"
          fill="#FFFFFF"
          fillOpacity="0.6"
          stroke="#9A9286"
          strokeWidth="1"
        />
        <line
          x1="140"
          y1="150"
          x2="140"
          y2="214"
          stroke="#E8E2D8"
          strokeWidth="1"
        />
        {/* Touchless wave symbol */}
        <path
          d="M88 182 Q98 168, 108 182 T128 182"
          stroke="#735D3A"
          strokeWidth="1.2"
        />
        <circle cx="182" cy="182" r="14" stroke="#B59A70" strokeWidth="1" />
        <circle cx="182" cy="182" r="6" fill="#B59A70" fillOpacity="0.3" />
        {/* Climate bar */}
        <line
          x1="24"
          y1="230"
          x2="256"
          y2="230"
          stroke="#E8E2D8"
          strokeWidth="1"
        />
        <rect
          x="64"
          y="246"
          width="152"
          height="10"
          rx="1"
          stroke="#9A9286"
          strokeWidth="0.9"
        />
        <rect x="64" y="246" width="96" height="10" rx="1" fill="#B59A70" fillOpacity="0.35" />
      </svg>

      <div className="flex items-center justify-between border-t border-secondary/30 pt-3 font-body text-[12px] text-on-surface-muted">
        <span>Touchless</span>
        <span aria-hidden="true">·</span>
        <span>Climate</span>
        <span aria-hidden="true">·</span>
        <span>Circadian</span>
      </div>
    </div>
  );
};
