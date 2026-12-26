import React, { useCallback } from 'react';
import { GateAction, GateType } from './gateData';

interface GateRemoteProps {
  gateType: GateType;
  ledOn: boolean;
  lightsOn?: boolean;
  locked?: boolean;
  onAction: (action: GateAction) => void;
  onToggleSwingFull?: () => void;
}

const GATE_LABEL_MAP: Record<GateType, string> = {
  sliding: 'sliding',
  swing: 'swing',
  bifold: 'bi-fold',
  trifold: 'tri-fold',
};

export const GateRemote: React.FC<GateRemoteProps> = ({
  gateType,
  ledOn,
  onAction,
}) => {
  const spawnRipple = useCallback(
    (btn: HTMLButtonElement, clientX?: number, clientY?: number) => {
      const rect = btn.getBoundingClientRect();
      const d = Math.max(rect.width, rect.height) * 2.2;
      const left =
        (clientX !== undefined ? clientX - rect.left : rect.width / 2) - d / 2;
      const top =
        (clientY !== undefined ? clientY - rect.top : rect.height / 2) - d / 2;

      const ripple = document.createElement('span');
      ripple.className = 'pointer-events-none absolute rounded-full bg-white/35';
      ripple.style.width = `${d}px`;
      ripple.style.height = `${d}px`;
      ripple.style.left = `${left}px`;
      ripple.style.top = `${top}px`;
      btn.appendChild(ripple);

      if (typeof ripple.animate === 'function') {
        const anim = ripple.animate(
          [
            { transform: 'scale(0)', opacity: 1 },
            { transform: 'scale(1)', opacity: 0 },
          ],
          { duration: 520, easing: 'cubic-bezier(0.4, 0, 0.2, 1)', fill: 'forwards' }
        );
        anim.onfinish = () => ripple.remove();
      }
      window.setTimeout(() => ripple.remove(), 800);
    },
    []
  );

  const remoteButtonClass =
    'relative h-20 w-20 cursor-pointer touch-manipulation overflow-hidden rounded-full border-[5px] border-[#35373b] p-[17px] transition-[transform,box-shadow,filter] duration-[120ms] [-webkit-tap-highlight-color:transparent] [background:radial-gradient(circle_at_35%_28%,#3b3d42,#101113_68%)] [box-shadow:0_4px_7px_#000a,0_-1px_1px_#fff5,inset_0_2px_2px_#fff3] hover:brightness-[1.18] active:translate-y-[2px] active:scale-[0.97] active:[box-shadow:0_1px_3px_#000a,inset_0_4px_9px_#000] focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[#ffb14a]';

  const partialLabel =
    gateType === 'sliding'
      ? 'Pedestrian opening'
      : gateType === 'swing'
        ? 'Single-leaf pedestrian opening'
        : 'Partial 40% opening';

  const buttons: { action: GateAction; label: string; icon: React.ReactNode }[] = [
    {
      action: 'close',
      label: `Close ${GATE_LABEL_MAP[gateType]} gate`,
      icon: (
        <svg viewBox="0 0 40 40" fill="#e9ebee" className="pointer-events-none block h-full w-full" aria-hidden="true">
          <path d="M7 11l11 9-11 9zM33 11l-11 9 11 9z" />
          <path d="M19 9h2v22h-2z" />
        </svg>
      ),
    },
    {
      action: 'open',
      label: `Open ${GATE_LABEL_MAP[gateType]} gate`,
      icon: (
        <svg viewBox="0 0 40 40" fill="#e9ebee" className="pointer-events-none block h-full w-full" aria-hidden="true">
          <path d="M18 11L6 20l12 9zM22 11l12 9-12 9z" />
          <path d="M19 9h2v22h-2z" />
        </svg>
      ),
    },
    {
      action: 'stop',
      label: 'Stop gate',
      icon: (
        <svg viewBox="0 0 40 40" fill="#e9ebee" className="pointer-events-none block h-full w-full" aria-hidden="true">
          <path d="M11 11h18v18H11z" fill="none" stroke="#e9ebee" strokeWidth="3" />
        </svg>
      ),
    },
    {
      action: 'part',
      label: partialLabel,
      icon: (
        <svg viewBox="0 0 40 40" fill="#e9ebee" className="pointer-events-none block h-full w-full" aria-hidden="true">
          <path d="M13 9h9c11 0 11 15 0 15h-4v7h-5zm5 5v5h4c3 0 3-5 0-5z" />
        </svg>
      ),
    },
  ];

  return (
    <div
      role="group"
      aria-label={`LivFuture ${GATE_LABEL_MAP[gateType]} gate remote`}
      className="relative h-[332px] w-[216px] shrink-0 origin-center rounded-t-[36px] rounded-b-[46px] [background:linear-gradient(115deg,#7b7f85,#53565b_28%,#45484d_70%,#2e3034)] [box-shadow:inset_0_2px_2px_#fff6,inset_0_-9px_12px_#0008,inset_7px_0_10px_#ffffff1c,inset_-7px_0_10px_#0006,0_18px_28px_rgba(36,34,31,0.28)]"
    >
      <i
        aria-hidden="true"
        className="absolute top-[17px] left-[54px] h-[9px] w-[108px] rounded-[6px] bg-[#141518] [box-shadow:inset_0_2px_3px_#000,0_1px_0_#fff4]"
      />
      <i
        aria-hidden="true"
        className={`absolute top-[34px] left-[104px] h-2 w-2 rounded-full transition-shadow duration-100 ${
          ledOn ? 'bg-[#ff3b30] [box-shadow:0_0_10px_2px_#ff3b30]' : 'bg-[#26282b]'
        }`}
      />
      <div className="absolute top-[50px] left-[22px] grid grid-cols-[80px_80px] gap-x-[12px] gap-y-[18px]">
        {buttons.map((btn) => (
          <button
            key={btn.action}
            type="button"
            aria-label={btn.label}
            onClick={() => onAction(btn.action)}
            onPointerDown={(e) => spawnRipple(e.currentTarget, e.clientX, e.clientY)}
            className={remoteButtonClass}
          >
            {btn.icon}
          </button>
        ))}
      </div>
      <b className="absolute bottom-[30px] block w-full text-center font-body text-[24px] leading-none font-extrabold tracking-[0.4px] text-[#e4e6e9] [text-shadow:0_-1px_1px_#0009]">
        LIVFUTURE
      </b>
    </div>
  );
};
