import { WEAPONS } from '../../data/weapons';
import { buildLoadoutWeaponIds, getWeaponRackLoad } from '../../engine/loadoutStats';
import type { CampaignLedger } from '../../types/game';

interface RackControlsProps {
  campaign: CampaignLedger;
  readOnly: boolean;
  onAdjustRack: (weaponId: string, delta: number) => void;
}

export function RackControls({
  campaign,
  readOnly,
  onAdjustRack,
}: RackControlsProps) {
  const weaponIds = buildLoadoutWeaponIds(campaign.loadout).filter(
    (id) => WEAPONS[id]?.ammoClass !== 'NONE'
  );
  if (campaign.loadout.pdatCount > 0) {
    weaponIds.push('pd_mg');
  }

  if (weaponIds.length === 0) return null;

  return (
    <section className="rounded-sm border border-[#343B32] bg-[#151914] p-3">
      <div className="mb-2 flex items-center justify-between border-b border-[#343B32] pb-1.5">
        <h3 className="font-stencil text-xs font-semibold tracking-[0.12em] text-[#D69A3A]">
          AMMO RACKS
        </h3>
        <span className="tabular-telemetry text-[10px] text-[#8C9187]">
          EXTRA TONS AFFECT DODGE
        </span>
      </div>

      <div className="space-y-2">
        {weaponIds.map((weaponId) => {
          const def = WEAPONS[weaponId];
          if (!def) return null;
          const load = getWeaponRackLoad(weaponId, campaign.extraAmmoRacks, campaign.chassis);
          const unit =
            def.ammoClass === 'SHELL'
              ? 'SHELLS'
              : def.ammoClass === 'ROCKET'
                ? 'ROCKETS'
                : 'RDS';
          const displayWeight =
            weaponId === 'pd_mg'
              ? (load.rackWeightTons * campaign.loadout.pdatCount).toFixed(1)
              : load.rackWeightTons.toFixed(1);

          return (
            <div
              key={weaponId}
              className="flex items-center justify-between gap-2 rounded-sm border border-[#343B32] bg-[#0E110E] px-2.5 py-2"
            >
              <div className="min-w-0 flex-1">
                <p className="tabular-telemetry truncate text-xs font-semibold text-[#D8D7C8]">
                  {def.hudLabel} {load.totalRounds} {unit}
                </p>
                <p className="tabular-telemetry text-[10px] text-[#A2A496]">
                  RACKS {load.racks}/{load.maxRacks} · +{displayWeight}T
                  {weaponId === 'pd_mg' ? ` (per turret)` : ''}
                </p>
              </div>

              <div className="flex shrink-0 items-center gap-1">
                <button
                  type="button"
                  disabled={readOnly || load.racks <= 0}
                  onClick={() => onAdjustRack(weaponId, -1)}
                  aria-label={`Remove rack from ${def.name}`}
                  className="min-h-[44px] min-w-[44px] rounded-sm border border-[#4E5B45] bg-[#1F251C] font-mono text-sm font-bold text-[#D8D7C8] transition-colors hover:border-[#D69A3A] disabled:opacity-35"
                >
                  −
                </button>
                <span className="font-stencil px-1 text-[10px] tracking-[0.08em] text-[#8C9187]">
                  RACKS
                </span>
                <button
                  type="button"
                  disabled={readOnly || load.racks >= load.maxRacks}
                  onClick={() => onAdjustRack(weaponId, 1)}
                  aria-label={`Add rack to ${def.name}`}
                  className="min-h-[44px] min-w-[44px] rounded-sm border border-[#4E5B45] bg-[#1F251C] font-mono text-sm font-bold text-[#D8D7C8] transition-colors hover:border-[#D69A3A] disabled:opacity-35"
                >
                  +
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
