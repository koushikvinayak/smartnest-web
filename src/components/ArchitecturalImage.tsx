import React, { useState } from 'react';

interface ArchitecturalImageProps {
  src: string;
  alt: string;
  className?: string;
  id?: string;
  style?: React.CSSProperties;
  loading?: 'eager' | 'lazy';
  fetchPriority?: 'high' | 'low' | 'auto';
}

export const ArchitecturalImage: React.FC<ArchitecturalImageProps> = ({
  src,
  alt,
  className = '',
  id,
  style,
  loading = 'lazy',
  fetchPriority,
}) => {
  const [hasError, setHasError] = useState(false);

  if (hasError) {
    return (
      <div
        id={id}
        style={style}
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-primary-tint via-warm-sand to-surface-sage p-6 text-center ${className}`}
      >
        <svg
          width="36"
          height="36"
          viewBox="0 0 28 28"
          fill="none"
          aria-hidden="true"
          className="mb-3 text-primary-text opacity-70"
        >
          <rect
            x="1.5"
            y="1.5"
            width="25"
            height="25"
            rx="2"
            stroke="currentColor"
            strokeWidth="1.25"
          />
          <path
            d="M8 19V11.5L14 7L20 11.5V19"
            stroke="currentColor"
            strokeWidth="1.25"
            strokeLinecap="square"
          />
          <circle cx="14" cy="14.5" r="2" fill="currentColor" />
        </svg>
        <span className="max-w-xs font-label text-body-sm text-on-surface-muted">
          {alt}
        </span>
      </div>
    );
  }

  return (
    <img
      id={id}
      src={src}
      alt={alt}
      loading={loading}
      fetchPriority={fetchPriority}
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      style={style}
      className={className}
    />
  );
};
