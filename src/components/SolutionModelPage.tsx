import React from 'react';
import { ArrowLeft } from 'lucide-react';
import { SolutionItem } from '../data/smartnestData';
import { GateAutomationDemo } from './GateAutomationDemo';

interface SolutionModelPageProps {
  solution: SolutionItem;
  onBackToSolutions: () => void;
}

export const SolutionModelPage: React.FC<SolutionModelPageProps> = ({
  solution,
  onBackToSolutions,
}) => {
  const isWireless = solution.routeSlug === 'wireless';

  return (
    <section className="min-h-[60vh] bg-surface py-gutter-xl sm:py-section-sm md:py-section-md">
      <div
        className={`mx-auto max-w-[1360px] ${
          isWireless
            ? 'px-2 sm:px-gutter-lg md:px-gutter-2xl'
            : 'px-gutter-lg md:px-gutter-2xl'
        }`}
      >
        <button
          type="button"
          onClick={onBackToSolutions}
          className={`mb-gutter-lg inline-flex cursor-pointer touch-manipulation items-center gap-2 font-label text-label-lg text-on-surface-muted transition-colors hover:text-primary-text sm:mb-gutter-xl ${
            isWireless ? 'px-2 sm:px-0' : ''
          }`}
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to Solutions
        </button>

        <div
          className={`rounded-sm border border-border-subtle bg-surface-white ${
            isWireless
              ? 'px-2 py-gutter-lg sm:p-gutter-xl md:p-gutter-2xl'
              : 'p-gutter-xl md:p-gutter-2xl'
          }`}
        >
          <div className={isWireless ? 'px-2 sm:px-0' : undefined}>
            <span className="mb-gutter-sm block font-label text-label-eyebrow uppercase text-primary-text">
              {solution.eyebrow}
            </span>
            <h1 className="font-display text-display-lg-mobile text-on-surface md:text-display-lg">
              {solution.title}
            </h1>
            {isWireless ? (
              <p className="mt-gutter-sm font-body text-body-md text-on-surface-muted sm:text-body-lg">
                Press the remote, the button on the pillar or the gate itself.
              </p>
            ) : (
              <p className="mt-gutter-lg font-body text-body-lg text-on-surface-muted">
                Content coming soon
              </p>
            )}
          </div>
          {isWireless && <GateAutomationDemo />}
        </div>
      </div>
    </section>
  );
};
