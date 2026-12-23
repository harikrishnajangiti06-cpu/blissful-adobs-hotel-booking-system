import React, { useState } from 'react';
import { Building2 } from 'lucide-react';

interface LuxuryImageProps {
  src: string;
  alt: string;
  className?: string;
  aspectClass?: string;
  title?: string;
  priority?: boolean;
}

export const LuxuryImage: React.FC<LuxuryImageProps> = ({
  src,
  alt,
  className = '',
  aspectClass = '',
  title,
  priority = false,
}) => {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        className={`relative flex flex-col items-center justify-center bg-gradient-to-br from-[#0D1B2A] via-[#16293D] to-[#243B53] text-[#E5D5B5] ${aspectClass} ${className}`}
        role="img"
        aria-label={alt}
      >
        <Building2 className="w-8 h-8 mb-2 opacity-60 stroke-[1.25]" />
        <span className="font-display text-lg tracking-wide text-[#F8F6F1]/90 px-4 text-center">
          {title || alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={priority ? 'eager' : 'lazy'}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`object-cover ${aspectClass} ${className}`}
    />
  );
};
