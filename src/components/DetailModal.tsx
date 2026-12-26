import React, { useEffect, useState } from 'react';
import { ArrowRight, X } from 'lucide-react';
import {
  BRAND_IMAGES,
  KNX_LAYERS,
  SectorItem,
  SolutionItem,
} from '../data/smartnestData';
import { ArchitecturalImage } from './ArchitecturalImage';
import { SectorArtwork } from './SectorArtwork';

export type DetailModalContent =
  | { type: 'solution'; data: SolutionItem }
  | { type: 'sector'; data: SectorItem }
  | { type: 'knx' }
  | null;

interface DetailModalProps {
  content: DetailModalContent;
  onClose: () => void;
  onBookForTopic: (topic: string) => void;
}

export const DetailModal: React.FC<DetailModalProps> = ({
  content,
  onClose,
}) => {
  const [activeKnxTab, setActiveKnxTab] = useState(KNX_LAYERS[0].id);

  useEffect(() => {
    if (content) {
      document.body.style.overflow = 'hidden';
      setActiveKnxTab(KNX_LAYERS[0].id);
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [content]);

  useEffect(() => {
    if (!content) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [content, onClose]);

  if (!content) return null;

  const activeLayer =
    KNX_LAYERS.find((layer) => layer.id === activeKnxTab) ?? KNX_LAYERS[0];

  return (
    <div
      className="modal-backdrop fixed inset-0 z-[110] flex items-center justify-center bg-on-surface/50 p-gutter-md backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-panel safe-pb relative max-h-[90dvh] w-full max-w-3xl overflow-y-auto rounded-sm border border-border-subtle bg-surface-white">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close details"
          className="absolute right-3 top-3 z-20 inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-sm border border-border-subtle bg-surface-white/95 text-on-surface transition-colors hover:border-primary hover:text-primary-text sm:right-4 sm:top-4"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>

        {content.type === 'solution' && (
          <div>
            <div className="aspect-[16/9] w-full overflow-hidden border-b border-border-subtle bg-warm-sand">
              <ArchitecturalImage
                src={content.data.image}
                alt={content.data.imageAlt}
                loading="eager"
                className="h-full w-full object-cover"
              />
            </div>
            <div className="flex flex-col gap-gutter-lg p-gutter-lg md:p-gutter-xl">
              <div className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-eyebrow uppercase text-primary-text">
                  {content.data.eyebrow}
                </span>
                <h2 className="font-display text-headline-lg-mobile text-on-surface md:text-headline-lg">
                  {content.data.title}
                </h2>
              </div>

              <p className="font-body text-body-lg text-on-surface-muted">
                {content.data.overview}
              </p>

              <div className="grid grid-cols-1 gap-gutter-lg border-t border-border-subtle pt-gutter-lg md:grid-cols-12">
                <div className="md:col-span-7">
                  <span className="mb-gutter-sm block font-label text-label-eyebrow uppercase text-primary-text">
                    CORE CAPABILITIES
                  </span>
                  <ul className="divide-y divide-border-subtle border-y border-border-subtle">
                    {content.data.capabilities.map((cap) => (
                      <li
                        key={cap}
                        className="py-2.5 font-body text-body-md text-on-surface"
                      >
                        {cap}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="flex flex-col gap-gutter-md md:col-span-5">
                  <div>
                    <span className="mb-gutter-xs block font-label text-label-eyebrow uppercase text-primary-text">
                      COMPATIBLE ECOSYSTEMS
                    </span>
                    <p className="font-label text-body-sm tracking-wide text-on-surface">
                      {content.data.compatibleEcosystems.join('  ·  ')}
                    </p>
                  </div>
                  <div className="border-t border-border-subtle pt-gutter-md">
                    <span className="mb-gutter-xs block font-label text-label-eyebrow uppercase text-primary-text">
                      IDEAL FOR
                    </span>
                    <p className="font-body text-body-sm text-on-surface-muted">
                      {content.data.idealFor}
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-gutter-md border-t border-border-subtle pt-gutter-lg">
                <button
                  type="button"
                  onClick={onClose}
                  className="cursor-pointer font-label text-label-lg text-on-surface-muted transition-colors hover:text-on-surface"
                >
                  Back to Solutions
                </button>
                <a
                  href={`#solutions/${content.data.routeSlug}`}
                  onClick={onClose}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-sm bg-primary px-gutter-lg py-3 font-label text-label-lg text-on-primary transition-colors hover:bg-primary-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                >
                  <span>View detailed working model</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>
        )}

        {content.type === 'sector' && (
          <div>
            <div className="aspect-[16/9] w-full overflow-hidden border-b border-border-subtle bg-warm-sand">
              {content.data.image ? (
                <ArchitecturalImage
                  src={content.data.image}
                  alt={content.data.imageAlt}
                  className="h-full w-full object-cover"
                />
              ) : content.data.artworkVariant ? (
                <SectorArtwork variant={content.data.artworkVariant} />
              ) : null}
            </div>
            <div className="flex flex-col gap-gutter-lg p-gutter-lg md:p-gutter-xl">
              <div className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-eyebrow uppercase text-primary-text">
                  {content.data.eyebrow}
                </span>
                <h2 className="font-display text-headline-lg-mobile text-on-surface md:text-headline-lg">
                  {content.data.title}
                </h2>
              </div>

              <p className="font-body text-body-lg text-on-surface-muted">
                {content.data.overview}
              </p>

              <div>
                <span className="mb-gutter-sm block font-label text-label-eyebrow uppercase text-primary-text">
                  KEY DELIVERABLES
                </span>
                <ul className="divide-y divide-border-subtle border-y border-border-subtle">
                  {content.data.deliverables.map((item) => (
                    <li
                      key={item}
                      className="py-2.5 font-body text-body-md text-on-surface"
                    >
                      {item}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-gutter-md border-t border-border-subtle pt-gutter-lg">
                <button
                  type="button"
                  onClick={onClose}
                  className="cursor-pointer font-label text-label-lg text-on-surface-muted transition-colors hover:text-on-surface"
                >
                  Close
                </button>
                <a
                  href={`#sectors/${
                    content.data.id === 'commercial'
                      ? 'commercial'
                      : content.data.id === 'hospital'
                      ? 'hospital'
                      : content.data.id === 'hotel'
                      ? 'hotel'
                      : 'house'
                  }`}
                  onClick={onClose}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-sm bg-primary px-gutter-lg py-3 font-label text-label-lg text-on-primary transition-colors hover:bg-primary-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                >
                  <span>View detailed working model</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>
        )}

        {content.type === 'knx' && (
          <div>
            <div className="aspect-[16/8] w-full overflow-hidden border-b border-border-subtle bg-warm-sand">
              <ArchitecturalImage
                src={BRAND_IMAGES.knxFeature}
                alt="Sunlit luxury open-plan residence with automated architectural lighting and shading"
                className="h-full w-full object-cover"
              />
            </div>
            <div className="flex flex-col gap-gutter-lg p-gutter-lg md:p-gutter-xl">
              <div className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-eyebrow uppercase text-primary-text">
                  KNX ARCHITECTURE · PARTNER NO. 153229
                </span>
                <h2 className="font-display text-headline-lg-mobile text-on-surface md:text-headline-lg">
                  One open standard. Every building system.
                </h2>
              </div>

              {/* Interactive Layer Tabs */}
              <div
                className="flex flex-nowrap gap-1 overflow-x-auto border-b border-border-subtle"
                role="tablist"
                aria-label="KNX architecture layers"
              >
                {KNX_LAYERS.map((layer) => {
                  const selected = layer.id === activeKnxTab;
                  return (
                    <button
                      key={layer.id}
                      type="button"
                      role="tab"
                      aria-selected={selected}
                      onClick={() => setActiveKnxTab(layer.id)}
                      className={`shrink-0 whitespace-nowrap cursor-pointer border-b-2 px-3 py-2.5 font-label text-body-sm font-medium transition-colors duration-state-change ${
                        selected
                          ? 'border-primary text-primary-text'
                          : 'border-transparent text-on-surface-muted hover:text-on-surface'
                      }`}
                    >
                      {layer.label}
                    </button>
                  );
                })}
              </div>

              <div className="flex min-h-[160px] flex-col gap-gutter-md">
                <h3 className="font-headline text-headline-md text-on-surface">
                  {activeLayer.title}
                </h3>
                <p className="font-body text-body-md text-on-surface-muted">
                  {activeLayer.description}
                </p>
                <ul className="divide-y divide-border-subtle border-y border-border-subtle">
                  {activeLayer.highlights.map((item) => (
                    <li
                      key={item}
                      className="py-2.5 font-body text-body-sm text-on-surface"
                    >
                      {item}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-gutter-md border-t border-border-subtle pt-gutter-lg">
                <button
                  type="button"
                  onClick={onClose}
                  className="cursor-pointer font-label text-label-lg text-on-surface-muted transition-colors hover:text-on-surface"
                >
                  Close Overview
                </button>
                <a
                  href="#solutions/knx"
                  onClick={onClose}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-sm bg-primary px-gutter-lg py-3 font-label text-label-lg text-on-primary transition-colors hover:bg-primary-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                >
                  <span>View detailed working model</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
