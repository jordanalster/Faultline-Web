import { CHASSIS } from '../data/catalog';
import {
  FRAME_BARE_WEIGHT_TONS,
  FRAME_BASE_ARMOR,
  FRAME_BASE_SPEED,
  PARTS,
  isHeavyFrame,
  isPartCompatibleWithFrame,
} from '../data/parts';
import { FRAME_AMMO_CAPS, PDAT_MOUNTS, WEAPONS } from '../data/weapons';
import type { ChassisId } from '../types/game';
import type {
  DerivedMechStats,
  LoadoutConfig,
  LoadoutValidationResult,
  PartDef,
} from '../types/hangar';

function round1(val: number): number {
  return Math.round(val * 10) / 10;
}

export function getEffectiveChassis(baseChassis: ChassisId, loadout: LoadoutConfig): ChassisId {
  if (!isHeavyFrame(baseChassis)) return baseChassis;
  if (loadout.legsId === 'leg_quad_anvil') return 'HEAVY_QUAD';
  if (loadout.legsId === 'leg_bipe_hvy') return 'HEAVY_BIPED';
  return baseChassis;
}

export function getMaxExtraRacks(weaponId: string, chassisId: ChassisId): number {
  const def = WEAPONS[weaponId];
  if (!def || def.ammoClass === 'NONE') return 0;

  const caps = FRAME_AMMO_CAPS[chassisId];
  if (def.ammoClass === 'ROUND') {
    return caps.extraRifleRacks;
  }

  // Shell / rocket total load cap: if standard load already meets/exceeds cap, allow 0 extra racks.
  if (def.standardRounds >= caps.shellRocketCap || def.rackRounds <= 0) {
    return 0;
  }
  return Math.max(0, Math.floor((caps.shellRocketCap - def.standardRounds) / def.rackRounds));
}

export function getWeaponRackLoad(
  weaponId: string,
  extraAmmoRacks: Record<string, number>,
  chassisId: ChassisId
): { racks: number; maxRacks: number; totalRounds: number; rackWeightTons: number } {
  const def = WEAPONS[weaponId];
  if (!def || def.ammoClass === 'NONE') {
    return { racks: 0, maxRacks: 0, totalRounds: 0, rackWeightTons: 0 };
  }
  const maxRacks = getMaxExtraRacks(weaponId, chassisId);
  const racks = Math.max(0, Math.min(maxRacks, Math.floor(extraAmmoRacks[weaponId] ?? 0)));
  return {
    racks,
    maxRacks,
    totalRounds: def.standardRounds + racks * def.rackRounds,
    rackWeightTons: round1(racks * def.rackWeightTons),
  };
}

export function deriveMechStats(
  loadout: LoadoutConfig,
  extraAmmoRacks: Record<string, number>,
  baseChassis: ChassisId
): DerivedMechStats {
  const effectiveChassis = getEffectiveChassis(baseChassis, loadout);
  const frame = CHASSIS[effectiveChassis];
  const maxPdatMounts = PDAT_MOUNTS[effectiveChassis];
  const fittedPdat = Math.max(0, Math.min(maxPdatMounts, loadout.pdatCount));

  let hull = frame.hull;
  let armor = FRAME_BASE_ARMOR[effectiveChassis];
  let baseSpeed = FRAME_BASE_SPEED[effectiveChassis];
  let heatCap = frame.heatCap;
  let cooling = 0;
  let sensorRating = 0;
  let weightLimitTons = 0;
  let massTons = 0;

  const partIds: (string | null)[] = [
    loadout.headId,
    loadout.torsoId,
    loadout.armsId,
    loadout.legsId,
    loadout.generatorId,
    loadout.thrustersId,
    loadout.rightArmId,
    loadout.leftArmId,
    loadout.shoulderLeftId,
    loadout.shoulderRightId,
  ];

  const equippedAmmoWeaponIds = new Set<string>();

  for (const partId of partIds) {
    if (!partId) continue;
    const part: PartDef | undefined = PARTS[partId];
    if (!part) continue;
    hull += part.bonuses.hull;
    armor += part.bonuses.armor;
    baseSpeed += part.bonuses.speed;
    heatCap += part.bonuses.heatCap;
    cooling += part.bonuses.cooling;
    sensorRating += part.bonuses.sensorRating;
    if (part.slot === 'LEGS') {
      weightLimitTons += part.loadLimitTons ?? 0;
    } else {
      weightLimitTons += part.bonuses.weightLimitTons;
    }
    massTons += part.weightTons;

    if (part.weaponId && WEAPONS[part.weaponId]?.ammoClass !== 'NONE') {
      equippedAmmoWeaponIds.add(part.weaponId);
    }
  }

  // PDAT turret hardware weight
  if (fittedPdat > 0) {
    const pdatPart = PARTS.pd_mg;
    massTons += fittedPdat * pdatPart.weightTons;
  }

  // Extra ammo racks weight
  let extraRackTons = 0;
  for (const weaponId of equippedAmmoWeaponIds) {
    const load = getWeaponRackLoad(weaponId, extraAmmoRacks, effectiveChassis);
    extraRackTons += load.rackWeightTons;
  }

  if (fittedPdat > 0) {
    const pdatLoad = getWeaponRackLoad('pd_mg', extraAmmoRacks, effectiveChassis);
    extraRackTons += round1(pdatLoad.rackWeightTons * fittedPdat);
  }

  massTons = round1(massTons + extraRackTons);
  const grossTons = round1(FRAME_BARE_WEIGHT_TONS[effectiveChassis] + massTons);
  extraRackTons = round1(extraRackTons);
  weightLimitTons = round1(weightLimitTons);

  const overweightTons = round1(Math.max(0, massTons - weightLimitTons));
  const isOverweight = overweightTons > 0;
  const speedPenaltyMult = isOverweight ? Math.max(0.25, 1 - overweightTons * 0.04) : 1;
  const speed = Math.max(12, Math.round(baseSpeed * speedPenaltyMult));

  return {
    hull: Math.max(40, Math.round(hull)),
    armor: Math.max(10, Math.round(armor)),
    speed,
    baseSpeed: Math.max(12, Math.round(baseSpeed)),
    heatCap: Math.max(50, Math.round(heatCap)),
    cooling: Math.max(0, Math.round(cooling)),
    sensorRating: Math.max(0, Math.round(sensorRating)),
    massTons,
    grossTons,
    extraRackTons,
    weightLimitTons,
    overweightTons,
    isOverweight,
    pdatMounts: fittedPdat,
    effectiveChassis,
  };
}

export function validateLoadout(
  loadout: LoadoutConfig,
  baseChassis: ChassisId
): LoadoutValidationResult {
  const issues: string[] = [];
  const chassis = getEffectiveChassis(baseChassis, loadout);

  const checks: { label: string; id: string | null }[] = [
    { label: 'HEAD', id: loadout.headId },
    { label: 'TORSO', id: loadout.torsoId },
    { label: 'ARMS', id: loadout.armsId },
    { label: 'LEGS', id: loadout.legsId },
    { label: 'GENERATOR', id: loadout.generatorId },
    { label: 'THRUSTERS', id: loadout.thrustersId },
  ];

  for (const check of checks) {
    const part = check.id ? PARTS[check.id] : null;
    if (!part) {
      issues.push(`${check.label} missing.`);
    } else if (!isPartCompatibleWithFrame(part, chassis)) {
      issues.push(`${part.name} does not fit ${chassis}.`);
    }
  }

  // Scout: reverse-joint legs only, 0 PDAT.
  if (chassis === 'SCOUT') {
    const legPart = PARTS[loadout.legsId];
    if (!legPart || legPart.slot !== 'LEGS' || legPart.setsChassis !== 'SCOUT') {
      issues.push('Scout requires reverse-joint legs.');
    }
    if (loadout.pdatCount > 0) {
      issues.push('Scout cannot carry PDAT mounts.');
    }
  }

  // Assault: biped legs, max 2 PDAT.
  if (chassis === 'ASSAULT') {
    const legPart = PARTS[loadout.legsId];
    if (!legPart || legPart.slot !== 'LEGS' || legPart.setsChassis !== 'ASSAULT') {
      issues.push('Assault requires bipedal legs.');
    }
    if (loadout.pdatCount > PDAT_MOUNTS.ASSAULT) {
      issues.push('Assault supports up to 2 PDAT turrets.');
    }
  }

  // Heavy: heavy loader arms required for 120mm/155mm in an arm, max 1 PDAT, braced biped or quad legs.
  if (isHeavyFrame(chassis)) {
    if (loadout.legsId !== 'leg_bipe_hvy' && loadout.legsId !== 'leg_quad_anvil') {
      issues.push('Heavy requires braced biped or quad legs.');
    }
    if (loadout.pdatCount > PDAT_MOUNTS[chassis]) {
      issues.push('Heavy supports up to 1 PDAT turret.');
    }
    const rightPart = loadout.rightArmId ? PARTS[loadout.rightArmId] : null;
    if (rightPart?.requiresHeavyArms && loadout.armsId !== 'arm_hvy_loader') {
      issues.push(`${rightPart.name} requires AN-9 Heavy Loader Arms.`);
    }
    const leftPart = loadout.leftArmId ? PARTS[loadout.leftArmId] : null;
    if (leftPart?.requiresHeavyArms && loadout.armsId !== 'arm_hvy_loader') {
      issues.push(`${leftPart.name} requires AN-9 Heavy Loader Arms.`);
    }
  }

  return {
    valid: issues.length === 0,
    issues,
  };
}

export function buildLoadoutWeaponIds(loadout: LoadoutConfig): string[] {
  const ids: string[] = [];
  for (const partId of [
    loadout.rightArmId,
    loadout.leftArmId,
    loadout.shoulderLeftId,
    loadout.shoulderRightId,
  ]) {
    if (!partId) continue;
    const part = PARTS[partId];
    if (part?.weaponId && !ids.includes(part.weaponId)) {
      ids.push(part.weaponId);
    }
  }
  return ids;
}
