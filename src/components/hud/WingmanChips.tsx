import type { WingmanChip } from '../../types/combat';

interface WingmanChipsProps {
  wingmen: WingmanChip[];
}

function statusClass(status: WingmanChip['status']): string {
  if (status === 'OUT') return 'border-[#5C3A36] text-[#8C9187]';
  if (status === 'HURT') return 'border-[#B84537]/80 text-[#E08A7E]';
  if (status === 'HOT') return 'border-[#D69A3A]/80 text-[#D69A3A]';
  return 'border-[#4E5B45] text-[#7DA36B]';
}

export function WingmanChips({ wingmen }: WingmanChipsProps) {
  return (
    <div className="flex min-w-0 flex-1 flex-wrap items-center gap-1.5">
      {wingmen.map((w) => {
        const pdatText =
          w.pdatMounts <= 0
            ? null
            : w.pdatState === 'ENGAGING'
              ? 'PDAT ENGAGING'
              : w.pdatState === 'DRY'
                ? 'PDAT DRY'
                : `PDAT ${w.pdatMounts}`;

        const pdatColor =
          w.pdatState === 'ENGAGING'
            ? 'text-[#D69A3A]'
            : w.pdatState === 'DRY'
              ? 'text-[#E08A7E]'
              : 'text-[#A2A496]';

        return (
          <div
            key={w.companionId}
            className={`tabular-telemetry flex min-w-0 items-center gap-1 whitespace-nowrap rounded-sm border bg-[#0E110E] px-1.5 py-0.5 text-[10px] leading-tight ${statusClass(w.status)}`}
          >
            <span className="font-semibold text-[#D8D7C8]">{w.callsign === 'ROSSI-02' ? 'ROSS-02' : w.callsign}</span>
            <span className="text-[#A2A496]">
              H{w.hullPct} T{w.heatPct}
            </span>
            <span className="font-semibold">{w.status}</span>
            {pdatText ? (
              <>
                <span className="text-[#4E5B45]" aria-hidden="true">
                  ·
                </span>
                <span className={pdatColor}>{pdatText}</span>
              </>
            ) : null}
          </div>
        );
      })}
    </div>
  );
}
