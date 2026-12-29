import { useEffect, useState } from 'react';
import { Check, History } from 'lucide-react';

interface SavedFlashProps {
  seq: number;
  label?: string;
}

export function SavedFlash({ seq, label = 'SAVED' }: SavedFlashProps) {
  const [visibleKey, setVisibleKey] = useState<number | null>(null);

  useEffect(() => {
    if (seq <= 0) return;
    setVisibleKey(seq);
    const timer = window.setTimeout(() => {
      setVisibleKey((current) => (current === seq ? null : current));
    }, 1250);
    return () => window.clearTimeout(timer);
  }, [seq]);

  if (visibleKey === null) return null;

  return (
    <div
      key={visibleKey}
      role="status"
      aria-live="polite"
      className="animate-saved-flash pointer-events-none inline-flex items-center gap-1 rounded-sm border border-[#7DA36B]/70 bg-[#151914]/95 px-2 py-0.5 font-mono text-[11px] font-medium tracking-[0.06em] text-[#7DA36B]"
    >
      <Check className="h-3 w-3" aria-hidden="true" />
      <span>{label}</span>
    </div>
  );
}

interface ResumeBannerProps {
  seq: number;
  message: string;
}

export function ResumeBanner({ seq, message }: ResumeBannerProps) {
  const [visibleKey, setVisibleKey] = useState<number | null>(null);

  useEffect(() => {
    if (seq <= 0) return;
    setVisibleKey(seq);
    const timer = window.setTimeout(() => {
      setVisibleKey((current) => (current === seq ? null : current));
    }, 2550);
    return () => window.clearTimeout(timer);
  }, [seq]);

  if (visibleKey === null) return null;

  return (
    <div
      key={visibleKey}
      role="status"
      aria-live="polite"
      className="animate-resume-banner mb-3 flex items-center gap-2 rounded-sm border border-[#D69A3A]/70 bg-[#1F251C] px-3 py-2 text-xs font-medium tracking-[0.04em] text-[#D69A3A]"
    >
      <History className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span className="font-stencil truncate text-[13px] tracking-[0.08em]">{message}</span>
    </div>
  );
}
