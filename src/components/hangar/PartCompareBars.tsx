import type { DerivedMechStats } from '../../types/hangar';

interface PartCompareBarsProps {
  candidateName: string;
  imageSrc?: string;
  current: DerivedMechStats;
  candidate: DerivedMechStats;
  showLoadLimit?: boolean;
  canFit: boolean;
  blockReason?: string;
  onFit: () => void;
  onCancel: () => void;
}

interface CompareRowProps {
  label: string;
  curVal: number;
  candVal: number;
  maxScale: number;
  unit?: string;
  lowerIsBetter?: boolean;
}

function CompareRow({
  label,
  curVal,
  candVal,
  maxScale,
  unit = '',
  lowerIsBetter = false,
}: CompareRowProps) {
  const delta = Math.round((candVal - curVal) * 10) / 10;
  const curPct = Math.max(2, Math.min(100, (curVal / maxScale) * 100));
  const candPct = Math.max(2, Math.min(100, (candVal / maxScale) * 100));
  const isBetter = lowerIsBetter ? delta < 0 : delta > 0;
  const isWorse = lowerIsBetter ? delta > 0 : delta < 0;

  const fmt = (v: number) => (unit === 'T' ? v.toFixed(1) : String(v));

  return (
    <div>
      <div className="mb-0.5 flex items-center justify-between text-[11px]">
        <span className="font-stencil tracking-[0.08em] text-[#A2A496]">{label}</span>
        <span className="tabular-telemetry flex items-center gap-1.5 text-[#D8D7C8]">
          <span>
            {fmt(curVal)} → {fmt(candVal)}
            {unit}
          </span>
          {delta !== 0 ? (
            <span
              className={
                isBetter
                  ? 'font-semibold text-[#7DA36B]'
                  : isWorse
                    ? 'font-semibold text-[#E08A7E]'
                    : 'text-[#A2A496]'
              }
            >
              ({delta > 0 ? `+${fmt(delta)}` : fmt(delta)})
            </span>
          ) : null}
        </span>
      </div>
      <div className="relative h-2 w-full overflow-hidden border border-[#343B32] bg-[#0E110E]">
        {/* Candidate ghost bar */}
        <div
          className={`absolute top-0 bottom-0 left-0 opacity-65 ${
            isBetter ? 'bg-[#7DA36B]' : isWorse ? 'bg-[#B84537]' : 'bg-[#D69A3A]'
          }`}
          style={{ width: `${candPct}%` }}
        />
        {/* Current bar */}
        <div
          className="absolute top-0 bottom-0 left-0 bg-[#D8D7C8]/85"
          style={{ width: `${curPct}%`, height: '50%' }}
        />
      </div>
    </div>
  );
}

export function PartCompareBars({
  candidateName,
  imageSrc,
  current,
  candidate,
  showLoadLimit = false,
  canFit,
  blockReason,
  onFit,
  onCancel,
}: PartCompareBarsProps) {
  const showLoadRow = showLoadLimit || current.weightLimitTons !== candidate.weightLimitTons;

  return (
    <div className="mt-2.5 rounded-sm border border-[#D69A3A]/70 bg-[#1F251C] p-3">
      <div className="flex items-baseline justify-between gap-2 border-b border-[#343B32] pb-2">
        <span className="font-stencil text-xs font-bold tracking-[0.1em] text-[#D69A3A]">
          COMPARE CANDIDATE
        </span>
        <span className="truncate text-xs font-semibold text-[#D8D7C8]">
          {candidateName}
        </span>
      </div>

      {imageSrc ? (
        <div className="mt-2.5 overflow-hidden rounded-sm border border-[#4E5B45]/70 bg-[#0E110E] aspect-video w-full">
          <img
            src={imageSrc}
            alt={candidateName}
            loading="lazy"
            className="h-full w-full object-cover"
          />
        </div>
      ) : null}

      <div className="mt-2.5 space-y-2">
        <CompareRow label="HULL" curVal={current.hull} candVal={candidate.hull} maxScale={200} />
        <CompareRow label="ARMOR" curVal={current.armor} candVal={candidate.armor} maxScale={120} />
        <CompareRow label="SPEED" curVal={current.speed} candVal={candidate.speed} maxScale={110} />
        <CompareRow label="HEAT CAP" curVal={current.heatCap} candVal={candidate.heatCap} maxScale={150} />
        {showLoadRow ? (
          <CompareRow
            label="LOAD"
            curVal={current.weightLimitTons}
            candVal={candidate.weightLimitTons}
            maxScale={Math.max(current.weightLimitTons, candidate.weightLimitTons, 45) * 1.1}
            unit="T"
          />
        ) : null}
        <CompareRow
          label={`MASS / ${candidate.weightLimitTons.toFixed(1)}T`}
          curVal={current.massTons}
          candVal={candidate.massTons}
          maxScale={Math.max(candidate.weightLimitTons * 1.25, candidate.massTons + 2, 30)}
          unit="T"
          lowerIsBetter
        />
      </div>

      {candidate.isOverweight ? (
        <p className="tabular-telemetry mt-2 text-[11px] font-semibold text-[#D69A3A]">
          OVERWEIGHT +{candidate.overweightTons.toFixed(1)}T · SPEED PENALTY APPLIED
        </p>
      ) : null}

      {!canFit && blockReason ? (
        <p className="mt-2 text-xs text-[#E08A7E]">{blockReason}</p>
      ) : null}

      <div className="mt-3 flex gap-2">
        <button
          type="button"
          onClick={onCancel}
          className="min-h-[44px] flex-1 rounded-sm border border-[#4E5B45] bg-[#151914] px-3 font-stencil text-xs font-semibold tracking-[0.1em] text-[#D8D7C8] transition-colors hover:border-[#A2A496]"
        >
          CANCEL
        </button>
        <button
          type="button"
          disabled={!canFit}
          onClick={onFit}
          className={`min-h-[44px] flex-1 rounded-sm border px-3 font-stencil text-xs font-bold tracking-[0.1em] transition-opacity ${
            canFit
              ? 'border-[#D69A3A] bg-[#D69A3A] text-[#0E110E] hover:opacity-90'
              : 'cursor-not-allowed border-[#343B32] bg-[#151914] text-[#6F756C]'
          }`}
        >
          FIT
        </button>
      </div>
    </div>
  );
}
