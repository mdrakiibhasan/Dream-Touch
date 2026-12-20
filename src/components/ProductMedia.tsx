import React, { useState } from 'react';
import { ArtisanIllustration } from './ArtisanIllustration';

interface ProductMediaProps {
  name: string;
  image?: string;
  illustration?: 'organizer' | 'bag';
  className?: string;
}

/**
 * Resilient product media container implementing the zero-broken-image policy.
 */
export const ProductMedia: React.FC<ProductMediaProps> = ({
  name,
  image,
  illustration,
  className = '',
}) => {
  const [failed, setFailed] = useState(false);

  if (illustration && !image) {
    return (
      <div className={`relative w-full h-full overflow-hidden ${className}`}>
        <ArtisanIllustration variant={illustration} title={name} />
      </div>
    );
  }

  if (!image || failed) {
    return (
      <div
        className={`woven-backdrop relative w-full h-full flex flex-col items-center justify-center p-6 text-center ${className}`}
        role="img"
        aria-label={name}
      >
        <svg
          width="40"
          height="40"
          viewBox="0 0 40 40"
          fill="none"
          className="text-brand mb-2"
          aria-hidden="true"
        >
          <path d="M20 4L32 20L20 36L8 20L20 4Z" stroke="currentColor" strokeWidth="1.4" />
          <path d="M20 11L27 20L20 29L13 20L20 11Z" stroke="currentColor" strokeWidth="1.2" opacity="0.6" />
        </svg>
        <span className="font-serif text-lg text-charcoal">{name}</span>
      </div>
    );
  }

  return (
    <img
      src={image}
      alt={name}
      loading="lazy"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`w-full h-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03] ${className}`}
    />
  );
};
