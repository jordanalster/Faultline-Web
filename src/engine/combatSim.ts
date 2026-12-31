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
  MountedWeapon,
  PdatState,
  SectionDamageProfile,
  WeaponDef,
  WeaponMountKey,
  WingmanChip,
} from '../types/combat';
import type { ActiveSortieSnapshot, ChassisId } from '../types/game';
import type { LoadoutConfig } from '../types/hangar';
import type { ChoiceOption, SortieBeat } from '../types/story';
import { buildLoadoutWeaponIds, getWeaponRackLoad } from './loadoutStats';

const MAX_COMBAT_LOG = 12;

export const WEAPON_MOUNT_KEYS: WeaponMountKey[] = [
  'RIGHT_ARM',
  'LEFT_ARM',
  'SHOULDER_L',
  'SHOULDER_R',
];

const CLOSE_RANGE_RE = /close[\s-]quarters|boarding|knife[\s-]range|inside[\s-]range/i;

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

export function isWeaponMountKey(value: string | null | undefined): value is WeaponMountKey {
  return (
    value === 'RIGHT_ARM' ||
    value === 'LEFT_ARM' ||
    value === 'SHOULDER_L' ||
    value === 'SHOULDER_R'
  );
}

export function getMountTagLabel(mountKey: WeaponMountKey): string {
  switch (mountKey) {
    case 'RIGHT_ARM':
      return 'R-ARM';
    case 'LEFT_ARM':
      return 'L-ARM';
    case 'SHOULDER_L':
      return 'SHLD L';
    case 'SHOULDER_R':
      return 'SHLD R';
  }
}

export function getFireModeLabel(def: WeaponDef): string {
  switch (def.fireMode) {
    case 'ARTILLERY':
      return def.roundsPerUse === 1 ? 'SINGLE SHOT' : 'ARTILLERY';
    case 'SEMI_AUTO':
      return 'SEMI-AUTO';
    case 'AUTO':
      return 'FULL-AUTO';
    case 'ORDNANCE':
      return 'ROCKETS';
    case 'MELEE':
      return 'MELEE';
    default:
      return def.fireMode;
  }
}

export function isBeatCloseRange(beat: SortieBeat): boolean {
  if (
    beat.choices.some(
      (c) => c.tactic === 'melee' || c.fireKind === 'MELEE' || c.actionTag === 'MELEE'
    )
  ) {
    return true;
  }
  const combined = [
    beat.title,
    beat.narration.join(' '),
    beat.dialogue.map((d) => d.text).join(' '),
    beat.entryLogLine ?? '',
    (beat.contacts ?? []).join(' '),
  ].join(' ');
  return CLOSE_RANGE_RE.test(combined);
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

export function getMountedCombatWeapons(
  chassisId: ChassisId,
  loadout?: LoadoutConfig
): MountedWeapon[] {
  const result: MountedWeapon[] = [];

  if (loadout) {
    const slots: { mountKey: WeaponMountKey; partId: string | null }[] = [
      { mountKey: 'RIGHT_ARM', partId: loadout.rightArmId },
      { mountKey: 'LEFT_ARM', partId: loadout.leftArmId },
      { mountKey: 'SHOULDER_L', partId: loadout.shoulderLeftId },
      { mountKey: 'SHOULDER_R', partId: loadout.shoulderRightId },
    ];
    for (const slot of slots) {
      if (!slot.partId) continue;
      const part = PARTS[slot.partId];
      const weaponId = part?.weaponId;
      if (!weaponId) continue;
      const def = WEAPONS[weaponId];
      if (!def || def.fireMode === 'PDAT') continue;
      result.push({ mountKey: slot.mountKey, partId: slot.partId, weaponId });
    }
    return result;
  }

  const starter = STARTER_LOADOUTS[chassisId];
  const starterSlots: { mountKey: WeaponMountKey; weaponId: string | null }[] = [
    { mountKey: 'RIGHT_ARM', weaponId: starter.rightArmWeaponId },
    { mountKey: 'LEFT_ARM', weaponId: starter.leftArmWeaponId },
    { mountKey: 'SHOULDER_R', weaponId: starter.shoulderWeaponId },
  ];
  for (const slot of starterSlots) {
    if (!slot.weaponId) continue;
    const def = WEAPONS[slot.weaponId];
    if (!def || def.fireMode === 'PDAT') continue;
    result.push({ mountKey: slot.mountKey, partId: slot.weaponId, weaponId: slot.weaponId });
  }
  return result;
}

export function getMountWeaponId(
  mountKey: string | null | undefined,
  chassisId: ChassisId,
  loadout?: LoadoutConfig
): string | null {
  if (!isWeaponMountKey(mountKey)) return null;
  const mounts = getMountedCombatWeapons(chassisId, loadout);
  return mounts.find((m) => m.mountKey === mountKey)?.weaponId ?? null;
}

export function createInitialMountRounds(
  chassisId: ChassisId,
  extraAmmoRacks: Record<string, number> = {},
  loadout?: LoadoutConfig
): {
  mountRounds: Record<string, number>;
  mountRoundsMax: Record<string, number>;
  mounts: MountedWeapon[];
} {
  const mounts = getMountedCombatWeapons(chassisId, loadout);
  const mountRounds: Record<string, number> = {};
  const mountRoundsMax: Record<string, number> = {};

  for (const mount of mounts) {
    const def = WEAPONS[mount.weaponId];
    if (!def || def.ammoClass === 'NONE') continue;
    const cap = loadout
      ? getWeaponRackLoad(mount.weaponId, extraAmmoRacks, chassisId).totalRounds
      : getWeaponLoadCapacity(mount.weaponId, extraAmmoRacks);
    mountRounds[mount.mountKey] = cap;
    mountRoundsMax[mount.mountKey] = cap;
  }

  return { mountRounds, mountRoundsMax, mounts };
}

export function syncWeaponTotalsFromMounts(
  mounts: MountedWeapon[],
  mountRounds: Record<string, number>,
  mountRoundsMax: Record<string, number>
): { weaponRounds: Record<string, number>; weaponRoundsMax: Record<string, number> } {
  const weaponRounds: Record<string, number> = {};
  const weaponRoundsMax: Record<string, number> = {};

  for (const mount of mounts) {
    const def = WEAPONS[mount.weaponId];
    if (!def || def.ammoClass === 'NONE') continue;
    const cur = mountRounds[mount.mountKey] ?? 0;
    const max = mountRoundsMax[mount.mountKey] ?? 0;
    weaponRounds[mount.weaponId] = (weaponRounds[mount.weaponId] ?? 0) + cur;
    weaponRoundsMax[mount.weaponId] = (weaponRoundsMax[mount.weaponId] ?? 0) + max;
  }

  return { weaponRounds, weaponRoundsMax };
}

export function syncWeaponCooldownsFromMounts(
  mounts: MountedWeapon[],
  mountCooldowns: Record<string, number>
): Record<string, number> {
  const weaponCooldowns: Record<string, number> = {};
  for (const mount of mounts) {
    const cd = Math.max(0, Math.round(mountCooldowns[mount.mountKey] ?? 0));
    if (cd > 0) {
      weaponCooldowns[mount.weaponId] = Math.max(weaponCooldowns[mount.weaponId] ?? 0, cd);
    }
  }
  return weaponCooldowns;
}

export function createInitialWeaponRounds(
  chassisId: ChassisId,
  extraAmmoRacks: Record<string, number> = {},
  loadout?: LoadoutConfig
): { weaponRounds: Record<string, number>; weaponRoundsMax: Record<string, number> } {
  const { mountRounds, mountRoundsMax, mounts } = createInitialMountRounds(
    chassisId,
    extraAmmoRacks,
    loadout
  );
  return syncWeaponTotalsFromMounts(mounts, mountRounds, mountRoundsMax);
}

export function createInitialPdat(
  chassisId: ChassisId,
  extraAmmoRacks: Record<string, number> = {},
  fittedPdatCount?: number
): PdatState {
  const maxMounts = PDAT_MOUNTS[chassisId];
  const mounts =
    typeof fittedPdatCount === 'number'
      ? Math.max(0, Math.min(maxMounts, fittedPdatCount))
      : maxMounts;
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
        callsign: 'ROSS-02',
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

export function getMountRounds(
  snapshot: ActiveSortieSnapshot,
  mountKey: WeaponMountKey,
  weaponId: string
): { current: number; max: number } {
  const def = WEAPONS[weaponId];
  const hasMountRounds =
    snapshot.mountRounds &&
    Object.prototype.hasOwnProperty.call(snapshot.mountRounds, mountKey);
  const hasMountMax =
    snapshot.mountRoundsMax &&
    Object.prototype.hasOwnProperty.call(snapshot.mountRoundsMax, mountKey);

  const max = hasMountMax
    ? snapshot.mountRoundsMax[mountKey]
    : snapshot.weaponRoundsMax[weaponId] ?? def?.standardRounds ?? 0;
  const current = hasMountRounds
    ? snapshot.mountRounds[mountKey]
    : snapshot.weaponRounds[weaponId] ?? 0;
  return { current, max };
}

export function isMountLowAmmo(
  snapshot: ActiveSortieSnapshot,
  mountKey: WeaponMountKey,
  weaponId: string
): boolean {
  const def = WEAPONS[weaponId];
  if (!def || def.ammoClass === 'NONE') return false;
  const { current, max } = getMountRounds(snapshot, mountKey, weaponId);
  if (max <= 0) return false;
  return current > 0 && current / max <= 0.25;
}

export function isMountDry(
  snapshot: ActiveSortieSnapshot,
  mountKey: WeaponMountKey,
  weaponId: string
): boolean {
  const def = WEAPONS[weaponId];
  if (!def || def.ammoClass === 'NONE') return false;
  const { current } = getMountRounds(snapshot, mountKey, weaponId);
  return current < def.roundsPerUse;
}

export function isMountArmOffline(
  snapshot: ActiveSortieSnapshot,
  mountKey: WeaponMountKey
): boolean {
  if (mountKey === 'RIGHT_ARM') return snapshot.armorSections.rightArm <= 0;
  if (mountKey === 'LEFT_ARM') return snapshot.armorSections.leftArm <= 0;
  return false;
}

export function getMountCooldownRemaining(
  snapshot: ActiveSortieSnapshot,
  mountKey: WeaponMountKey
): number {
  return Math.max(0, Math.round(snapshot.mountCooldowns?.[mountKey] ?? 0));
}

export function isMountOnCooldown(
  snapshot: ActiveSortieSnapshot,
  mountKey: WeaponMountKey
): boolean {
  return getMountCooldownRemaining(snapshot, mountKey) > 0;
}

export function isMountReady(
  snapshot: ActiveSortieSnapshot,
  mount: MountedWeapon
): boolean {
  const def = WEAPONS[mount.weaponId];
  if (!def) return false;
  if (snapshot.jettisonedWeaponIds.includes(mount.weaponId)) return false;
  if (isMountArmOffline(snapshot, mount.mountKey)) return false;
  if (getMountCooldownRemaining(snapshot, mount.mountKey) > 0) return false;
  if (def.ammoClass !== 'NONE' && isMountDry(snapshot, mount.mountKey, mount.weaponId)) {
    return false;
  }
  return true;
}

export function getReadyNonMeleeMounts(
  snapshot: ActiveSortieSnapshot,
  chassisId: ChassisId,
  loadout?: LoadoutConfig
): MountedWeapon[] {
  return getMountedCombatWeapons(chassisId, loadout).filter((mount) => {
    const def = WEAPONS[mount.weaponId];
    if (!def || def.fireMode === 'MELEE') return false;
    return isMountReady(snapshot, mount);
  });
}

export function getPrimaryMount(
  chassisId: ChassisId,
  snapshot: ActiveSortieSnapshot,
  loadout?: LoadoutConfig
): MountedWeapon | null {
  const mounts = getMountedCombatWeapons(chassisId, loadout);
  const rightMount = mounts.find(
    (m) =>
      m.mountKey === 'RIGHT_ARM' &&
      WEAPONS[m.weaponId]?.ammoClass !== 'NONE' &&
      !snapshot.jettisonedWeaponIds.includes(m.weaponId)
  );
  if (rightMount) return rightMount;
  return (
    mounts.find(
      (m) =>
        WEAPONS[m.weaponId]?.ammoClass !== 'NONE' &&
        !snapshot.jettisonedWeaponIds.includes(m.weaponId)
    ) ?? null
  );
}

export function getPrimaryAmmoWeaponId(
  chassisId: ChassisId,
  snapshot: ActiveSortieSnapshot,
  loadout?: LoadoutConfig
): string | null {
  return getPrimaryMount(chassisId, snapshot, loadout)?.weaponId ?? null;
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

export function isWeaponArmOffline(
  chassisId: ChassisId,
  snapshot: ActiveSortieSnapshot,
  weaponId: string
): boolean {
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

export function spendMountRounds(
  mountRounds: Record<string, number>,
  mountKey: WeaponMountKey,
  weaponId: string,
  ammoUses: number
): { nextMountRounds: Record<string, number>; spent: number; hudLabel: string } {
  const def = WEAPONS[weaponId];
  if (!def || def.ammoClass === 'NONE' || ammoUses <= 0) {
    return { nextMountRounds: { ...mountRounds }, spent: 0, hudLabel: '' };
  }
  const current = mountRounds[mountKey] ?? 0;
  const cost = ammoUses * def.roundsPerUse;
  const actualSpent = Math.min(current, cost);
  return {
    nextMountRounds: {
      ...mountRounds,
      [mountKey]: Math.max(0, current - cost),
    },
    spent: actualSpent,
    hudLabel: def.hudLabel,
  };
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

export function addResupplyMountRounds(
  mountRounds: Record<string, number>,
  mountRoundsMax: Record<string, number>,
  mounts: MountedWeapon[],
  flag: 'AMMO_CACHE' | 'AMMO_WRECK'
): { nextMountRounds: Record<string, number>; logText: string } {
  const nextMountRounds = { ...mountRounds };
  const addedNotes: string[] = [];

  for (const mount of mounts) {
    const def = WEAPONS[mount.weaponId];
    if (!def || def.ammoClass === 'NONE') continue;
    const cap = mountRoundsMax[mount.mountKey] ?? def.standardRounds;
    const cur = nextMountRounds[mount.mountKey] ?? 0;
    const gain = def.ammoClass === 'SHELL' ? 2 : def.ammoClass === 'ROCKET' ? 2 : 60;
    const next = clamp(cur + gain, 0, cap);
    if (next > cur) {
      nextMountRounds[mount.mountKey] = next;
      addedNotes.push(`${getMountTagLabel(mount.mountKey)} ${def.hudLabel} +${next - cur}`);
    }
  }

  return {
    nextMountRounds,
    logText:
      addedNotes.length > 0
        ? `${flag === 'AMMO_CACHE' ? 'CACHE' : 'WRECK'}: ${addedNotes.join(', ')}`
        : `${flag === 'AMMO_CACHE' ? 'CACHE' : 'WRECK'}: racks already full`,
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
  leakedRockets: number;
  rocketDamage: number;
  logs: CombatLogEntry[];
}

function getWingmanLogSource(wingman: WingmanChip): CombatLogSource {
  if (wingman.callsign === 'ROSS-02' || wingman.callsign === 'ROSSI-02') return 'ROSSI-02';
  if (wingman.callsign === 'TIG-09') return 'TIG-09';
  if (wingman.callsign === 'ANVIL-4') return 'ANVIL-4';
  return 'RIG';
}

export function runPointDefense(
  snapshot: ActiveSortieSnapshot,
  incomingDrones: number,
  incomingRockets = 0,
  beatIndex = 0
): PointDefenseResult {
  const pdat: PdatState = { ...snapshot.pdat, heatAdded: 0 };
  const wingmen: WingmanChip[] = snapshot.wingmen.map((w) => ({
    ...w,
    pdatState: w.pdatMounts > 0 ? (w.pdatRounds >= 30 ? 'IDLE' : 'DRY') : 'NONE',
  }));
  const logs: CombatLogEntry[] = [];

  if (incomingDrones <= 0 && incomingRockets <= 0) {
    return {
      pdat,
      wingmen,
      heatAdded: 0,
      intercepted: 0,
      leakedDrones: 0,
      droneDamage: 0,
      leakedRockets: 0,
      rocketDamage: 0,
      logs,
    };
  }

  const baseChance =
    60 + (snapshot.priyaSignal >= 70 ? 10 : 0) - (snapshot.staggeredTurns > 0 ? 10 : 0);
  const droneChance = clamp(baseChance, 25, 90);
  const rocketChance = clamp(droneChance - 10, 15, 90);

  let remainingDrones = Math.max(0, incomingDrones);
  let remainingRockets = Math.max(0, incomingRockets);
  let intercepted = 0;
  let heatAdded = 0;
  let burstIdx = 0;

  // 1. Player PDAT turrets engage drones first, then rockets.
  if (pdat.mounts > 0 && pdat.turretsOnline > 0) {
    if (snapshot.staggeredTurns > 0) {
      logs.push({ beatIndex, source: 'PDAT', text: 'PDAT offline — rig staggered' });
    } else if (pdat.rounds < 30) {
      logs.push({ beatIndex, source: 'PDAT', text: 'PDAT turret DRY — out of 12.7mm belt' });
    } else {
      let loggedDry = false;
      for (
        let t = 0;
        t < pdat.turretsOnline && (remainingDrones > 0 || remainingRockets > 0);
        t += 1
      ) {
        if (pdat.rounds < 30) {
          if (!loggedDry) {
            logs.push({ beatIndex, source: 'PDAT', text: 'PDAT turret DRY — out of 12.7mm belt' });
            loggedDry = true;
          }
          break;
        }
        pdat.rounds -= 30;
        heatAdded += 3;
        pdat.heatAdded += 3;
        const roll = pdatRoll100(snapshot.rngSeed, snapshot.rollCount, burstIdx++);

        if (remainingDrones > 0) {
          if (roll <= droneChance) {
            remainingDrones -= 1;
            intercepted += 1;
            logs.push({
              beatIndex,
              source: 'PDAT',
              text: 'PDAT: 12.7mm burst — diving drone destroyed',
            });
          } else {
            logs.push({
              beatIndex,
              source: 'PDAT',
              text: 'PDAT: burst missed — drone slipped through',
            });
          }
        } else if (remainingRockets > 0) {
          if (roll <= rocketChance) {
            remainingRockets -= 1;
            intercepted += 1;
            logs.push({
              beatIndex,
              source: 'PDAT',
              text: 'PDAT: 12.7mm burst — incoming rocket shot down',
            });
          } else {
            logs.push({
              beatIndex,
              source: 'PDAT',
              text: 'PDAT: rocket slipped past',
            });
          }
        }
      }
    }
  }

  // 2. Wingman PDAT cover: any deployed wingman with turrets online may engage remaining threats.
  for (const wingman of wingmen) {
    if (remainingDrones <= 0 && remainingRockets <= 0) break;
    if (wingman.status === 'OUT' || wingman.pdatMounts <= 0) continue;
    const source = getWingmanLogSource(wingman);
    const label = wingman.callsign === 'ROSSI-02' ? 'ROSS-02' : wingman.callsign;
    let fired = false;

    for (
      let t = 0;
      t < wingman.pdatMounts && (remainingDrones > 0 || remainingRockets > 0);
      t += 1
    ) {
      if (wingman.pdatRounds < 30) {
        wingman.pdatState = 'DRY';
        break;
      }
      fired = true;
      wingman.pdatRounds -= 30;
      wingman.heatPct = clamp(wingman.heatPct + 5, 0, 100);
      const roll = pdatRoll100(snapshot.rngSeed, snapshot.rollCount, burstIdx++);

      if (remainingDrones > 0) {
        if (roll <= droneChance) {
          remainingDrones -= 1;
          intercepted += 1;
          logs.push({ beatIndex, source, text: `PDAT // ${label}: burst, drone down` });
        } else {
          logs.push({ beatIndex, source, text: `PDAT // ${label}: covering burst missed` });
        }
      } else if (remainingRockets > 0) {
        if (roll <= rocketChance) {
          remainingRockets -= 1;
          intercepted += 1;
          logs.push({ beatIndex, source, text: `PDAT // ${label}: burst, rocket shot down` });
        } else {
          logs.push({ beatIndex, source, text: `PDAT // ${label}: rocket slipped past` });
        }
      }
    }

    if (fired) {
      wingman.pdatState = wingman.pdatRounds >= 30 ? 'ENGAGING' : 'DRY';
    }
  }

  const droneDamage = remainingDrones * 4;
  if (remainingDrones > 0) {
    logs.push({
      beatIndex,
      source: 'RIG',
      text: `${remainingDrones} drone${remainingDrones > 1 ? 's' : ''} hit & detonated`,
    });
  }

  const rocketDamage = remainingRockets * 6;
  if (remainingRockets > 0) {
    logs.push({
      beatIndex,
      source: 'RIG',
      text: `${remainingRockets} rocket${remainingRockets > 1 ? 's' : ''} hit`,
    });
  }

  return {
    pdat,
    wingmen,
    heatAdded,
    intercepted,
    leakedDrones: remainingDrones,
    droneDamage,
    leakedRockets: remainingRockets,
    rocketDamage,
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

function findMountByKeyOrWeapon(
  mounts: MountedWeapon[],
  snapshot: ActiveSortieSnapshot,
  target: string
): MountedWeapon | null {
  if (isWeaponMountKey(target)) {
    return mounts.find((m) => m.mountKey === target) ?? null;
  }
  const matching = mounts.filter((m) => m.weaponId === target);
  if (matching.length === 0) return null;
  return matching.find((m) => isMountReady(snapshot, m)) ?? matching[0];
}

export function resolveChoiceMountKey(
  choice: ChoiceOption,
  chassisId: ChassisId,
  snapshot: ActiveSortieSnapshot,
  loadout?: LoadoutConfig,
  selectedKey?: string
): WeaponMountKey | null {
  if (choice.alphaStrike) return null;
  const mounts = getMountedCombatWeapons(chassisId, loadout);

  if (selectedKey && isAttackChoice(choice)) {
    const resolved = findMountByKeyOrWeapon(mounts, snapshot, selectedKey);
    if (resolved) return resolved.mountKey;
  }
  if (choice.selectedWeaponId) {
    const resolved = findMountByKeyOrWeapon(mounts, snapshot, choice.selectedWeaponId);
    if (resolved) return resolved.mountKey;
  }
  if (choice.weaponId) {
    const resolved = findMountByKeyOrWeapon(mounts, snapshot, choice.weaponId);
    if (resolved) return resolved.mountKey;
  }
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
  // Map shoulder fireKind to equipped shoulder mount when present.
  if (choice.fireKind === 'SHOULDER') {
    const shoulderMounts = mounts.filter(
      (m) => m.mountKey === 'SHOULDER_R' || m.mountKey === 'SHOULDER_L'
    );
    const readyShoulder = shoulderMounts.find((m) => isMountReady(snapshot, m));
    if (readyShoulder) return readyShoulder.mountKey;
    const unjettisonedShoulder = shoulderMounts.find(
      (m) => !snapshot.jettisonedWeaponIds.includes(m.weaponId)
    );
    if (unjettisonedShoulder) return unjettisonedShoulder.mountKey;
  }
  return getPrimaryMount(chassisId, snapshot, loadout)?.mountKey ?? null;
}

export function resolveChoiceWeaponId(
  choice: ChoiceOption,
  chassisId: ChassisId,
  snapshot: ActiveSortieSnapshot,
  loadout?: LoadoutConfig,
  selectedKey?: string
): string | null {
  if (choice.alphaStrike) return null;
  const mountKey = resolveChoiceMountKey(choice, chassisId, snapshot, loadout, selectedKey);
  if (mountKey) {
    return getMountWeaponId(mountKey, chassisId, loadout);
  }
  // Fallback when a direct weaponId is referenced without a matching mount.
  if (
    selectedKey &&
    !isWeaponMountKey(selectedKey) &&
    WEAPONS[selectedKey]?.fireMode !== 'PDAT' &&
    isAttackChoice(choice)
  ) {
    return selectedKey;
  }
  if (
    choice.selectedWeaponId &&
    !isWeaponMountKey(choice.selectedWeaponId) &&
    WEAPONS[choice.selectedWeaponId]?.fireMode !== 'PDAT'
  ) {
    return choice.selectedWeaponId;
  }
  if (choice.weaponId && !isWeaponMountKey(choice.weaponId)) {
    return choice.weaponId;
  }
  return null;
}

export function getChoiceDisabledReason(
  choice: ChoiceOption,
  chassisId: ChassisId,
  snapshot: ActiveSortieSnapshot,
  loadout?: LoadoutConfig,
  selectedKey?: string
): 'DRY' | 'CYCLING' | 'OFFLINE' | 'COOLDOWN' | null {
  if (choice.alphaStrike) {
    const readyCount = getReadyNonMeleeMounts(snapshot, chassisId, loadout).length;
    return readyCount < 2 ? 'DRY' : null;
  }

  const mountKey = resolveChoiceMountKey(choice, chassisId, snapshot, loadout, selectedKey);
  const weaponId = mountKey
    ? getMountWeaponId(mountKey, chassisId, loadout)
    : resolveChoiceWeaponId(choice, chassisId, snapshot, loadout, selectedKey);
  if (!weaponId) return null;
  const def = WEAPONS[weaponId];
  if (!def) return null;

  if (snapshot.jettisonedWeaponIds.includes(weaponId)) return 'DRY';
  if (mountKey) {
    if (isMountArmOffline(snapshot, mountKey)) return 'OFFLINE';
    if (isMountOnCooldown(snapshot, mountKey)) return 'COOLDOWN';
  } else {
    if (isWeaponArmOffline(chassisId, snapshot, weaponId)) return 'OFFLINE';
    if (isWeaponOnCooldown(snapshot, weaponId)) return 'COOLDOWN';
  }
  if (def.ammoClass === 'NONE') return null;

  if (snapshot.cyclingWeaponIds.includes(weaponId)) return 'CYCLING';
  const neededUses = choice.ammoUses ?? 1;
  const remaining = mountKey
    ? getMountRounds(snapshot, mountKey, weaponId).current
    : snapshot.weaponRounds[weaponId] ?? 0;
  if (remaining < neededUses * def.roundsPerUse) return 'DRY';
  return null;
}

export function buildDryWeaponOptions(
  chassisId: ChassisId,
  snapshot: ActiveSortieSnapshot,
  nextBeatId: string | null,
  finishesSortie?: boolean,
  loadout?: LoadoutConfig,
  isCloseRange = false
): ChoiceOption[] {
  const primaryMount = getPrimaryMount(chassisId, snapshot, loadout);
  if (!primaryMount) return [];
  const primaryId = primaryMount.weaponId;
  const def = WEAPONS[primaryId];
  if (!def || def.ammoClass === 'NONE') return [];
  if (!isMountDry(snapshot, primaryMount.mountKey, primaryId)) return [];

  const equippedIds = loadout ? buildLoadoutWeaponIds(loadout) : STARTER_LOADOUTS[chassisId].weaponIds;
  const hasPileSpike = equippedIds.includes('sc_pile_mk1') || equippedIds.includes('sc_pile_mk2');
  const wingman = snapshot.wingmen.find((w) => w.status !== 'OUT');
  const options: ChoiceOption[] = [];

  if (isCloseRange) {
    options.push({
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
    });
  }

  options.push(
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
      label: `Call ${wingman?.callsign === 'ROSSI-02' ? 'ROSS-02' : (wingman?.callsign ?? 'ROSS-02')} for covering fire`,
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
      nonRiskyResolutionLine: `${wingman?.callsign === 'ROSSI-02' ? 'ROSS-02' : (wingman?.callsign ?? 'ROSS-02')} cuts across the wire with steady autocannon bursts, pinning the lane while you clear your heat load.`,
      nextBeatId,
      finishesSortie,
      victoryOnFinish: true,
    }
  );

  return options;
}

export function getSourceForSpeaker(speaker: string): CombatLogSource {
  if (speaker === 'ROSSI') return 'ROSSI-02';
  if (speaker === 'TIG') return 'TIG-09';
  if (speaker === 'DROZ') return 'ANVIL-4';
  if (speaker === 'STATIC') return 'STATIC-4';
  return 'RIG';
}
