import React from 'react';
import { ArrowLeft } from 'lucide-react';
import { PartnerItem } from '../data/smartnestData';
import { ArchitecturalImage } from './ArchitecturalImage';

interface PartnerDetailPageProps {
  partner: PartnerItem;
  onBackToPartners: () => void;
  onEnquire: (brandName: string) => void;
}

export const PartnerDetailPage: React.FC<PartnerDetailPageProps> = ({
  partner,
  onBackToPartners,
  onEnquire,
}) => {
  const hasProducts = Boolean(partner.products && partner.products.length > 0);

  return (
    <div className="bg-surface">
      <section className="border-b border-border-subtle bg-surface-white py-section-sm md:py-section-md">
        <div className="mx-auto max-w-[1360px] px-gutter-lg md:px-gutter-2xl">
          <button
            type="button"
            onClick={onBackToPartners}
            className="mb-gutter-xl inline-flex cursor-pointer items-center gap-2 font-label text-label-lg text-on-surface-muted transition-colors hover:text-primary-text"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to partners
          </button>

          <div className="flex flex-col justify-between gap-gutter-lg md:flex-row md:items-end">
            <div className="flex max-w-2xl flex-col gap-gutter-sm">
              <span className="font-label text-label-eyebrow uppercase text-primary-text">
                CERTIFIED ECOSYSTEM
              </span>
              <h1 className="font-display text-display-xl-mobile text-on-surface md:text-display-xl">
                {partner.name}
              </h1>
              <p className="font-body text-body-lg text-on-surface-muted">
                {partner.role}
              </p>
            </div>

            <button
              type="button"
              onClick={() => onEnquire(partner.name)}
              className="inline-flex shrink-0 cursor-pointer items-center justify-center rounded-sm bg-primary px-gutter-lg py-3.5 font-label text-label-lg text-on-primary transition-colors duration-state-change hover:bg-primary-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              Enquire
            </button>
          </div>
        </div>
      </section>

      {/* Product Cards */}
      <section className="reveal-item border-b border-border-subtle bg-surface py-section-sm md:py-section-md">
        <div className="mx-auto max-w-[1360px] px-gutter-lg md:px-gutter-2xl">
          <span className="mb-gutter-lg block font-label text-label-eyebrow uppercase text-primary-text">
            PRODUCTS
          </span>

          {hasProducts ? (
            <div className="grid grid-cols-1 gap-gutter-xl md:grid-cols-3">
              {partner.products!.map((product) => (
                <article
                  key={product.id}
                  className="flex flex-col overflow-hidden rounded-sm border border-border-subtle bg-surface-white"
                >
                  <div className="aspect-[4/3] w-full overflow-hidden border-b border-border-subtle bg-warm-sand">
                    {product.image ? (
                      <ArchitecturalImage
                        src={product.image}
                        alt={product.name}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-primary-tint via-surface to-warm-sand p-gutter-lg text-center">
                        <span className="font-label text-body-sm text-on-surface-muted">
                          Image coming soon
                        </span>
                      </div>
                    )}
                  </div>
                  <div className="flex flex-1 flex-col gap-gutter-sm p-gutter-lg">
                    <div className="flex items-baseline justify-between gap-2">
                      <h2 className="font-headline text-headline-md text-on-surface">
                        {product.name}
                      </h2>
                      {product.isDraft && (
                        <span className="shrink-0 font-label text-body-sm text-primary-text">
                          Draft
                        </span>
                      )}
                    </div>
                    <p className="font-body text-body-sm font-medium text-on-surface">
                      {product.role}
                    </p>
                    <p className="border-t border-border-subtle pt-gutter-sm font-body text-body-sm text-on-surface-muted">
                      {product.howItWorks}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="rounded-sm border border-border-subtle bg-surface-white p-gutter-xl">
              <p className="font-body text-body-md text-on-surface-muted">
                Content coming soon
              </p>
            </div>
          )}
        </div>
      </section>

      {/* Working-Model Area */}
      <section className="reveal-item bg-surface-white py-section-sm md:py-section-md">
        <div className="mx-auto max-w-[1360px] px-gutter-lg md:px-gutter-2xl">
          <span className="mb-gutter-lg block font-label text-label-eyebrow uppercase text-primary-text">
            WORKING MODEL
          </span>
          <div className="rounded-sm border border-border-subtle bg-surface p-gutter-xl md:p-gutter-2xl">
            <p className="font-body text-body-md text-on-surface-muted">
              {partner.workingModelNote ?? 'Content coming soon'}
            </p>
          </div>

          <div className="mt-gutter-xl flex flex-wrap items-center justify-between gap-gutter-md">
            <button
              type="button"
              onClick={onBackToPartners}
              className="inline-flex cursor-pointer items-center gap-2 font-label text-label-lg text-on-surface-muted transition-colors hover:text-primary-text"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Back to partners
            </button>
            <button
              type="button"
              onClick={() => onEnquire(partner.name)}
              className="inline-flex cursor-pointer items-center justify-center rounded-sm bg-primary px-gutter-lg py-3 font-label text-label-lg text-on-primary transition-colors hover:bg-primary-hover"
            >
              Enquire
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
