import { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import {
  PART_LIST,
  PART_SLOTS_ORDER,
  PARTS,
  SLOT_DESCRIPTIONS,
  applyPartToLoadout,
  getLoadoutPartId,
  isPartAllowedInSlot,
} from '../../data/parts';
import { PDAT_MOUNTS } from '../../data/weapons';
import { deriveMechStats } from '../../engine/loadoutStats';
import type { CampaignLedger } from '../../types/game';
import type { PartDef, PartSlot } from '../../types/hangar';
import { PartCompareBars } from './PartCompareBars';

interface PartsBoardProps {
  campaign: CampaignLedger;
  selectedSlot: PartSlot | null;
  readOnly: boolean;
  onSelectSlot: (slot: PartSlot | null) => void;
  onFitPart: (slot: PartSlot, partId: string | null) => void;
  onSetPdatCount: (count: number) => void;
}

export function PartsBoard({
  campaign,
  selectedSlot,
  readOnly,
  onSelectSlot,
  onFitPart,
  onSetPdatCount,
}: PartsBoardProps) {
  const [candidateId, setCandidateId] = useState<string | null>(null);
  const currentStats = deriveMechStats(
    campaign.loadout,
    campaign.extraAmmoRacks,
    campaign.chassis
  );
  const maxPdat = PDAT_MOUNTS[campaign.chassis];

  const handleToggleSlot = (slot: PartSlot) => {
    setCandidateId(null);
    onSelectSlot(selectedSlot === slot ? null : slot);
  };

  const visibleSlots =
    maxPdat === 0
      ? PART_SLOTS_ORDER.filter((entry) => entry.slot !== 'PDAT')
      : PART_SLOTS_ORDER;

  return (
    <div className="space-y-1.5">
      {visibleSlots.map(({ slot, label }) => {
        const isOpen = selectedSlot === slot;
        const equippedId = getLoadoutPartId(campaign.loadout, slot);
        const equippedPart = equippedId ? PARTS[equippedId] : null;
        const isOptionalSlot =
          slot === 'SHOULDER_L' || slot === 'SHOULDER_R' || slot === 'LEFT_ARM';

        const compatibleOwned: PartDef[] = PART_LIST.filter(
          (p) =>
            campaign.ownedPartIds.includes(p.id) &&
            isPartAllowedInSlot(p, slot, campaign.chassis)
        );

        const activeCandidate =
          isOpen && candidateId ? PARTS[candidateId] ?? null : null;

        const candidateValidation = (() => {
          if (!activeCandidate) return { ok: true, reason: undefined };
          if (
            (slot === 'RIGHT_ARM' || slot === 'LEFT_ARM') &&
            activeCandidate.requiresHeavyArms &&
            campaign.loadout.armsId !== 'arm_hvy_loader'
          ) {
            return { ok: false, reason: 'Requires AN-9 Heavy Loader Arms fitted first.' };
          }
          return { ok: true, reason: undefined };
        })();

        return (
          <div
            key={slot}
            className={`rounded-sm border transition-colors ${
              isOpen ? 'border-[#D69A3A]/70 bg-[#151914]' : 'border-[#343B32] bg-[#151914]'
            }`}
          >
            <button
              type="button"
              onClick={() => handleToggleSlot(slot)}
              className="flex min-h-[52px] w-full items-center justify-between gap-2 px-3 py-2 text-left"
            >
              <div className="flex min-w-0 flex-1 items-center gap-2.5">
                {(() => {
                  const thumbSrc =
                    slot === 'PDAT'
                      ? maxPdat > 0
                        ? PARTS.pd_mg.imageSrc
                        : undefined
                      : equippedPart?.imageSrc;
                  const thumbAlt =
                    slot === 'PDAT' ? PARTS.pd_mg.name : equippedPart?.name ?? label;
                  return thumbSrc ? (
                    <div className="aspect-video w-16 shrink-0 overflow-hidden rounded-sm border border-[#4E5B45]/70 bg-[#0E110E] sm:w-20">
                      <img
                        src={thumbSrc}
                        alt={thumbAlt}
                        loading="lazy"
                        className="h-full w-full object-cover"
                      />
                    </div>
                  ) : null;
                })()}
                <div className="min-w-0 flex-1">
                  <div className="flex items-baseline gap-2">
                    <span className="font-stencil text-[11px] font-semibold tracking-[0.1em] text-[#D69A3A]">
                      {label}
                    </span>
                    <span className="truncate text-xs font-semibold text-[#D8D7C8]">
                      {slot === 'PDAT'
                        ? maxPdat === 0
                          ? 'UNAVAILABLE (SCOUT)'
                          : `${campaign.loadout.pdatCount}/${maxPdat} fitted`
                        : equippedPart
                          ? equippedPart.name
                          : 'EMPTY'}
                    </span>
                  </div>
                  {slot !== 'PDAT' && equippedPart ? (
                    <p className="mt-0.5 truncate text-[10px] text-[#8C9187]">
                      FROM: {equippedPart.provenance.source} · {equippedPart.provenance.condition}
                    </p>
                  ) : slot === 'PDAT' && maxPdat > 0 ? (
                    <p className="mt-0.5 text-[10px] text-[#8C9187]">
                      FROM: Helios stores · 12.7mm point-defense
                    </p>
                  ) : null}
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-2">
                {slot !== 'PDAT' && equippedPart ? (
                  <div className="flex items-center gap-1.5 text-right">
                    {slot === 'LEGS' && typeof equippedPart.loadLimitTons === 'number' ? (
                      <span className="tabular-telemetry text-[11px] font-semibold text-[#7DA36B]">
                        LOAD {equippedPart.loadLimitTons.toFixed(1)}T
                      </span>
                    ) : null}
                    <span className="tabular-telemetry text-[11px] text-[#A2A496]">
                      {equippedPart.weightTons.toFixed(1)}T
                    </span>
                  </div>
                ) : slot === 'PDAT' && campaign.loadout.pdatCount > 0 ? (
                  <span className="tabular-telemetry text-[11px] text-[#A2A496]">
                    {(campaign.loadout.pdatCount * PARTS.pd_mg.weightTons).toFixed(1)}T
                  </span>
                ) : null}
                {isOpen ? (
                  <ChevronUp className="h-4 w-4 text-[#D69A3A]" aria-hidden="true" />
                ) : (
                  <ChevronDown className="h-4 w-4 text-[#8C9187]" aria-hidden="true" />
                )}
              </div>
            </button>

            {isOpen ? (
              <div className="border-t border-[#343B32] px-3 pt-2.5 pb-3">
                {readOnly ? (
                  <p className="text-xs text-[#D69A3A]">
                    RIG OUT ON SORTIE — loadout locked until return.
                  </p>
                ) : slot === 'PDAT' ? (
                  maxPdat === 0 ? (
                    <p className="text-xs text-[#8C9187]">
                      Scout chassis cannot carry PDAT weight.
                    </p>
                  ) : (
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs text-[#A2A496]">
                        Fitted 12.7mm turrets ({campaign.loadout.pdatCount}/{maxPdat})
                      </span>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          disabled={campaign.loadout.pdatCount <= 0}
                          onClick={() => onSetPdatCount(campaign.loadout.pdatCount - 1)}
                          className="min-h-[44px] min-w-[44px] rounded-sm border border-[#4E5B45] bg-[#1F251C] font-mono text-sm font-bold text-[#D8D7C8] disabled:opacity-40"
                        >
                          −
                        </button>
                        <button
                          type="button"
                          disabled={
                            campaign.loadout.pdatCount >= maxPdat ||
                            !campaign.ownedPartIds.includes('pd_mg')
                          }
                          onClick={() => onSetPdatCount(campaign.loadout.pdatCount + 1)}
                          className="min-h-[44px] min-w-[44px] rounded-sm border border-[#4E5B45] bg-[#1F251C] font-mono text-sm font-bold text-[#D8D7C8] disabled:opacity-40"
                        >
                          +
                        </button>
                      </div>
                    </div>
                  )
                ) : (
                  <div className="space-y-1.5">
                    {SLOT_DESCRIPTIONS[slot] ? (
                      <p className="pb-1 text-[11px] leading-snug text-[#A2A496]">
                        {SLOT_DESCRIPTIONS[slot]}
                      </p>
                    ) : null}
                    {compatibleOwned.length === 0 ? (
                      <p className="text-xs text-[#8C9187]">
                        No compatible owned parts in Bay 2 stores. Buy gear in SHOP.
                      </p>
                    ) : (
                      compatibleOwned.map((part) => {
                        const isEquipped = equippedId === part.id;
                        const isSelected = candidateId === part.id;
                        const loadDelta =
                          slot === 'LEGS' &&
                          typeof part.loadLimitTons === 'number' &&
                          typeof equippedPart?.loadLimitTons === 'number'
                            ? Math.round((part.loadLimitTons - equippedPart.loadLimitTons) * 10) / 10
                            : 0;
                        return (
                          <button
                            key={part.id}
                            type="button"
                            disabled={isEquipped}
                            onClick={() => setCandidateId(isSelected ? null : part.id)}
                            className={`flex min-h-[44px] w-full items-center justify-between gap-2 rounded-sm border px-2.5 py-2 text-left text-xs ${
                              isEquipped
                                ? 'border-[#7DA36B]/50 bg-[#1F251C] text-[#7DA36B]'
                                : isSelected
                                  ? 'border-[#D69A3A] bg-[#2D3628] text-[#D8D7C8]'
                                  : 'border-[#343B32] bg-[#0E110E] text-[#D8D7C8] hover:border-[#4E5B45]'
                            }`}
                          >
                            <div className="flex min-w-0 flex-1 items-center gap-2.5">
                              {part.imageSrc ? (
                                <div className="aspect-video w-20 shrink-0 overflow-hidden rounded-sm border border-[#4E5B45]/70 bg-[#0E110E] sm:w-24">
                                  <img
                                    src={part.imageSrc}
                                    alt={part.name}
                                    loading="lazy"
                                    className="h-full w-full object-cover"
                                  />
                                </div>
                              ) : null}
                              <div className="min-w-0 flex-1">
                                <p className="truncate font-semibold">{part.name}</p>
                                <p className="text-[10px] text-[#8C9187]">
                                  {slot === 'LEGS' && typeof part.loadLimitTons === 'number' ? (
                                    <>
                                      <span className="tabular-telemetry text-[#A2A496]">
                                        LOAD {part.loadLimitTons.toFixed(1)}T
                                      </span>
                                      {!isEquipped && loadDelta !== 0 ? (
                                        <span
                                          className={`ml-1 tabular-telemetry font-semibold ${
                                            loadDelta > 0 ? 'text-[#7DA36B]' : 'text-[#E08A7E]'
                                          }`}
                                        >
                                          ({loadDelta > 0 ? `+${loadDelta.toFixed(1)}` : loadDelta.toFixed(1)}T)
                                        </span>
                                      ) : null}
                                      <span className="mx-1" aria-hidden="true">
                                        ·
                                      </span>
                                    </>
                                  ) : null}
                                  {part.provenance.source} · {part.provenance.condition}
                                </p>
                              </div>
                            </div>
                            <span className="tabular-telemetry shrink-0 text-[11px]">
                              {isEquipped ? 'FITTED' : `${part.weightTons.toFixed(1)}T`}
                            </span>
                          </button>
                        );
                      })
                    )}

                    {isOptionalSlot && equippedId ? (
                      <button
                        type="button"
                        onClick={() => {
                          onFitPart(slot, null);
                          setCandidateId(null);
                        }}
                        className="min-h-[44px] w-full rounded-sm border border-[#B84537]/50 bg-[#1F251C] font-stencil text-xs font-semibold tracking-[0.1em] text-[#E08A7E] hover:border-[#B84537]"
                      >
                        REMOVE FROM {label}
                      </button>
                    ) : null}

                    {activeCandidate ? (
                      <PartCompareBars
                        candidateName={activeCandidate.name}
                        imageSrc={activeCandidate.imageSrc}
                        current={currentStats}
                        candidate={deriveMechStats(
                          applyPartToLoadout(campaign.loadout, slot, activeCandidate.id),
                          campaign.extraAmmoRacks,
                          campaign.chassis
                        )}
                        showLoadLimit={slot === 'LEGS'}
                        canFit={candidateValidation.ok}
                        blockReason={candidateValidation.reason}
                        onFit={() => {
                          onFitPart(slot, activeCandidate.id);
                          setCandidateId(null);
                        }}
                        onCancel={() => setCandidateId(null)}
                      />
                    ) : null}
                  </div>
                )}
              </div>
            ) : null}
          </div>
        );
      })}
    </div>
  );
}
