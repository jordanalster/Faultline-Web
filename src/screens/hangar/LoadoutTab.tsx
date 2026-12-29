import { useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { deriveMechStats, validateLoadout } from '../../engine/loadoutStats';
import type { CampaignLedger } from '../../types/game';
import type { PartSlot } from '../../types/hangar';
import { PartsBoard } from '../../components/hangar/PartsBoard';
import { RackControls } from '../../components/hangar/RackControls';
import { RigPartsPreview } from '../../components/hangar/RigPartsPreview';

interface LoadoutTabProps {
  campaign: CampaignLedger;
  onFitPart: (slot: PartSlot, partId: string | null) => void;
  onSetPdatCount: (count: number) => void;
  onAdjustRack: (weaponId: string, delta: number) => void;
  onRestoreStarter: () => void;
}

export function LoadoutTab({
  campaign,
  onFitPart,
  onSetPdatCount,
  onAdjustRack,
  onRestoreStarter,
}: LoadoutTabProps) {
  const [selectedSlot, setSelectedSlot] = useState<PartSlot | null>(null);
  const [confirmRestore, setConfirmRestore] = useState(false);

  const readOnly = Boolean(campaign.activeSortie);
  const derived = deriveMechStats(
    campaign.loadout,
    campaign.extraAmmoRacks,
    campaign.chassis
  );
  const validation = validateLoadout(campaign.loadout, campaign.chassis);

  return (
    <section className="space-y-3">
      <div className="flex items-center justify-between border-b border-[#343B32] pb-1.5">
        <h2 className="font-stencil text-sm font-semibold tracking-[0.12em] text-[#D69A3A]">
          LOADOUT & REFIT
        </h2>
        {readOnly ? (
          <span className="font-mono text-[10px] font-semibold text-[#D69A3A]">
            RIG OUT ON SORTIE
          </span>
        ) : (
          <span className="tabular-telemetry text-[11px] text-[#8C9187]">
            BAY 2 GANTRY
          </span>
        )}
      </div>

      <RigPartsPreview
        chassisId={derived.effectiveChassis}
        loadout={campaign.loadout}
        selectedSlot={selectedSlot}
        massTons={derived.massTons}
        weightLimitTons={derived.weightLimitTons}
        isOverweight={derived.isOverweight}
        onSelectSlot={(slot) => setSelectedSlot(slot)}
      />

      {/* Derived stat readout strip */}
      <div className="rounded-sm border border-[#343B32] bg-[#151914] p-2.5">
        <div className="tabular-telemetry grid grid-cols-5 gap-1 text-center text-[11px]">
          <div className="rounded-sm border border-[#343B32] bg-[#0E110E] py-1.5">
            <div className="text-[9px] text-[#8C9187]">HULL</div>
            <div className="font-semibold text-[#7DA36B]">{derived.hull}</div>
          </div>
          <div className="rounded-sm border border-[#343B32] bg-[#0E110E] py-1.5">
            <div className="text-[9px] text-[#8C9187]">ARMOR</div>
            <div className="font-semibold text-[#D8D7C8]">{derived.armor}</div>
          </div>
          <div className="rounded-sm border border-[#343B32] bg-[#0E110E] py-1.5">
            <div className="text-[9px] text-[#8C9187]">SPD</div>
            <div
              className={`font-semibold ${
                derived.isOverweight ? 'text-[#D69A3A]' : 'text-[#D8D7C8]'
              }`}
            >
              {derived.speed}
            </div>
          </div>
          <div className="rounded-sm border border-[#343B32] bg-[#0E110E] py-1.5">
            <div className="text-[9px] text-[#8C9187]">HEAT</div>
            <div className="font-semibold text-[#D69A3A]">{derived.heatCap}</div>
          </div>
          <div className="rounded-sm border border-[#343B32] bg-[#0E110E] py-1.5">
            <div className="text-[9px] text-[#8C9187]">SENS</div>
            <div className="font-semibold text-[#7DA36B]">{derived.sensorRating}</div>
          </div>
        </div>

        <div className="tabular-telemetry mt-2 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 border-t border-[#343B32] pt-2 text-xs">
          <div className="flex items-center gap-3">
            <span
              className={`font-semibold ${
                derived.isOverweight ? 'text-[#D69A3A]' : 'text-[#D8D7C8]'
              }`}
            >
              MASS {derived.massTons.toFixed(1)} / {derived.weightLimitTons.toFixed(1)}T
            </span>
            <span className="text-[#A2A496]">
              GROSS {derived.grossTons.toFixed(1)}T
            </span>
          </div>
          {derived.isOverweight ? (
            <span className="text-[11px] font-semibold text-[#D69A3A]">
              +{derived.overweightTons.toFixed(1)}T OVERWEIGHT
            </span>
          ) : (
            <span className="text-[11px] text-[#7DA36B]">WITHIN LIMIT</span>
          )}
        </div>

        {!validation.valid ? (
          <div className="mt-2 rounded-sm border border-[#B84537]/60 bg-[#1F251C] px-2.5 py-1.5 text-[11px] text-[#E08A7E]">
            {validation.issues[0]}
          </div>
        ) : null}
      </div>

      <PartsBoard
        campaign={campaign}
        selectedSlot={selectedSlot}
        readOnly={readOnly}
        onSelectSlot={setSelectedSlot}
        onFitPart={onFitPart}
        onSetPdatCount={onSetPdatCount}
      />

      <RackControls
        campaign={campaign}
        readOnly={readOnly}
        onAdjustRack={onAdjustRack}
      />

      {/* Restore Starter Rig with inline confirm */}
      {!readOnly ? (
        <div className="rounded-sm border border-[#343B32] bg-[#151914] p-3">
          {!confirmRestore ? (
            <button
              type="button"
              onClick={() => setConfirmRestore(true)}
              className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-sm border border-[#4E5B45] bg-[#1F251C] font-stencil text-xs font-semibold tracking-[0.1em] text-[#D8D7C8] transition-colors hover:border-[#D69A3A]"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>RESTORE STARTER RIG</span>
            </button>
          ) : (
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs text-[#D69A3A]">
                Revert to Bay 2 starter issue?
              </span>
              <div className="flex shrink-0 gap-1.5">
                <button
                  type="button"
                  onClick={() => setConfirmRestore(false)}
                  className="min-h-[44px] rounded-sm border border-[#4E5B45] bg-[#1F251C] px-3 font-stencil text-xs text-[#D8D7C8]"
                >
                  CANCEL
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onRestoreStarter();
                    setConfirmRestore(false);
                    setSelectedSlot(null);
                  }}
                  className="min-h-[44px] rounded-sm border border-[#D69A3A] bg-[#D69A3A] px-3 font-stencil text-xs font-bold text-[#0E110E]"
                >
                  RESTORE
                </button>
              </div>
            </div>
          )}
        </div>
      ) : null}
    </section>
  );
}
