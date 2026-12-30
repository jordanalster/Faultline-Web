import { useEffect, useState } from 'react';

interface CrewPortraitProps {
  src?: string | null;
  fallbackSrc?: string | null;
  alt: string;
  callsign: string;
  sizeClass?: string;
  muted?: boolean;
  className?: string;
}

export function CrewPortrait({
  src,
  fallbackSrc,
  alt,
  callsign,
  sizeClass = 'h-[72px] w-[72px]',
  muted = false,
  className = '',
}: CrewPortraitProps) {
  const [stage, setStage] = useState<'primary' | 'fallback' | 'none'>('primary');

  useEffect(() => {
    setStage('primary');
  }, [src, fallbackSrc]);

  const activeSrc =
    stage === 'primary'
      ? src || fallbackSrc || null
      : stage === 'fallback'
        ? fallbackSrc || null
        : null;

  if (!activeSrc) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`relative flex shrink-0 flex-col items-center justify-center overflow-hidden rounded-sm border ${
          muted ? 'border-[#343B32] bg-[#0E110E]' : 'border-[#4E5B45] bg-[#151914]'
        } ${sizeClass} ${className}`}
      >
        <svg
          viewBox="0 0 64 64"
          className={`h-3/4 w-3/4 ${muted ? 'text-[#4E5B45]' : 'text-[#8C9187]'}`}
          fill="currentColor"
          aria-hidden="true"
        >
          <circle cx="32" cy="23" r="11" />
          <path d="M12 58c0-11 9-19 20-19s20 8 20 19v2H12v-2z" />
        </svg>
        <span
          className={`font-stencil absolute bottom-1 inset-x-0 truncate px-1 text-center text-[9px] tracking-[0.08em] ${
            muted ? 'text-[#6F756C]' : 'text-[#A2A496]'
          }`}
        >
          {callsign}
        </span>
      </div>
    );
  }

  return (
    <div
      className={`relative shrink-0 overflow-hidden rounded-sm border border-[#4E5B45] bg-[#0E110E] ${sizeClass} ${className}`}
    >
      <img
        src={activeSrc}
        alt={alt}
        referrerPolicy="no-referrer"
        onError={() => {
          if (stage === 'primary' && fallbackSrc && activeSrc !== fallbackSrc) {
            setStage('fallback');
          } else {
            setStage('none');
          }
        }}
        className={`h-full w-full object-cover object-top ${muted ? 'grayscale opacity-70' : ''}`}
      />
    </div>
  );
}
