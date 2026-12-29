interface PriyaSignalMeterProps {
  signal: number;
}

export function PriyaSignalMeter({ signal }: PriyaSignalMeterProps) {
  const isStrong = signal >= 70;
  const isWeak = signal < 30;
  const activeBars = signal >= 80 ? 4 : signal >= 55 ? 3 : signal >= 30 ? 2 : signal > 0 ? 1 : 0;

  const barColor = isStrong
    ? 'bg-[#7DA36B]'
    : isWeak
      ? 'bg-[#B84537]'
      : 'bg-[#D69A3A]';

  const labelColor = isStrong
    ? 'text-[#7DA36B]'
    : isWeak
      ? 'text-[#E08A7E] animate-stagger-flash'
      : 'text-[#D69A3A]';

  return (
    <div
      className="flex shrink-0 items-center gap-1.5 rounded-sm border border-[#343B32] bg-[#0E110E] px-2 py-1"
      aria-label={`Priya comms signal ${isWeak ? 'weak' : isStrong ? 'strong' : 'moderate'}`}
    >
      <div className="flex h-3 items-end gap-[2px]" aria-hidden="true">
        {[1, 2, 3, 4].map((lvl) => {
          const heights = ['h-1', 'h-1.5', 'h-2.5', 'h-3'];
          const filled = lvl <= activeBars;
          return (
            <span
              key={lvl}
              className={`w-[3px] ${heights[lvl - 1]} transition-colors duration-300 ${
                filled ? barColor : 'bg-[#2B312A]'
              }`}
            />
          );
        })}
      </div>
      <span className={`font-mono text-[9px] font-semibold tracking-[0.06em] ${labelColor}`}>
        {isWeak ? 'PRIYA WEAK' : 'PRIYA'}
      </span>
    </div>
  );
}
