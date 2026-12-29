import { useEffect, useState } from 'react';
import { ImageOff } from 'lucide-react';
import type { ImageOrientation } from '../types/story';

interface StoryViewportImageProps {
  src: string;
  fallbackSrc?: string;
  alt: string;
  orientation: ImageOrientation;
  heightClass?: string;
  badge?: string;
  className?: string;
  drift?: boolean;
}

export function StoryViewportImage({
  src,
  fallbackSrc,
  alt,
  orientation,
  heightClass,
  badge,
  className = '',
  drift = false,
}: StoryViewportImageProps) {
  const [activeSrc, setActiveSrc] = useState(src);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    setActiveSrc(src);
    setHasError(false);
  }, [src, fallbackSrc]);

  const handleImageError = () => {
    if (fallbackSrc && activeSrc !== fallbackSrc) {
      setActiveSrc(fallbackSrc);
      return;
    }
    setHasError(true);
  };

  const resolvedHeight =
    heightClass ??
    (orientation === 'landscape'
      ? 'h-48 sm:h-56'
      : orientation === 'portrait'
        ? 'h-60 sm:h-64'
        : 'h-56 sm:h-64');

  const filename = activeSrc.split('/').pop() || activeSrc;

  if (hasError) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`relative w-full ${resolvedHeight} overflow-hidden rounded-sm border border-[#343B32] bg-[#151914] ${className}`}
      >
        <div className="absolute inset-0 bg-[repeating-linear-gradient(-45deg,#191E18_0px,#191E18_10px,#151914_10px,#151914_20px)] opacity-80" />
        <div className="relative z-10 flex h-full w-full flex-col items-center justify-center px-5 text-center">
          <div className="mb-2 flex h-9 w-9 items-center justify-center border border-[#4E5B45] bg-[#1F251C] text-[#A2A496]">
            <ImageOff className="h-4 w-4" aria-hidden="true" />
          </div>
          <p className="font-stencil text-xs tracking-[0.14em] text-[#D69A3A]">
            OPTIC FEED PENDING
          </p>
          <p className="tabular-telemetry mt-1 max-w-full truncate text-xs text-[#D8D7C8]">
            {filename}
          </p>
          <p className="mt-1.5 max-w-xs text-xs leading-snug text-[#8C9187]">
            {alt}
          </p>
        </div>
        {badge ? (
          <div className="absolute bottom-2 left-2 z-20 border border-[#4E5B45] bg-[#0E110E]/90 px-2 py-0.5 font-stencil text-[11px] tracking-[0.1em] text-[#D8D7C8]">
            {badge}
          </div>
        ) : null}
      </div>
    );
  }

  return (
    <div
      className={`relative w-full ${resolvedHeight} overflow-hidden rounded-sm border border-[#343B32] bg-[#0E110E] ${className}`}
    >
      {/* Decorative blurred backdrop keeps full subject uncropped on portrait phones */}
      <img
        src={activeSrc}
        alt=""
        aria-hidden="true"
        referrerPolicy="no-referrer"
        className="pointer-events-none absolute inset-0 h-full w-full scale-110 object-cover blur-md brightness-[0.32]"
      />
      <img
        src={activeSrc}
        alt={alt}
        referrerPolicy="no-referrer"
        onError={handleImageError}
        className={`relative z-10 h-full w-full object-contain ${drift ? 'prologue-drift' : ''}`}
      />
      {badge ? (
        <div className="pointer-events-none absolute bottom-2 left-2 z-20 border border-[#4E5B45] bg-[#0E110E]/85 px-2 py-0.5 font-stencil text-[11px] tracking-[0.1em] text-[#D8D7C8]">
          {badge}
        </div>
      ) : null}
    </div>
  );
}
