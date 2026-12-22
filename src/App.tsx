import { useEffect, useRef, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { AboutPage } from './components/AboutPage';
import { ArchitecturalImage } from './components/ArchitecturalImage';
import { ConsultationModal } from './components/ConsultationModal';
import { DetailModal, DetailModalContent } from './components/DetailModal';
import { Header } from './components/Header';
import { PartnerDetailPage } from './components/PartnerDetailPage';
import { SectorArtwork } from './components/SectorArtwork';
import { SolutionModelPage } from './components/SolutionModelPage';
import { TestimonialCarousel } from './components/TestimonialCarousel';
import {
  BRAND_IMAGES,
  CONTACT_INFO,
  CREDENTIALS,
  KNX_FEATURES,
  PARTNERS,
  SECTORS,
  SOLUTIONS,
} from './data/smartnestData';

const SECTION_IDS = [
  'hero',
  'solutions',
  'knx',
  'sectors',
  'partners',
  'reviews',
  'contact',
];

type AppRoute =
  | { page: 'home'; section?: string }
  | { page: 'about' }
  | { page: 'partner'; slug: string }
  | { page: 'solution'; slug: string };

function parseHash(rawHash: string): AppRoute {
  const hash = rawHash.replace(/^#/, '').trim();
  if (!hash) return { page: 'home' };
  if (hash === 'about') return { page: 'about' };
  if (hash.startsWith('partners/')) {
    const slug = hash.slice('partners/'.length).toLowerCase();
    if (slug) return { page: 'partner', slug };
    return { page: 'home', section: 'partners' };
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
  const [heroParallaxY, setHeroParallaxY] = useState(0);
  const mainRef = useRef<HTMLElement>(null);

  const routeKey =
    route.page === 'home'
      ? 'home'
      : route.page === 'about'
      ? 'about'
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
      } else if (next.page === 'partner') {
        setActiveSection('');
        window.scrollTo({ top: 0, behavior: 'auto' });
      } else if (next.page === 'solution') {
        setActiveSection('solutions');
        window.scrollTo({ top: 0, behavior: 'auto' });
      } else if (next.section) {
        setActiveSection(next.section);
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
      window.requestAnimationFrame(() => {
        const el = document.getElementById(route.section!);
        if (el) el.scrollIntoView({ behavior: 'auto' });
      });
    } else if (route.page === 'about') {
      setActiveSection('about');
    } else if (route.page === 'solution') {
      setActiveSection('solutions');
    } else if (route.page === 'partner') {
      setActiveSection('');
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

  // Subtle hero parallax (respecting prefers-reduced-motion)
  useEffect(() => {
    const prefersReduced =
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const handleScroll = () => {
      const y = Math.min(window.scrollY, 600);
      setHeroParallaxY(y * 0.04);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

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
            setActiveSection(visible[0].target.id);
          }
        },
        {
          rootMargin: '-25% 0px -55% 0px',
          threshold: [0.1, 0.25, 0.5],
        }
      );

      SECTION_IDS.forEach((id) => {
        const el = document.getElementById(id);
        if (el) navObserver?.observe(el);
      });
    }

    const revealElements = Array.from(
      document.querySelectorAll('.reveal-item')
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
      { threshold: 0.05, rootMargin: '0px 0px -20px 0px' }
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
  const routePartner =
    route.page === 'partner'
      ? PARTNERS.find((p) => p.slug === route.slug)
      : undefined;
  const routeSolution =
    route.page === 'solution'
      ? SOLUTIONS.find((s) => s.routeSlug === route.slug)
      : undefined;

  return (
    <div className="min-h-screen overflow-x-hidden bg-surface font-body text-on-surface antialiased selection:bg-primary-tint selection:text-on-surface">
      {/* Minimal Ivory Initial Loading Curtain */}
      <div
        aria-hidden="true"
        className="intro-curtain pointer-events-none fixed inset-0 z-[100] flex flex-col items-center justify-center gap-gutter-sm bg-surface"
      >
        <span className="font-label text-label-lg uppercase tracking-widest text-on-surface">
          SMARTNEST™
        </span>
        <span className="h-px w-10 bg-primary" />
      </div>

      {/* Sticky Architectural Header */}
      <Header
        activeSection={activeSection}
        onBookConsultation={() => openConsultation()}
        onNavigate={navigateTo}
      />

      <main ref={mainRef}>
        {route.page === 'about' ? (
          <AboutPage onBackHome={() => navigateTo('#hero')} />
        ) : route.page === 'partner' && routePartner ? (
          <PartnerDetailPage
            partner={routePartner}
            onBackToPartners={() => navigateTo('#partners')}
            onEnquire={(brandName) => openConsultation(brandName)}
          />
        ) : route.page === 'solution' && routeSolution ? (
          <SolutionModelPage
            solution={routeSolution}
            onBackToSolutions={() => navigateTo('#solutions')}
          />
        ) : route.page === 'partner' || route.page === 'solution' ? (
          <section className="min-h-[60vh] bg-surface py-section-sm md:py-section-md">
            <div className="mx-auto max-w-[1360px] px-gutter-lg md:px-gutter-2xl">
              <div className="rounded-sm border border-border-subtle bg-surface-white p-gutter-xl md:p-gutter-2xl">
                <h1 className="font-display text-display-lg-mobile text-on-surface md:text-display-lg">
                  Content coming soon
                </h1>
                <button
                  type="button"
                  onClick={() => navigateTo('#hero')}
                  className="mt-gutter-lg inline-flex cursor-pointer items-center justify-center rounded-sm bg-primary px-gutter-lg py-3 font-label text-label-lg text-on-primary transition-colors hover:bg-primary-hover"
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
          <div className="mx-auto flex min-h-[84vh] max-w-[1360px] items-center px-gutter-lg py-gutter-xl md:px-gutter-2xl lg:py-gutter-2xl">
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
                <div className="flex flex-wrap items-center gap-gutter-md pt-gutter-sm">
                  <a
                    href="#solutions"
                    className="intro-cta-1 inline-flex items-center justify-center rounded-sm bg-primary px-gutter-lg py-3.5 font-label text-label-lg text-on-primary transition-colors duration-state-change ease-state-change hover:bg-primary-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                  >
                    Explore Our Solutions
                  </a>

                  <button
                    type="button"
                    onClick={() => openConsultation()}
                    className="intro-cta-2 inline-flex cursor-pointer items-center justify-center rounded-sm border border-border-subtle bg-surface-white px-gutter-lg py-3.5 font-label text-label-lg text-on-surface transition-colors duration-state-change ease-state-change hover:border-primary hover:text-primary-text focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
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
                    style={
                      heroParallaxY > 0
                        ? {
                            transform: `translateY(${heroParallaxY.toFixed(1)}px) scale(1.03)`,
                          }
                        : undefined
                    }
                    className="intro-hero-image h-full w-full object-cover object-right will-change-transform"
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

        {/* 6. SMART SOLUTIONS SECTION */}
        <section
          id="solutions"
          className="reveal-item bg-surface py-section-sm md:py-section-md"
        >
          <div className="mx-auto max-w-[1360px] px-gutter-lg md:px-gutter-2xl">
            {/* Section Header */}
            <div className="mb-gutter-2xl grid grid-cols-1 items-end gap-gutter-lg lg:grid-cols-12">
              <div className="flex flex-col gap-gutter-md lg:col-span-7">
                <span className="font-label text-label-eyebrow uppercase text-primary-text">
                  INTELLIGENT SOLUTIONS
                </span>
                <h2 className="text-balance font-display text-display-lg-mobile text-on-surface md:text-display-lg">
                  Technology designed around the way you live.
                </h2>
              </div>
              <div className="lg:col-span-5">
                <p className="text-pretty font-body text-body-lg text-on-surface-muted">
                  Every space is different. We bring lighting, climate, security
                  and connected systems together to create environments that
                  understand your needs.
                </p>
              </div>
            </div>

            {/* Asymmetric Editorial Image Grid */}
            <div className="grid grid-cols-1 items-stretch gap-gutter-xl md:grid-cols-12">
              {SOLUTIONS.map((solution) => (
                <article
                  key={solution.id}
                  className={`${solution.colSpanClass} group flex flex-col overflow-hidden rounded-sm border border-border-subtle bg-surface-white transition-colors duration-state-change hover:border-primary/60`}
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

        {/* 7. KNX FEATURE SECTION */}
        <section
          id="knx"
          className="reveal-item border-y border-border-subtle bg-surface-white py-section-sm md:py-section-md"
        >
          <div className="mx-auto max-w-[1360px] px-gutter-lg md:px-gutter-2xl">
            <div className="grid grid-cols-1 items-center gap-gutter-xl lg:grid-cols-12 lg:gap-gutter-2xl">
              {/* Architectural Photo */}
              <div className="lg:col-span-6">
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
                <div className="flex flex-col gap-gutter-sm border-l border-secondary pl-gutter-lg">
                  <span className="font-label text-label-eyebrow uppercase text-primary-text">
                    THE GLOBAL STANDARD FOR INTELLIGENT BUILDINGS
                  </span>
                  <h2 className="text-balance font-display text-display-lg-mobile text-on-surface md:text-display-lg">
                    A smarter way to experience architecture.
                  </h2>
                </div>

                <p className="text-pretty font-body text-body-lg text-on-surface-muted">
                  Powered by the KNX open standard, SmartNest brings together
                  lighting, climate, shading, security and energy management into
                  one intelligent environment.
                </p>

                {/* Feature List */}
                <ul className="divide-y divide-border-subtle border-y border-border-subtle">
                  {KNX_FEATURES.map((feature) => (
                    <li
                      key={feature}
                      className="flex items-center gap-gutter-md py-3"
                    >
                      <span
                        className="h-1 w-1 shrink-0 rounded-full bg-primary"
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

                <div className="pt-gutter-xs">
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
          </div>
        </section>

        {/* 8. COMMERCIAL AND HOSPITALITY SOLUTIONS */}
        <section
          id="sectors"
          className="reveal-item bg-surface py-section-sm md:py-section-md"
        >
          <div className="mx-auto max-w-[1360px] px-gutter-lg md:px-gutter-2xl">
            <div className="mb-gutter-2xl flex max-w-2xl flex-col gap-gutter-sm">
              <span className="font-label text-label-eyebrow uppercase text-primary-text">
                BEYOND RESIDENTIAL
              </span>
              <h2 className="text-balance font-display text-display-lg-mobile text-on-surface md:text-display-lg">
                Intelligent spaces. Limitless possibilities.
              </h2>
            </div>

            <div className="grid grid-cols-1 items-stretch gap-gutter-xl md:grid-cols-3">
              {SECTORS.map((sector) => (
                <article
                  key={sector.id}
                  className="group flex flex-col overflow-hidden rounded-sm border border-border-subtle bg-surface-white transition-colors duration-state-change hover:border-primary/60"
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
              ))}
            </div>
          </div>
        </section>

        {/* 9. TECHNOLOGY PARTNERS */}
        <section
          id="partners"
          aria-label="Technology partners"
          className="reveal-item border-t border-border-subtle bg-surface-white py-section-sm"
        >
          <div className="mx-auto max-w-[1360px] px-gutter-lg md:px-gutter-2xl">
            <div className="mx-auto mb-gutter-xl max-w-xl text-center">
              <span className="mb-gutter-xs block font-label text-label-eyebrow uppercase text-primary-text">
                11 CERTIFIED ECOSYSTEMS
              </span>
              <h2 className="font-headline text-headline-lg-mobile text-on-surface md:text-headline-lg">
                Connected through trusted innovation.
              </h2>
            </div>

            <div className="grid grid-cols-2 gap-px border border-border-subtle bg-border-subtle sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
              {PARTNERS.map((partner, idx) => {
                const isSelected = activePartnerIndex === idx;
                return (
                  <button
                    key={partner.name}
                    type="button"
                    onMouseEnter={() => setActivePartnerIndex(idx)}
                    onFocus={() => setActivePartnerIndex(idx)}
                    onClick={() => navigateTo(`#partners/${partner.slug}`)}
                    className={`flex cursor-pointer items-center justify-center px-gutter-md py-gutter-lg transition-colors duration-state-change focus-visible:outline focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-primary ${
                      partner.colSpanClass ?? ''
                    } ${
                      isSelected
                        ? 'bg-primary-tint'
                        : 'bg-surface-white hover:bg-surface'
                    }`}
                  >
                    <span
                      className={`text-center font-label text-label-lg tracking-widest ${
                        partner.highlight
                          ? 'text-primary-text'
                          : 'text-on-surface'
                      }`}
                    >
                      {partner.name}
                    </span>
                  </button>
                );
              })}
            </div>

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

        {/* 10. CLIENT REVIEWS */}
        <section
          id="reviews"
          className="reveal-item border-y border-border-subtle bg-surface-sage py-section-sm md:py-section-md"
        >
          <div className="mx-auto max-w-[1360px] px-gutter-lg md:px-gutter-2xl">
            <TestimonialCarousel />
          </div>
        </section>

        {/* 11. FINAL CTA SECTION */}
        <section
          id="consultation"
          className="reveal-item bg-surface py-section-sm md:py-section-md"
        >
          <div className="mx-auto max-w-[1360px] px-gutter-lg md:px-gutter-2xl">
            <div className="grid grid-cols-1 overflow-hidden rounded-sm border border-border-subtle bg-surface-white lg:grid-cols-12">
              {/* Bright Villa Architectural Image */}
              <div className="aspect-[16/10] overflow-hidden bg-warm-sand lg:col-span-7 lg:aspect-auto">
                <ArchitecturalImage
                  src={BRAND_IMAGES.ctaVilla}
                  alt="Bright modern white concrete and glass luxury villa with manicured lawn"
                  className="h-full w-full object-cover transition-transform duration-image-hover ease-image-hover hover:scale-[1.02]"
                />
              </div>

              {/* Clean White Editorial CTA Panel */}
              <div className="flex flex-col justify-center gap-gutter-lg bg-surface-white p-gutter-xl md:p-gutter-2xl lg:col-span-5">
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
        className="border-t border-border-subtle bg-surface-white"
      >
        <div className="mx-auto max-w-[1360px] px-gutter-lg py-section-sm md:px-gutter-2xl">
          <div className="grid grid-cols-1 gap-gutter-xl border-b border-border-subtle pb-gutter-2xl md:grid-cols-12">
            {/* Brand Column */}
            <div className="flex flex-col gap-gutter-md md:col-span-4">
              <span className="font-label text-label-lg uppercase tracking-widest text-on-surface">
                SMARTNEST™
              </span>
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
