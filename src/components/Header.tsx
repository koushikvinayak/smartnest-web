import React, { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';

interface HeaderProps {
  activeSection: string;
  onBookConsultation: () => void;
  onNavigate?: (hash: string) => void;
  hideLogo?: boolean;
}

const BRAND_LOGO_SRC = '/assets/smartnest-logo-circle.png';

const NAV_LINKS = [
  { id: 'hero', label: 'Home', href: '#hero' },
  { id: 'knx', label: 'KNX Automation', href: '#knx' },
  { id: 'solutions', label: 'Smart Solutions', href: '#solutions' },
  { id: 'home-theatre', label: 'Home Theatre', href: '#home-theatre' },
  { id: 'about', label: 'About Us', href: '#about' },
];

export const Header: React.FC<HeaderProps> = ({
  activeSection,
  onBookConsultation,
  onNavigate,
  hideLogo = false,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 12);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    setMobileOpen(false);
    if (onNavigate) {
      e.preventDefault();
      onNavigate(href);
    }
  };

  return (
    <header
      id="site-header"
      className={`intro-header sticky top-0 z-50 border-b bg-surface-white/98 transition-colors duration-state-change ease-state-change ${
        scrolled ? 'border-secondary/60' : 'border-border-subtle'
      }`}
    >
      <div className="mx-auto flex h-20 max-w-[1360px] items-center justify-between gap-gutter-lg px-gutter-lg md:px-gutter-2xl">
        {/* Left: Brand Wordmark */}
        <a
          href="#hero"
          onClick={(e) => handleLinkClick(e, '#hero')}
          className="flex shrink-0 items-center gap-3 rounded-xs text-on-surface focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"
        >
          <img
            id="header-brand-logo"
            src={BRAND_LOGO_SRC}
            alt="SmartNest logo"
            width={40}
            height={40}
            decoding="async"
            className="h-10 w-10 shrink-0 rounded-full object-contain transition-opacity duration-200"
            style={{ opacity: hideLogo ? 0 : 1 }}
          />
          <span className="whitespace-nowrap font-label text-label-lg uppercase tracking-widest text-on-surface">
            SMARTNEST™
          </span>
        </a>

        {/* Centre: Primary Navigation */}
        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-gutter-xl lg:flex"
        >
          {NAV_LINKS.map((link) => {
            const isActive = activeSection === link.id;
            return (
              <a
                key={link.id}
                href={link.href}
                onClick={(e) => handleLinkClick(e, link.href)}
                className={`shrink-0 whitespace-nowrap pb-0.5 font-label text-label-lg transition-colors duration-state-change ${
                  isActive
                    ? 'border-b border-primary text-primary-text'
                    : 'border-b border-transparent text-on-surface-muted hover:text-primary-text'
                }`}
              >
                {link.label}
              </a>
            );
          })}
        </nav>

        {/* Right: Contact & Book Consultation CTA */}
        <div className="hidden shrink-0 items-center gap-gutter-lg lg:flex">
          <a
            href="#contact"
            onClick={(e) => handleLinkClick(e, '#contact')}
            className={`shrink-0 whitespace-nowrap font-label text-label-lg transition-colors duration-state-change ${
              activeSection === 'contact'
                ? 'text-primary-text'
                : 'text-on-surface hover:text-primary-text'
            }`}
          >
            Contact
          </a>
          <button
            type="button"
            onClick={onBookConsultation}
            className="inline-flex shrink-0 cursor-pointer items-center justify-center whitespace-nowrap rounded-sm bg-primary px-gutter-lg py-3 font-label text-label-lg text-on-primary transition-colors duration-state-change ease-state-change hover:bg-primary-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            Book Consultation
          </button>
        </div>

        {/* Mobile Menu Trigger */}
        <button
          type="button"
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={mobileOpen}
          aria-controls="mobile-menu"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-sm border border-border-subtle text-on-surface transition-colors duration-state-change hover:border-primary hover:text-primary-text lg:hidden"
        >
          {mobileOpen ? (
            <X className="h-5 w-5" aria-hidden="true" />
          ) : (
            <Menu className="h-5 w-5" aria-hidden="true" />
          )}
        </button>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div
          id="mobile-menu"
          className="border-t border-border-subtle bg-surface-white px-gutter-lg py-gutter-lg lg:hidden"
        >
          <nav
            aria-label="Mobile navigation"
            className="flex flex-col gap-gutter-md"
          >
            {NAV_LINKS.map((link) => (
              <a
                key={link.id}
                href={link.href}
                onClick={(e) => handleLinkClick(e, link.href)}
                className={`border-b border-border-subtle py-2 font-label text-label-lg ${
                  activeSection === link.id
                    ? 'text-primary-text'
                    : 'text-on-surface'
                }`}
              >
                {link.label}
              </a>
            ))}
            <a
              href="#contact"
              onClick={(e) => handleLinkClick(e, '#contact')}
              className="border-b border-border-subtle py-2 font-label text-label-lg text-on-surface"
            >
              Contact
            </a>
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onBookConsultation();
              }}
              className="mt-gutter-sm inline-flex cursor-pointer items-center justify-center rounded-sm bg-primary px-gutter-lg py-3 font-label text-label-lg text-on-primary transition-colors duration-state-change hover:bg-primary-hover"
            >
              Book Consultation
            </button>
          </nav>
        </div>
      )}
    </header>
  );
};
