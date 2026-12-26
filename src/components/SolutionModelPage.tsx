import React, { lazy, Suspense, useState } from 'react';
import { ArrowLeft, CheckCircle2, Radio, SlidersHorizontal } from 'lucide-react';
import { SolutionItem } from '../data/smartnestData';
import { ECOSYSTEM_FEATURES, GATE_MODELS, GateType } from './gates/gateData';

const GateAutomationDemo = lazy(() =>
  import('./GateAutomationDemo').then((m) => ({ default: m.GateAutomationDemo }))
);
const KnxSolutionStudio = lazy(() =>
  import('./solutions/KnxSolutionStudio').then((m) => ({ default: m.KnxSolutionStudio }))
);
const SecuritySolutionStudio = lazy(() =>
  import('./solutions/SecuritySolutionStudio').then((m) => ({ default: m.SecuritySolutionStudio }))
);
const WaterSolutionStudio = lazy(() =>
  import('./solutions/WaterSolutionStudio').then((m) => ({ default: m.WaterSolutionStudio }))
);

const StudioFallback: React.FC = () => (
  <div className="flex min-h-[60dvh] items-center justify-center bg-surface">
    <div
      className="h-8 w-8 animate-spin rounded-full border-2 border-border-subtle border-t-primary"
      aria-label="Loading interactive studio"
    />
  </div>
);

interface SolutionModelPageProps {
  solution: SolutionItem;
  onBackToSolutions: () => void;
}

export const SolutionModelPage: React.FC<SolutionModelPageProps> = ({
  solution,
  onBackToSolutions,
}) => {
  const [selectedGate, setSelectedGate] = useState<GateType>('sliding');
  const activeSpec =
    GATE_MODELS.find((g) => g.id === selectedGate) ?? GATE_MODELS[0];

  if (solution.routeSlug === 'knx') {
    return (
      <Suspense fallback={<StudioFallback />}>
        <KnxSolutionStudio
          eyebrow={solution.eyebrow}
          title={solution.title}
          onBackToSolutions={onBackToSolutions}
        />
      </Suspense>
    );
  }

  if (solution.routeSlug === 'security') {
    return (
      <Suspense fallback={<StudioFallback />}>
        <SecuritySolutionStudio
          eyebrow={solution.eyebrow}
          title={solution.title}
          onBackToSolutions={onBackToSolutions}
        />
      </Suspense>
    );
  }

  if (solution.routeSlug === 'water') {
    return (
      <Suspense fallback={<StudioFallback />}>
        <WaterSolutionStudio
          eyebrow={solution.eyebrow}
          title={solution.title}
          onBackToSolutions={onBackToSolutions}
        />
      </Suspense>
    );
  }

  return (
    <div className="bg-surface">
      {/* ─── TOP INTERACTIVE STUDIO SECTION ─── */}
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
                  {solution.eyebrow}
                </span>
                <h1 className="font-display text-display-lg-mobile text-on-surface md:text-display-lg">
                  <span className="page-line-mask">
                    <span className="page-line-inner page-line-1">
                      {solution.title}
                    </span>
                  </span>
                </h1>
                <p className="page-desc mt-2 font-body text-body-md text-on-surface-muted sm:text-body-lg">
                  Compare Sliding, Swing, Bi-Fold, and Tri-Fold entrance gates interactively using their authentic replicated remotes or click the pillar button directly.
                </p>
              </div>

              <div className="page-cta-1 flex flex-wrap gap-2">
                {['433.92 MHz Rolling Code', 'Anti-Crush Safety', '24V DC Brushless'].map((chip) => (
                  <span
                    key={chip}
                    className="rounded-sm border border-border-subtle bg-surface px-3 py-1.5 font-label text-[11px] text-on-surface-muted"
                  >
                    {chip}
                  </span>
                ))}
              </div>
            </div>

            <div className="page-stage-reveal">
              <Suspense fallback={<StudioFallback />}>
                <GateAutomationDemo
                  selectedType={selectedGate}
                  onSelectType={setSelectedGate}
                />
              </Suspense>
            </div>
          </div>
        </div>
      </section>

      {/* ─── SELECTED GATE REMOTE GUIDE & HIGHLIGHTS ─── */}
      <section className="border-b border-border-subtle bg-surface-white py-section-sm">
        <div className="mx-auto max-w-[1360px] px-gutter-lg md:px-gutter-2xl">
          <div className="grid grid-cols-1 gap-gutter-xl lg:grid-cols-12">
            <div className="anim-left flex flex-col gap-4 lg:col-span-5">
              <span className="inline-flex items-center gap-2 font-label text-label-eyebrow uppercase text-primary-text">
                <SlidersHorizontal className="h-3.5 w-3.5" />
                {activeSpec.label} Engineering
              </span>
              <h2 className="font-headline text-headline-lg text-on-surface">
                {activeSpec.driveType}
              </h2>
              <p className="font-body text-body-md text-on-surface-muted">
                {activeSpec.bestFor}
              </p>
              <ul className="mt-1 space-y-2.5">
                {activeSpec.highlights.map((h) => (
                  <li key={h} className="flex items-start gap-2.5 font-body text-sm text-on-surface">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary-text" />
                    <span>{h}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="anim-right anim-d1 rounded-sm border border-border-subtle bg-surface p-gutter-lg md:p-gutter-xl lg:col-span-7">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-2 font-label text-label-eyebrow uppercase text-primary-text">
                  <Radio className="h-3.5 w-3.5" />
                  Remote Button Guide — {activeSpec.remoteBrand}
                </span>
                <span className="font-label text-xs text-on-surface-muted">
                  {activeSpec.remoteFreq} · {activeSpec.remoteCoding}
                </span>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {activeSpec.remoteButtons.map((btn) => (
                  <div
                    key={btn.key}
                    className="flex items-start gap-3 rounded-sm border border-border-subtle bg-surface-white p-3.5"
                  >
                    <span className="shrink-0 rounded-sm bg-on-surface px-2.5 py-1 font-label text-[11px] font-semibold text-surface-white">
                      {btn.key}
                    </span>
                    <div>
                      <p className="font-body text-sm font-medium text-on-surface">
                        {btn.label}
                      </p>
                      <p className="mt-0.5 font-body text-xs text-on-surface-muted">
                        {btn.functionDesc}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── COMPARISON MATRIX: SLIDING vs SWING vs BI-FOLD vs TRI-FOLD ─── */}
      <section className="border-b border-border-subtle bg-surface py-section-sm">
        <div className="mx-auto max-w-[1360px] px-gutter-lg md:px-gutter-2xl">
          <div className="anim-up mb-gutter-lg">
            <span className="mb-2 block font-label text-label-eyebrow uppercase text-primary-text">
              Driveway Comparison
            </span>
            <h2 className="font-headline text-headline-lg text-on-surface">
              Compare All Four Automated Gate Architectures
            </h2>
          </div>

          <div className="anim-card anim-d1 overflow-x-auto rounded-sm border border-border-subtle bg-surface-white">
            <table className="w-full min-w-[680px] text-left">
              <thead>
                <tr className="border-b border-border-subtle bg-surface">
                  <th className="px-5 py-3.5 font-label text-[11px] uppercase tracking-wider text-primary-text">
                    Gate Model
                  </th>
                  <th className="px-5 py-3.5 font-label text-[11px] uppercase tracking-wider text-on-surface-muted">
                    Panels
                  </th>
                  <th className="px-5 py-3.5 font-label text-[11px] uppercase tracking-wider text-on-surface-muted">
                    Cycle Time
                  </th>
                  <th className="px-5 py-3.5 font-label text-[11px] uppercase tracking-wider text-on-surface-muted">
                    Driveway Space
                  </th>
                  <th className="px-5 py-3.5 font-label text-[11px] uppercase tracking-wider text-on-surface-muted">
                    Paired Remote
                  </th>
                  <th className="px-5 py-3.5 text-right font-label text-[11px] uppercase tracking-wider text-on-surface-muted">
                    Try Live
                  </th>
                </tr>
              </thead>
              <tbody>
                {GATE_MODELS.map((item) => {
                  const isCurrent = item.id === selectedGate;
                  return (
                    <tr
                      key={item.id}
                      className={`border-b border-border-subtle last:border-b-0 ${
                        isCurrent ? 'bg-primary/5' : 'bg-surface-white'
                      }`}
                    >
                      <td className="px-5 py-4 font-headline text-lg text-on-surface">
                        {item.label}
                      </td>
                      <td className="px-5 py-4 font-body text-sm text-on-surface-muted">
                        {item.panels}
                      </td>
                      <td className="px-5 py-4 font-body text-sm text-on-surface tabular-nums">
                        {item.cycleTime}
                      </td>
                      <td className="px-5 py-4 font-body text-sm text-primary-text font-medium">
                        {item.sweepSaved}
                      </td>
                      <td className="px-5 py-4 font-body text-sm text-on-surface-muted">
                        {item.remoteBrand}
                      </td>
                      <td className="px-5 py-4 text-right">
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedGate(item.id);
                            window.scrollTo({ top: 0, behavior: 'smooth' });
                          }}
                          className={`cursor-pointer rounded-sm border px-3 py-1.5 font-label text-xs transition-colors ${
                            isCurrent
                              ? 'border-on-surface bg-on-surface text-surface-white'
                              : 'border-border-subtle bg-surface text-on-surface hover:border-primary'
                          }`}
                        >
                          {isCurrent ? 'Active' : 'Preview'}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* ─── SMART ECOSYSTEM INTEGRATION CARDS ─── */}
      <section className="bg-surface-white py-section-sm">
        <div className="mx-auto max-w-[1360px] px-gutter-lg md:px-gutter-2xl">
          <div className="anim-up mb-gutter-lg">
            <span className="mb-2 block font-label text-label-eyebrow uppercase text-primary-text">
              Wireless Ecosystem
            </span>
            <h2 className="font-headline text-headline-lg text-on-surface">
              Engineered for Effortless Arrival
            </h2>
          </div>

          <div className="anim-fan-grid grid grid-cols-1 gap-gutter-lg md:grid-cols-3">
            {ECOSYSTEM_FEATURES.map((feat, idx) => {
              const fanClass =
                idx === 0
                  ? 'anim-fan-left'
                  : idx === 1
                    ? 'anim-fan-center'
                    : 'anim-fan-right';
              return (
              <div
                key={feat.eyebrow}
                className={`anim-fan-card ${fanClass} rounded-sm border border-border-subtle bg-surface p-gutter-lg`}
              >
                <span className="block font-label text-[10px] uppercase tracking-[0.16em] text-primary-text">
                  {feat.eyebrow}
                </span>
                <h3 className="mt-2 font-headline text-headline-md text-on-surface">
                  {feat.title}
                </h3>
                <p className="mt-2 font-body text-sm text-on-surface-muted">
                  {feat.description}
                </p>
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
              Book Site Assessment
            </a>
          </div>
        </div>
      </section>
    </div>
  );
};
