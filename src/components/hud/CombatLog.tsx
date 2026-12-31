import { useEffect, useRef } from 'react';
import type { CombatLogEntry } from '../../types/combat';

interface CombatLogProps {
  entries: CombatLogEntry[];
}

function sourceColor(source: CombatLogEntry['source']): string {
  if (source === 'STATIC-4' || source === 'ROSSI-02') return 'text-[#7DA36B]';
  if (source === 'PDAT' || source === 'TIG-09' || source === 'ANVIL-4') return 'text-[#D69A3A]';
  if (source === 'ASHHOUND') return 'text-[#C96B4B]';
  return 'text-[#A2A496]';
}

export function CombatLog({ entries }: CombatLogProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [entries.length]);

  return (
    <div
      ref={scrollRef}
      role="log"
      aria-live="polite"
      aria-label="Combat event log"
      className="h-[72px] overflow-y-auto rounded-sm border border-[#343B32] bg-[#0E110E] px-2 py-1 font-mono text-[10px] leading-[1.35] text-[#A2A496]"
    >
      {entries.length === 0 ? (
        <p className="text-[#6F756C]">LOG // standing by</p>
      ) : (
        entries.map((entry, idx) => (
          <p key={`${entry.beatIndex}-${idx}-${entry.source}`} className="truncate">
            <span className={`font-semibold ${sourceColor(entry.source)}`}>
              {entry.source === 'ROSSI-02' ? 'ROSS-02' : entry.source}:
            </span>{' '}
            <span className="text-[#D8D7C8]/80">{entry.text}</span>
          </p>
        ))
      )}
    </div>
  );
}
