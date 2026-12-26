import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { ArchitecturalImage } from './components/ArchitecturalImage';
import { ConsultationModal } from './components/ConsultationModal';
import { DetailModal, DetailModalContent } from './components/DetailModal';
import { Header } from './components/Header';
import { OpeningSequence } from './components/OpeningSequence';
import { SectorArtwork } from './components/SectorArtwork';
import { TestimonialCarousel } from './components/TestimonialCarousel';
import { BuildingModelId } from './components/three/types';
import { getDevicePerfProfile } from './utils/deviceTier';

const AboutPage = lazy(() =>
  import('./components/AboutPage').then((m) => ({ default: m.AboutPage }))
);
const SmartBuilding3DStudio = lazy(() =>
  import('./components/SmartBuilding3DStudio').then((m) => ({ default: m.SmartBuilding3DStudio }))
);
const SolutionModelPage = lazy(() =>
  import('./components/SolutionModelPage').then((m) => ({ default: m.SolutionModelPage }))
);
import {
  BRAND_IMAGES,
  CONTACT_INFO,
  CREDENTIALS,
  HOME_THEATRE_FEATURE,
  KNX_FEATURES,
  PARTNERS,
  SECTORS,
  SOLUTIONS,
} from './data/smartnestData';

const SECTION_IDS = [
  'hero',
  'partners',
  'knx',
  'solutions',
  'home-theatre',
  'reviews',
  'contact',
];

type AppRoute =
  | { page: 'home'; section?: string }
  | { page: 'about' }
  | { page: 'theatre' }
  | { page: 'sector'; model: BuildingModelId }
  | { page: 'solution'; slug: string };

function parseHash(rawHash: string): AppRoute {
  const hash = rawHash.replace(/^#/, '').trim();
  if (!hash) return { page: 'home' };
  if (hash === 'about') return { page: 'about' };
  if (hash === 'theatre') return { page: 'home', section: 'home-theatre' };
  if (hash === 'home-theatre') return { page: 'home', section: 'home-theatre' };
  if (hash.startsWith('partners/')) {
    return { page: 'home', section: 'partners' };
  }
  if (hash.startsWith('sectors/')) {
    const slug = hash.slice('sectors/'.length).toLowerCase();
    if (slug === 'home-theatre' || slug === 'theatre') return { page: 'home', section: 'home-theatre' };
    if (slug === 'hotel') return { page: 'sector', model: 'hotel' };
    if (slug === 'commercial') return { page: 'sector', model: 'commercial' };
    if (slug === 'hospital') return { page: 'sector', model: 'hospital' };
    return { page: 'sector', model: 'house' };
  }
  if (hash.startsWith('solutions/')) {
    const slug = hash.slice('solutions/'.length).toLowerCase();
    if (slug) return { page: 'solution', slug };
    return { page: 'home', section: 'solutions' };
  }
  if (hash === 'commercial') return { page: 'home', section: 'sectors' };
  if (hash === 'testimonials') return { page: 'home', section: 'reviews' };
  return { page: 'home', section: hash };
}

export default function App() {
  const [route, setRoute] = useState<AppRoute>(() =>
    typeof window !== 'undefined' ? parseHash(window.location.hash) : { page: 'home' }
  );
  const [activeSection, setActiveSection] = useState('hero');
  const [consultationOpen, setConsultationOpen] = useState(false);
  const [consultationTopic, setConsultationTopic] = useState<string | undefined>(
    undefined
  );
  const [detailContent, setDetailContent] = useState<DetailModalContent>(null);
  const [activePartnerIndex, setActivePartnerIndex] = useState<number | null>(
    null
  );
  const [showOpening, setShowOpening] = useState(() => {
    if (typeof window === 'undefined') return false;
    if (getDevicePerfProfile().skipIntro) return false;
    return parseHash(window.location.hash).page === 'home';
  });
  const [logoDocked, setLogoDocked] = useState(false);
  const [showInlineTheatre, setShowInlineTheatre] = useState(false);
  const mainRef = useRef<HTMLElement>(null);

  const routeKey =
    route.page === 'home'
      ? 'home'
      : route.page === 'about'
      ? 'about'
      : route.page === 'theatre'
      ? 'theatre'
      : route.page === 'sector'
      ? `sector:${route.model}`
      : `${route.page}:${route.slug}`;

  // Listen to browser hashchange (Back/Forward and links)
  useEffect(() => {
    const syncRoute = () => {
      const next = parseHash(window.location.hash);
      setRoute(next);
      setDetailContent(null);
      if (next.page === 'about') {
        setActiveSection('about');
        window.scrollTo({ top: 0, behavior: 'auto' });
      } else if (next.page === 'theatre') {
        setActiveSection('theatre');
        window.scrollTo({ top: 0, behavior: 'auto' });
      } else if (next.page === 'sector') {
        setActiveSection('knx');
        window.scrollTo({ top: 0, behavior: 'auto' });
      } else if (next.page === 'solution') {
        setActiveSection('solutions');
        window.scrollTo({ top: 0, behavior: 'auto' });
      } else if (next.section) {
        setActiveSection(next.section);
        if (window.location.hash.replace(/^#/, '').trim() === 'theatre') {
          setShowInlineTheatre(true);
        }
        window.requestAnimationFrame(() => {
          const el = document.getElementById(next.section!);
          if (el) {
            el.scrollIntoView({ behavior: 'smooth' });
          } else {
            window.scrollTo({ top: 0, behavior: 'auto' });
          }
        });
      }
    };

    window.addEventListener('hashchange', syncRoute);
    // Scroll if landing directly on a home section hash
    if (route.page === 'home' && route.section) {
      if (window.location.hash.replace(/^#/, '').trim() === 'theatre') {
        setShowInlineTheatre(true);
      }
      window.requestAnimationFrame(() => {
        const el = document.getElementById(route.section!);
        if (el) el.scrollIntoView({ behavior: 'auto' });
      });
    } else if (route.page === 'about') {
      setActiveSection('about');
    } else if (route.page === 'theatre') {
      setActiveSection('theatre');
    } else if (route.page === 'sector') {
      setActiveSection('knx');
    } else if (route.page === 'solution') {
      setActiveSection('solutions');
    }
    return () => window.removeEventListener('hashchange', syncRoute);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const navigateTo = (targetHash: string) => {
    const normalized = targetHash.startsWith('#') ? targetHash : `#${targetHash}`;
    if (window.location.hash === normalized) {
      const next = parseHash(normalized);
      if (next.page === 'home' && next.section) {
        const el = document.getElementById(next.section);
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
      return;
    }
    window.location.hash = normalized;
  };

  // Active nav scroll-spy and subtle reveal observer (re-runs on every route change)
  useEffect(() => {
    let navObserver: IntersectionObserver | null = null;
    if (route.page === 'home') {
      navObserver = new IntersectionObserver(
        (entries) => {
          const visible = entries
            .filter((entry) => entry.isIntersecting)
            .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
          if (visible.length > 0) {
            const nextId = visible[0].target.id;
            setActiveSection((prev) => (prev === nextId ? prev : nextId));
          }
        },
        {
          rootMargin: '-25% 0px -55% 0px',
          threshold: 0.15,
        }
      );

      SECTION_IDS.forEach((id) => {
        const el = document.getElementById(id);
        if (el) navObserver?.observe(el);
      });
    }

    const revealElements = Array.from(
      document.querySelectorAll(
        '.reveal-item, .anim-up, .anim-left, .anim-right, .anim-media, .anim-card, .anim-fan-grid'
      )
    );
    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: '0px 0px -36px 0px' }
    );

    const frame = window.requestAnimationFrame(() => {
      revealElements.forEach((el) => {
        const rect = el.getBoundingClientRect();
        if (rect.top < window.innerHeight && rect.bottom > 0) {
          el.classList.add('is-visible');
        } else {
          revealObserver.observe(el);
        }
      });
    });

    return () => {
      window.cancelAnimationFrame(frame);
      navObserver?.disconnect();
      revealObserver.disconnect();
    };
  }, [routeKey, route.page]);

  const openConsultation = (topic?: string) => {
    setDetailContent(null);
    setConsultationTopic(topic);
    setConsultationOpen(true);
  };

  const activePartner =
    activePartnerIndex !== null ? PARTNERS[activePartnerIndex] : null;
  const routeSolution =
    route.page === 'solution'
      ? SOLUTIONS.find((s) => s.routeSlug === route.slug)
      : undefined;

  return (
    <div className="min-h-[100dvh] overflow-x-clip bg-surface font-body text-on-surface antialiased selection:bg-primary-tint selection:text-on-surface">
      {/* Cinematic Opening Sequence (homepage initial load only) */}
      {showOpening && (
        <OpeningSequence
          logoSrc="/assets/smartnest-logo-circle.png"
          onDock={() => setLogoDocked(true)}
          onComplete={() => {
            setLogoDocked(true);
            setShowOpening(false);
          }}
        />
      )}

      {/* Sticky Architectural Header */}
      <Header
        activeSection={activeSection}
        onBookConsultation={() => openConsultation()}
        onNavigate={navigateTo}
        hideLogo={showOpening && !logoDocked}
      />

      <main ref={mainRef}>
        {route.page === 'about' ? (
          <div key={routeKey}>
            <Suspense
              fallback={
                <div className="flex min-h-[60dvh] items-center justify-center bg-surface">
                  <div className="h-8 w-8 animate-spin rounded-full border-2 border-border-subtle border-t-primary" aria-label="Loading page" />
                </div>
              }
            >
              <AboutPage onBackHome={() => navigateTo('#hero')} />
            </Suspense>
          </div>
        ) : route.page === 'theatre' ? (
          <div key={routeKey}>
            <Suspense
              fallback={
                <div className="flex min-h-[60dvh] items-center justify-center bg-surface">
                  <div className="h-8 w-8 animate-spin rounded-full border-2 border-border-subtle border-t-primary" aria-label="Loading 3D studio" />
                </div>
              }
            >
              <SmartBuilding3DStudio
                initialModel="theatre"
                standaloneTheatre
                onBack={() => navigateTo('#hero')}
              />
            </Suspense>
          </div>
        ) : route.page === 'sector' ? (
          <div key={routeKey}>
            <Suspense
              fallback={
                <div className="flex min-h-[60dvh] items-center justify-center bg-surface">
                  <div className="h-8 w-8 animate-spin rounded-full border-2 border-border-subtle border-t-primary" aria-label="Loading 3D studio" />
                </div>
              }
            >
              <SmartBuilding3DStudio
                initialModel={route.model}
                onBack={() => navigateTo('#sectors')}
                onSwitchModel={(nextModel) => {
                  window.history.replaceState(null, '', `#sectors/${nextModel}`);
                }}
              />
            </Suspense>
          </div>
        ) : route.page === 'solution' && routeSolution ? (
          <div key={routeKey}>
            <Suspense
              fallback={
                <div className="flex min-h-[60dvh] items-center justify-center bg-surface">
                  <div className="h-8 w-8 animate-spin rounded-full border-2 border-border-subtle border-t-primary" aria-label="Loading interactive demo" />
                </div>
              }
            >
              <SolutionModelPage
                solution={routeSolution}
                onBackToSolutions={() => navigateTo('#solutions')}
              />
            </Suspense>
          </div>
        ) : route.page === 'solution' ? (
          <section key={routeKey} className="min-h-[60vh] bg-surface py-section-sm md:py-section-md">
            <div className="mx-auto max-w-[1360px] px-gutter-lg md:px-gutter-2xl">
              <div className="page-stage-reveal rounded-sm border border-border-subtle bg-surface-white p-gutter-xl md:p-gutter-2xl">
                <h1 className="font-display text-display-lg-mobile text-on-surface md:text-display-lg">
                  <span className="page-line-mask">
                    <span className="page-line-inner page-line-1">
                      Content coming soon
                    </span>
                  </span>
                </h1>
                <button
                  type="button"
                  onClick={() => navigateTo('#hero')}
                  className="page-cta-1 mt-gutter-lg inline-flex cursor-pointer items-center justify-center rounded-sm bg-primary px-gutter-lg py-3 font-label text-label-lg text-on-primary transition-colors hover:bg-primary-hover"
                >
                  Back to Home
                </button>
              </div>
            </div>
          </section>
        ) : (
        <>
        {/* 4. HERO SECTION */}
        <section
          id="hero"
          className="border-b border-border-subtle bg-surface-white"
        >
          <div className="mx-auto flex min-h-[84svh] max-w-[1360px] items-center px-gutter-lg py-gutter-xl md:px-gutter-2xl lg:py-gutter-2xl">
            <div className="grid w-full grid-cols-1 items-center gap-gutter-xl lg:grid-cols-12 lg:gap-gutter-2xl">
              {/* Left Editorial Column */}
              <div className="flex flex-col gap-gutter-lg py-gutter-md lg:col-span-5">
                <span className="intro-eyebrow font-label text-label-eyebrow uppercase text-primary-text">
                  CERTIFIED SMART HOME &amp; BUILDING AUTOMATION
                </span>

                <h1 className="text-balance font-display text-display-xl-mobile text-on-surface md:text-display-xl">
                  <span className="hero-line-mask">
                    <span className="hero-line-inner hero-line-1">
                      Intelligence,
                    </span>
                  </span>
                  <span className="hero-line-mask">
                    <span className="hero-line-inner hero-line-2">
                      seamlessly
                    </span>
                  </span>
                  <span className="hero-line-mask">
                    <span className="hero-line-inner hero-line-3">
                      woven into
                    </span>
                  </span>
                  <span className="hero-line-mask">
                    <span className="hero-line-inner hero-line-4">
                      everyday living.
                    </span>
                  </span>
                </h1>

                <p className="intro-desc max-w-prose text-pretty font-body text-body-lg text-on-surface-muted">
                  Experience a smarter way of living with thoughtfully integrated
                  automation for lighting, climate, security and energy. Designed
                  around your lifestyle, built for your comfort.
                </p>

                {/* Refined CTAs */}
                <div className="flex flex-col gap-gutter-sm pt-gutter-sm sm:flex-row sm:flex-wrap sm:items-center sm:gap-gutter-md">
                  <a
                    href="#solutions"
                    className="intro-cta-1 inline-flex w-full items-center justify-center rounded-sm bg-primary px-gutter-lg py-3.5 font-label text-label-lg text-on-primary transition-colors duration-state-change ease-state-change hover:bg-primary-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary sm:w-auto"
                  >
                    Explore Our Solutions
                  </a>

                  <button
                    type="button"
                    onClick={() => openConsultation()}
                    className="intro-cta-2 inline-flex w-full cursor-pointer items-center justify-center rounded-sm border border-border-subtle bg-surface-white px-gutter-lg py-3.5 font-label text-label-lg text-on-surface transition-colors duration-state-change ease-state-change hover:border-primary hover:text-primary-text focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary sm:w-auto"
                  >
                    Book a Consultation
                  </button>
                </div>

                {/* Subtle Trust & Location Strip */}
                <div className="intro-trust mt-gutter-md flex flex-col gap-gutter-sm border-t border-border-subtle pt-gutter-lg sm:flex-row sm:items-center sm:justify-between">
                  <span className="font-body text-body-sm text-on-surface">
                    KNX Certified Partner{' '}
                    <span className="mx-1.5 text-primary-text">|</span>{' '}
                    Intelligent Building Solutions
                  </span>
                  <span className="whitespace-nowrap font-body text-body-sm text-on-surface-muted">
                    {CONTACT_INFO.locations}
                  </span>
                </div>
              </div>

              {/* Right Architectural Hero Photograph */}
              <div className="lg:col-span-7">
                <div className="relative aspect-[16/10] overflow-hidden rounded-sm border border-border-subtle bg-warm-sand lg:aspect-[4/3]">
                  <ArchitecturalImage
                    id="hero-parallax-img"
                    src={BRAND_IMAGES.heroVilla}
                    alt="Modern luxury smart villa overlooking the ocean with integrated architectural lighting"
                    loading="eager"
                    fetchPriority="high"
                    className="h-full w-full object-cover object-right"
                  />
                  <div className="pointer-events-none absolute inset-y-0 left-0 w-16 bg-gradient-to-r from-surface-white/25 to-transparent" />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 5. TRUST AND CREDENTIAL SECTION */}
        <section
          aria-label="Credentials and standards"
          className="reveal-item border-b border-border-subtle bg-surface-white"
        >
          <div className="mx-auto max-w-[1360px] px-gutter-lg py-gutter-xl md:px-gutter-2xl md:py-gutter-2xl">
            <div className="grid grid-cols-1 divide-y divide-border-subtle sm:grid-cols-2 sm:divide-x sm:divide-y-0 lg:grid-cols-4">
              {CREDENTIALS.map((cred, index) => (
                <div
                  key={cred.eyebrow}
                  className={`flex flex-col gap-gutter-xs py-gutter-md sm:py-0 ${
                    index === 0
                      ? 'sm:pr-gutter-lg'
                      : index === CREDENTIALS.length - 1
                      ? 'sm:pl-gutter-lg'
                      : 'sm:px-gutter-lg'
                  }`}
                >
                  <span className="font-label text-label-eyebrow uppercase text-primary-text">
                    {cred.eyebrow}
                  </span>
                  <p
                    className={`font-headline text-headline-md text-on-surface ${
                      cred.tabular ? 'tabular-nums' : ''
                    }`}
                  >
                    {cred.value}
                  </p>
                  <p className="font-body text-body-sm text-on-surface-muted">
                    {cred.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 6. TECHNOLOGY PARTNERS */}
        <section
          id="partners"
          aria-label="Technology partners"
          className="cv-section border-b border-border-subtle bg-surface py-section-sm md:py-section-md"
        >
          <div className="mx-auto max-w-[1360px] px-gutter-lg md:px-gutter-2xl">
            <div className="anim-up mx-auto mb-gutter-xl max-w-xl text-center">
              <span className="mb-gutter-xs block font-label text-label-eyebrow uppercase text-primary-text">
                {PARTNERS.length} CERTIFIED ECOSYSTEMS
              </span>
              <h2 className="font-headline text-headline-lg-mobile text-on-surface md:text-headline-lg">
                Connected through trusted innovation.
              </h2>
            </div>

            {(() => {
              const primaryRowSlugs = ['nareen-electric', 'livfuture', 'control4'];
              const featuredBottom = PARTNERS.filter((p) => primaryRowSlugs.includes(p.slug));
              const mainGrid = PARTNERS.filter((p) => !primaryRowSlugs.includes(p.slug));

              const renderTile = (partner: (typeof PARTNERS)[number], idx: number, large = false) => {
                const isSelected = activePartnerIndex === idx;
                const isLivFuture = partner.slug === 'livfuture';
                return (
                  <button
                    key={partner.name}
                    type="button"
                    aria-label={`${partner.name} — ${partner.role}`}
                    onMouseEnter={() => setActivePartnerIndex(idx)}
                    onFocus={() => setActivePartnerIndex(idx)}
                    onClick={() => setActivePartnerIndex(idx)}
                    className={`flex h-24 cursor-pointer items-center justify-center overflow-hidden px-gutter-md py-gutter-md transition-colors duration-state-change focus-visible:outline focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-primary sm:h-28 ${
                      isSelected
                        ? 'bg-primary-tint'
                        : 'bg-surface-white hover:bg-surface'
                    }`}
                  >
                    <img
                      src={partner.logo}
                      alt={`${partner.name} logo`}
                      loading="lazy"
                      decoding="async"
                      className={`w-auto object-contain transition-transform duration-state-change hover:scale-[1.06] ${
                        large
                          ? isLivFuture
                            ? 'h-24 scale-[1.32] sm:h-28 sm:scale-[1.38]'
                            : 'h-24 scale-[1.18] sm:h-28 sm:scale-[1.24]'
                          : 'max-h-12 max-w-[136px] sm:max-h-14'
                      } ${
                        partner.blendOnTint ? 'mix-blend-multiply' : 'rounded-[3px]'
                      }`}
                    />
                  </button>
                );
              };

              return (
                <div className="anim-card anim-d1 overflow-hidden border border-border-subtle bg-border-subtle">
                  <div className="grid grid-cols-2 gap-px sm:grid-cols-5">
                    {mainGrid.map((partner) =>
                      renderTile(partner, PARTNERS.indexOf(partner))
                    )}
                  </div>
                  <div className="mt-px grid grid-cols-1 gap-px sm:grid-cols-3">
                    {featuredBottom.map((partner) =>
                      renderTile(partner, PARTNERS.indexOf(partner), true)
                    )}
                  </div>
                </div>
              );
            })()}

            <div className="mt-gutter-md min-h-[24px] text-center">
              {activePartner ? (
                <p className="font-body text-body-sm text-on-surface-muted">
                  <span className="font-medium text-on-surface">
                    {activePartner.name}
                  </span>{' '}
                  · {activePartner.role}
                </p>
              ) : (
                <p className="font-body text-body-sm text-on-surface-muted">
                  Select or hover any partner ecosystem to view its integration
                  role.
                </p>
              )}
            </div>
          </div>
        </section>

        {/* 7. KNX FEATURE SECTION */}
        <section
          id="knx"
          className="cv-section border-b border-border-subtle bg-surface-white py-section-sm md:py-section-md"
        >
          <div className="mx-auto max-w-[1360px] px-gutter-lg md:px-gutter-2xl">
            <div className="grid grid-cols-1 items-center gap-gutter-xl lg:grid-cols-12 lg:gap-gutter-2xl">
              {/* Architectural Photo */}
              <div className="anim-media lg:col-span-6">
                <div className="aspect-[4/3] overflow-hidden rounded-sm border border-border-subtle bg-warm-sand">
                  <ArchitecturalImage
                    src={BRAND_IMAGES.knxFeature}
                    alt="Sunlit luxury open-plan residence with automated architectural lighting and shading"
                    className="h-full w-full object-cover transition-transform duration-image-hover ease-image-hover hover:scale-[1.02]"
                  />
                </div>
              </div>

              {/* Editorial Content */}
              <div className="flex flex-col gap-gutter-lg lg:col-span-6 lg:pl-gutter-lg">
                <div className="anim-up flex flex-col gap-gutter-sm border-l border-secondary pl-gutter-lg">
                  <span className="font-label text-label-eyebrow uppercase text-primary-text">
                    THE GLOBAL STANDARD FOR INTELLIGENT BUILDINGS
                  </span>
                  <h2 className="text-balance font-display text-display-lg-mobile text-on-surface md:text-display-lg">
                    A smarter way to experience architecture.
                  </h2>
                </div>

                <p className="anim-up anim-d1 text-pretty font-body text-body-lg text-on-surface-muted">
                  Powered by the KNX open standard, SmartNest brings together
                  lighting, climate, shading, security and energy management into
                  one intelligent environment.
                </p>

                {/* Feature List */}
                <ul className="anim-up anim-d2 divide-y divide-border-subtle border-y border-border-subtle">
                  {KNX_FEATURES.map((feature) => (
                    <li
                      key={feature}
                      className="flex items-center gap-gutter-md py-3"
                    >
                      <span
                        className="h-1.5 w-1.5 shrink-0 rounded-full bg-accent-gold"
                        aria-hidden="true"
                      />
                      <span
                        className={`font-body text-body-md text-on-surface ${
                          feature.includes('153229') || feature.includes('500+')
                            ? 'tabular-nums'
                            : ''
                        }`}
                      >
                        {feature}
                      </span>
                    </li>
                  ))}
                </ul>

                <div className="anim-up anim-d3 pt-gutter-xs">
                  <button
                    type="button"
                    onClick={() => setDetailContent({ type: 'knx' })}
                    className="group inline-flex cursor-pointer items-center gap-gutter-sm border-b border-primary/40 py-gutter-sm font-label text-label-lg text-primary-text transition-colors duration-state-change ease-state-change hover:border-primary hover:text-primary-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"
                  >
                    <span>Discover KNX Automation</span>
                    <ArrowRight
                      className="h-[18px] w-[18px] transition-transform duration-state-change group-hover:translate-x-1"
                      aria-hidden="true"
                    />
                  </button>
                </div>
              </div>
            </div>

            {/* Combined: Beyond Residential / Sector Automation */}
            <div
              id="sectors"
              className="mt-section-sm scroll-mt-20 border-t border-border-subtle pt-section-sm md:mt-section-md md:pt-section-md"
            >
              <div className="anim-up mb-gutter-2xl flex flex-col justify-between gap-gutter-md md:flex-row md:items-end">
                <div className="flex max-w-2xl flex-col gap-gutter-sm">
                  <span className="font-label text-label-eyebrow uppercase text-primary-text">
                    BEYOND RESIDENTIAL
                  </span>
                  <h2 className="text-balance font-display text-display-lg-mobile text-on-surface md:text-display-lg">
                    Intelligent spaces. Limitless possibilities.
                  </h2>
                </div>
                <a
                  href="#sectors/house"
                  className="group inline-flex w-fit shrink-0 items-center gap-2 rounded-sm border border-border-subtle bg-surface px-gutter-lg py-3 font-label text-label-lg text-on-surface transition-colors duration-state-change hover:border-primary hover:bg-primary hover:text-white"
                >
                  <span>Launch 3D Building Studio</span>
                  <ArrowRight
                    className="h-4 w-4 transition-transform duration-state-change group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </a>
              </div>

              <div className="grid grid-cols-1 items-stretch gap-gutter-lg sm:grid-cols-2 lg:grid-cols-3">
                {SECTORS.map((sector, idx) => {
                  const delayClass =
                    idx === 1
                      ? 'anim-d1'
                      : idx === 2
                        ? 'anim-d2'
                        : idx === 3
                          ? 'anim-d3'
                          : '';
                  return (
                    <article
                      key={sector.id}
                      className={`anim-up ${delayClass} group relative flex flex-col overflow-hidden rounded-sm border border-border-subtle bg-surface-white transition-colors duration-state-change hover:border-primary/60`}
                    >
                      <button
                        type="button"
                        onClick={() =>
                          setDetailContent({ type: 'sector', data: sector })
                        }
                        className="flex h-full cursor-pointer flex-col text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-primary"
                      >
                        <div className="aspect-[3/4] w-full overflow-hidden bg-warm-sand">
                          {sector.image ? (
                            <ArchitecturalImage
                              src={sector.image}
                              alt={sector.imageAlt}
                              className="h-full w-full object-cover transition-transform duration-image-hover ease-image-hover group-hover:scale-[1.03]"
                            />
                          ) : sector.artworkVariant ? (
                            <div className="h-full w-full transition-transform duration-image-hover ease-image-hover group-hover:scale-[1.02]">
                              <SectorArtwork variant={sector.artworkVariant} />
                            </div>
                          ) : null}
                        </div>
                        <div className="flex flex-1 flex-col justify-between gap-gutter-sm p-gutter-lg">
                          <div className="flex flex-col gap-gutter-sm">
                            <span className="font-label text-label-eyebrow uppercase text-primary-text">
                              {sector.eyebrow}
                            </span>
                            <p className="font-body text-body-md text-on-surface-muted">
                              {sector.summary}
                            </p>
                          </div>
                          <span className="mt-gutter-xs inline-flex items-center gap-1.5 font-label text-body-sm font-medium text-primary-text transition-colors group-hover:text-on-surface">
                            View deliverables
                            <ArrowRight
                              className="h-3.5 w-3.5 transition-transform duration-state-change group-hover:translate-x-1"
                              aria-hidden="true"
                            />
                          </span>
                        </div>
                      </button>
                    </article>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* 8. SMART SOLUTIONS SECTION */}
        <section
          id="solutions"
          className="cv-section border-b border-border-subtle bg-surface py-section-sm md:py-section-md"
        >
          <div className="mx-auto max-w-[1360px] px-gutter-lg md:px-gutter-2xl">
            {/* Section Header */}
            <div className="mb-gutter-2xl grid grid-cols-1 items-end gap-gutter-lg lg:grid-cols-12">
              <div className="anim-up flex flex-col gap-gutter-md lg:col-span-7">
                <span className="font-label text-label-eyebrow uppercase text-primary-text">
                  INTELLIGENT SOLUTIONS
                </span>
                <h2 className="text-balance font-display text-display-lg-mobile text-on-surface md:text-display-lg">
                  Technology designed around the way you live.
                </h2>
              </div>
              <div className="anim-up anim-d2 lg:col-span-5">
                <p className="text-pretty font-body text-body-lg text-on-surface-muted">
                  Every space is different. We bring lighting, climate, security
                  and connected systems together to create environments that
                  understand your needs.
                </p>
              </div>
            </div>

            {/* Asymmetric Editorial Image Grid */}
            <div className="grid grid-cols-1 items-stretch gap-gutter-xl md:grid-cols-12">
              {SOLUTIONS.map((solution, idx) => (
                <article
                  key={solution.id}
                  className={`${solution.colSpanClass} ${
                    idx % 2 === 0 ? 'anim-left' : 'anim-right anim-d1'
                  } group flex flex-col overflow-hidden rounded-sm border border-border-subtle bg-surface-white transition-colors duration-state-change hover:border-primary/60`}
                >
                  <button
                    type="button"
                    onClick={() =>
                      setDetailContent({ type: 'solution', data: solution })
                    }
                    className="flex h-full cursor-pointer flex-col text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-primary"
                  >
                    <div
                      className={`${solution.aspectClass} w-full overflow-hidden bg-warm-sand`}
                    >
                      <ArchitecturalImage
                        src={solution.image}
                        alt={solution.imageAlt}
                        className="h-full w-full object-cover transition-transform duration-image-hover ease-image-hover group-hover:scale-[1.03]"
                      />
                    </div>
                    <div className="flex flex-1 flex-col justify-between gap-gutter-sm p-gutter-lg md:p-gutter-xl">
                      <div className="flex flex-col gap-gutter-sm">
                        <span className="font-label text-label-eyebrow uppercase text-primary-text">
                          {solution.eyebrow}
                        </span>
                        <h3 className="font-headline text-headline-md text-on-surface">
                          {solution.title}
                        </h3>
                        <p className="max-w-prose font-body text-body-md text-on-surface-muted">
                          {solution.summary}
                        </p>
                      </div>
                      <span className="mt-gutter-xs inline-flex items-center gap-1.5 font-label text-body-sm font-medium text-primary-text transition-colors group-hover:text-on-surface">
                        Explore specification
                        <ArrowRight
                          className="h-3.5 w-3.5 transition-transform duration-state-change group-hover:translate-x-1"
                          aria-hidden="true"
                        />
                      </span>
                    </div>
                  </button>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* 8B. DEDICATED HOME THEATRE SECTION (under Smart Solutions — no redirect to KNX models) */}
        <section
          id="home-theatre"
          className="cv-section scroll-mt-20 border-b border-border-subtle bg-surface-white py-section-sm md:py-section-md"
        >
          <div className="mx-auto max-w-[1360px] px-gutter-lg md:px-gutter-2xl">
            <div className="grid grid-cols-1 items-center gap-gutter-xl lg:grid-cols-12 lg:gap-gutter-2xl">
              {/* Architectural Private Cinema Photo */}
              <div className="anim-media lg:col-span-6">
                <div className="aspect-[4/3] overflow-hidden rounded-sm border border-border-subtle bg-warm-sand">
                  {HOME_THEATRE_FEATURE.image && (
                    <ArchitecturalImage
                      src={HOME_THEATRE_FEATURE.image}
                      alt={HOME_THEATRE_FEATURE.imageAlt}
                      className="h-full w-full object-cover transition-transform duration-image-hover ease-image-hover hover:scale-[1.02]"
                    />
                  )}
                </div>
              </div>

              {/* Editorial Home Theatre Overview */}
              <div className="flex flex-col gap-gutter-lg lg:col-span-6 lg:pl-gutter-lg">
                <div className="anim-up flex flex-col gap-gutter-sm border-l border-secondary pl-gutter-lg">
                  <span className="font-label text-label-eyebrow uppercase text-primary-text">
                    {HOME_THEATRE_FEATURE.eyebrow}
                  </span>
                  <h2 className="text-balance font-display text-display-lg-mobile text-on-surface md:text-display-lg">
                    {HOME_THEATRE_FEATURE.title}
                  </h2>
                </div>

                <p className="anim-up anim-d1 text-pretty font-body text-body-lg text-on-surface-muted">
                  {HOME_THEATRE_FEATURE.overview}
                </p>

                <ul className="anim-up anim-d2 divide-y divide-border-subtle border-y border-border-subtle">
                  {HOME_THEATRE_FEATURE.deliverables.map((item) => (
                    <li
                      key={item}
                      className="flex items-center gap-gutter-md py-3"
                    >
                      <span
                        className="h-1.5 w-1.5 shrink-0 rounded-full bg-accent-gold"
                        aria-hidden="true"
                      />
                      <span className="font-body text-body-md text-on-surface">
                        {item}
                      </span>
                    </li>
                  ))}
                </ul>

                <div className="anim-up anim-d3 flex flex-wrap items-center gap-gutter-md pt-gutter-xs">
                  <button
                    type="button"
                    onClick={() => setShowInlineTheatre((prev) => !prev)}
                    className="group inline-flex cursor-pointer items-center gap-2 rounded-sm bg-primary px-gutter-lg py-3 font-label text-label-lg text-on-primary transition-colors duration-state-change ease-state-change hover:bg-primary-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                  >
                    <span>{showInlineTheatre ? 'Hide 3D Home Theatre' : 'Launch 3D Home Theatre'}</span>
                    <ArrowRight
                      className="h-4 w-4 transition-transform duration-state-change group-hover:translate-x-1"
                      aria-hidden="true"
                    />
                  </button>
                  <button
                    type="button"
                    onClick={() => openConsultation('Home Theatre Automation')}
                    className="inline-flex cursor-pointer items-center justify-center rounded-sm border border-border-subtle bg-surface-white px-gutter-lg py-3 font-label text-label-lg text-on-surface transition-colors duration-state-change ease-state-change hover:border-primary hover:text-primary-text focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                  >
                    Book Theatre Consultation
                  </button>
                </div>
              </div>
            </div>

            {/* Inline Interactive 3D Home Theatre (stays on Home page — zero redirect to model section) */}
            {showInlineTheatre && (
              <div className="mt-gutter-2xl overflow-hidden rounded-sm border border-border-subtle bg-surface">
                <Suspense
                  fallback={
                    <div className="flex min-h-[420px] items-center justify-center bg-[#09131f]">
                      <div className="h-8 w-8 animate-spin rounded-full border-2 border-white/20 border-t-[#56cfd9]" aria-label="Loading 3D Home Theatre" />
                    </div>
                  }
                >
                  <SmartBuilding3DStudio
                    initialModel="theatre"
                    standaloneTheatre
                    embedded
                    onBack={() => setShowInlineTheatre(false)}
                  />
                </Suspense>
              </div>
            )}
          </div>
        </section>

        {/* 9. CLIENT REVIEWS */}
        <section
          id="reviews"
          className="cv-section border-b border-border-subtle bg-surface-white py-section-sm md:py-section-md"
        >
          <div className="anim-card mx-auto max-w-[1360px] px-gutter-lg md:px-gutter-2xl">
            <TestimonialCarousel />
          </div>
        </section>

        {/* 11. FINAL CTA SECTION */}
        <section
          id="consultation"
          className="cv-section bg-surface py-section-sm md:py-section-md"
        >
          <div className="mx-auto max-w-[1360px] px-gutter-lg md:px-gutter-2xl">
            <div className="grid grid-cols-1 overflow-hidden rounded-sm border border-border-subtle bg-surface-white lg:grid-cols-12">
              {/* Bright Villa Architectural Image */}
              <div className="anim-media aspect-[16/10] overflow-hidden bg-warm-sand lg:col-span-7 lg:aspect-auto">
                <ArchitecturalImage
                  src={BRAND_IMAGES.ctaVilla}
                  alt="Bright modern white concrete and glass luxury villa with manicured lawn"
                  className="h-full w-full object-cover transition-transform duration-image-hover ease-image-hover hover:scale-[1.02]"
                />
              </div>

              {/* Clean White Editorial CTA Panel */}
              <div className="anim-up anim-d2 flex flex-col justify-center gap-gutter-lg bg-surface-white p-gutter-xl md:p-gutter-2xl lg:col-span-5">
                <span className="font-label text-label-eyebrow uppercase text-primary-text">
                  PRIVATE CONSULTATION
                </span>
                <h2 className="text-balance font-display text-display-lg-mobile text-on-surface md:text-display-lg">
                  Your space deserves to think smarter.
                </h2>
                <p className="text-pretty font-body text-body-lg text-on-surface-muted">
                  Let’s bring intelligent technology and thoughtful design
                  together to create a space that works beautifully around you.
                </p>
                <div className="flex flex-wrap items-center gap-gutter-md pt-gutter-sm">
                  <button
                    type="button"
                    onClick={() => openConsultation()}
                    className="inline-flex cursor-pointer items-center justify-center rounded-sm bg-primary px-gutter-lg py-3.5 font-label text-label-lg text-on-primary transition-colors duration-state-change ease-state-change hover:bg-primary-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                  >
                    Book Your Consultation
                  </button>

                  <a
                    href={CONTACT_INFO.telHref}
                    className="inline-flex items-center justify-center rounded-sm border border-border-subtle bg-surface-white px-gutter-lg py-3.5 font-label text-label-lg text-on-surface transition-colors duration-state-change ease-state-change hover:border-primary hover:text-primary-text focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                  >
                    Talk to Our Experts
                  </a>
                </div>
              </div>
            </div>
          </div>
        </section>
        </>
        )}
      </main>

      {/* 12. FOOTER */}
      <footer
        id="contact"
        className="cv-footer safe-pb border-t border-border-subtle bg-surface-white"
      >
        <div className="mx-auto max-w-[1360px] px-gutter-lg py-section-sm md:px-gutter-2xl">
          <div className="grid grid-cols-1 gap-gutter-xl border-b border-border-subtle pb-gutter-2xl md:grid-cols-12">
            {/* Brand Column */}
            <div className="flex flex-col gap-gutter-md md:col-span-4">
              <div className="flex items-center gap-3">
                <img
                  src="/assets/smartnest-logo-circle.png"
                  alt="SmartNest logo"
                  width={36}
                  height={36}
                  decoding="async"
                  className="h-9 w-9 shrink-0 rounded-full object-contain"
                />
                <span className="font-label text-label-lg uppercase tracking-widest text-on-surface">
                  SMARTNEST™
                </span>
              </div>
              <p className="max-w-xs font-body text-body-md text-on-surface-muted">
                Intelligent living. Thoughtfully connected. Designing and
                configuring customised smart environments across Hosur and
                Bengaluru.
              </p>
            </div>

            {/* Navigation */}
            <div className="flex flex-col gap-gutter-sm md:col-span-2">
              <span className="mb-gutter-xs font-label text-label-eyebrow uppercase text-primary-text">
                NAVIGATION
              </span>
              <a
                href="#hero"
                onClick={(e) => {
                  e.preventDefault();
                  navigateTo('#hero');
                }}
                className="font-body text-body-sm text-on-surface-muted transition-colors duration-state-change hover:text-primary-text"
              >
                Home
              </a>
              <a
                href="#solutions"
                onClick={(e) => {
                  e.preventDefault();
                  navigateTo('#solutions');
                }}
                className="font-body text-body-sm text-on-surface-muted transition-colors duration-state-change hover:text-primary-text"
              >
                Smart Solutions
              </a>
              <a
                href="#knx"
                onClick={(e) => {
                  e.preventDefault();
                  navigateTo('#knx');
                }}
                className="font-body text-body-sm text-on-surface-muted transition-colors duration-state-change hover:text-primary-text"
              >
                KNX Automation
              </a>
              <a
                href="#sectors"
                onClick={(e) => {
                  e.preventDefault();
                  navigateTo('#sectors');
                }}
                className="font-body text-body-sm text-on-surface-muted transition-colors duration-state-change hover:text-primary-text"
              >
                Commercial
              </a>
              <a
                href="#home-theatre"
                onClick={(e) => {
                  e.preventDefault();
                  navigateTo('#home-theatre');
                }}
                className="font-body text-body-sm text-on-surface-muted transition-colors duration-state-change hover:text-primary-text"
              >
                Home Theatre
              </a>
              <a
                href="#about"
                onClick={(e) => {
                  e.preventDefault();
                  navigateTo('#about');
                }}
                className="font-body text-body-sm text-on-surface-muted transition-colors duration-state-change hover:text-primary-text"
              >
                About Us
              </a>
              <a
                href="#contact"
                onClick={(e) => {
                  e.preventDefault();
                  navigateTo('#contact');
                }}
                className="font-body text-body-sm text-on-surface-muted transition-colors duration-state-change hover:text-primary-text"
              >
                Contact
              </a>
            </div>

            {/* Services */}
            <div className="flex flex-col gap-gutter-sm md:col-span-3">
              <span className="mb-gutter-xs font-label text-label-eyebrow uppercase text-primary-text">
                SERVICES
              </span>
              <a
                href="#solutions"
                onClick={(e) => {
                  e.preventDefault();
                  navigateTo('#solutions');
                }}
                className="font-body text-body-sm text-on-surface-muted transition-colors duration-state-change hover:text-primary-text"
              >
                Smart Home Automation
              </a>
              <a
                href="#solutions"
                onClick={(e) => {
                  e.preventDefault();
                  navigateTo('#solutions');
                }}
                className="font-body text-body-sm text-on-surface-muted transition-colors duration-state-change hover:text-primary-text"
              >
                Security Solutions
              </a>
              <a
                href="#solutions"
                onClick={(e) => {
                  e.preventDefault();
                  navigateTo('#solutions');
                }}
                className="font-body text-body-sm text-on-surface-muted transition-colors duration-state-change hover:text-primary-text"
              >
                Gate Automation
              </a>
              <a
                href="#sectors"
                onClick={(e) => {
                  e.preventDefault();
                  navigateTo('#sectors');
                }}
                className="font-body text-body-sm text-on-surface-muted transition-colors duration-state-change hover:text-primary-text"
              >
                Commercial Automation
              </a>
              <a
                href="#sectors"
                onClick={(e) => {
                  e.preventDefault();
                  navigateTo('#sectors');
                }}
                className="font-body text-body-sm text-on-surface-muted transition-colors duration-state-change hover:text-primary-text"
              >
                Hospitality Automation
              </a>
              <a
                href="#home-theatre"
                onClick={(e) => {
                  e.preventDefault();
                  navigateTo('#home-theatre');
                }}
                className="font-body text-body-sm text-on-surface-muted transition-colors duration-state-change hover:text-primary-text"
              >
                Home Theatre Automation
              </a>
            </div>

            {/* Verified Direct Contact */}
            <div className="flex flex-col gap-gutter-sm md:col-span-3">
              <span className="mb-gutter-xs font-label text-label-eyebrow uppercase text-primary-text">
                DIRECT CONTACT
              </span>
              <a
                href={CONTACT_INFO.telHref}
                className="font-body text-body-sm tabular-nums text-on-surface transition-colors duration-state-change hover:text-primary-text"
              >
                {CONTACT_INFO.phonePrimary} / {CONTACT_INFO.phoneSecondary}
              </a>
              <a
                href={`mailto:${CONTACT_INFO.email}`}
                className="font-body text-body-sm text-on-surface transition-colors duration-state-change hover:text-primary-text"
              >
                {CONTACT_INFO.email}
              </a>
              <p className="font-body text-body-sm text-on-surface-muted">
                Management: {CONTACT_INFO.management}
              </p>
              <p className="font-body text-body-sm text-on-surface-muted">
                {CONTACT_INFO.locations}
              </p>
            </div>
          </div>

          {/* Bottom Copyright & Social */}
          <div className="flex flex-col items-start justify-between gap-gutter-md pt-gutter-lg sm:flex-row sm:items-center">
            <p className="font-body text-body-sm text-on-surface-muted">
              © 2026 SmartNest™. All rights reserved. · Hosur &amp; Bengaluru,
              India
            </p>
            <div className="flex items-center gap-gutter-lg">
              <a
                href={CONTACT_INFO.website}
                target="_blank"
                rel="noopener noreferrer"
                className="font-body text-body-sm text-on-surface-muted transition-colors duration-state-change hover:text-primary-text"
              >
                Instagram
              </a>
              <a
                href={CONTACT_INFO.website}
                target="_blank"
                rel="noopener noreferrer"
                className="font-body text-body-sm text-on-surface-muted transition-colors duration-state-change hover:text-primary-text"
              >
                LinkedIn
              </a>
              <a
                href={CONTACT_INFO.whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="font-body text-body-sm text-on-surface-muted transition-colors duration-state-change hover:text-primary-text"
              >
                WhatsApp
              </a>
            </div>
          </div>
        </div>
      </footer>

      {/* Interactive Modals */}
      <DetailModal
        content={detailContent}
        onClose={() => setDetailContent(null)}
        onBookForTopic={(topic) => openConsultation(topic)}
      />

      <ConsultationModal
        isOpen={consultationOpen}
        initialSolution={consultationTopic}
        onClose={() => setConsultationOpen(false)}
      />
    </div>
  );
}
