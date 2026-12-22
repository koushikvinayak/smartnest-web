import React from 'react';
import { ArrowLeft } from 'lucide-react';
import { SolutionItem } from '../data/smartnestData';

interface SolutionModelPageProps {
  solution: SolutionItem;
  onBackToSolutions: () => void;
}

export const SolutionModelPage: React.FC<SolutionModelPageProps> = ({
  solution,
  onBackToSolutions,
}) => {
  return (
    <section className="min-h-[60vh] bg-surface py-section-sm md:py-section-md">
      <div className="mx-auto max-w-[1360px] px-gutter-lg md:px-gutter-2xl">
        <button
          type="button"
          onClick={onBackToSolutions}
          className="mb-gutter-xl inline-flex cursor-pointer items-center gap-2 font-label text-label-lg text-on-surface-muted transition-colors hover:text-primary-text"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to Solutions
        </button>

        <div className="rounded-sm border border-border-subtle bg-surface-white p-gutter-xl md:p-gutter-2xl">
          <span className="mb-gutter-sm block font-label text-label-eyebrow uppercase text-primary-text">
            {solution.eyebrow}
          </span>
          <h1 className="font-display text-display-lg-mobile text-on-surface md:text-display-lg">
            {solution.title}
          </h1>
          <p className="mt-gutter-lg font-body text-body-lg text-on-surface-muted">
            Content coming soon
          </p>
        </div>
      </div>
    </section>
  );
};
