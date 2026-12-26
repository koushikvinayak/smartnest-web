import React, { useEffect, useState } from 'react';
import { ArrowLeft, Mail, MessageCircle, X } from 'lucide-react';
import { CONTACT_INFO } from '../data/smartnestData';

interface AboutPageProps {
  onBackHome: () => void;
}

const PILLARS = [
  { title: 'Comfort at Home' },
  { title: 'Safety Always' },
  { title: 'Convenience Everyday' },
  { title: 'Modern Living' },
];

const SERVICES = [
  'KNX Home Automation',
  'Wireless & Retrofit Automation',
  'Gate Automation',
  'Smart Door Lock',
  'Attendance Biometric',
  'Video Doorbell',
  'CCTV & Security',
  'Ajax Siren System',
  'Smart Switches',
  'Smart Curtains',
  'Automatic Water Level Control',
  'Home Theatre',
];

const HOME_THEATRE_HIGHLIGHTS = [
  'Immersive sound',
  '4K visuals',
  'Custom design',
  'Professional installation',
];

const STATS = [
  { value: '30+', label: 'Projects' },
  { value: '100+', label: 'Clients' },
  { value: '5+', label: 'Years' },
  { value: '24/7', label: 'Support' },
];

const CERTIFICATE_SRC = '/assets/aistudio/knx-certificate_e2b2e80d.webp';
const CERTIFICATE_CAPTION = 'Raghul S, KNX Partner No. 153229, KNX Basic course';

export const AboutPage: React.FC<AboutPageProps> = ({ onBackHome }) => {
  const [certStatus, setCertStatus] = useState<'ready' | 'missing'>('ready');
  const [lightboxOpen, setLightboxOpen] = useState(false);

  useEffect(() => {
    if (!lightboxOpen) return;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [lightboxOpen]);

  return (
    <div className="bg-surface">
      {/* ─── HERO ─── */}
      <section className="border-b border-border-subtle bg-surface-white py-section-sm md:py-section-md">
        <div className="mx-auto max-w-[1360px] px-gutter-lg md:px-gutter-2xl">
          <button
            type="button"
            onClick={onBackHome}
            className="page-eyebrow mb-gutter-xl inline-flex cursor-pointer items-center gap-2 font-label text-label-lg text-on-surface-muted transition-colors hover:text-primary-text"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to Home
          </button>

          <div className="flex max-w-3xl flex-col gap-gutter-md">
            <span className="page-eyebrow font-label text-label-eyebrow uppercase text-primary-text">
              Automation | Security | Comfort
            </span>
            <h1 className="text-balance font-display text-display-xl-mobile text-on-surface md:text-display-xl">
              <span className="page-line-mask">
                <span className="page-line-inner page-line-1">Smart Spaces,</span>
              </span>
              <span className="page-line-mask">
                <span className="page-line-inner page-line-2">Brighter Tomorrows</span>
              </span>
            </h1>
          </div>
        </div>
      </section>

      {/* ─── INTRO ─── */}
      <section className="anim-up border-b border-border-subtle bg-surface py-section-sm">
        <div className="mx-auto max-w-[1360px] px-gutter-lg md:px-gutter-2xl">
          <p className="page-desc max-w-3xl font-body text-body-lg text-on-surface-muted">
            SmartNest delivers smart home solutions in Hosur and Bengaluru.
          </p>
        </div>
      </section>

      {/* ─── OUR PILLARS ─── */}
      <section className="border-b border-border-subtle bg-surface-white py-section-sm md:py-section-md">
        <div className="mx-auto max-w-[1360px] px-gutter-lg md:px-gutter-2xl">
          <span className="anim-up mb-gutter-lg block font-label text-label-eyebrow uppercase text-primary-text">
            OUR PILLARS
          </span>
          <div className="grid grid-cols-1 gap-gutter-lg sm:grid-cols-2 lg:grid-cols-4">
            {PILLARS.map((pillar, idx) => (
              <div
                key={pillar.title}
                className={`anim-card ${
                  idx === 1 ? 'anim-d1' : idx === 2 ? 'anim-d2' : idx === 3 ? 'anim-d3' : ''
                } flex flex-col gap-gutter-sm rounded-sm border border-border-subtle bg-surface p-gutter-lg`}
              >
                <span className="font-label text-body-sm tabular-nums text-primary-text">
                  0{idx + 1}
                </span>
                <h2 className="font-headline text-headline-md text-on-surface">
                  {pillar.title}
                </h2>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── VISION & MISSION ─── */}
      <section className="border-b border-border-subtle bg-surface py-section-sm md:py-section-md">
        <div className="mx-auto grid max-w-[1360px] grid-cols-1 gap-gutter-xl px-gutter-lg md:grid-cols-2 md:px-gutter-2xl">
          <div className="anim-left flex flex-col gap-gutter-md rounded-sm border border-border-subtle bg-surface-white p-gutter-xl">
            <span className="font-label text-label-eyebrow uppercase text-primary-text">
              VISION
            </span>
            <p className="font-headline text-headline-md leading-relaxed text-on-surface">
              To be a trusted leader in smart home and automation solutions, creating intelligent spaces for a safer, more comfortable and sustainable tomorrow.
            </p>
          </div>

          <div className="anim-right anim-d1 flex flex-col gap-gutter-md rounded-sm border border-border-subtle bg-surface-white p-gutter-xl">
            <span className="font-label text-label-eyebrow uppercase text-primary-text">
              MISSION
            </span>
            <p className="font-headline text-headline-md leading-relaxed text-on-surface">
              To deliver high-quality, reliable and innovative automation solutions that enhance everyday living, ensure security, and provide complete customer satisfaction through technology and expertise.
            </p>
          </div>
        </div>
      </section>

      {/* ─── WHAT WE DO ─── */}
      <section className="border-b border-border-subtle bg-surface-white py-section-sm md:py-section-md">
        <div className="mx-auto max-w-[1360px] px-gutter-lg md:px-gutter-2xl">
          <div className="anim-up mb-gutter-xl flex flex-col gap-gutter-xs">
            <span className="font-label text-label-eyebrow uppercase text-primary-text">
              WHAT WE DO
            </span>
            <h2 className="font-display text-display-lg-mobile text-on-surface md:text-display-lg">
              Connected systems under one roof.
            </h2>
          </div>

          <div className="anim-card anim-d1 grid grid-cols-1 gap-px border border-border-subtle bg-border-subtle sm:grid-cols-2 lg:grid-cols-3">
            {SERVICES.map((service, idx) => (
              <div
                key={service}
                className="flex items-center justify-between gap-gutter-md bg-surface-white px-gutter-lg py-gutter-lg"
              >
                <span className="font-body text-body-md text-on-surface">
                  {service}
                </span>
                <span className="shrink-0 font-label text-body-sm tabular-nums text-secondary">
                  {(idx + 1).toString().padStart(2, '0')}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── HOME THEATRE ─── */}
      <section className="border-b border-border-subtle bg-surface py-section-sm md:py-section-md">
        <div className="mx-auto grid max-w-[1360px] grid-cols-1 items-start gap-gutter-xl px-gutter-lg md:grid-cols-12 md:px-gutter-2xl">
          <div className="anim-left flex flex-col gap-gutter-sm md:col-span-5">
            <span className="font-label text-label-eyebrow uppercase text-primary-text">
              HOME THEATRE
            </span>
            <h2 className="font-display text-display-lg-mobile text-on-surface md:text-display-lg">
              Dedicated cinema experiences at home.
            </h2>
          </div>

          <div className="anim-right anim-d1 md:col-span-7">
            <ul className="divide-y divide-border-subtle border-y border-border-subtle bg-surface-white px-gutter-lg">
              {HOME_THEATRE_HIGHLIGHTS.map((item) => (
                <li
                  key={item}
                  className="py-gutter-md font-body text-body-lg text-on-surface"
                >
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* ─── STATS ─── */}
      <section className="border-b border-border-subtle bg-surface-white py-gutter-xl md:py-gutter-2xl">
        <div className="anim-up mx-auto max-w-[1360px] px-gutter-lg md:px-gutter-2xl">
          <div className="grid grid-cols-2 divide-y divide-border-subtle sm:grid-cols-4 sm:divide-x sm:divide-y-0">
            {STATS.map((stat, idx) => (
              <div
                key={stat.label}
                className={`flex flex-col gap-gutter-xs py-gutter-md sm:py-0 ${
                  idx === 0
                    ? 'sm:pr-gutter-lg'
                    : idx === STATS.length - 1
                      ? 'sm:pl-gutter-lg'
                      : 'sm:px-gutter-lg'
                }`}
              >
                <span className="font-display text-display-lg tabular-nums text-on-surface">
                  {stat.value}
                </span>
                <span className="font-label text-label-eyebrow uppercase text-primary-text">
                  {stat.label}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── CERTIFICATION (CENTERED) ─── */}
      <section className="border-b border-border-subtle bg-surface-sage py-section-sm md:py-section-md">
        <div className="mx-auto flex max-w-[1360px] flex-col items-center px-gutter-lg text-center md:px-gutter-2xl">
          <div className="anim-up mb-gutter-lg flex flex-col items-center gap-gutter-xs">
            <span className="font-label text-label-eyebrow uppercase text-primary-text">
              CERTIFICATION
            </span>
          </div>

          <figure className="anim-media anim-d1 mx-auto w-full max-w-2xl overflow-hidden rounded-sm border border-border-subtle bg-surface-white p-gutter-md md:p-gutter-lg">
            {certStatus === 'ready' ? (
              <button
                type="button"
                onClick={() => setLightboxOpen(true)}
                className="block w-full cursor-zoom-in overflow-hidden rounded-sm border border-border-subtle bg-surface focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"
                aria-label="Enlarge KNX certificate"
              >
                <img
                  src={CERTIFICATE_SRC}
                  alt={CERTIFICATE_CAPTION}
                  onError={() => setCertStatus('missing')}
                  className="mx-auto h-auto w-full object-contain"
                />
              </button>
            ) : (
              <div className="flex aspect-[4/3] w-full flex-col items-center justify-center rounded-sm border border-border-subtle bg-surface p-gutter-lg text-center">
                <span className="font-label text-body-sm text-on-surface-muted">
                  Content coming soon
                </span>
              </div>
            )}
            <figcaption className="mt-gutter-md text-center font-body text-body-sm text-on-surface">
              {CERTIFICATE_CAPTION}
            </figcaption>
          </figure>
        </div>
      </section>

      {/* ─── CLOSING CTA ─── */}
      <section className="bg-surface py-section-sm md:py-section-md">
        <div className="mx-auto max-w-[1360px] px-gutter-lg md:px-gutter-2xl">
          <div className="anim-card flex flex-col gap-gutter-lg rounded-sm border border-border-subtle bg-surface-white p-gutter-xl md:p-gutter-2xl">
            <h2 className="font-display text-display-lg-mobile text-on-surface md:text-display-lg">
              One Home, Total Control
            </h2>
            <div className="flex flex-wrap items-center gap-gutter-md">
              <a
                href="https://wa.me/919655952225"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-sm bg-primary px-gutter-lg py-3 font-label text-label-lg text-on-primary transition-colors hover:bg-primary-hover"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                <span className="tabular-nums">WhatsApp 96559 52225</span>
              </a>
              <a
                href="https://wa.me/916384079529"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-sm border border-border-subtle bg-surface-white px-gutter-lg py-3 font-label text-label-lg text-on-surface transition-colors hover:border-primary hover:text-primary-text"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                <span className="tabular-nums">WhatsApp 63840 79529</span>
              </a>
              <a
                href={`mailto:${CONTACT_INFO.email}`}
                className="inline-flex items-center gap-2 rounded-sm border border-border-subtle bg-surface-white px-gutter-lg py-3 font-label text-label-lg text-on-surface transition-colors hover:border-primary hover:text-primary-text"
              >
                <Mail className="h-4 w-4" aria-hidden="true" />
                <span>{CONTACT_INFO.email}</span>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* ─── ENLARGED CERTIFICATE LIGHTBOX ─── */}
      {lightboxOpen && (
        <div
          className="modal-backdrop fixed inset-0 z-[120] flex items-center justify-center bg-on-surface/75 p-gutter-md backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-label={CERTIFICATE_CAPTION}
          onClick={(e) => {
            if (e.target === e.currentTarget) setLightboxOpen(false);
          }}
        >
          <div className="modal-panel safe-pb relative max-h-[92dvh] w-full max-w-4xl overflow-y-auto rounded-sm border border-border-subtle bg-surface-white p-gutter-md md:p-gutter-lg">
            <button
              type="button"
              onClick={() => setLightboxOpen(false)}
              aria-label="Close enlarged certificate"
              className="absolute right-3 top-3 inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-sm border border-border-subtle bg-surface-white text-on-surface transition-colors hover:border-primary hover:text-primary-text sm:right-4 sm:top-4"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
            <img
              src={CERTIFICATE_SRC}
              alt={CERTIFICATE_CAPTION}
              className="mx-auto max-h-[78vh] w-auto object-contain"
            />
            <p className="mt-gutter-md text-center font-body text-body-sm text-on-surface">
              {CERTIFICATE_CAPTION}
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
