import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Droplets,
  Gauge,
  Power,
  RotateCcw,
  ShieldCheck,
  ShowerHead,
  Sparkles,
} from 'lucide-react';
import { SumpTankCutaway } from './SumpTankCutaway';
import { NarenWlc25Controller } from './NarenWlc25Controller';

interface WaterSolutionStudioProps {
  eyebrow: string;
  title: string;
  onBackToSolutions: () => void;
}

/* Soft tactile mechanical switch & relay audio feedback (fails silently if blocked) */
function playRelayClick(high = true) {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(high ? 520 : 280, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(high ? 180 : 110, ctx.currentTime + 0.045);
    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.05);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.055);
  } catch {
    /* ignore audio restrictions */
  }
}

const WLC25_BENEFITS = [
  {
    icon: Droplets,
    title: 'Save More',
    body: 'Automatically cuts off the pump at 100% overhead level to stop overflow, wasted water, and excess electricity bills.',
  },
  {
    icon: ShieldCheck,
    title: 'Protect Your Pump',
    body: 'Built-in Dry-Run and Max-Run protection shuts down the motor instantly if the underground sump runs low.',
  },
  {
    icon: Gauge,
    title: 'Dual 3-Digit Displays',
    body: 'Dedicated green LED readouts track exact Overhead Tank and Underground Sump percentages in real time.',
  },
  {
    icon: Sparkles,
    title: 'Effortless Operation',
    body: 'Flip the front ON switch for fully automatic filling, or use the semi-automatic manual override whenever needed.',
  },
];

const WLC25_SPECS = [
  { label: 'Model', value: 'NAREN Electrix WLC-25' },
  { label: 'Pump Compatibility', value: 'Monoblock & Open-well Sub Pumps' },
  { label: 'Motor Rating', value: 'Up to 2 HP (Single Phase)' },
  { label: 'Power Supply', value: '230V AC · 50 Hz' },
  { label: 'Display Type', value: 'Dual 3-Digit Green 7-Segment LEDs' },
  { label: 'Protections', value: 'Dry Run, Max Run Time & Power-On Delay' },
  { label: 'Operating Modes', value: 'Automatic OH/OL + Manual Override' },
  { label: 'Origin', value: 'Made in India' },
];

export const WaterSolutionStudio: React.FC<WaterSolutionStudioProps> = ({
  eyebrow,
  title,
  onBackToSolutions,
}) => {
  // Starts with main rocker switch OFF and low overhead tank (20%) + full sump (82%)
  // so flipping ON on the controller immediately brings the displays alive and starts filling!
  const [powerOn, setPowerOn] = useState(false);
  const [overhead, setOverhead] = useState(20);
  const [sump, setSump] = useState(82);
  const [mode, setMode] = useState<'auto' | 'manual'>('auto');
  const [autoLatch, setAutoLatch] = useState(false);
  const [manualPumpOn, setManualPumpOn] = useState(false);
  const [draining, setDraining] = useState(false);
  const [refillingSump, setRefillingSump] = useState(false);
  const [maxRunFault, setMaxRunFault] = useState(false);
  const [logs, setLogs] = useState<string[]>([
    'WLC-25 is OFF. Flip the red rocker switch on the right panel to ON.',
  ]);

  const pumpRunTicksRef = useRef(0);
  const prevPumpRunningRef = useRef(false);

  const addLog = useCallback((msg: string) => {
    setLogs((prev) => [msg, ...prev.slice(0, 3)]);
  }, []);

  const dryRunFault = sump < 20;

  // Automatic WLC-25 hysteresis: start below 25%, stay ON until 100%, halt immediately if power off or dry-run
  useEffect(() => {
    if (!powerOn || dryRunFault || maxRunFault || overhead >= 100) {
      if (autoLatch) setAutoLatch(false);
      if (overhead >= 100 && manualPumpOn) setManualPumpOn(false);
      return;
    }
    if (mode === 'auto' && overhead <= 25 && !autoLatch) {
      setAutoLatch(true);
    }
  }, [powerOn, overhead, dryRunFault, maxRunFault, mode, autoLatch, manualPumpOn]);

  const pumpRunning =
    powerOn &&
    !dryRunFault &&
    !maxRunFault &&
    overhead < 100 &&
    (mode === 'auto' ? autoLatch : manualPumpOn);

  // Relay click & clear activity feed on real state transitions
  useEffect(() => {
    if (pumpRunning && !prevPumpRunningRef.current) {
      playRelayClick(true);
      addLog('Pump ON — lifting water from underground sump into overhead tank');
    } else if (!pumpRunning && prevPumpRunningRef.current) {
      playRelayClick(false);
      if (!powerOn) {
        addLog('Main switch turned OFF — displays and pump powered down');
      } else if (dryRunFault) {
        addLog('DRY RUN protection tripped — sump fell below 20%, pump locked out');
      } else if (maxRunFault) {
        addLog('MAX RUN time limit tripped — reset switch to clear');
      } else if (overhead >= 100) {
        addLog('Overhead Tank reached 100% — automatic cut-off stopped pump');
      }
    }
    prevPumpRunningRef.current = pumpRunning;
  }, [pumpRunning, powerOn, dryRunFault, maxRunFault, overhead, addLog]);

  // Live hydraulic simulation loop
  useEffect(() => {
    if (!pumpRunning && !draining && !refillingSump) {
      if (!pumpRunning) pumpRunTicksRef.current = 0;
      return;
    }
    const id = window.setInterval(() => {
      if (pumpRunning) {
        pumpRunTicksRef.current += 1;
        setOverhead((oh) => Math.min(100, oh + 1.8));
        setSump((sp) => Math.max(10, sp - 0.52));
      }
      if (draining) {
        setOverhead((oh) => {
          const next = Math.max(0, oh - (pumpRunning ? 0.5 : 2.1));
          if (next <= 0) setDraining(false);
          return next;
        });
      }
      if (refillingSump) {
        setSump((sp) => {
          const next = Math.min(100, sp + 2.4);
          if (next >= 100) setRefillingSump(false);
          return next;
        });
      }
    }, 160);
    return () => window.clearInterval(id);
  }, [pumpRunning, draining, refillingSump]);

  const handleTogglePower = () => {
    setPowerOn((prev) => {
      const next = !prev;
      playRelayClick(next);
      if (next) {
        setMaxRunFault(false);
        addLog('Power switch ON — WLC-25 initialized & scanning tank probes');
      } else {
        setAutoLatch(false);
        setManualPumpOn(false);
        setMaxRunFault(false);
      }
      return next;
    });
  };

  const handleToggleMode = () => {
    if (!powerOn) {
      addLog('Turn the main red switch ON first to change mode');
      return;
    }
    setMode((prev) => {
      const next = prev === 'auto' ? 'manual' : 'auto';
      playRelayClick(next === 'manual');
      if (next === 'manual') {
        setAutoLatch(false);
        if (!dryRunFault && overhead < 100) setManualPumpOn(true);
        addLog('Switched to MANUAL override mode');
      } else {
        setManualPumpOn(false);
        addLog('Switched to AUTO OH/OL level control mode');
      }
      return next;
    });
  };

  const handleManualPumpPress = () => {
    if (!powerOn) {
      addLog('Turn the main red switch ON first to operate the pump');
      return;
    }
    if (dryRunFault) {
      addLog('Cannot start pump while sump is empty (DRY RUN protection active)');
      return;
    }
    if (overhead >= 100) {
      addLog('Overhead Tank is already 100% full — overflow protection active');
      return;
    }
    setMode('manual');
    setManualPumpOn((v) => !v);
  };

  const handleUpPress = () => {
    setSump((sp) => Math.min(100, sp + 20));
    addLog('Sump refilled (+20%)');
  };

  const handleDownPress = () => {
    setOverhead((oh) => Math.max(0, oh - 20));
    addLog('Overhead tank drained (−20%)');
  };

  const handleDryRunTest = () => {
    setRefillingSump(false);
    setOverhead((oh) => (oh >= 90 ? 45 : oh));
    setSump(12);
    if (!powerOn) {
      setPowerOn(true);
    }
    setAutoLatch(false);
    setManualPumpOn(false);
    addLog('Simulated low sump (12%) — DRY RUN LED triggered');
  };

  const handleMaxRunTest = () => {
    if (!powerOn) setPowerOn(true);
    setMaxRunFault((v) => {
      const next = !v;
      addLog(next ? 'Simulated MAX RUN time-out fault' : 'MAX RUN fault cleared');
      return next;
    });
  };

  const handleReset = () => {
    setPowerOn(false);
    setOverhead(20);
    setSump(82);
    setMode('auto');
    setAutoLatch(false);
    setManualPumpOn(false);
    setDraining(false);
    setRefillingSump(false);
    setMaxRunFault(false);
    setLogs(['System reset. Flip the red ON switch on the WLC-25 controller to start filling.']);
  };

  return (
    <div className="bg-surface">
      <style>{`
        @keyframes wlc-dash-up {
          from { stroke-dashoffset: 24; }
          to { stroke-dashoffset: 0; }
        }
        @keyframes wlc-dash-down {
          from { stroke-dashoffset: 0; }
          to { stroke-dashoffset: 18; }
        }
        @keyframes wlc-pour {
          from { stroke-dashoffset: 0; }
          to { stroke-dashoffset: -18; }
        }
        @keyframes wlc-signal {
          from { stroke-dashoffset: 28; }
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

          <div className="rounded-sm border border-border-subtle bg-surface-white px-3 py-gutter-lg sm:p-gutter-xl md:p-gutter-2xl">
            {/* Header */}
            <div className="flex flex-col justify-between gap-4 border-b border-border-subtle pb-gutter-lg lg:flex-row lg:items-end">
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
                  Interactive NAREN Electrix WLC-25 controller paired with an underground sump and overhead tank. Flip the red ON switch on the controller to power the displays, pump water automatically, and watch both live levels and safety indicators respond in real time.
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={handleTogglePower}
                  className={`inline-flex cursor-pointer items-center gap-2 rounded-sm px-4 py-2.5 font-label text-xs font-semibold uppercase tracking-wider transition-colors ${
                    powerOn
                      ? 'bg-[#c62228] text-white hover:bg-[#a91c21]'
                      : 'bg-on-surface text-surface-white hover:bg-primary'
                  }`}
                >
                  <Power className="h-3.5 w-3.5" />
                  {powerOn ? 'Turn Switch OFF' : 'Turn Switch ON'}
                </button>
              </div>
            </div>

            {/* ─── SIDE-BY-SIDE: LEFT SUMP & TANK | RIGHT EXACT WLC-25 CONTROLLER ─── */}
            <div className="mt-gutter-lg grid grid-cols-1 items-center gap-gutter-xl lg:grid-cols-[minmax(0,1.22fr)_minmax(0,0.92fr)]">
              {/* Left: Underground Sump + Overhead Tank Cutaway (No House Model) */}
              <div className="flex flex-col gap-3">
                <SumpTankCutaway
                  powerOn={powerOn}
                  overhead={overhead}
                  sump={sump}
                  pumpRunning={pumpRunning}
                  dryRunFault={dryRunFault}
                  draining={draining}
                  refillingSump={refillingSump}
                />

                {/* Clean Interactive Water Action Buttons */}
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setDraining((v) => {
                        const next = !v;
                        addLog(next ? 'Outlet tap opened — overhead tank draining' : 'Outlet tap closed');
                        return next;
                      });
                    }}
                    className={`inline-flex cursor-pointer items-center gap-2 rounded-sm border px-3.5 py-2 font-label text-xs transition-colors ${
                      draining
                        ? 'border-sky-600 bg-sky-600 text-white'
                        : 'border-border-subtle bg-surface text-on-surface hover:border-primary'
                    }`}
                  >
                    <ShowerHead className="h-3.5 w-3.5" />
                    {draining ? 'Stop Draining' : 'Use Tank Water'}
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setRefillingSump((v) => {
                        const next = !v;
                        addLog(next ? 'City water supply opened — refilling underground sump' : 'City water supply closed');
                        return next;
                      });
                    }}
                    className={`inline-flex cursor-pointer items-center gap-2 rounded-sm border px-3.5 py-2 font-label text-xs transition-colors ${
                      refillingSump
                        ? 'border-teal-600 bg-teal-600 text-white'
                        : 'border-border-subtle bg-surface text-on-surface hover:border-primary'
                    }`}
                  >
                    <Droplets className="h-3.5 w-3.5" />
                    {refillingSump ? 'Stop Sump Refill' : 'Refill Sump'}
                  </button>

                  <button
                    type="button"
                    onClick={handleDryRunTest}
                    className="inline-flex cursor-pointer items-center gap-2 rounded-sm border border-red-300 bg-red-50 px-3.5 py-2 font-label text-xs text-red-800 transition-colors hover:bg-red-100"
                  >
                    <AlertTriangle className="h-3.5 w-3.5" />
                    Test Dry-Run
                  </button>

                  <button
                    type="button"
                    onClick={handleMaxRunTest}
                    className={`inline-flex cursor-pointer items-center gap-2 rounded-sm border px-3.5 py-2 font-label text-xs transition-colors ${
                      maxRunFault
                        ? 'border-amber-600 bg-amber-600 text-white'
                        : 'border-border-subtle bg-surface text-on-surface hover:border-amber-600'
                    }`}
                  >
                    <AlertTriangle className="h-3.5 w-3.5" />
                    {maxRunFault ? 'Clear Max Run' : 'Test Max Run'}
                  </button>

                  <button
                    type="button"
                    onClick={handleReset}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-sm border border-border-subtle bg-white px-3 py-2 font-label text-xs text-on-surface-muted transition-colors hover:border-on-surface hover:text-on-surface"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Reset
                  </button>
                </div>
              </div>

              {/* Right: Exact 2D Replica of NAREN Electrix WLC-25 Controller */}
              <div className="flex flex-col gap-4 rounded-sm border border-border-subtle bg-surface p-4 sm:p-6">
                <div className="flex items-center justify-between border-b border-border-subtle pb-3">
                  <div>
                    <span className="block font-label text-[10px] font-semibold uppercase tracking-[0.18em] text-primary-text">
                      NAREN Electrix · Model WLC-25
                    </span>
                    <span className="font-headline text-xl text-on-surface">
                      Water Level Controller
                    </span>
                  </div>
                  <span
                    className={`font-label text-[10px] font-semibold uppercase tracking-wider ${
                      !powerOn
                        ? 'text-on-surface-muted'
                        : dryRunFault || maxRunFault
                          ? 'text-red-700'
                          : pumpRunning
                            ? 'text-emerald-700'
                            : 'text-primary-text'
                    }`}
                  >
                    {!powerOn
                      ? 'POWER OFF'
                      : dryRunFault
                        ? 'DRY RUN'
                        : maxRunFault
                          ? 'MAX RUN'
                          : pumpRunning
                            ? 'PUMPING'
                            : 'AUTO READY'}
                  </span>
                </div>

                <NarenWlc25Controller
                  powerOn={powerOn}
                  overhead={overhead}
                  sump={sump}
                  pumpRunning={pumpRunning}
                  dryRunFault={dryRunFault}
                  maxRunFault={maxRunFault}
                  mode={mode}
                  onTogglePower={handleTogglePower}
                  onToggleMode={handleToggleMode}
                  onManualPumpPress={handleManualPumpPress}
                  onUpPress={handleUpPress}
                  onDownPress={handleDownPress}
                />

                {/* Concise live activity readout */}
                <div className="rounded-sm border border-border-subtle bg-surface-white p-3">
                  <span className="mb-1.5 block font-label text-[10px] font-semibold uppercase tracking-[0.16em] text-primary-text">
                    Controller Activity
                  </span>
                  <ul className="space-y-1">
                    {logs.map((line, i) => (
                      <li key={i} className="font-body text-xs text-on-surface-muted">
                        • {line}
                      </li>
                    ))}
                  </ul>
                </div>

                <p className="font-body text-[11px] leading-relaxed text-on-surface-muted">
                  Click the <strong className="text-on-surface">red OFF/ON rocker switch</strong> on the unit to power it on. You can also press the round <strong className="text-on-surface">SELECT</strong> button (Auto / Manual), the pump <strong className="text-on-surface">ON</strong> indicator, or the <strong className="text-on-surface">▲ / ▼</strong> buttons directly on the faceplate.
                </p>
              </div>
            </div>

            {/* ─── PRODUCT OVERVIEW & TECHNICAL SPECIFICATIONS ─── */}
            <div className="mt-gutter-xl border-t border-border-subtle pt-gutter-xl">
              <div className="mb-gutter-lg max-w-2xl">
                <span className="mb-2 block font-label text-label-eyebrow uppercase text-primary-text">
                  Why Choose WLC-25
                </span>
                <h2 className="font-headline text-headline-lg text-on-surface">
                  Smart Water Control, Simplified
                </h2>
                <p className="mt-2 font-body text-sm text-on-surface-muted">
                  Engineered for monoblock and open-well submersible pumps up to 2 HP with automatic level sensing, clear digital displays, and built-in motor protection.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {WLC25_BENEFITS.map((item) => {
                  const Icon = item.icon;
                  return (
                    <div
                      key={item.title}
                      className="rounded-sm border border-border-subtle bg-surface p-5 transition-colors hover:border-primary/60"
                    >
                      <div className="mb-2.5 flex h-9 w-9 items-center justify-center rounded-sm bg-on-surface text-[#e5c998]">
                        <Icon className="h-4 w-4" aria-hidden="true" />
                      </div>
                      <h3 className="font-headline text-lg text-on-surface">{item.title}</h3>
                      <p className="mt-1.5 font-body text-xs leading-relaxed text-on-surface-muted">
                        {item.body}
                      </p>
                    </div>
                  );
                })}
              </div>

              <div className="mt-gutter-lg grid grid-cols-1 gap-x-8 gap-y-3 border-t border-border-subtle pt-gutter-lg sm:grid-cols-2 lg:grid-cols-4">
                {WLC25_SPECS.map((spec) => (
                  <div key={spec.label} className="border-b border-border-subtle pb-2.5">
                    <span className="block font-label text-[10px] uppercase tracking-[0.16em] text-primary-text">
                      {spec.label}
                    </span>
                    <span className="mt-1 block font-body text-sm font-medium text-on-surface">
                      {spec.value}
                    </span>
                  </div>
                ))}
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
              Book WLC-25 Installation
            </a>
          </div>
        </div>
      </section>
    </div>
  );
};
