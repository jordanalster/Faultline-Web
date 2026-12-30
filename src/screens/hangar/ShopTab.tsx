import { useState } from 'react';
import { PART_LIST, getFrameLabelList, isPartCompatibleWithFrame } from '../../data/parts';
import {
  canBuyPart,
  canSellPart,
  getSellPrice,
  isPartEquipped,
  isPartStarter,
} from '../../engine/hangarEconomy';
import { formatCredits } from '../../engine/persistence';
import type { CampaignLedger } from '../../types/game';
import type { PartDef } from '../../types/hangar';

interface ShopTabProps {
  campaign: CampaignLedger;
  onBuyPart: (partId: string) => void;
  onSellPart: (partId: string) => void;
}

type ShopFilter = 'ALL' | 'FRAME' | 'WEAPONS' | 'SHOULDER' | 'PDAT' | 'OWNED';

const FILTERS: { id: ShopFilter; label: string }[] = [
  { id: 'ALL', label: 'ALL' },
  { id: 'FRAME', label: 'FRAME' },
  { id: 'WEAPONS', label: 'ARMS' },
  { id: 'SHOULDER', label: 'SHLD' },
  { id: 'PDAT', label: 'PDAT' },
  { id: 'OWNED', label: 'OWNED' },
];

function matchesFilter(part: PartDef, filter: ShopFilter, ownedIds: string[]): boolean {
  if (filter === 'ALL') return true;
  if (filter === 'OWNED') return ownedIds.includes(part.id);
  if (filter === 'FRAME') {
    return (
      part.slot === 'HEAD' ||
      part.slot === 'TORSO' ||
      part.slot === 'ARMS' ||
      part.slot === 'LEGS' ||
      part.slot === 'GENERATOR' ||
      part.slot === 'THRUSTERS'
    );
  }
  if (filter === 'WEAPONS') {
    return part.slot === 'RIGHT_ARM' || part.slot === 'LEFT_ARM';
  }
  if (filter === 'SHOULDER') {
    return part.slot === 'SHOULDER_L' || part.slot === 'SHOULDER_R';
  }
  if (filter === 'PDAT') {
    return part.slot === 'PDAT';
  }
  return true;
}

export function ShopTab({ campaign, onBuyPart, onSellPart }: ShopTabProps) {
  const [filter, setFilter] = useState<ShopFilter>('ALL');
  const readOnly = Boolean(campaign.activeSortie);

  const visibleParts = PART_LIST.filter((p) =>
    matchesFilter(p, filter, campaign.ownedPartIds)
  );

  return (
    <section className="space-y-3">
      <div className="flex items-center justify-between border-b border-[#343B32] pb-1.5">
        <h2 className="font-stencil text-sm font-semibold tracking-[0.12em] text-[#D69A3A]">
          BAY 2 SHOP
        </h2>
        <span className="tabular-telemetry text-xs font-semibold text-[#7DA36B]">
          {formatCredits(campaign.credits)}
        </span>
      </div>

      {/* Gunther West voice header */}
      <div className="rounded-sm border border-[#D69A3A]/50 bg-[#1F251C] p-3">
        <p className="font-stencil text-[11px] font-semibold tracking-[0.12em] text-[#D69A3A]">
          GUNTHER WEST · QUARTERMASTER
        </p>
        <p className="mt-0.5 text-xs italic text-[#D8D7C8]/90">
          “Bay 2 stock. What you see is what the caravans left.”
        </p>
        {readOnly ? (
          <p className="mt-1.5 font-mono text-[10px] font-semibold text-[#D69A3A]">
            RIG OUT ON SORTIE — transactions locked.
          </p>
        ) : null}
      </div>

      {/* Slot filter chips */}
      <div className="flex gap-1.5 overflow-x-auto pb-1">
        {FILTERS.map((f) => {
          const active = filter === f.id;
          return (
            <button
              key={f.id}
              type="button"
              onClick={() => setFilter(f.id)}
              className={`min-h-[38px] shrink-0 whitespace-nowrap rounded-sm border px-3 font-stencil text-[11px] font-semibold tracking-[0.1em] transition-colors ${
                active
                  ? 'border-[#D69A3A] bg-[#2D3628] text-[#D69A3A]'
                  : 'border-[#343B32] bg-[#151914] text-[#A2A496] hover:border-[#4E5B45]'
              }`}
            >
              {f.label}
            </button>
          );
        })}
      </div>

      <div className="space-y-2">
        {visibleParts.map((part) => {
          const stockLeft = campaign.shopStock[part.id] ?? 0;
          const owned = campaign.ownedPartIds.includes(part.id);
          const equipped = isPartEquipped(campaign.loadout, part.id);
          const starter = isPartStarter(part.id, campaign.chassis);
          const fitsFrame = isPartCompatibleWithFrame(part, campaign.chassis);
          const buyCheck = canBuyPart(campaign, part.id);
          const sellCheck = canSellPart(campaign, part.id);
          const sellPrice = getSellPrice(part);

          return (
            <article
              key={part.id}
              className="rounded-sm border border-[#343B32] bg-[#151914] p-3"
            >
              <div className="flex items-start gap-2.5">
                {part.imageSrc ? (
                  <div className="aspect-video w-24 shrink-0 overflow-hidden rounded-sm border border-[#4E5B45]/70 bg-[#0E110E] sm:w-28">
                    <img
                      src={part.imageSrc}
                      alt={part.name}
                      loading="lazy"
                      className="h-full w-full object-cover"
                    />
                  </div>
                ) : null}

                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                        <h3 className="font-stencil text-base font-bold leading-tight text-[#D8D7C8]">
                          {part.name}
                        </h3>
                        <span className="font-mono text-[10px] text-[#D69A3A]">
                          {part.slot.replace('_', ' ')}
                        </span>
                      </div>
                    </div>

                    <div className="shrink-0 text-right">
                      <p className="tabular-telemetry text-xs font-semibold text-[#D8D7C8]">
                        {formatCredits(part.priceCr)}
                      </p>
                      {owned ? (
                        <p className="mt-0.5 font-mono text-[10px] text-[#7DA36B]">
                          {equipped ? 'FITTED' : starter ? 'STARTER' : 'OWNED'}
                        </p>
                      ) : null}
                    </div>
                  </div>

                  <p className="mt-0.5 text-[11px] text-[#A2A496]">
                    <span>{getFrameLabelList(part)}</span>
                    <span className="mx-1.5" aria-hidden="true">
                      ·
                    </span>
                    <span className="tabular-telemetry">{part.weightTons.toFixed(1)}T</span>
                    {part.slot === 'LEGS' && typeof part.loadLimitTons === 'number' ? (
                      <>
                        <span className="mx-1.5" aria-hidden="true">
                          ·
                        </span>
                        <span className="tabular-telemetry font-semibold text-[#7DA36B]">
                          LOAD {part.loadLimitTons.toFixed(1)}T
                        </span>
                      </>
                    ) : null}
                    <span className="mx-1.5" aria-hidden="true">
                      ·
                    </span>
                    <span>STOCK {stockLeft}</span>
                  </p>
                  <p className="mt-0.5 text-[10px] text-[#8C9187]">
                    FROM: {part.provenance.source} · {part.provenance.condition}
                  </p>
                  {part.description ? (
                    <p className="mt-1 text-[11px] leading-snug text-[#A2A496]">
                      {part.description}
                    </p>
                  ) : null}
                  {!fitsFrame ? (
                    <p className="mt-1 text-[10px] text-[#E08A7E]">
                      Does not fit your current frame ({campaign.chassis.replace('_', ' ')}).
                    </p>
                  ) : null}
                </div>
              </div>

              <div className="mt-2.5 flex items-center gap-2 border-t border-[#343B32] pt-2">
                <button
                  type="button"
                  disabled={readOnly || !buyCheck.ok}
                  onClick={() => onBuyPart(part.id)}
                  className={`min-h-[44px] flex-1 rounded-sm border px-3 font-stencil text-xs font-bold tracking-[0.1em] transition-opacity ${
                    !readOnly && buyCheck.ok
                      ? 'border-[#D69A3A] bg-[#D69A3A] text-[#0E110E] hover:opacity-90'
                      : 'cursor-not-allowed border-[#343B32] bg-[#1F251C] text-[#8C9187]'
                  }`}
                >
                  {buyCheck.ok
                    ? `BUY · ${formatCredits(part.priceCr)}`
                    : buyCheck.reason ?? 'UNAVAILABLE'}
                </button>

                {owned ? (
                  <button
                    type="button"
                    disabled={readOnly || !sellCheck.ok}
                    onClick={() => onSellPart(part.id)}
                    className={`min-h-[44px] shrink-0 whitespace-nowrap rounded-sm border px-3 font-stencil text-xs font-semibold tracking-[0.08em] ${
                      !readOnly && sellCheck.ok
                        ? 'border-[#4E5B45] bg-[#1F251C] text-[#D8D7C8] hover:border-[#B84537] hover:text-[#E08A7E]'
                        : 'cursor-not-allowed border-[#343B32] bg-[#0E110E] text-[#6F756C]'
                    }`}
                  >
                    {sellCheck.ok
                      ? `SELL +${formatCredits(sellPrice)}`
                      : starter
                        ? 'NO RESALE'
                        : 'FITTED'}
                  </button>
                ) : null}
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
