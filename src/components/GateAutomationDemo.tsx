import React, { useCallback, useRef, useState } from 'react';
import { Eye, EyeOff, Lock } from 'lucide-react';
import { GATE_MODELS, GateAction, GateModelSpec, GateType } from './gates/gateData';
import { SlidingGateCanvas } from './gates/SlidingGateCanvas';
import { MultiGateCanvas } from './gates/MultiGateCanvas';
import { GateRemote } from './gates/GateRemotes';

interface GateAutomationDemoProps {
  selectedType: GateType;
  onSelectType: (type: GateType) => void;
}

const GateTypeIcon: React.FC<{ type: GateType; active: boolean }> = ({ type, active }) => {
  const stroke = active ? '#087e8b' : '#102a43';
  if (type === 'sliding') {
    return (
      <svg viewBox="0 0 36 20" className="h-5 w-9" fill="none" stroke={stroke} strokeWidth="2">
        <path d="M2 15h32M8 5h20v10H8zM24 10h8m-3-3l3 3-3 3" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }
  if (type === 'swing') {
    return (
      <svg viewBox="0 0 36 20" className="h-5 w-9" fill="none" stroke={stroke} strokeWidth="2">
        <path d="M4 16V4l11 6v6M32 16V4l-11 6v6M2 16h32" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }
  if (type === 'bifold') {
    return (
      <svg viewBox="0 0 36 20" className="h-5 w-9" fill="none" stroke={stroke} strokeWidth="2">
        <path d="M3 16V5l5 8 5-8v11M33 16V5l-5 8-5-8v11" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 36 20" className="h-5 w-9" fill="none" stroke={stroke} strokeWidth="2">
      <path d="M2 16V5l3.5 9L9 5l3.5 9M34 16V5l-3.5 9L27 5l-3.5 9" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};

export const GateAutomationDemo: React.FC<GateAutomationDemoProps> = ({
  selectedType,
  onSelectType,
}) => {
  const model: GateModelSpec =
    GATE_MODELS.find((m) => m.id === selectedType) ?? GATE_MODELS[0];

  const [status, setStatus] = useState({ label: 'Gate closed', pct: 0 });
  const [ledOn, setLedOn] = useState(false);
  const [lightsOn, setLightsOn] = useState(false);
  const [locked, setLocked] = useState(false);
  const [showSweepDiagram, setShowSweepDiagram] = useState(true);

  // Sliding command dispatch
  const [slideCmd, setSlideCmd] = useState<{ seq: number; action: GateAction | null }>({
    seq: 0,
    action: null,
  });

  // Swing / Bi-fold / Tri-fold targets
  const [targets, setTargets] = useState({ left: 0, right: 0 });

  const ledTimerRef = useRef<number | null>(null);

  const pulseLed = useCallback(() => {
    setLedOn(true);
    if (ledTimerRef.current !== null) window.clearTimeout(ledTimerRef.current);
    ledTimerRef.current = window.setTimeout(() => {
      setLedOn(false);
      ledTimerRef.current = null;
    }, 260);
  }, []);

  const handleSelectGate = (type: GateType) => {
    onSelectType(type);
    setTargets({ left: 0, right: 0 });
    setStatus({ label: 'Gate closed', pct: 0 });
    setLightsOn(false);
    setLocked(false);
    setSlideCmd({ seq: 0, action: null });
  };

  const handleAction = useCallback(
    (action: GateAction) => {
      pulseLed();

      if (selectedType === 'trifold' && action === 'lock') {
        setLocked((prev) => !prev);
        return;
      }

      if (selectedType === 'trifold' && locked) {
        return;
      }

      if (selectedType === 'swing' && action === 'lights') {
        setLightsOn((prev) => !prev);
        return;
      }

      if (selectedType === 'sliding') {
        setSlideCmd((prev) => ({ seq: prev.seq + 1, action }));
        return;
      }

      // Swing / Bi-Fold / Tri-Fold targets
      if (action === 'open') {
        setTargets({ left: 1, right: 1 });
      } else if (action === 'close') {
        setTargets({ left: 0, right: 0 });
      } else if (action === 'part') {
        if (selectedType === 'swing') {
          // Single-leaf pedestrian mode: open right leaf only!
          setTargets({ left: 0, right: 0.92 });
        } else {
          // Bi-fold 40% quick entry
          setTargets({ left: 0.42, right: 0.42 });
        }
      } else if (action === 'stop') {
        // Snap target to approximate current visual percent
        const approx = Math.max(0, Math.min(1, status.pct / 100));
        setTargets({ left: approx, right: approx });
      }
    },
    [selectedType, locked, pulseLed, status.pct]
  );

  const handleToggleSwingFull = useCallback(() => {
    pulseLed();
    setTargets((prev) =>
      prev.left > 0.3 || prev.right > 0.3 ? { left: 0, right: 0 } : { left: 1, right: 1 }
    );
  }, [pulseLed]);

  const handleStageToggle = useCallback(() => {
    if (selectedType === 'trifold' && locked) {
      pulseLed();
      return;
    }
    setTargets((prev) =>
      prev.left > 0.3 || prev.right > 0.3 ? { left: 0, right: 0 } : { left: 1, right: 1 }
    );
  }, [selectedType, locked, pulseLed]);

  return (
    <div className="mt-gutter-xl flex flex-col gap-gutter-xl">
      {/* ─── SELECT GATE MODELS BAR ─── */}
      <div>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <span className="font-label text-label-eyebrow uppercase text-primary-text">
            Select Gate Model
          </span>
          <span className="font-body text-xs text-on-surface-muted">
            One unified LivFuture 4-button remote operates every gate model
          </span>
        </div>

        <div
          className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4"
          role="tablist"
          aria-label="Select gate automation model"
        >
          {GATE_MODELS.map((item) => {
            const active = item.id === selectedType;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => handleSelectGate(item.id)}
                className={`group flex cursor-pointer flex-col gap-2 rounded-sm border p-4 text-left transition-all duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
                  active
                    ? 'border-on-surface bg-on-surface text-surface-white shadow-sm'
                    : 'border-border-subtle bg-surface text-on-surface hover:border-primary'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <GateTypeIcon type={item.id} active={active} />
                  <span
                    className={`rounded-sm px-2 py-0.5 font-label text-[10px] uppercase tracking-wider ${
                      active
                        ? 'bg-primary/20 text-[#e7cba0]'
                        : 'border border-border-subtle bg-surface-white text-on-surface-muted'
                    }`}
                  >
                    {item.cycleTime.split(' ')[0]}
                  </span>
                </div>
                <div>
                  <span className="block font-headline text-[19px] leading-tight">
                    {item.label}
                  </span>
                  <span
                    className={`mt-0.5 block font-body text-xs ${
                      active ? 'text-white/70' : 'text-on-surface-muted'
                    }`}
                  >
                    {item.shortTitle} · {item.panels}
                  </span>
                </div>
                <span
                  className={`mt-auto pt-1 font-label text-[10px] uppercase tracking-wider ${
                    active ? 'text-[#d8be93]' : 'text-primary-text'
                  }`}
                >
                  Remote: {item.remoteBrand}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* ─── MAIN INTERACTIVE STAGE + MATCHING REMOTE ─── */}
      <div className="grid grid-cols-1 items-center gap-gutter-xl lg:grid-cols-[minmax(0,1fr)_auto]">
        <div className="flex flex-col gap-3">
          {/* Camera angle & top-down diagram controls bar */}
          <div className="flex flex-wrap items-center justify-between gap-2 px-2 sm:px-0">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="rounded-sm border border-border-subtle bg-surface px-2.5 py-1 font-label text-[11px] text-on-surface">
                Camera: {model.cameraAngle}
              </span>
              <span className="rounded-sm border border-border-subtle bg-surface px-2.5 py-1 font-label text-[11px] text-primary-text">
                {model.sweepSaved}
              </span>
            </div>

            <button
              type="button"
              onClick={() => setShowSweepDiagram((v) => !v)}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-sm border border-border-subtle bg-surface px-2.5 py-1 font-label text-[11px] text-on-surface transition-colors hover:border-primary"
            >
              {showSweepDiagram ? (
                <EyeOff className="h-3.5 w-3.5 text-primary-text" />
              ) : (
                <Eye className="h-3.5 w-3.5 text-primary-text" />
              )}
              {showSweepDiagram ? 'Hide Sweep View' : 'Show Sweep View'}
            </button>
          </div>

          {selectedType === 'sliding' ? (
            <SlidingGateCanvas
              commandSeq={slideCmd.seq}
              lastAction={slideCmd.action}
              showSweepDiagram={showSweepDiagram}
              onStatusChange={setStatus}
            />
          ) : (
            <MultiGateCanvas
              gateType={selectedType}
              bgImage={model.bgImage}
              leftTarget={targets.left}
              rightTarget={targets.right}
              lightsOn={lightsOn}
              showSweepDiagram={showSweepDiagram}
              onStatusChange={setStatus}
              onToggleGate={handleStageToggle}
            />
          )}

          {/* Live status progress bar directly under stage */}
          <div className="flex flex-wrap items-center gap-4 rounded-sm border border-border-subtle bg-surface px-4 py-3 mx-2 sm:mx-0">
            <div className="flex items-center gap-2">
              <span
                className={`h-2.5 w-2.5 rounded-full ${
                  locked
                    ? 'bg-amber-500 animate-pulse'
                    : status.label === 'Opening' || status.label === 'Closing'
                      ? 'bg-amber-500 animate-pulse'
                      : status.pct >= 98
                        ? 'bg-emerald-600'
                        : 'bg-stone-400'
                }`}
              />
              <span className="font-body text-sm font-semibold text-on-surface">
                {locked ? 'Remote Locked (Holiday)' : status.label}
              </span>
            </div>

            <div className="h-2 flex-1 min-w-[120px] overflow-hidden rounded-full bg-border-subtle">
              <div
                className="h-full rounded-full bg-primary transition-[width] duration-150"
                style={{ width: `${status.pct}%` }}
              />
            </div>

            <span className="font-label text-xs tabular-nums text-on-surface-muted">
              {status.pct}% open
            </span>
          </div>
        </div>

        {/* Right Side: Replicated Real-World Remote */}
        <div className="flex flex-col items-center gap-gutter-md lg:pl-gutter-sm">
          <GateRemote
            gateType={selectedType}
            ledOn={ledOn}
            lightsOn={lightsOn}
            locked={locked}
            onAction={handleAction}
            onToggleSwingFull={handleToggleSwingFull}
          />

          <div className="max-w-[236px] text-center">
            <span className="block font-label text-[10px] uppercase tracking-[0.16em] text-primary-text">
              {model.remoteBrand} Remote
            </span>
            <p className="mt-1 font-body text-xs text-on-surface-muted">
              {model.remoteModel}
            </p>
            {selectedType === 'trifold' && locked && (
              <p className="mt-1.5 inline-flex items-center gap-1 rounded-sm bg-amber-100 px-2 py-0.5 font-label text-[10px] text-amber-900">
                <Lock className="h-3 w-3" /> Press UNLOCK to operate
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
