import React, { useEffect, useState } from 'react';
import { Check, Mail, MessageSquare, Phone, X } from 'lucide-react';
import { CONSULTATION_SOLUTIONS, CONTACT_INFO } from '../data/smartnestData';

interface ConsultationModalProps {
  isOpen: boolean;
  initialSolution?: string;
  onClose: () => void;
}

interface FormState {
  name: string;
  phone: string;
  email: string;
  propertyType: string;
  location: string;
  solutions: string[];
  notes: string;
}

interface FormErrors {
  name?: string;
  phone?: string;
  email?: string;
}

const PROPERTY_TYPES = [
  'Residential Villa',
  'Duplex / Apartment',
  'Commercial Office',
  'Hotel / Hospitality',
  'Healthcare Facility',
];

export const ConsultationModal: React.FC<ConsultationModalProps> = ({
  isOpen,
  initialSolution,
  onClose,
}) => {
  const [form, setForm] = useState<FormState>({
    name: '',
    phone: '',
    email: '',
    propertyType: 'Residential Villa',
    location: 'Hosur',
    solutions: [],
    notes: '',
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setSubmitted(false);
      setErrors({});
      if (initialSolution) {
        setForm((prev) => ({
          ...prev,
          solutions: prev.solutions.includes(initialSolution)
            ? prev.solutions
            : [initialSolution],
        }));
      }
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen, initialSolution]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const toggleSolution = (solution: string) => {
    setForm((prev) => ({
      ...prev,
      solutions: prev.solutions.includes(solution)
        ? prev.solutions.filter((item) => item !== solution)
        : [...prev.solutions, solution],
    }));
  };

  const validate = (): boolean => {
    const nextErrors: FormErrors = {};
    if (!form.name.trim()) {
      nextErrors.name = 'Please enter your full name.';
    }
    const cleanPhone = form.phone.replace(/[\s\-+()]/g, '');
    if (!cleanPhone || cleanPhone.length < 8) {
      nextErrors.phone = 'Please enter a valid contact number.';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      nextErrors.email = 'Please enter a valid email address.';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setSubmitted(true);
  };

  const summaryText = [
    `SmartNest™ Consultation Request`,
    `Name: ${form.name}`,
    `Phone: ${form.phone}`,
    `Email: ${form.email}`,
    `Project Type: ${form.propertyType}`,
    `Location: ${form.location}`,
    `Solutions: ${form.solutions.length > 0 ? form.solutions.join(', ') : 'General Consultation'}`,
    form.notes.trim() ? `Notes: ${form.notes.trim()}` : '',
  ]
    .filter(Boolean)
    .join('\n');

  const mailtoHref = `mailto:${CONTACT_INFO.email}?subject=${encodeURIComponent(
    `SmartNest Consultation Request — ${form.name}`
  )}&body=${encodeURIComponent(summaryText)}`;

  const whatsappHref = `${CONTACT_INFO.whatsappHref}?text=${encodeURIComponent(
    summaryText
  )}`;

  return (
    <div
      className="modal-backdrop fixed inset-0 z-[110] flex items-center justify-center bg-on-surface/50 p-gutter-md backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="consultation-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-panel safe-pb relative max-h-[90dvh] w-full max-w-2xl overflow-y-auto rounded-sm border border-border-subtle bg-surface-white">
        {/* Header */}
        <div className="sticky top-0 z-10 flex items-start justify-between gap-gutter-md border-b border-border-subtle bg-surface-white px-gutter-lg py-gutter-md sm:py-gutter-lg md:px-gutter-xl">
          <div className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-eyebrow uppercase text-primary-text">
              PRIVATE CONSULTATION
            </span>
            <h2
              id="consultation-modal-title"
              className="font-display text-headline-lg-mobile text-on-surface md:text-headline-lg"
            >
              Plan your intelligent space.
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close consultation modal"
            className="inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-sm border border-border-subtle text-on-surface-muted transition-colors hover:border-primary hover:text-on-surface"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="p-gutter-lg md:p-gutter-xl">
          {submitted ? (
            <div className="flex flex-col gap-gutter-lg py-gutter-sm">
              <div className="flex items-start gap-gutter-md border-b border-border-subtle pb-gutter-lg">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary-tint text-primary-text">
                  <Check className="h-5 w-5" aria-hidden="true" />
                </div>
                <div className="flex flex-col gap-gutter-xs">
                  <h3 className="font-headline text-headline-md text-on-surface">
                    Consultation brief prepared for {form.name}
                  </h3>
                  <p className="font-body text-body-md text-on-surface-muted">
                    Send your details directly to our engineering team via WhatsApp
                    or email to confirm a site visit or studio briefing with{' '}
                    {CONTACT_INFO.management}.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-gutter-sm rounded-sm border border-border-subtle bg-surface p-gutter-lg text-body-sm">
                <div className="flex justify-between gap-4 border-b border-border-subtle pb-2">
                  <span className="text-on-surface-muted">Project Type</span>
                  <span className="font-medium text-on-surface">
                    {form.propertyType}
                  </span>
                </div>
                <div className="flex justify-between gap-4 border-b border-border-subtle pb-2">
                  <span className="text-on-surface-muted">Location</span>
                  <span className="font-medium text-on-surface">
                    {form.location}
                  </span>
                </div>
                <div className="flex justify-between gap-4 border-b border-border-subtle pb-2">
                  <span className="text-on-surface-muted">Contact</span>
                  <span className="font-medium tabular-nums text-on-surface">
                    {form.phone}
                  </span>
                </div>
                <div className="flex justify-between gap-4">
                  <span className="text-on-surface-muted">Focus Areas</span>
                  <span className="text-right font-medium text-on-surface">
                    {form.solutions.length > 0
                      ? form.solutions.join(', ')
                      : 'General Consultation'}
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-gutter-md">
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-sm bg-primary px-gutter-lg py-3.5 font-label text-label-lg text-on-primary transition-colors hover:bg-primary-hover"
                >
                  <MessageSquare className="h-4 w-4" aria-hidden="true" />
                  Send via WhatsApp
                </a>
                <a
                  href={mailtoHref}
                  className="inline-flex items-center justify-center gap-2 rounded-sm border border-border-subtle bg-surface-white px-gutter-lg py-3.5 font-label text-label-lg text-on-surface transition-colors hover:border-primary hover:text-primary-text"
                >
                  <Mail className="h-4 w-4" aria-hidden="true" />
                  Send via Email
                </a>
                <button
                  type="button"
                  onClick={() => setSubmitted(false)}
                  className="ml-auto cursor-pointer font-label text-body-sm text-on-surface-muted underline-offset-4 hover:text-on-surface hover:underline"
                >
                  Edit details
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-gutter-lg">
              <div className="grid grid-cols-1 gap-gutter-md sm:grid-cols-2">
                <div className="flex flex-col gap-gutter-xs">
                  <label
                    htmlFor="consult-name"
                    className="font-label text-body-sm font-medium text-on-surface"
                  >
                    Full Name <span className="text-error">*</span>
                  </label>
                  <input
                    id="consult-name"
                    type="text"
                    value={form.name}
                    onChange={(e) => {
                      setForm((prev) => ({ ...prev, name: e.target.value }));
                      if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
                    }}
                    placeholder="e.g. Karthik Sundaram"
                    className="rounded-sm border border-border-subtle bg-surface px-3.5 py-2.5 font-body text-body-md text-on-surface transition-colors placeholder:text-secondary focus:border-primary focus:bg-surface-white focus:outline-none"
                  />
                  {errors.name && (
                    <span className="font-body text-body-sm text-error">
                      {errors.name}
                    </span>
                  )}
                </div>

                <div className="flex flex-col gap-gutter-xs">
                  <label
                    htmlFor="consult-phone"
                    className="font-label text-body-sm font-medium text-on-surface"
                  >
                    Phone Number <span className="text-error">*</span>
                  </label>
                  <input
                    id="consult-phone"
                    type="tel"
                    value={form.phone}
                    onChange={(e) => {
                      setForm((prev) => ({ ...prev, phone: e.target.value }));
                      if (errors.phone) setErrors((prev) => ({ ...prev, phone: undefined }));
                    }}
                    placeholder="+91 98765 43210"
                    className="rounded-sm border border-border-subtle bg-surface px-3.5 py-2.5 font-body text-body-md tabular-nums text-on-surface transition-colors placeholder:text-secondary focus:border-primary focus:bg-surface-white focus:outline-none"
                  />
                  {errors.phone && (
                    <span className="font-body text-body-sm text-error">
                      {errors.phone}
                    </span>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-gutter-md sm:grid-cols-2">
                <div className="flex flex-col gap-gutter-xs">
                  <label
                    htmlFor="consult-email"
                    className="font-label text-body-sm font-medium text-on-surface"
                  >
                    Email Address <span className="text-error">*</span>
                  </label>
                  <input
                    id="consult-email"
                    type="email"
                    value={form.email}
                    onChange={(e) => {
                      setForm((prev) => ({ ...prev, email: e.target.value }));
                      if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }));
                    }}
                    placeholder="name@example.com"
                    className="rounded-sm border border-border-subtle bg-surface px-3.5 py-2.5 font-body text-body-md text-on-surface transition-colors placeholder:text-secondary focus:border-primary focus:bg-surface-white focus:outline-none"
                  />
                  {errors.email && (
                    <span className="font-body text-body-sm text-error">
                      {errors.email}
                    </span>
                  )}
                </div>

                <div className="flex flex-col gap-gutter-xs">
                  <label
                    htmlFor="consult-location"
                    className="font-label text-body-sm font-medium text-on-surface"
                  >
                    Project Location
                  </label>
                  <select
                    id="consult-location"
                    value={form.location}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, location: e.target.value }))
                    }
                    className="rounded-sm border border-border-subtle bg-surface px-3.5 py-2.5 font-body text-body-md text-on-surface transition-colors focus:border-primary focus:bg-surface-white focus:outline-none"
                  >
                    <option value="Hosur">Hosur</option>
                    <option value="Bengaluru">Bengaluru</option>
                    <option value="Tamil Nadu / Karnataka (Other)">
                      Tamil Nadu / Karnataka (Other)
                    </option>
                  </select>
                </div>
              </div>

              <div className="flex flex-col gap-gutter-xs">
                <label
                  htmlFor="consult-type"
                  className="font-label text-body-sm font-medium text-on-surface"
                >
                  Property Type
                </label>
                <select
                  id="consult-type"
                  value={form.propertyType}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      propertyType: e.target.value,
                    }))
                  }
                  className="rounded-sm border border-border-subtle bg-surface px-3.5 py-2.5 font-body text-body-md text-on-surface transition-colors focus:border-primary focus:bg-surface-white focus:outline-none"
                >
                  {PROPERTY_TYPES.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex flex-col gap-gutter-sm">
                <span className="font-label text-body-sm font-medium text-on-surface">
                  Solutions of Interest
                </span>
                <div className="flex flex-wrap gap-2">
                  {CONSULTATION_SOLUTIONS.map((solution) => {
                    const selected = form.solutions.includes(solution);
                    return (
                      <button
                        key={solution}
                        type="button"
                        onClick={() => toggleSolution(solution)}
                        className={`min-h-[40px] cursor-pointer rounded-sm border px-3 py-2 font-label text-body-sm transition-colors duration-state-change ${
                          selected
                            ? 'border-primary bg-primary-tint text-on-surface'
                            : 'border-border-subtle bg-surface-white text-on-surface-muted hover:border-secondary hover:text-on-surface'
                        }`}
                      >
                        {solution}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex flex-col gap-gutter-xs">
                <label
                  htmlFor="consult-notes"
                  className="font-label text-body-sm font-medium text-on-surface"
                >
                  Project Stage & Notes (Optional)
                </label>
                <textarea
                  id="consult-notes"
                  rows={3}
                  value={form.notes}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, notes: e.target.value }))
                  }
                  placeholder="Share construction stage, floor count, or specific requirements..."
                  className="rounded-sm border border-border-subtle bg-surface px-3.5 py-2.5 font-body text-body-md text-on-surface transition-colors placeholder:text-secondary focus:border-primary focus:bg-surface-white focus:outline-none"
                />
              </div>

              <div className="flex flex-col justify-between gap-gutter-md border-t border-border-subtle pt-gutter-lg sm:flex-row sm:items-center">
                <a
                  href={CONTACT_INFO.telHref}
                  className="inline-flex items-center gap-2 font-body text-body-sm tabular-nums text-on-surface-muted transition-colors hover:text-primary-text"
                >
                  <Phone className="h-4 w-4 text-primary-text" aria-hidden="true" />
                  {CONTACT_INFO.phonePrimary}
                </a>
                <div className="flex flex-col-reverse gap-gutter-sm sm:flex-row sm:items-center">
                  <button
                    type="button"
                    onClick={onClose}
                    className="w-full cursor-pointer rounded-sm border border-border-subtle px-gutter-md py-3 font-label text-label-lg text-on-surface-muted transition-colors hover:border-secondary hover:text-on-surface sm:w-auto"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="w-full cursor-pointer rounded-sm bg-primary px-gutter-lg py-3 font-label text-label-lg text-on-primary transition-colors hover:bg-primary-hover sm:w-auto"
                  >
                    Prepare Consultation Request
                  </button>
                </div>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
