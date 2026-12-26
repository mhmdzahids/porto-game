import { useState } from 'react';
import { Layers } from 'lucide-react';

interface SafeImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
  decorative?: boolean;
}

export function SafeImage({
  src,
  alt,
  className = '',
  fallbackTitle,
  decorative = false,
}: SafeImageProps) {
  const [hasError, setHasError] = useState(false);

  if (hasError) {
    if (decorative) {
      return <div className={`bg-[#1F1F1F] ${className}`} aria-hidden="true" />;
    }
    return (
      <div
        className={`flex flex-col items-center justify-center gap-3 bg-gradient-to-br from-[#232323] via-[#1B1B1B] to-[#171717] text-[#A3A3A3] p-6 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <Layers className="w-6 h-6 text-[#737373]" aria-hidden="true" />
        {fallbackTitle && (
          <span className="text-sm font-medium text-[#D4D4D4]">{fallbackTitle}</span>
        )}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={decorative ? '' : alt}
      aria-hidden={decorative || undefined}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
    />
  );
}
