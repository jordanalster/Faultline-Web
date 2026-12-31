import type { ChassisId, ActiveSortieSnapshot } from '../types/game';
import type { AmmoRefillSummary, LoadoutSpec, MountedWeapon, WeaponAmmoClass, WeaponDef } from '../types/combat';

export const WEAPONS: Record<string, WeaponDef> = {
  sc_ac20: {
    id: 'sc_ac20',
    name: '20mm Autocannon',
    hudLabel: 'RIFLE',
    kind: 'BALLISTIC',
    mount: 'ARM',
    fireMode: 'AUTO',
    cooldownTurns: 0,
    standardRounds: 420,
    roundsPerUse: 40,
    rackRounds: 120,
    rackWeightTons: 0.4,
    weightTons: 3.4,
    autoloaderCycle: false,
    ammoClass: 'ROUND',
    slot: 'RIGHT_ARM',
  },
  sc_coil: {
    id: 'sc_coil',
    name: '25mm Sabot Carbine',
    hudLabel: 'RIFLE',
    kind: 'BALLISTIC',
    mount: 'ARM',
    fireMode: 'SEMI_AUTO',
    cooldownTurns: 0,
    standardRounds: 300,
    roundsPerUse: 30,
    rackRounds: 90,
    rackWeightTons: 0.4,
    weightTons: 3.8,
    autoloaderCycle: false,
    ammoClass: 'ROUND',
    slot: 'RIGHT_ARM',
    notes: 'ballistic',
  },
  sc_pile_mk1: {
    id: 'sc_pile_mk1',
    name: 'Pile Spike',
    hudLabel: '—',
    kind: 'MELEE',
    mount: 'ARM',
    fireMode: 'MELEE',
    cooldownTurns: 1,
    standardRounds: 0,
    roundsPerUse: 0,
    rackRounds: 0,
    rackWeightTons: 0,
    weightTons: 3.8,
    autoloaderCycle: false,
    ammoClass: 'NONE',
    slot: 'LEFT_ARM',
    notes: 'MELEE, no counter',
  },
  sc_pile_mk2: {
    id: 'sc_pile_mk2',
    name: 'Tungsten Core Driver Mk.II',
    hudLabel: '—',
    kind: 'MELEE',
    mount: 'ARM',
    fireMode: 'MELEE',
    cooldownTurns: 1,
    standardRounds: 0,
    roundsPerUse: 0,
    rackRounds: 0,
    rackWeightTons: 0,
    weightTons: 4.6,
    autoloaderCycle: false,
    ammoClass: 'NONE',
    slot: 'LEFT_ARM',
    notes: 'MELEE, heavy kinetic spike',
  },
  as_ac35: {
    id: 'as_ac35',
    name: '35mm Rotary',
    hudLabel: 'RIFLE',
    kind: 'BALLISTIC',
    mount: 'ARM',
    fireMode: 'AUTO',
    cooldownTurns: 0,
    standardRounds: 560,
    roundsPerUse: 60,
    rackRounds: 140,
    rackWeightTons: 0.5,
    weightTons: 4.8,
    autoloaderCycle: false,
    ammoClass: 'ROUND',
    slot: 'RIGHT_ARM',
  },
  as_heavy_slug: {
    id: 'as_heavy_slug',
    name: '40mm Slugger',
    hudLabel: 'SLUGS',
    kind: 'BALLISTIC',
    mount: 'ARM',
    fireMode: 'SEMI_AUTO',
    cooldownTurns: 1,
    standardRounds: 120,
    roundsPerUse: 8,
    rackRounds: 40,
    rackWeightTons: 0.6,
    weightTons: 5.6,
    autoloaderCycle: false,
    ammoClass: 'ROUND',
    slot: 'RIGHT_ARM',
  },
  as_rkt6: {
    id: 'as_rkt6',
    name: 'Rocket Pod',
    hudLabel: 'ROCKETS',
    kind: 'BALLISTIC',
    mount: 'SHOULDER',
    fireMode: 'ORDNANCE',
    cooldownTurns: 1,
    standardRounds: 9,
    roundsPerUse: 3,
    rackRounds: 3,
    rackWeightTons: 0.5,
    weightTons: 4.0,
    autoloaderCycle: false,
    ammoClass: 'ROCKET',
    slot: 'SHOULDER',
  },
  as_thermobaric: {
    id: 'as_thermobaric',
    name: 'Nest-Buster',
    hudLabel: 'ROCKETS',
    kind: 'BALLISTIC',
    mount: 'SHOULDER',
    fireMode: 'ORDNANCE',
    cooldownTurns: 2,
    standardRounds: 6,
    roundsPerUse: 2,
    rackRounds: 2,
    rackWeightTons: 0.6,
    weightTons: 4.6,
    autoloaderCycle: false,
    ammoClass: 'ROCKET',
    slot: 'SHOULDER',
  },
  ar_120mm: {
    id: 'ar_120mm',
    name: '120mm Siege Cannon',
    hudLabel: 'CANNON',
    kind: 'BALLISTIC',
    mount: 'ARM',
    fireMode: 'ARTILLERY',
    cooldownTurns: 1,
    standardRounds: 14,
    roundsPerUse: 1,
    rackRounds: 3,
    rackWeightTons: 0.9,
    weightTons: 7.4,
    autoloaderCycle: true,
    ammoClass: 'SHELL',
    slot: 'RIGHT_ARM',
    notes: 'cycles',
  },
  ar_155mm: {
    id: 'ar_155mm',
    name: '155mm Howitzer',
    hudLabel: 'HOWITZER',
    kind: 'BALLISTIC',
    mount: 'ARM',
    fireMode: 'ARTILLERY',
    cooldownTurns: 2,
    standardRounds: 8,
    roundsPerUse: 1,
    rackRounds: 2,
    rackWeightTons: 1.2,
    weightTons: 9.0,
    autoloaderCycle: true,
    ammoClass: 'SHELL',
    slot: 'RIGHT_ARM',
    notes: 'cycles',
  },
  ar_mortar: {
    id: 'ar_mortar',
    name: '81mm Box Mortar',
    hudLabel: 'MORTAR',
    kind: 'BALLISTIC',
    mount: 'SHOULDER',
    fireMode: 'ARTILLERY',
    cooldownTurns: 1,
    standardRounds: 24,
    roundsPerUse: 3,
    rackRounds: 6,
    rackWeightTons: 0.7,
    weightTons: 4.8,
    autoloaderCycle: false,
    ammoClass: 'SHELL',
    slot: 'SHOULDER',
  },
  ar_airburst: {
    id: 'ar_airburst',
    name: 'Airburst Mortar',
    hudLabel: 'MORTAR',
    kind: 'BALLISTIC',
    mount: 'SHOULDER',
    fireMode: 'ARTILLERY',
    cooldownTurns: 2,
    standardRounds: 18,
    roundsPerUse: 2,
    rackRounds: 4,
    rackWeightTons: 0.7,
    weightTons: 5.2,
    autoloaderCycle: false,
    ammoClass: 'SHELL',
    slot: 'SHOULDER',
  },
  pd_mg: {
    id: 'pd_mg',
    name: 'PDAT 12.7mm Auto Turret',
    hudLabel: 'PDAT',
    kind: 'BALLISTIC',
    mount: 'PDAT',
    fireMode: 'PDAT',
    cooldownTurns: 0,
    standardRounds: 600,
    roundsPerUse: 30,
    rackRounds: 150,
    rackWeightTons: 0.3,
    weightTons: 1.2,
    autoloaderCycle: false,
    ammoClass: 'ROUND',
    notes: 'per turret',
  },
};

export const PDAT_TURRET_WEIGHT_TONS = 0.6;
export const PDAT_AMMO_WEIGHT_PER_TURRET_TONS = 0.3;

export const PDAT_MOUNTS: Record<ChassisId, number> = {
  SCOUT: 0,
  ASSAULT: 2,
  HEAVY_BIPED: 1,
  HEAVY_QUAD: 1,
};

/** Frame capacity limits (data hook for hangar loadout & refit). */
export const FRAME_AMMO_CAPS: Record<ChassisId, { shellRocketCap: number; extraRifleRacks: number }> = {
  SCOUT: { shellRocketCap: 6, extraRifleRacks: 1 },
  ASSAULT: { shellRocketCap: 12, extraRifleRacks: 2 },
  HEAVY_BIPED: { shellRocketCap: 20, extraRifleRacks: 3 },
  HEAVY_QUAD: { shellRocketCap: 20, extraRifleRacks: 3 },
};

/** Starter loadouts per chassis. */
export const STARTER_LOADOUTS: Record<ChassisId, LoadoutSpec> = {
  SCOUT: {
    weaponIds: ['sc_ac20', 'sc_pile_mk1'],
    rightArmWeaponId: 'sc_ac20',
    leftArmWeaponId: 'sc_pile_mk1',
    shoulderWeaponId: null,
    pdatMounts: PDAT_MOUNTS.SCOUT,
    pdatWeightTons: 0,
  },
  ASSAULT: {
    weaponIds: ['as_ac35'],
    rightArmWeaponId: 'as_ac35',
    leftArmWeaponId: null,
    shoulderWeaponId: null,
    pdatMounts: PDAT_MOUNTS.ASSAULT,
    pdatWeightTons: PDAT_MOUNTS.ASSAULT * (PDAT_TURRET_WEIGHT_TONS + PDAT_AMMO_WEIGHT_PER_TURRET_TONS),
  },
  HEAVY_BIPED: {
    weaponIds: ['ar_120mm'],
    rightArmWeaponId: 'ar_120mm',
    leftArmWeaponId: null,
    shoulderWeaponId: null,
    pdatMounts: PDAT_MOUNTS.HEAVY_BIPED,
    pdatWeightTons: PDAT_MOUNTS.HEAVY_BIPED * (PDAT_TURRET_WEIGHT_TONS + PDAT_AMMO_WEIGHT_PER_TURRET_TONS),
  },
  HEAVY_QUAD: {
    weaponIds: ['ar_120mm'],
    rightArmWeaponId: 'ar_120mm',
    leftArmWeaponId: null,
    shoulderWeaponId: null,
    pdatMounts: PDAT_MOUNTS.HEAVY_QUAD,
    pdatWeightTons: PDAT_MOUNTS.HEAVY_QUAD * (PDAT_TURRET_WEIGHT_TONS + PDAT_AMMO_WEIGHT_PER_TURRET_TONS),
  },
};

/** Refill pricing constants (data hook only — no invoices charged yet). */
export const AMMO_REFILL_PRICES: Record<WeaponAmmoClass, number> = {
  ROUND: 3,
  SHELL: 60,
  ROCKET: 90,
  NONE: 0,
};

export function getWeaponLoadCapacity(weaponId: string, extraAmmoRacks: Record<string, number> = {}): number {
  const def = WEAPONS[weaponId];
  if (!def || def.ammoClass === 'NONE') return 0;
  const racks = Math.max(0, Math.floor(extraAmmoRacks[weaponId] ?? 0));
  return def.standardRounds + racks * def.rackRounds;
}

export function getWeaponDef(weaponId: string | null | undefined): WeaponDef | null {
  if (!weaponId) return null;
  return WEAPONS[weaponId] ?? null;
}

export function getWeaponArmKey(chassisId: ChassisId, weaponId: string): 'leftArm' | 'rightArm' | null {
  const loadout = STARTER_LOADOUTS[chassisId];
  if (loadout.rightArmWeaponId === weaponId) return 'rightArm';
  if (loadout.leftArmWeaponId === weaponId) return 'leftArm';
  const def = WEAPONS[weaponId];
  if (def?.slot === 'RIGHT_ARM') return 'rightArm';
  if (def?.slot === 'LEFT_ARM') return 'leftArm';
  return null;
}

export function computeAmmoRefillCost(
  snapshot: ActiveSortieSnapshot,
  loadout: LoadoutSpec,
  mountedWeapons?: MountedWeapon[]
): AmmoRefillSummary {
  const roundsByWeapon: Record<string, number> = {};
  let totalCr = 0;

  const hasMountMaps =
    Boolean(snapshot.mountRoundsMax) &&
    Object.keys(snapshot.mountRoundsMax).length > 0 &&
    Boolean(mountedWeapons && mountedWeapons.length > 0);

  if (hasMountMaps && mountedWeapons) {
    for (const mount of mountedWeapons) {
      const def = WEAPONS[mount.weaponId];
      if (!def || def.ammoClass === 'NONE') continue;
      const maxRounds = snapshot.mountRoundsMax[mount.mountKey] ?? def.standardRounds;
      const currentRounds = snapshot.mountRounds[mount.mountKey] ?? maxRounds;
      const missing = Math.max(0, maxRounds - currentRounds);
      if (missing > 0) {
        roundsByWeapon[mount.weaponId] = (roundsByWeapon[mount.weaponId] ?? 0) + missing;
        totalCr += missing * AMMO_REFILL_PRICES[def.ammoClass];
      }
    }
  } else {
    for (const weaponId of loadout.weaponIds) {
      const def = WEAPONS[weaponId];
      if (!def || def.ammoClass === 'NONE') continue;
      const maxRounds = snapshot.weaponRoundsMax[weaponId] ?? def.standardRounds;
      const currentRounds = snapshot.weaponRounds[weaponId] ?? maxRounds;
      const missing = Math.max(0, maxRounds - currentRounds);
      if (missing > 0) {
        roundsByWeapon[weaponId] = (roundsByWeapon[weaponId] ?? 0) + missing;
        totalCr += missing * AMMO_REFILL_PRICES[def.ammoClass];
      }
    }
  }

  if (snapshot.pdat.mounts > 0) {
    const missingPdat = Math.max(0, snapshot.pdat.roundsMax - snapshot.pdat.rounds);
    if (missingPdat > 0) {
      roundsByWeapon.pd_mg = missingPdat;
      totalCr += missingPdat * AMMO_REFILL_PRICES[WEAPONS.pd_mg.ammoClass];
    }
  }

  return { roundsByWeapon, totalCr };
}
