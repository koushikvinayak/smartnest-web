import React, { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, CheckCircle2 } from 'lucide-react';
import { SmartBuildingCanvas } from './three/SmartBuildingCanvas';
import {
  BUILDING_SPECS,
  BuildingControlState,
  BuildingModelId,
  KeypadButtonDef,
  KeypadButtonKind,
} from './three/types';

const KIND_LABELS: Record<KeypadButtonKind, string> = {
  light: 'LIGHT ZONE',
  access: 'ACCESS HARDWARE',
  sensor: 'SOLAR SENSOR',
  door: 'DOOR ACTUATOR',
  alert: 'ALERT SYSTEM',
  energy: 'ENERGY RELAY',
  hvac: 'HVAC',
  cinema: 'CINEMA',
};

interface SmartBuilding3DStudioProps {
  initialModel: BuildingModelId;
  standaloneTheatre?: boolean;
  embedded?: boolean;
  onBack: () => void;
  onSwitchModel?: (next: BuildingModelId) => void;
}

const MULTI_MODEL_TABS: { id: BuildingModelId; label: string }[] = [
  { id: 'house', label: 'Smart House' },
  { id: 'hotel', label: 'Smart Hotel' },
  { id: 'commercial', label: 'Commercial Office' },
  { id: 'hospital', label: 'Hospital Wing' },
];

const LedDot: React.FC<{ active: boolean }> = ({ active }) => (
  <span
    aria-hidden="true"
    className={`block h-[11px] w-[11px] shrink-0 rounded-full transition-all duration-200 sm:h-[12px] sm:w-[12px] ${
      active
        ? 'bg-[#eef3f5] [box-shadow:0_0_10px_2px_rgba(255,255,255,0.58),0_0_24px_7px_rgba(255,255,255,0.22)]'
        : 'border border-[#151a1d] bg-[#2c383e] [box-shadow:inset_0_1px_2px_rgba(0,0,0,0.65)]'
    }`}
  />
);

export const SmartBuilding3DStudio: React.FC<SmartBuilding3DStudioProps> = ({
  initialModel,
  standaloneTheatre = false,
  embedded = false,
  onBack,
  onSwitchModel,
}) => {
  const [modelId, setModelId] = useState<BuildingModelId>(initialModel);
  const spec = BUILDING_SPECS[modelId];

  const [controlState, setControlState] = useState<BuildingControlState>(spec.defaultState);
  const [selectedRoomId, setSelectedRoomId] = useState<string | null>(null);
  const [sceneLabel, setSceneLabel] = useState<string>(spec.scenes[0].label);

  useEffect(() => {
    setModelId(initialModel);
    const nextSpec = BUILDING_SPECS[initialModel];
    setControlState(nextSpec.defaultState);
    setSelectedRoomId(null);
    setSceneLabel(nextSpec.scenes[0].label);
  }, [initialModel]);

  const handleSelectModel = (next: BuildingModelId) => {
    setModelId(next);
    const nextSpec = BUILDING_SPECS[next];
    setControlState(nextSpec.defaultState);
    setSelectedRoomId(null);
    setSceneLabel(nextSpec.scenes[0].label);
    onSwitchModel?.(next);
  };

  const toggleButton = (btn: KeypadButtonDef) => {
    setControlState((prev) => {
      if (modelId === 'theatre' && btn.id === 'projectorOn') {
        setSceneLabel('Projector On');
        return {
          ...prev,
          zones: {
            ...prev.zones,
            projectorOn: true,
            projectorOff: false,
            curtains: false,
          },
          blindPosition: 10,
        };
      }
      if (modelId === 'theatre' && btn.id === 'projectorOff') {
        setSceneLabel('Projector Off');
        return {
          ...prev,
          zones: {
            ...prev.zones,
            projectorOn: false,
            projectorOff: true,
          },
        };
      }

      const nextVal = !prev.zones[btn.id];
      setSceneLabel('Manual Keypad');
      return {
        ...prev,
        zones: { ...prev.zones, [btn.id]: nextVal },
        // Only lighting switches lift dimLevel from near-zero; hardware/sensor switches never touch lights
        dimLevel: btn.kind === 'light' && nextVal && prev.dimLevel < 20 ? 80 : prev.dimLevel,
      };
    });
  };

  const handleAllOn = () => {
    const nextZones: Record<string, boolean> = {};
    spec.keypadButtons.forEach((b) => {
      nextZones[b.id] = b.id === 'projectorOff' ? false : b.id === 'curtains' ? false : true;
    });
    setControlState((prev) => ({
      ...prev,
      zones: nextZones,
      dimLevel: prev.dimLevel < 65 ? 90 : prev.dimLevel,
      blindPosition: modelId === 'theatre' ? 10 : prev.blindPosition,
      hvac: true,
      fan: true,
    }));
    setSceneLabel('All On');
  };

  const handleAllOff = () => {
    const nextZones: Record<string, boolean> = {};
    spec.keypadButtons.forEach((b) => {
      nextZones[b.id] = b.id === 'projectorOff';
    });
    setControlState((prev) => ({
      ...prev,
      zones: nextZones,
      hvac: false,
      fan: false,
    }));
    setSceneLabel('All Off');
  };

  const applyScene = (sceneId: string) => {
    const found = spec.scenes.find((s) => s.id === sceneId);
    if (!found) return;
    setControlState((prev) => ({
      ...prev,
      zones: { ...found.zones },
      dimLevel: found.dimLevel ?? prev.dimLevel,
      blindPosition: found.blindPosition ?? prev.blindPosition,
      colorTemp: found.colorTemp ?? prev.colorTemp,
      hvac: found.hvac ?? prev.hvac,
      fan: found.fan ?? prev.fan,
      fanSpeed: found.fanSpeed ?? prev.fanSpeed,
    }));
    setSceneLabel(found.label);
  };

  const allButtonsOn = useMemo(
    () => spec.keypadButtons.every((b) => Boolean(controlState.zones[b.id])),
    [spec.keypadButtons, controlState.zones]
  );

  const allButtonsOff = useMemo(
    () => spec.keypadButtons.every((b) => !controlState.zones[b.id]),
    [spec.keypadButtons, controlState.zones]
  );

  const selectedRoom = selectedRoomId
    ? spec.rooms.find((r) => r.id === selectedRoomId) ?? null
    : null;

  const [b0, b1, b2, b3, b4, b5] = spec.keypadButtons;
  const rightRows: [KeypadButtonDef, KeypadButtonDef][] = [
    [b0, b1],
    [b2, b3],
    [b4, b5],
  ];

  return (
    <div className="bg-surface">
      {/* ─── TOP INTERACTIVE 3D STUDIO ─── */}
      <section className={`border-b border-border-subtle bg-surface ${embedded ? 'py-gutter-lg' : 'py-gutter-xl sm:py-section-sm'}`}>
        <div className={embedded ? 'mx-auto max-w-[1400px]' : 'mx-auto max-w-[1400px] px-2 sm:px-gutter-lg md:px-gutter-2xl'}>
          <button
            type="button"
            onClick={onBack}
            className="page-eyebrow mb-gutter-lg inline-flex cursor-pointer touch-manipulation items-center gap-2 px-2 font-label text-label-lg text-on-surface-muted transition-colors hover:text-primary-text sm:px-0"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            {embedded ? 'Hide 3D Home Theatre' : standaloneTheatre ? 'Back to Home' : 'Back to Sectors'}
          </button>

          <div className="rounded-sm border border-border-subtle bg-surface-white px-3 py-gutter-lg sm:p-gutter-xl md:p-gutter-2xl">
            {/* Header */}
            <div className="flex flex-col justify-between gap-4 border-b border-border-subtle pb-gutter-lg lg:flex-row lg:items-end">
              <div className="max-w-2xl">
                <span className="page-eyebrow mb-2 block font-label text-label-eyebrow uppercase text-primary-text">
                  {spec.eyebrow}
                </span>
                <h1 className="font-display text-display-lg-mobile text-on-surface md:text-display-lg">
                  <span className="page-line-mask">
                    <span className="page-line-inner page-line-1">{spec.title}</span>
                  </span>
                </h1>
                <p className="page-desc mt-2 font-body text-body-md text-on-surface-muted sm:text-body-lg">
                  {spec.description}
                </p>
              </div>

              <div className="page-cta-1 flex flex-wrap gap-2">
                {spec.chips.map((chip) => (
                  <span
                    key={chip}
                    className="rounded-sm border border-border-subtle bg-surface px-3 py-1.5 font-label text-[11px] text-on-surface-muted"
                  >
                    {chip}
                  </span>
                ))}
              </div>
            </div>

            {/* Model Switcher Tabs (House, Hotel, Commercial, Hospital) + Room Focus Pills */}
            <div className="mt-gutter-lg flex flex-col justify-between gap-3 md:flex-row md:items-center">
              {!standaloneTheatre ? (
                <div
                  className="flex flex-wrap gap-2"
                  role="tablist"
                  aria-label="Choose 3D building model"
                >
                  {MULTI_MODEL_TABS.map((tab) => {
                    const active = modelId === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => handleSelectModel(tab.id)}
                        className={`cursor-pointer rounded-sm border px-4 py-2 font-label text-xs font-medium transition-colors ${
                          active
                            ? 'border-navy bg-navy text-white'
                            : 'border-border-subtle bg-surface text-on-surface hover:border-primary'
                        }`}
                      >
                        {tab.label}
                      </button>
                    );
                  })}
                </div>
              ) : (
                <div className="flex flex-wrap gap-2" role="tablist" aria-label="Cinema scenes">
                  {spec.scenes.map((scene) => {
                    const active = sceneLabel === scene.label;
                    return (
                      <button
                        key={scene.id}
                        type="button"
                        onClick={() => applyScene(scene.id)}
                        className={`cursor-pointer rounded-sm border px-3.5 py-2 font-label text-xs transition-colors ${
                          active
                            ? 'border-navy bg-navy text-white'
                            : 'border-border-subtle bg-surface text-on-surface hover:border-primary'
                        }`}
                      >
                        {scene.label}
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Room Focus Quick Buttons */}
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="mr-1 font-label text-[10px] uppercase tracking-wider text-on-surface-muted">
                  Focus Zone:
                </span>
                {spec.rooms.map((room) => {
                  const active = selectedRoomId === room.id;
                  return (
                    <button
                      key={room.id}
                      type="button"
                      onClick={() => setSelectedRoomId(active ? null : room.id)}
                      className={`cursor-pointer rounded-sm border px-2.5 py-1 font-label text-[11px] transition-colors ${
                        active
                          ? 'border-primary bg-primary text-white'
                          : 'border-border-subtle bg-surface-white text-on-surface-muted hover:border-primary hover:text-on-surface'
                      }`}
                    >
                      {room.shortLabel}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Scene Preset Row */}
            {!standaloneTheatre && (
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap gap-2">
                  {spec.scenes.map((scene) => {
                    const active = sceneLabel === scene.label;
                    return (
                      <button
                        key={scene.id}
                        type="button"
                        onClick={() => applyScene(scene.id)}
                        className={`cursor-pointer rounded-sm border px-3 py-1.5 font-label text-[11px] transition-colors ${
                          active
                            ? 'border-primary bg-primary text-white'
                            : 'border-border-subtle bg-surface-white text-on-surface-muted hover:border-primary hover:text-on-surface'
                        }`}
                      >
                        {scene.label}
                      </button>
                    );
                  })}
                </div>
                {selectedRoom && (
                  <span className="font-body text-xs text-primary-text">
                    {selectedRoom.name} · {selectedRoom.subtitle}
                  </span>
                )}
              </div>
            )}

            {/* ─── SIDE-BY-SIDE STUDIO: SLIM REMOTE (LEFT) + 3D MODEL (RIGHT) ─── */}
            <div className="page-stage-reveal mt-4 grid grid-cols-1 gap-4 lg:grid-cols-[264px_minmax(0,1fr)] lg:items-stretch xl:grid-cols-[292px_minmax(0,1fr)]">
              {/* LEFT: SLIM SMARTNEST • KNX KEYPAD (stacks beneath model on mobile) */}
              <div className="order-2 mx-auto flex w-full max-w-[360px] flex-col lg:order-1 lg:mx-0 lg:max-w-none">
                <div
                  role="group"
                  aria-label={`${spec.label} SmartNest KNX Keypad`}
                  className="flex h-full flex-col overflow-hidden rounded-[12px] border border-[#121619] bg-[#181c1f] [box-shadow:0_18px_38px_rgba(16,42,67,0.32),0_2px_6px_rgba(0,0,0,0.26)] lg:h-[540px]"
                >
                  {/* Tactile Slim Rocker Stack */}
                  <div className="flex flex-1 flex-col gap-[5px] p-[6px]">
                    {/* Top Master Slab: All On / All Off (hidden on Home Theatre page) */}
                    {modelId !== 'theatre' && (
                      <div className="grid flex-1 grid-cols-2 divide-x divide-black/15 overflow-hidden rounded-[8px] bg-gradient-to-b from-[#616569] via-[#595d61] to-[#52565a] [box-shadow:inset_0_1px_0_rgba(255,255,255,0.14),inset_0_-1px_0_rgba(0,0,0,0.3)]">
                        <button
                          type="button"
                          aria-pressed={allButtonsOn}
                          onClick={handleAllOn}
                          className="flex min-h-[76px] cursor-pointer flex-col items-center justify-center gap-2 px-1.5 py-3 transition-colors duration-150 hover:bg-white/[0.06] active:bg-black/15 focus-visible:outline focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-white/70"
                        >
                          <LedDot active={allButtonsOn} />
                          <span className="text-center font-body text-[13px] font-bold leading-tight tracking-tight text-white xl:text-[14px]">
                            All On
                          </span>
                        </button>

                        <button
                          type="button"
                          aria-pressed={allButtonsOff}
                          onClick={handleAllOff}
                          className="flex min-h-[76px] cursor-pointer flex-col items-center justify-center gap-2 px-1.5 py-3 transition-colors duration-150 hover:bg-white/[0.06] active:bg-black/15 focus-visible:outline focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-white/70"
                        >
                          <LedDot active={allButtonsOff} />
                          <span className="text-center font-body text-[13px] font-bold leading-tight tracking-tight text-white xl:text-[14px]">
                            All Off
                          </span>
                        </button>
                      </div>
                    )}

                    {/* 3 Stacked Double-Rocker Zone Slabs */}
                    {rightRows.map(([leftBtn, rightBtn], rIdx) => (
                      <div
                        key={rIdx}
                        className="grid flex-1 grid-cols-2 divide-x divide-black/15 overflow-hidden rounded-[8px] bg-gradient-to-b from-[#616569] via-[#595d61] to-[#52565a] [box-shadow:inset_0_1px_0_rgba(255,255,255,0.14),inset_0_-1px_0_rgba(0,0,0,0.3)]"
                      >
                        {[leftBtn, rightBtn].map((btn) => {
                          const active = Boolean(controlState.zones[btn.id]);
                          return (
                            <button
                              key={btn.id}
                              type="button"
                              aria-pressed={active}
                              onClick={() => toggleButton(btn)}
                              className="flex min-h-[82px] cursor-pointer flex-col items-center justify-center gap-2 px-1.5 py-3 transition-colors duration-150 hover:bg-white/[0.06] active:bg-black/15 focus-visible:outline focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-white/70"
                            >
                              <LedDot active={active} />
                              <span className="text-center font-body text-[12px] font-bold leading-[1.18] tracking-tight text-white xl:text-[13px]">
                                {btn.label}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    ))}
                  </div>

                  {/* Bottom Engraved Bezel Strip */}
                  <div className="border-t border-[#101417] bg-[#16191c] px-2 py-2.5 text-center">
                    <span className="font-label text-[10px] font-bold uppercase tracking-[0.2em] text-[#7a8186]">
                      SMARTNEST &bull; KNX KEYPAD
                    </span>
                  </div>
                </div>
                <p className="mt-2 text-center font-label text-[10px] uppercase tracking-[0.14em] text-on-surface-muted">
                  Live Keypad · {spec.label}
                </p>
              </div>

              {/* RIGHT: 3D WEBGL VIEWPORT */}
              <div className="order-1 flex min-w-0 flex-col lg:order-2">
                <SmartBuildingCanvas
                  modelId={modelId}
                  controlState={controlState}
                  selectedRoomId={selectedRoomId}
                  onSelectRoom={setSelectedRoomId}
                  sceneLabel={sceneLabel}
                />
                <p className="mt-2 text-center font-body text-xs text-on-surface-muted">
                  Drag to orbit · Scroll or pinch to zoom · Click any room inside the 3D model to inspect · Press{' '}
                  <kbd className="rounded-xs border border-border-subtle bg-surface px-1.5 py-0.5 font-mono text-[10px]">
                    H
                  </kbd>{' '}
                  to toggle HUD
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── SWITCH FUNCTION DIRECTORY ─── */}
      <section className="border-b border-border-subtle bg-surface-white py-section-sm">
        <div className="mx-auto max-w-[1280px] px-gutter-lg md:px-gutter-2xl">
          <div className="mb-gutter-lg">
            <span className="mb-2 block font-label text-label-eyebrow uppercase text-primary-text">
              Channel Architecture
            </span>
            <h2 className="font-headline text-headline-lg text-on-surface">
              {spec.label} Keypad Channel Map
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {spec.keypadButtons.map((btn) => {
              const active = Boolean(controlState.zones[btn.id]);
              return (
                <button
                  key={btn.id}
                  type="button"
                  onClick={() => toggleButton(btn)}
                  className={`flex cursor-pointer flex-col gap-2 rounded-sm border p-4 text-left transition-colors ${
                    active
                      ? 'border-primary bg-primary-tint'
                      : 'border-border-subtle bg-surface hover:border-primary/60'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-label text-[10px] uppercase tracking-wider text-primary-text">
                      GA {btn.ga}
                    </span>
                    <span className="rounded-xs border border-border-subtle bg-surface-white px-1.5 py-0.5 font-label text-[9px] uppercase tracking-wider text-on-surface-muted">
                      {KIND_LABELS[btn.kind]}
                    </span>
                  </div>
                  <div className="flex items-baseline justify-between gap-2">
                    <p className="font-headline text-base text-on-surface">{btn.label}</p>
                    <span className="font-label text-[10px] tabular-nums text-on-surface-muted">
                      {btn.watts}W · {active ? 'ON' : 'OFF'}
                    </span>
                  </div>
                  <p className="font-body text-xs text-on-surface-muted">{btn.role}</p>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* ─── ENGINEERING HIGHLIGHTS ─── */}
      <section className="bg-surface py-section-sm">
        <div className="mx-auto max-w-[1280px] px-gutter-lg md:px-gutter-2xl">
          <div className="grid grid-cols-1 gap-gutter-lg md:grid-cols-3">
            {spec.highlights.map((item) => (
              <div
                key={item.title}
                className="rounded-sm border border-border-subtle bg-surface-white p-gutter-lg"
              >
                <CheckCircle2 className="mb-3 h-5 w-5 text-primary-text" aria-hidden="true" />
                <h3 className="font-headline text-headline-md text-on-surface">
                  {item.title}
                </h3>
                <p className="mt-2 font-body text-sm text-on-surface-muted">{item.body}</p>
              </div>
            ))}
          </div>

          <div className="mt-gutter-xl flex flex-wrap items-center justify-between gap-4 border-t border-border-subtle pt-gutter-lg">
            <button
              type="button"
              onClick={onBack}
              className="inline-flex cursor-pointer items-center gap-2 font-label text-label-lg text-on-surface-muted transition-colors hover:text-primary-text"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              {embedded ? 'Hide 3D Home Theatre' : standaloneTheatre ? 'Back to Home' : 'Back to Sectors'}
            </button>
            <a
              href="#contact"
              className="inline-flex items-center justify-center rounded-sm bg-primary px-gutter-lg py-3 font-label text-label-lg text-on-primary transition-colors hover:bg-primary-hover"
            >
              Book Design Consultation
            </a>
          </div>
        </div>
      </section>
    </div>
  );
};
