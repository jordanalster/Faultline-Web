import { useEffect, useRef, useState } from 'react';
import { WEAPONS } from '../../data/weapons';
import {
  getMountCooldownRemaining,
  getMountRounds,
  getMountTagLabel,
  getMountedCombatWeapons,
  isMountArmOffline,
  isMountDry,
  isMountLowAmmo,
} from '../../engine/combatSim';
import type { ActiveSortieSnapshot, ChassisId } from '../../types/game';
import type { LoadoutConfig } from '../../types/hangar';
import { CombatLog } from './CombatLog';
import { PriyaSignalMeter } from './PriyaSignalMeter';
import { RigArmorOutline } from './RigArmorOutline';
import { WingmanChips } from './WingmanChips';

interface CombatHudProps {
  chassisId: ChassisId;
  snapshot: ActiveSortieSnapshot;
  loadout?: LoadoutConfig;
}

function useBarPulse(value: number): boolean {
  const prevRef = useRef(value);
  const [pulsing, setPulsing] = useState(false);

  useEffect(() => {
    if (prevRef.current !== value) {
      prevRef.current = value;
      setPulsing(true);
      const id = window.setTimeout(() => setPulsing(false), 420);
      return () => window.clearTimeout(id);
    }
  }, [value]);

  return pulsing;
}

export function CombatHud({ chassisId, snapshot, loadout }: CombatHudProps) {
  const mountedWeapons = getMountedCombatWeapons(chassisId, loadout);
  const hullPct = snapshot.maxHull > 0 ? Math.max(0, Math.min(100, (snapshot.hull / snapshot.maxHull) * 100)) : 0;
  const heatRatio = snapshot.heatCap > 0 ? snapshot.heat / snapshot.heatCap : 0;
  const heatPct = Math.max(0, Math.min(100, heatRatio * 100));
  const stabPct =
    snapshot.maxStability > 0
      ? Math.max(0, Math.min(100, (snapshot.stability / snapshot.maxStability) * 100))
      : 0;

  const isRedline = heatRatio >= 0.75;
  const isStaggered = snapshot.staggeredTurns > 0;

  const hullPulse = useBarPulse(snapshot.hull);
  const heatPulse = useBarPulse(snapshot.heat);
  const stabPulse = useBarPulse(snapshot.stability);

  const ammoMounts = mountedWeapons
    .map((mount) => ({ mount, def: WEAPONS[mount.weaponId] }))
    .filter((entry): entry is { mount: (typeof mountedWeapons)[number]; def: NonNullable<(typeof WEAPONS)[string]> } =>
      Boolean(entry.def && entry.def.ammoClass !== 'NONE')
    );

  const weaponCounts: Record<string, number> = {};
  for (const entry of ammoMounts) {
    weaponCounts[entry.def.id] = (weaponCounts[entry.def.id] ?? 0) + 1;
  }

  return (
    <section
      aria-label="Combat instrument panel"
      className="mt-2 space-y-1.5 rounded-sm border border-[#4E5B45] bg-[#151914] p-2"
    >
      {/* Main row: 5-section SVG armor outline + telemetry bars + weapon counters */}
      <div className="flex items-stretch gap-2">
        <RigArmorOutline sections={snapshot.armorSections} />

        <div className="flex min-w-0 flex-1 flex-col justify-between gap-1.5">
          {/* HULL */}
          <div>
            <div className="mb-0.5 flex items-center justify-between text-[9px] leading-none">
              <span className="font-stencil tracking-[0.1em] text-[#A2A496]">HULL</span>
              <span className="tabular-telemetry text-[#D8D7C8]">
                {snapshot.hull}/{snapshot.maxHull}
              </span>
            </div>
            <div className="h-1.5 w-full overflow-hidden border border-[#343B32] bg-[#0E110E]">
              <div
                className={`h-full transition-[width] duration-[350ms] ease-out ${
                  hullPct < 30 ? 'bg-[#B84537]' : hullPct < 65 ? 'bg-[#D69A3A]' : 'bg-[#7DA36B]'
                } ${hullPulse ? 'animate-hud-bar-pulse' : ''}`}
                style={{ width: `${hullPct}%` }}
              />
            </div>
          </div>

          {/* HEAT with 75% redline tick */}
          <div>
            <div className="mb-0.5 flex items-center justify-between text-[9px] leading-none">
              <span
                className={`font-stencil tracking-[0.1em] ${
                  isRedline ? 'animate-redline-pulse font-bold text-[#E08A7E]' : 'text-[#A2A496]'
                }`}
              >
                {isRedline ? 'REDLINE' : 'HEAT'}
              </span>
              <span className={`tabular-telemetry ${isRedline ? 'text-[#E08A7E]' : 'text-[#D8D7C8]'}`}>
                {snapshot.heat}/{snapshot.heatCap}
              </span>
            </div>
            <div className="relative h-1.5 w-full overflow-hidden border border-[#343B32] bg-[#0E110E]">
              <div
                className={`h-full transition-[width] duration-[350ms] ease-out ${
                  heatRatio >= 0.9
                    ? 'bg-[#B84537]'
                    : isRedline
                      ? 'bg-[#D69A3A] animate-redline-pulse'
                      : 'bg-[#C88432]'
                } ${heatPulse ? 'animate-hud-bar-pulse' : ''}`}
                style={{ width: `${heatPct}%` }}
              />
              <div
                aria-hidden="true"
                className="absolute top-0 bottom-0 w-[2px] bg-[#B84537]"
                style={{ left: '75%' }}
              />
            </div>
          </div>

          {/* STABILITY */}
          <div>
            <div className="mb-0.5 flex items-center justify-between text-[9px] leading-none">
              <span
                className={`font-stencil tracking-[0.1em] ${
                  isStaggered
                    ? 'animate-stagger-flash font-bold text-[#E08A7E]'
                    : snapshot.isBraced
                      ? 'font-bold text-[#7DA36B]'
                      : 'text-[#A2A496]'
                }`}
              >
                {isStaggered ? 'STAGGERED' : snapshot.isBraced ? 'BRACED' : 'STABILITY'}
              </span>
              <span className="tabular-telemetry text-[#D8D7C8]">
                {snapshot.stability}/{snapshot.maxStability}
              </span>
            </div>
            <div className="h-1.5 w-full overflow-hidden border border-[#343B32] bg-[#0E110E]">
              <div
                className={`h-full transition-[width] duration-[350ms] ease-out ${
                  isStaggered || stabPct < 30
                    ? 'bg-[#B84537]'
                    : snapshot.isBraced
                      ? 'bg-[#7DA36B]'
                      : 'bg-[#D69A3A]'
                } ${stabPulse ? 'animate-hud-bar-pulse' : ''}`}
                style={{ width: `${stabPct}%` }}
              />
            </div>
          </div>

          {/* Per-mount ballistic round counters */}
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 pt-0.5 font-mono text-[10px] leading-none">
            {ammoMounts.map(({ mount, def: w }) => {
              const jettisoned = snapshot.jettisonedWeaponIds.includes(w.id);
              const offline = isMountArmOffline(snapshot, mount.mountKey);
              const cd = getMountCooldownRemaining(snapshot, mount.mountKey);
              const cycling = snapshot.cyclingWeaponIds.includes(w.id) || cd > 0;
              const dry = isMountDry(snapshot, mount.mountKey, w.id);
              const low = isMountLowAmmo(snapshot, mount.mountKey, w.id);
              const rounds = getMountRounds(snapshot, mount.mountKey, w.id).current;
              const isDup = (weaponCounts[w.id] ?? 0) > 1;
              const displayLabel = isDup
                ? `${getMountTagLabel(mount.mountKey)} ${w.hudLabel}`
                : w.hudLabel;

              let textColor = 'text-[#D8D7C8]';
              let suffix = String(rounds);
              if (jettisoned) {
                textColor = 'text-[#6F756C] line-through';
                suffix = 'JETT';
              } else if (offline) {
                textColor = 'text-[#E08A7E]';
                suffix = 'OFFLINE';
              } else if (dry) {
                textColor = 'text-[#E08A7E] font-semibold';
                suffix = 'DRY';
              } else if (cycling) {
                textColor = 'text-[#D69A3A]';
                suffix = cd > 0 ? `${rounds} CD:${cd}T` : `${rounds} CYCLING`;
              } else if (low) {
                textColor = 'text-[#D69A3A] font-semibold';
              }

              return (
                <span key={mount.mountKey} className={`tabular-telemetry whitespace-nowrap ${textColor}`}>
                  <span className="text-[#8C9187]">{displayLabel}</span> {suffix}
                </span>
              );
            })}

            {snapshot.pdat.mounts > 0 ? (
              <span
                className={`tabular-telemetry whitespace-nowrap ${
                  snapshot.pdat.rounds < 30
                    ? 'font-semibold text-[#E08A7E]'
                    : snapshot.pdat.roundsMax > 0 && snapshot.pdat.rounds / snapshot.pdat.roundsMax <= 0.25
                      ? 'font-semibold text-[#D69A3A]'
                      : 'text-[#D8D7C8]'
                }`}
              >
                <span className="text-[#8C9187]">PDAT</span>{' '}
                {snapshot.pdat.rounds < 30 ? 'DRY' : snapshot.pdat.rounds}
              </span>
            ) : null}
          </div>
        </div>
      </div>

      {/* Squad row: wingman chips left, Priya 4-bar signal right */}
      <div className="flex items-center justify-between gap-2 border-t border-[#343B32] pt-1.5">
        <WingmanChips wingmen={snapshot.wingmen} />
        <PriyaSignalMeter signal={snapshot.priyaSignal} />
      </div>

      {/* Edge combat event log */}
      <CombatLog entries={snapshot.combatLog} />
    </section>
  );
}
