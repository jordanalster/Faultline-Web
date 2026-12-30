import { PARTS } from '../data/parts';
import {
  PDAT_MOUNTS,
  STARTER_LOADOUTS,
  WEAPONS,
  getWeaponArmKey,
  getWeaponLoadCapacity,
} from '../data/weapons';
import type {
  ArmorSections,
  CombatLogEntry,
  CombatLogSource,
  PdatState,
  SectionDamageProfile,
  WingmanChip,
} from '../types/combat';
import type { ActiveSortieSnapshot, ChassisId } from '../types/game';
import type { LoadoutConfig } from '../types/hangar';
import type { ChoiceOption } from '../types/story';
import { buildLoadoutWeaponIds, getWeaponRackLoad } from './loadoutStats';

const MAX_COMBAT_LOG = 12;

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

/** Deterministic PRNG step isolated from player rollCount sequence. */
function pdatRoll100(rngSeed: number, rollCount: number, index: number): number {
  let state = (rngSeed + Math.imul(rollCount + 17, 13007) + Math.imul(index + 3, 2654435761)) >>> 0;
  state = (state + 0x9e3779b9) >>> 0;
  let t = state;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  const unit = ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  return Math.floor(unit * 100) + 1;
}

export function createFullArmor(): ArmorSections {
  return { head: 100, core: 100, leftArm: 100, rightArm: 100, legs: 100 };
}

export function createScaledArmorFromHull(hull: number, maxHull: number): ArmorSections {
  const pct = maxHull > 0 ? clamp(Math.round((hull / maxHull) * 100), 0, 100) : 100;
  return { head: pct, core: pct, leftArm: pct, rightArm: pct, legs: pct };
}

export function computeHullFromSections(sections: ArmorSections, maxHull: number): number {
  if (sections.core <= 0) return 0;
  // Weighted average favoring core and legs.
  const weightedPct =
    sections.core * 0.4 +
    sections.legs * 0.2 +
    sections.leftArm * 0.14 +
    sections.rightArm * 0.14 +
    sections.head * 0.12;
  return clamp(Math.round((weightedPct / 100) * maxHull), 1, maxHull);
}

export function createInitialWeaponRounds(
  chassisId: ChassisId,
  extraAmmoRacks: Record<string, number> = {},
  loadout?: LoadoutConfig
): { weaponRounds: Record<string, number>; weaponRoundsMax: Record<string, number> } {
  const weaponIds = loadout ? buildLoadoutWeaponIds(loadout) : STARTER_LOADOUTS[chassisId].weaponIds;
  const weaponRounds: Record<string, number> = {};
  const weaponRoundsMax: Record<string, number> = {};

  for (const weaponId of weaponIds) {
    const def = WEAPONS[weaponId];
    if (!def || def.ammoClass === 'NONE') continue;
    const cap = loadout
      ? getWeaponRackLoad(weaponId, extraAmmoRacks, chassisId).totalRounds
      : getWeaponLoadCapacity(weaponId, extraAmmoRacks);
    weaponRounds[weaponId] = cap;
    weaponRoundsMax[weaponId] = cap;
  }

  return { weaponRounds, weaponRoundsMax };
}

export function createInitialPdat(
  chassisId: ChassisId,
  extraAmmoRacks: Record<string, number> = {},
  fittedPdatCount?: number
): PdatState {
  const maxMounts = PDAT_MOUNTS[chassisId];
  const mounts = typeof fittedPdatCount === 'number' ? Math.max(0, Math.min(maxMounts, fittedPdatCount)) : maxMounts;
  if (mounts <= 0) {
    return { mounts: 0, turretsOnline: 0, rounds: 0, roundsMax: 0, heatAdded: 0 };
  }
  const perTurretMax = getWeaponRackLoad('pd_mg', extraAmmoRacks, chassisId).totalRounds;
  const totalMax = mounts * perTurretMax;
  return {
    mounts,
    turretsOnline: mounts,
    rounds: totalMax,
    roundsMax: totalMax,
    heatAdded: 0,
  };
}

export function createInitialWingmen(
  contractId: string,
  deployedCompanionIds?: string[]
): WingmanChip[] {
  void contractId;
  const ids =
    deployedCompanionIds && deployedCompanionIds.length > 0
      ? deployedCompanionIds
      : ['rossi', 'teague'];
  const chips: WingmanChip[] = [];

  for (const rawId of ids) {
    if (rawId === 'rossi') {
      chips.push({
        companionId: 'rossi',
        callsign: 'ROSSI-02',
        frame: 'ASSAULT',
        hullPct: 96,
        heatPct: 16,
        status: 'OK',
        pdatMounts: 2,
        pdatRounds: 2 * WEAPONS.pd_mg.standardRounds,
        pdatState: 'IDLE',
      });
    } else if (rawId === 'teague' || rawId === 'tig') {
      chips.push({
        companionId: 'tig',
        callsign: 'TIG-09',
        frame: 'SCOUT',
        hullPct: 94,
        heatPct: 20,
        status: 'OK',
        pdatMounts: 0,
        pdatRounds: 0,
        pdatState: 'NONE',
      });
    } else if (rawId === 'droz') {
      chips.push({
        companionId: 'droz',
        callsign: 'ANVIL-4',
        frame: 'HEAVY',
        hullPct: 98,
        heatPct: 14,
        status: 'OK',
        pdatMounts: 1,
        pdatRounds: WEAPONS.pd_mg.standardRounds,
        pdatState: 'IDLE',
      });
    }
  }

  return chips;
}

export function syncLegacyAmmoTotals(
  weaponRounds: Record<string, number>,
  weaponRoundsMax: Record<string, number>
): { ammo: number; maxAmmo: number } {
  let remainingUses = 0;
  let maxUses = 0;

  for (const weaponId of Object.keys(weaponRoundsMax)) {
    const def = WEAPONS[weaponId];
    if (!def || def.ammoClass === 'NONE' || def.roundsPerUse <= 0) continue;
    remainingUses += Math.floor((weaponRounds[weaponId] ?? 0) / def.roundsPerUse);
    maxUses += Math.floor((weaponRoundsMax[weaponId] ?? 0) / def.roundsPerUse);
  }

  if (maxUses <= 0) {
    return { ammo: 0, maxAmmo: 0 };
  }
  return { ammo: clamp(remainingUses, 0, maxUses), maxAmmo: maxUses };
}

export function getPrimaryAmmoWeaponId(
  chassisId: ChassisId,
  snapshot: ActiveSortieSnapshot,
  loadout?: LoadoutConfig
): string | null {
  if (loadout) {
    const rightWeaponId = loadout.rightArmId ? PARTS[loadout.rightArmId]?.weaponId ?? null : null;
    if (rightWeaponId && WEAPONS[rightWeaponId]?.ammoClass !== 'NONE' && !snapshot.jettisonedWeaponIds.includes(rightWeaponId)) {
      return rightWeaponId;
    }
    const ids = buildLoadoutWeaponIds(loadout);
    const fallback = ids.find((id) => WEAPONS[id]?.ammoClass !== 'NONE' && !snapshot.jettisonedWeaponIds.includes(id)) ?? null;
    return fallback;
  }
  const starter = STARTER_LOADOUTS[chassisId];
  const candidate = starter.rightArmWeaponId ?? starter.weaponIds.find((id) => WEAPONS[id]?.ammoClass !== 'NONE') ?? null;
  if (!candidate) return null;
  if (snapshot.jettisonedWeaponIds.includes(candidate)) return null;
  return candidate;
}

export function isWeaponLowAmmo(snapshot: ActiveSortieSnapshot, weaponId: string): boolean {
  const def = WEAPONS[weaponId];
  if (!def || def.ammoClass === 'NONE') return false;
  const maxRounds = snapshot.weaponRoundsMax[weaponId] ?? def.standardRounds;
  if (maxRounds <= 0) return false;
  const current = snapshot.weaponRounds[weaponId] ?? 0;
  return current > 0 && current / maxRounds <= 0.25;
}

export function isWeaponDry(snapshot: ActiveSortieSnapshot, weaponId: string): boolean {
  const def = WEAPONS[weaponId];
  if (!def || def.ammoClass === 'NONE') return false;
  const current = snapshot.weaponRounds[weaponId] ?? 0;
  return current < def.roundsPerUse;
}

export function isWeaponArmOffline(chassisId: ChassisId, snapshot: ActiveSortieSnapshot, weaponId: string): boolean {
  const armKey = getWeaponArmKey(chassisId, weaponId);
  if (!armKey) return false;
  return snapshot.armorSections[armKey] <= 0;
}

export function canChassisBrace(chassisId: ChassisId): boolean {
  return chassisId === 'HEAVY_BIPED';
}

export function getWeaponCooldownRemaining(
  snapshot: ActiveSortieSnapshot,
  weaponId: string
): number {
  return Math.max(0, Math.round(snapshot.weaponCooldowns?.[weaponId] ?? 0));
}

export function isWeaponOnCooldown(
  snapshot: ActiveSortieSnapshot,
  weaponId: string
): boolean {
  return getWeaponCooldownRemaining(snapshot, weaponId) > 0;
}

export function isWeaponCycling(snapshot: ActiveSortieSnapshot, weaponId: string): boolean {
  return snapshot.cyclingWeaponIds.includes(weaponId) || isWeaponOnCooldown(snapshot, weaponId);
}

export function isAttackChoice(choice: ChoiceOption): boolean {
  if (choice.fireKind === 'NONE') return false;
  return (
    choice.fireKind === 'PRIMARY' ||
    choice.fireKind === 'BIG_GUN' ||
    choice.fireKind === 'SHOULDER' ||
    choice.fireKind === 'MELEE' ||
    choice.actionTag === 'PRIMARY' ||
    choice.actionTag === 'MELEE'
  );
}

export function getEquippedCombatWeaponIds(
  chassisId: ChassisId,
  loadout?: LoadoutConfig
): string[] {
  const ids = loadout ? buildLoadoutWeaponIds(loadout) : STARTER_LOADOUTS[chassisId].weaponIds;
  return ids.filter((id) => {
    const def = WEAPONS[id];
    return Boolean(def && def.fireMode !== 'PDAT');
  });
}

export function hasLowAmmoWarning(snapshot: ActiveSortieSnapshot): boolean {
  for (const weaponId of Object.keys(snapshot.weaponRoundsMax)) {
    if (snapshot.jettisonedWeaponIds.includes(weaponId)) continue;
    if (isWeaponLowAmmo(snapshot, weaponId)) return true;
  }
  return false;
}

export function spendRounds(
  weaponRounds: Record<string, number>,
  weaponId: string,
  ammoUses: number
): { nextRounds: Record<string, number>; spent: number; hudLabel: string } {
  const def = WEAPONS[weaponId];
  if (!def || def.ammoClass === 'NONE' || ammoUses <= 0) {
    return { nextRounds: { ...weaponRounds }, spent: 0, hudLabel: '' };
  }
  const current = weaponRounds[weaponId] ?? 0;
  const cost = ammoUses * def.roundsPerUse;
  const actualSpent = Math.min(current, cost);
  return {
    nextRounds: {
      ...weaponRounds,
      [weaponId]: Math.max(0, current - cost),
    },
    spent: actualSpent,
    hudLabel: def.hudLabel,
  };
}

export function addResupplyRounds(
  weaponRounds: Record<string, number>,
  weaponRoundsMax: Record<string, number>,
  chassisId: ChassisId,
  flag: 'AMMO_CACHE' | 'AMMO_WRECK'
): { nextRounds: Record<string, number>; logText: string } {
  const loadout = STARTER_LOADOUTS[chassisId];
  const nextRounds = { ...weaponRounds };
  const addedNotes: string[] = [];

  for (const weaponId of loadout.weaponIds) {
    const def = WEAPONS[weaponId];
    if (!def || def.ammoClass === 'NONE') continue;
    const cap = weaponRoundsMax[weaponId] ?? def.standardRounds;
    const cur = nextRounds[weaponId] ?? 0;
    const gain = def.ammoClass === 'SHELL' ? 2 : def.ammoClass === 'ROCKET' ? 2 : 60;
    const next = clamp(cur + gain, 0, cap);
    if (next > cur) {
      nextRounds[weaponId] = next;
      addedNotes.push(`${def.hudLabel} +${next - cur}`);
    }
  }

  return {
    nextRounds,
    logText:
      addedNotes.length > 0
        ? `${flag === 'AMMO_CACHE' ? 'CACHE' : 'WRECK'}: ${addedNotes.join(', ')}`
        : `${flag === 'AMMO_CACHE' ? 'CACHE' : 'WRECK'}: racks already full`,
  };
}

export function cycleAutoloaders(
  currentCyclingIds: string[],
  firedWeaponId: string | null
): string[] {
  // Clear prior turn's cycling weapons, then queue the newly fired autoloader if applicable.
  const next: string[] = [];
  if (firedWeaponId) {
    const def = WEAPONS[firedWeaponId];
    if (def?.autoloaderCycle) {
      next.push(firedWeaponId);
    }
  }
  // Ignore previous ids once the beat ends.
  void currentCyclingIds;
  return next;
}

export function routeSectionDamage(
  sections: ArmorSections,
  totalHullDamage: number,
  profile: SectionDamageProfile = 'standard'
): { nextSections: ArmorSections; damagedNotes: string[] } {
  if (totalHullDamage <= 0) {
    return { nextSections: { ...sections }, damagedNotes: [] };
  }

  const next = { ...sections };
  const dmg = Math.abs(totalHullDamage);

  const splits: Record<SectionDamageProfile, ArmorSections> = {
    standard: { core: 0.5, rightArm: 0.16, leftArm: 0.14, legs: 0.12, head: 0.08 },
    drone: { core: 0.34, head: 0.24, rightArm: 0.18, leftArm: 0.16, legs: 0.08 },
    ambush: { core: 0.4, head: 0.22, leftArm: 0.16, rightArm: 0.14, legs: 0.08 },
    heavy: { core: 0.44, legs: 0.28, rightArm: 0.12, leftArm: 0.1, head: 0.06 },
    melee: { core: 0.36, legs: 0.24, leftArm: 0.18, rightArm: 0.16, head: 0.06 },
  };

  const w = splits[profile];
  // Scale slightly so visible section wear matches the impact feel without wiping core in one light hit.
  const sectionPool = Math.max(4, Math.round(dmg * 1.4));
  const keys: (keyof ArmorSections)[] = ['head', 'core', 'leftArm', 'rightArm', 'legs'];
  const damagedNotes: string[] = [];

  for (const key of keys) {
    const loss = Math.round(sectionPool * w[key]);
    if (loss > 0 && next[key] > 0) {
      next[key] = clamp(next[key] - loss, 0, 100);
      if (next[key] === 0) {
        const label =
          key === 'head'
            ? 'HEAD'
            : key === 'core'
              ? 'CORE'
              : key === 'leftArm'
                ? 'LA'
                : key === 'rightArm'
                  ? 'RA'
                  : 'LEGS';
        damagedNotes.push(`${label} 0`);
      }
    }
  }

  return { nextSections: next, damagedNotes };
}

export function applyStability(
  chassisId: ChassisId,
  currentStability: number,
  maxStability: number,
  delta: number,
  currentStaggeredTurns: number
): { stability: number; staggeredTurns: number; becameStaggered: boolean; recovered: boolean } {
  let stability = currentStability;
  let staggeredTurns = currentStaggeredTurns;
  let becameStaggered = false;
  let recovered = false;

  if (delta < 0) {
    const mult = chassisId === 'SCOUT' ? 1.3 : chassisId === 'HEAVY_QUAD' ? 0.6 : 1.0;
    const adjustedLoss = Math.round(Math.abs(delta) * mult);
    stability = clamp(stability - adjustedLoss, 0, maxStability);
    if (stability <= 0) {
      staggeredTurns = 1;
      becameStaggered = true;
    }
  } else if (delta > 0) {
    stability = clamp(stability + delta, 0, maxStability);
  }

  // If no new stagger hit was applied and unit was already staggered, recover at beat transition.
  if (!becameStaggered && currentStaggeredTurns > 0) {
    staggeredTurns = Math.max(0, currentStaggeredTurns - 1);
    if (staggeredTurns === 0 && stability < 45) {
      stability = Math.min(maxStability, 45);
      recovered = true;
    }
  }

  return { stability, staggeredTurns, becameStaggered, recovered };
}

export interface PointDefenseResult {
  pdat: PdatState;
  wingmen: WingmanChip[];
  heatAdded: number;
  intercepted: number;
  leakedDrones: number;
  droneDamage: number;
  logs: CombatLogEntry[];
}

export function runPointDefense(
  snapshot: ActiveSortieSnapshot,
  incomingDrones: number,
  beatIndex: number
): PointDefenseResult {
  const pdat: PdatState = { ...snapshot.pdat, heatAdded: 0 };
  const wingmen: WingmanChip[] = snapshot.wingmen.map((w) => ({
    ...w,
    pdatState: w.pdatMounts > 0 ? (w.pdatRounds >= 30 ? 'IDLE' : 'DRY') : 'NONE',
  }));
  const logs: CombatLogEntry[] = [];

  if (incomingDrones <= 0) {
    return {
      pdat,
      wingmen,
      heatAdded: 0,
      intercepted: 0,
      leakedDrones: 0,
      droneDamage: 0,
      logs,
    };
  }

  const baseChance =
    60 + (snapshot.priyaSignal >= 70 ? 10 : 0) - (snapshot.staggeredTurns > 0 ? 10 : 0);
  const interceptChance = clamp(baseChance, 25, 90);

  let remainingDrones = incomingDrones;
  let intercepted = 0;
  let heatAdded = 0;
  let burstIdx = 0;

  // 1. Player PDAT turrets fire one 30-round burst each before choice resolves.
  if (pdat.mounts > 0 && pdat.turretsOnline > 0 && snapshot.staggeredTurns === 0) {
    for (let t = 0; t < pdat.turretsOnline && remainingDrones > 0; t += 1) {
      if (pdat.rounds < 30) {
        logs.push({ beatIndex, source: 'PDAT', text: 'PDAT turret DRY — out of 12.7mm belt' });
        break;
      }
      pdat.rounds -= 30;
      heatAdded += 3;
      pdat.heatAdded += 3;
      const roll = pdatRoll100(snapshot.rngSeed, snapshot.rollCount, burstIdx++);
      if (roll <= interceptChance) {
        remainingDrones -= 1;
        intercepted += 1;
        logs.push({ beatIndex, source: 'PDAT', text: '12.7mm burst — diving drone destroyed' });
      } else {
        logs.push({ beatIndex, source: 'PDAT', text: '12.7mm burst — drone slipped tether arc' });
      }
    }
  }

  // 2. Wingman PDAT cover: ROSSI-02 (Assault, 2 turrets) may intercept remaining drones aimed at the player with normal intercept rolls.
  if (remainingDrones > 0) {
    const rossi = wingmen.find((w) => w.companionId === 'rossi' && w.status !== 'OUT' && w.pdatMounts > 0);
    if (rossi) {
      let rossiFired = false;
      for (let t = 0; t < rossi.pdatMounts && remainingDrones > 0; t += 1) {
        if (rossi.pdatRounds < 30) {
          rossi.pdatState = 'DRY';
          break;
        }
        rossiFired = true;
        rossi.pdatRounds -= 30;
        rossi.heatPct = clamp(rossi.heatPct + 5, 0, 100);
        const roll = pdatRoll100(snapshot.rngSeed, snapshot.rollCount, burstIdx++);
        if (roll <= interceptChance) {
          remainingDrones -= 1;
          intercepted += 1;
          logs.push({ beatIndex, source: 'ROSSI-02', text: 'PDAT // ROSSI-02: burst, drone down' });
        } else {
          logs.push({ beatIndex, source: 'ROSSI-02', text: 'PDAT // ROSSI-02: covering burst missed' });
        }
      }
      if (rossiFired) {
        rossi.pdatState = rossi.pdatRounds >= 30 ? 'ENGAGING' : 'DRY';
      }
    }
  }

  const droneDamage = remainingDrones * 4;
  if (remainingDrones > 0) {
    logs.push({
      beatIndex,
      source: 'RIG',
      text: `${remainingDrones} tethered drone${remainingDrones > 1 ? 's' : ''} hit & detonated`,
    });
  }

  return {
    pdat,
    wingmen,
    heatAdded,
    intercepted,
    leakedDrones: remainingDrones,
    droneDamage,
    logs,
  };
}

export function pushCombatLog(
  existing: CombatLogEntry[],
  entries: CombatLogEntry[]
): CombatLogEntry[] {
  if (entries.length === 0) return existing;
  return [...existing, ...entries].slice(-MAX_COMBAT_LOG);
}

export function resolveChoiceWeaponId(
  choice: ChoiceOption,
  chassisId: ChassisId,
  snapshot: ActiveSortieSnapshot,
  loadout?: LoadoutConfig,
  selectedWeaponId?: string
): string | null {
  if (selectedWeaponId && WEAPONS[selectedWeaponId]?.fireMode !== 'PDAT' && isAttackChoice(choice)) {
    return selectedWeaponId;
  }
  if (choice.selectedWeaponId && WEAPONS[choice.selectedWeaponId]?.fireMode !== 'PDAT') {
    return choice.selectedWeaponId;
  }
  if (choice.weaponId) return choice.weaponId;
  if (
    choice.fireKind === 'MELEE' ||
    choice.fireKind === 'NONE' ||
    choice.tactic === 'melee' ||
    choice.tactic === 'brace' ||
    choice.tactic === 'hold' ||
    choice.tactic === 'dialogue' ||
    choice.actionTag === 'COMMS' ||
    choice.actionTag === 'BRACE' ||
    choice.actionTag === 'DISCIPLINE' ||
    choice.actionTag === 'CHALLENGE' ||
    choice.actionTag === 'OBSERVE' ||
    choice.actionTag === 'STEALTH' ||
    choice.actionTag === 'THRUSTER'
  ) {
    return null;
  }
  // Map shoulder fireKind to equipped shoulder weapon when present
  if (choice.fireKind === 'SHOULDER' && loadout) {
    const shId = loadout.shoulderRightId ?? loadout.shoulderLeftId;
    const shWeapon = shId ? PARTS[shId]?.weaponId ?? null : null;
    if (shWeapon && !snapshot.jettisonedWeaponIds.includes(shWeapon)) {
      return shWeapon;
    }
  }
  return getPrimaryAmmoWeaponId(chassisId, snapshot, loadout);
}

export function getChoiceDisabledReason(
  choice: ChoiceOption,
  chassisId: ChassisId,
  snapshot: ActiveSortieSnapshot,
  loadout?: LoadoutConfig,
  selectedWeaponId?: string
): 'DRY' | 'CYCLING' | 'OFFLINE' | 'COOLDOWN' | null {
  const weaponId = resolveChoiceWeaponId(choice, chassisId, snapshot, loadout, selectedWeaponId);
  if (!weaponId) return null;
  const def = WEAPONS[weaponId];
  if (!def) return null;

  if (snapshot.jettisonedWeaponIds.includes(weaponId)) return 'DRY';
  if (isWeaponArmOffline(chassisId, snapshot, weaponId)) return 'OFFLINE';
  if (isWeaponOnCooldown(snapshot, weaponId)) return 'COOLDOWN';
  if (def.ammoClass === 'NONE') return null;

  if (snapshot.cyclingWeaponIds.includes(weaponId)) return 'CYCLING';
  const isOverriding = Boolean(selectedWeaponId && selectedWeaponId !== choice.weaponId && !choice.weaponId && isAttackChoice(choice));
  const neededUses = isOverriding ? 1 : (choice.ammoUses ?? 1);
  const remaining = snapshot.weaponRounds[weaponId] ?? 0;
  if (remaining < neededUses * def.roundsPerUse) return 'DRY';
  return null;
}

export function buildDryWeaponOptions(
  chassisId: ChassisId,
  snapshot: ActiveSortieSnapshot,
  nextBeatId: string | null,
  finishesSortie?: boolean,
  loadout?: LoadoutConfig
): ChoiceOption[] {
  const primaryId = getPrimaryAmmoWeaponId(chassisId, snapshot, loadout);
  if (!primaryId) return [];
  const def = WEAPONS[primaryId];
  if (!def || def.ammoClass === 'NONE') return [];
  if (!isWeaponDry(snapshot, primaryId)) return [];

  const equippedIds = loadout ? buildLoadoutWeaponIds(loadout) : STARTER_LOADOUTS[chassisId].weaponIds;
  const hasPileSpike = equippedIds.includes('sc_pile_mk1') || equippedIds.includes('sc_pile_mk2');
  const wingman = snapshot.wingmen.find((w) => w.status !== 'OUT');

  const options: ChoiceOption[] = [
    {
      id: `dry_melee_${snapshot.beatIndex}`,
      actionTag: 'MELEE',
      label: hasPileSpike ? 'Drive in with the Pile Spike' : 'Close in for a blunt shoulder strike',
      subtext: 'Zero ammo required. High strain close-quarters press.',
      risky: true,
      stat: 'nerve',
      baseProfile: 'aggressive',
      tactic: 'melee',
      fireKind: 'MELEE',
      deltas: { hull: -10, stability: -12, heat: 6, enemyProgress: 28, enemiesDown: 1 },
      failDeltas: { hull: -22, stability: -24, heat: 10, enemyProgress: 10 },
      resolutionSpeaker: 'TIG',
      resolutionLines: {
        CRIT: 'Clean impact through wet sparks—steel crumples inward and gives you breathing room.',
        SUCCESS: 'You shove through close return fire and knock the threat back off the rail line.',
        PARTIAL: 'The strike lands hard enough to clear space, though recoil rings through your knees.',
        FAIL: 'You lunge short on slick iron and eat a bruising hit across your chassis.',
      },
      nextBeatId,
      finishesSortie,
      victoryOnFinish: true,
    },
    {
      id: `dry_jettison_${primaryId}_${snapshot.beatIndex}`,
      actionTag: 'DISCIPLINE',
      label: `Jettison empty ${def.name}`,
      subtext: 'Release dead iron off the mount to shed weight for the rest of the sortie.',
      risky: false,
      tactic: 'hold',
      fireKind: 'NONE',
      jettisonWeaponId: primaryId,
      deltas: { stability: 12, heat: -6, enemyProgress: 12 },
      resolutionSpeaker: 'SYSTEM',
      resolutionLines: {
        CRIT: `Explosive bolts shear the dry ${def.name} onto the bridge ballast.`,
        SUCCESS: `Explosive bolts shear the dry ${def.name} onto the bridge ballast.`,
        PARTIAL: `Explosive bolts shear the dry ${def.name} onto the bridge ballast.`,
        FAIL: `Explosive bolts shear the dry ${def.name} onto the bridge ballast.`,
      },
      nonRiskyResolutionLine: `Mount clamps blow clear with a dull thud. Your dry ${def.name} clatters onto the viaduct ballast, lightening the frame.`,
      nextBeatId,
      finishesSortie,
      victoryOnFinish: true,
    },
    {
      id: `dry_wingman_${snapshot.beatIndex}`,
      actionTag: 'COMMS',
      label: `Call ${wingman?.callsign ?? 'ROSSI-02'} for covering fire`,
      subtext: 'Wingman burns ballistic bursts while you reposition safely.',
      risky: false,
      tactic: 'hold',
      fireKind: 'NONE',
      grantsWingmanCover: true,
      deltas: { heat: -8, stability: 18, enemyProgress: 20 },
      resolutionSpeaker: wingman?.companionId === 'tig' ? 'TIG' : 'ROSSI',
      resolutionLines: {
        CRIT: 'Covering ballistic fire walks right across the span.',
        SUCCESS: 'Covering ballistic fire walks right across the span.',
        PARTIAL: 'Covering ballistic fire walks right across the span.',
        FAIL: 'Covering ballistic fire walks right across the span.',
      },
      nonRiskyResolutionLine: `${wingman?.callsign ?? 'ROSSI-02'} cuts across the wire with steady autocannon bursts, pinning the lane while you clear your heat load.`,
      nextBeatId,
      finishesSortie,
      victoryOnFinish: true,
    },
  ];

  return options;
}

export function getSourceForSpeaker(speaker: string): CombatLogSource {
  if (speaker === 'ROSSI') return 'ROSSI-02';
  if (speaker === 'TIG') return 'TIG-09';
  if (speaker === 'STATIC') return 'STATIC-4';
  return 'RIG';
}
