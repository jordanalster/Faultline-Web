import type { ChassisId } from '../types/game';
import type { LoadoutConfig, PartBonuses, PartDef, PartSlot } from '../types/hangar';

const ZERO_BONUSES: PartBonuses = {
  hull: 0,
  armor: 0,
  speed: 0,
  heatCap: 0,
  cooling: 0,
  sensorRating: 0,
  weightLimitTons: 0,
};

function bonus(partial: Partial<PartBonuses>): PartBonuses {
  return { ...ZERO_BONUSES, ...partial };
}

export const HEAVY_FRAMES: ChassisId[] = ['HEAVY_BIPED', 'HEAVY_QUAD'];
export const ASSAULT_HEAVY_FRAMES: ChassisId[] = ['ASSAULT', 'HEAVY_BIPED', 'HEAVY_QUAD'];
export const SCOUT_ASSAULT_FRAMES: ChassisId[] = ['SCOUT', 'ASSAULT'];

export function isHeavyFrame(chassisId: ChassisId): boolean {
  return chassisId === 'HEAVY_BIPED' || chassisId === 'HEAVY_QUAD';
}

export const PARTS: Record<string, PartDef> = {
  // HEAD
  hd_hood_std: {
    id: 'hd_hood_std',
    name: 'H-04 Periscope Sensor Hood',
    shortName: 'H-04 Hood',
    slot: 'HEAD',
    frames: 'ALL',
    priceCr: 5500,
    weightTons: 1.0,
    provenance: { source: 'Rimline surplus', maker: 'Rimline Works', condition: 'REFIT' },
    stock: 2,
    bonuses: bonus({ hull: 0, armor: 2, sensorRating: 1 }),
  },
  hd_pd_dome: {
    id: 'hd_pd_dome',
    name: 'PD-12 Tracking Dome',
    shortName: 'PD-12 Dome',
    slot: 'HEAD',
    frames: 'ALL',
    priceCr: 11500,
    weightTons: 1.4,
    provenance: { source: 'Helios stores', maker: 'Helios Optics', condition: 'FACTORY' },
    stock: 2,
    bonuses: bonus({ hull: 4, armor: 4, sensorRating: 2 }),
  },
  hd_wire_mast: {
    id: 'hd_wire_mast',
    name: 'S-9 Signal Intercept Mast',
    shortName: 'S-9 Mast',
    slot: 'HEAD',
    frames: 'ALL',
    priceCr: 16000,
    weightTons: 1.3,
    provenance: { source: 'K-Trust repo lot', maker: 'K-Trust Comms', condition: 'SALVAGED' },
    stock: 1,
    bonuses: bonus({ hull: 2, armor: 2, sensorRating: 3 }),
  },
  hd_hood_lt: {
    id: 'hd_hood_lt',
    name: 'H-04 Periscope Sensor Hood (LW)',
    shortName: 'H-04 Hood',
    slot: 'HEAD',
    frames: ['SCOUT'],
    priceCr: 5500,
    weightTons: 0.7,
    provenance: { source: 'Rimline surplus', maker: 'Rimline Works', condition: 'REFIT' },
    stock: 0,
    bonuses: bonus({ hull: 0, armor: 2, sensorRating: 1 }),
  },

  // TORSO (main body and sealed cockpit)
  torso_bay2_std: {
    id: 'torso_bay2_std',
    name: 'Bay 2 Welded Torso Frame',
    shortName: 'Bay 2 Torso',
    slot: 'TORSO',
    frames: 'ALL',
    priceCr: 9000,
    weightTons: 4.0,
    provenance: { source: 'Bay 2 issue', maker: 'Bay 2 Riggers', condition: 'REBUILT' },
    stock: 2,
    bonuses: bonus({ hull: 0, armor: 4, heatCap: 0 }),
    description: 'Main body and sealed cockpit: mounts head, arms, legs and generator; sets base armor, weight, eject and pilot protection.',
  },
  torso_braced: {
    id: 'torso_braced',
    name: 'Ironway Braced Torso',
    shortName: 'Ironway Torso',
    slot: 'TORSO',
    frames: ASSAULT_HEAVY_FRAMES,
    priceCr: 17500,
    weightTons: 5.2,
    provenance: { source: 'Ironway freight', maker: 'Ironway Forge', condition: 'FACTORY' },
    stock: 1,
    bonuses: bonus({ hull: 18, armor: 12, speed: -3, heatCap: 6 }),
    description: 'Reinforced Ironway chest assembly with extra structural bracing and radiator capacity.',
  },
  torso_mki_util: {
    id: 'torso_mki_util',
    name: 'MK-I Riveted Utility Torso',
    shortName: 'MK-I Torso',
    slot: 'TORSO',
    frames: 'ALL',
    priceCr: 11000,
    weightTons: 6.0,
    provenance: { source: 'Rimline surplus', maker: 'Rimline Works', condition: 'REFIT' },
    stock: 2,
    bonuses: bonus({ armor: 6 }),
    description: 'Standard starter torso with riveted sealed cockpit tub and balanced protection.',
  },
  torso_sr9_eject: {
    id: 'torso_sr9_eject',
    name: 'SR-9 Fast-Shear Torso',
    shortName: 'SR-9 Torso',
    slot: 'TORSO',
    frames: 'ALL',
    priceCr: 14000,
    weightTons: 6.3,
    provenance: { source: 'Rimline surplus', maker: 'SafetyRail Mfg', condition: 'FACTORY' },
    stock: 1,
    bonuses: bonus({ hull: 4, armor: 8, sensorRating: 1 }),
    description: 'Fast-shear eject pod built into the torso chassis for rapid pilot extraction and improved optics.',
  },
  torso_bastion_era: {
    id: 'torso_bastion_era',
    name: 'Bastion ERA Command Torso',
    shortName: 'Bastion Torso',
    slot: 'TORSO',
    frames: ASSAULT_HEAVY_FRAMES,
    priceCr: 19500,
    weightTons: 7.2,
    provenance: { source: 'Ironway freight', maker: 'Ironway Forge', condition: 'FACTORY' },
    stock: 1,
    bonuses: bonus({ hull: 12, armor: 14, speed: -2 }),
    description: 'Heavy reactive-armor command torso with reinforced sealed cockpit for Assault and Heavy frames.',
  },
  torso_scout_lt: {
    id: 'torso_scout_lt',
    name: 'MK-I Riveted Utility Torso (LW)',
    shortName: 'MK-I Torso',
    slot: 'TORSO',
    frames: ['SCOUT'],
    priceCr: 9000,
    weightTons: 4.2,
    provenance: { source: 'Bay 2 issue', maker: 'Rimline Works', condition: 'REFIT' },
    stock: 0,
    bonuses: bonus({ hull: 0, armor: 6, heatCap: 0 }),
    description: 'Lightweight Scout torso with sealed cockpit: trimmed frame plating to stay under the 21.0T limit.',
  },

  // ARMS
  arm_util_std: {
    id: 'arm_util_std',
    name: 'U-12 Welded Utility Arms',
    shortName: 'U-12 Arms',
    slot: 'ARMS',
    frames: SCOUT_ASSAULT_FRAMES,
    priceCr: 6500,
    weightTons: 2.1,
    provenance: { source: 'Rimline surplus', maker: 'Rimline Works', condition: 'REFIT' },
    stock: 2,
    bonuses: bonus({ armor: 2, speed: 2 }),
  },
  arm_damp_gun: {
    id: 'arm_damp_gun',
    name: 'G-7 Recoil-Damped Gunners',
    shortName: 'G-7 Gunners',
    slot: 'ARMS',
    frames: 'ALL',
    priceCr: 13500,
    weightTons: 2.8,
    provenance: { source: 'Ironway freight', maker: 'Ironway Forge', condition: 'FACTORY' },
    stock: 2,
    bonuses: bonus({ hull: 4, armor: 5, speed: -1 }),
  },
  arm_hvy_loader: {
    id: 'arm_hvy_loader',
    name: 'AN-9 Heavy Loader Arms',
    shortName: 'AN-9 Arms',
    slot: 'ARMS',
    frames: HEAVY_FRAMES,
    priceCr: 21000,
    weightTons: 4.4,
    provenance: { source: 'Ironway freight', maker: 'Ironway Forge', condition: 'FACTORY' },
    stock: 1,
    bonuses: bonus({ hull: 10, armor: 10, speed: -2 }),
  },
  arm_util_lt: {
    id: 'arm_util_lt',
    name: 'U-12 Welded Utility Arms (LW)',
    shortName: 'U-12 Arms',
    slot: 'ARMS',
    frames: ['SCOUT'],
    priceCr: 6500,
    weightTons: 1.5,
    provenance: { source: 'Rimline surplus', maker: 'Rimline Works', condition: 'REFIT' },
    stock: 0,
    bonuses: bonus({ armor: 2, speed: 2 }),
  },

  // LEGS
  leg_rj_feather: {
    id: 'leg_rj_feather',
    name: 'RJ-18 Featherstep Reverse-Joint',
    shortName: 'RJ-18 Legs',
    slot: 'LEGS',
    frames: ['SCOUT'],
    priceCr: 21000,
    weightTons: 1.6,
    loadLimitTons: 19.0,
    provenance: { source: 'K-Trust repo lot', maker: 'Kestrel Yards', condition: 'SALVAGED' },
    stock: 1,
    bonuses: bonus({ hull: 0, armor: 1, speed: 16 }),
    setsChassis: 'SCOUT',
  },
  leg_rj_kestrel: {
    id: 'leg_rj_kestrel',
    name: 'RJ-22 Reverse-Joint Sprinters',
    shortName: 'RJ-22 Legs',
    slot: 'LEGS',
    frames: ['SCOUT'],
    priceCr: 16500,
    weightTons: 3.0,
    loadLimitTons: 21.0,
    provenance: { source: 'K-Trust repo lot', maker: 'Kestrel Yards', condition: 'REFIT' },
    stock: 1,
    bonuses: bonus({ hull: 0, armor: 2, speed: 12 }),
    setsChassis: 'SCOUT',
  },
  leg_rj_kestrel_lt: {
    id: 'leg_rj_kestrel_lt',
    name: 'RJ-22 Reverse-Joint Sprinters (LW)',
    shortName: 'RJ-22 Legs',
    slot: 'LEGS',
    frames: ['SCOUT'],
    priceCr: 16500,
    weightTons: 2.2,
    loadLimitTons: 21.0,
    provenance: { source: 'K-Trust repo lot', maker: 'Kestrel Yards', condition: 'REFIT' },
    stock: 0,
    bonuses: bonus({ hull: 0, armor: 2, speed: 12 }),
    setsChassis: 'SCOUT',
  },
  leg_bipe_light: {
    id: 'leg_bipe_light',
    name: 'B-11 Light Striders',
    shortName: 'B-11 Legs',
    slot: 'LEGS',
    frames: ['ASSAULT'],
    priceCr: 9500,
    weightTons: 3.0,
    loadLimitTons: 27.0,
    provenance: { source: 'Helios stores', maker: 'Helios Foundry', condition: 'REFIT' },
    stock: 1,
    bonuses: bonus({ hull: 2, armor: 3, speed: 8 }),
    setsChassis: 'ASSAULT',
  },
  leg_bipe_std: {
    id: 'leg_bipe_std',
    name: 'B-14 Welded Bipedal Legs',
    shortName: 'B-14 Legs',
    slot: 'LEGS',
    frames: ['ASSAULT'],
    priceCr: 8500,
    weightTons: 3.6,
    loadLimitTons: 30.0,
    provenance: { source: 'Helios stores', maker: 'Helios Foundry', condition: 'REFIT' },
    stock: 2,
    bonuses: bonus({ hull: 4, armor: 5, speed: 4 }),
    setsChassis: 'ASSAULT',
  },
  leg_bipe_load: {
    id: 'leg_bipe_load',
    name: 'B-20 Ironway Load Striders',
    shortName: 'B-20 Legs',
    slot: 'LEGS',
    frames: ['ASSAULT'],
    priceCr: 14000,
    weightTons: 4.4,
    loadLimitTons: 33.0,
    provenance: { source: 'Ironway freight', maker: 'Ironway Forge', condition: 'FACTORY' },
    stock: 1,
    bonuses: bonus({ hull: 6, armor: 7, speed: 0 }),
    setsChassis: 'ASSAULT',
  },
  leg_bipe_hvy: {
    id: 'leg_bipe_hvy',
    name: 'BP-40 Braced Heavy Striders',
    shortName: 'BP-40 Biped',
    slot: 'LEGS',
    frames: HEAVY_FRAMES,
    priceCr: 18000,
    weightTons: 5.0,
    loadLimitTons: 40.0,
    provenance: { source: 'Ironway freight', maker: 'Ironway Forge', condition: 'FACTORY' },
    stock: 1,
    bonuses: bonus({ hull: 8, armor: 10, speed: -4 }),
    setsChassis: 'HEAVY_BIPED',
  },
  leg_quad_anvil: {
    id: 'leg_quad_anvil',
    name: 'QS-60 Quad Siege Carriage',
    shortName: 'QS-60 Quad',
    slot: 'LEGS',
    frames: HEAVY_FRAMES,
    priceCr: 24500,
    weightTons: 6.4,
    loadLimitTons: 43.5,
    provenance: { source: 'Ironway freight', maker: 'Ironway Forge', condition: 'FACTORY' },
    stock: 1,
    bonuses: bonus({ hull: 18, armor: 16, speed: -10 }),
    setsChassis: 'HEAVY_QUAD',
  },

  // GENERATOR
  gen_diesel_3: {
    id: 'gen_diesel_3',
    name: 'Geotherm-III Diesel-Hybrid',
    shortName: 'Geotherm-III',
    slot: 'GENERATOR',
    frames: 'ALL',
    priceCr: 8000,
    weightTons: 3.5,
    provenance: { source: 'Helios stores', maker: 'Helios Power', condition: 'REFIT' },
    stock: 2,
    bonuses: bonus({ heatCap: 0, cooling: 1 }),
  },
  gen_diesel_lt: {
    id: 'gen_diesel_lt',
    name: 'Geotherm-III Diesel-Hybrid (LW)',
    shortName: 'Geotherm-III',
    slot: 'GENERATOR',
    frames: ['SCOUT'],
    priceCr: 8000,
    weightTons: 2.5,
    provenance: { source: 'Helios stores', maker: 'Helios Power', condition: 'REFIT' },
    stock: 0,
    bonuses: bonus({ heatCap: 0, cooling: 1 }),
  },
  gen_torque_ht: {
    id: 'gen_torque_ht',
    name: 'HT-8 High-Torque Turbine',
    shortName: 'HT-8 Turbine',
    slot: 'GENERATOR',
    frames: 'ALL',
    priceCr: 15500,
    weightTons: 4.1,
    provenance: { source: 'Ironway freight', maker: 'Ironway Power', condition: 'FACTORY' },
    stock: 1,
    bonuses: bonus({ heatCap: 10, cooling: 3, speed: 2, weightLimitTons: 1.5 }),
  },
  gen_cryo_baffle: {
    id: 'gen_cryo_baffle',
    name: 'Cryo-Baffle Overclock Core',
    shortName: 'Cryo-Baffle',
    slot: 'GENERATOR',
    frames: ASSAULT_HEAVY_FRAMES,
    priceCr: 19000,
    weightTons: 4.6,
    provenance: { source: 'Helios stores', maker: 'Helios Power', condition: 'FACTORY' },
    stock: 1,
    bonuses: bonus({ heatCap: 18, cooling: 4, speed: -2 }),
  },



  // THRUSTERS (strictly ground-locked — never flight)
  thr_mine_std: {
    id: 'thr_mine_std',
    name: 'Standard Mining Thrusters',
    shortName: 'Mine Thrust',
    slot: 'THRUSTERS',
    frames: 'ALL',
    priceCr: 6000,
    weightTons: 1.6,
    provenance: { source: 'Bay 2 issue', maker: 'Bay 2 Riggers', condition: 'REBUILT' },
    stock: 2,
    bonuses: bonus({ speed: 0 }),
  },
  thr_mine_lt: {
    id: 'thr_mine_lt',
    name: 'Standard Mining Thrusters (LW)',
    shortName: 'Mine Thrust',
    slot: 'THRUSTERS',
    frames: ['SCOUT'],
    priceCr: 6000,
    weightTons: 1.1,
    provenance: { source: 'Bay 2 issue', maker: 'Bay 2 Riggers', condition: 'REBUILT' },
    stock: 0,
    bonuses: bonus({ speed: 0 }),
  },
  thr_rj_skip: {
    id: 'thr_rj_skip',
    name: 'RJ Skip-Hop Pack',
    shortName: 'Skip-Hop Pack',
    slot: 'THRUSTERS',
    frames: ['SCOUT'],
    priceCr: 12000,
    weightTons: 1.4,
    provenance: { source: 'K-Trust repo lot', maker: 'Kestrel Yards', condition: 'REFIT' },
    stock: 1,
    bonuses: bonus({ speed: 10, cooling: 1 }),
  },
  thr_heavy_dash: {
    id: 'thr_heavy_dash',
    name: 'Short-Dash Mining Pack',
    shortName: 'Short-Dash',
    slot: 'THRUSTERS',
    frames: HEAVY_FRAMES,
    priceCr: 9500,
    weightTons: 2.2,
    provenance: { source: 'Ironway freight', maker: 'Ironway Forge', condition: 'REFIT' },
    stock: 1,
    bonuses: bonus({ speed: 6, heatCap: 4 }),
  },

  // PDAT (Turret unit)
  pd_mg: {
    id: 'pd_mg',
    name: 'PDAT 12.7mm Auto Turret',
    shortName: 'PDAT 12.7',
    slot: 'PDAT',
    frames: ASSAULT_HEAVY_FRAMES,
    priceCr: 13000,
    weightTons: 1.2,
    provenance: { source: 'Helios stores', maker: 'Helios Armory', condition: 'FACTORY' },
    stock: 2,
    bonuses: bonus({ armor: 1 }),
    weaponId: 'pd_mg',
    imageSrc:
      '/assets/aistudio/15ae2de58260a6ad338c22cd1e37156bd1c31947b388664c6c7f28ab35c614db_6372086d.webp',
  },

  // ARM WEAPONS (RIGHT_ARM primary)
  sc_ac20: {
    id: 'sc_ac20',
    name: '20mm Autocannon',
    shortName: '20mm AC',
    slot: 'RIGHT_ARM',
    frames: ['SCOUT', 'ASSAULT'],
    priceCr: 7500,
    weightTons: 3.4,
    provenance: { source: 'Rimline surplus', maker: 'Rimline Armory', condition: 'REFIT' },
    stock: 2,
    bonuses: bonus({}),
    weaponId: 'sc_ac20',
    isWeapon: true,
    imageSrc:
      '/assets/aistudio/2bcee7acaefd20961884136be9abf9fa77c7566e2a227c2b28c06be6d392690d_a38907df.webp',
  },
  sc_ac20_lt: {
    id: 'sc_ac20_lt',
    name: '20mm Autocannon (LW)',
    shortName: '20mm AC',
    slot: 'RIGHT_ARM',
    frames: ['SCOUT'],
    priceCr: 7500,
    weightTons: 2.2,
    provenance: { source: 'Rimline surplus', maker: 'Rimline Armory', condition: 'REFIT' },
    stock: 0,
    bonuses: bonus({}),
    weaponId: 'sc_ac20',
    isWeapon: true,
    imageSrc:
      '/assets/aistudio/2bcee7acaefd20961884136be9abf9fa77c7566e2a227c2b28c06be6d392690d_a38907df.webp',
  },
  sc_coil: {
    id: 'sc_coil',
    name: '25mm Sabot Carbine',
    shortName: '25mm Sabot',
    slot: 'RIGHT_ARM',
    frames: ['SCOUT', 'ASSAULT'],
    priceCr: 14500,
    weightTons: 3.8,
    provenance: { source: 'K-Trust repo lot', maker: 'Helios Armory', condition: 'SALVAGED' },
    stock: 1,
    bonuses: bonus({}),
    weaponId: 'sc_coil',
    isWeapon: true,
    imageSrc:
      '/assets/aistudio/34fc4098cffe75a14efedfd5ced69e8e3670257ea1d2852c8bea05c58868c3ed_4313c634.webp',
  },
  as_ac35: {
    id: 'as_ac35',
    name: '35mm Rotary',
    shortName: '35mm Rotary',
    slot: 'RIGHT_ARM',
    frames: ASSAULT_HEAVY_FRAMES,
    priceCr: 11000,
    weightTons: 4.8,
    provenance: { source: 'Bay 2 issue', maker: 'Ironway Armory', condition: 'REFIT' },
    stock: 2,
    bonuses: bonus({}),
    weaponId: 'as_ac35',
    isWeapon: true,
    imageSrc:
      '/assets/aistudio/c0ceeabefdb1536595ca4de668e380936db1b61d9632bf15113b3552dd6a7cef_c0ceeabe.jpg',
  },
  as_heavy_slug: {
    id: 'as_heavy_slug',
    name: '40mm Slugger',
    shortName: '40mm Slugger',
    slot: 'RIGHT_ARM',
    frames: ASSAULT_HEAVY_FRAMES,
    priceCr: 18500,
    weightTons: 5.6,
    provenance: { source: 'Ironway freight', maker: 'Ironway Armory', condition: 'FACTORY' },
    stock: 1,
    bonuses: bonus({}),
    weaponId: 'as_heavy_slug',
    isWeapon: true,
    imageSrc:
      '/assets/aistudio/8260e8ddaf3ee6aa453617db23eb7221b93a884fdc277dad71e847a0e32a240d_a9529a83.webp',
  },
  ar_120mm: {
    id: 'ar_120mm',
    name: '120mm Siege Cannon',
    shortName: '120mm Siege',
    slot: 'RIGHT_ARM',
    frames: HEAVY_FRAMES,
    priceCr: 16000,
    weightTons: 7.4,
    provenance: { source: 'Ironway freight', maker: 'Ironway Forge', condition: 'REFIT' },
    stock: 1,
    bonuses: bonus({}),
    weaponId: 'ar_120mm',
    isWeapon: true,
    requiresHeavyArms: true,
    imageSrc:
      '/assets/aistudio/e1e298d736382ca801540f4df62c054a54431ceefbf902c2645ee7ea7aee4803_3954352c.webp',
  },
  ar_155mm: {
    id: 'ar_155mm',
    name: '155mm Howitzer',
    shortName: '155mm How.',
    slot: 'RIGHT_ARM',
    frames: HEAVY_FRAMES,
    priceCr: 27500,
    weightTons: 9.0,
    provenance: { source: 'K-Trust repo lot', maker: 'Ironway Forge', condition: 'SALVAGED' },
    stock: 1,
    bonuses: bonus({}),
    weaponId: 'ar_155mm',
    isWeapon: true,
    requiresHeavyArms: true,
    imageSrc:
      '/assets/aistudio/be9714700d8f3ef16e21dbaadf1f46486f04bc9e400133219da5f949a0db912e_86f30a27.webp',
  },

  // MELEE (LEFT_ARM)
  sc_pile_mk1: {
    id: 'sc_pile_mk1',
    name: 'Pile Spike',
    shortName: 'Pile Spike',
    slot: 'LEFT_ARM',
    frames: 'ALL',
    priceCr: 12000,
    weightTons: 3.8,
    provenance: { source: 'Bay 2 issue', maker: 'Bay 2 Riggers', condition: 'REBUILT' },
    stock: 2,
    bonuses: bonus({}),
    weaponId: 'sc_pile_mk1',
    isWeapon: true,
    imageSrc:
      '/assets/aistudio/b349854f2d9d5ac0b10a6281e6fb0c1adc34ec9243f1b797daac8a74bbc92a68_b349854f.jpg',
  },
  sc_pile_mk1_lt: {
    id: 'sc_pile_mk1_lt',
    name: 'Pile Spike (LW)',
    shortName: 'Pile Spike',
    slot: 'LEFT_ARM',
    frames: ['SCOUT'],
    priceCr: 12000,
    weightTons: 2.6,
    provenance: { source: 'Bay 2 issue', maker: 'Bay 2 Riggers', condition: 'REBUILT' },
    stock: 0,
    bonuses: bonus({}),
    weaponId: 'sc_pile_mk1',
    isWeapon: true,
    imageSrc:
      '/assets/aistudio/b349854f2d9d5ac0b10a6281e6fb0c1adc34ec9243f1b797daac8a74bbc92a68_b349854f.jpg',
  },
  sc_pile_mk2: {
    id: 'sc_pile_mk2',
    name: 'Tungsten Core Driver Mk.II',
    shortName: 'Core Driver II',
    slot: 'LEFT_ARM',
    frames: 'ALL',
    priceCr: 23000,
    weightTons: 4.6,
    provenance: { source: 'Ironway freight', maker: 'Ironway Forge', condition: 'FACTORY' },
    stock: 1,
    bonuses: bonus({}),
    weaponId: 'sc_pile_mk2',
    isWeapon: true,
    imageSrc:
      '/assets/aistudio/e0cef880978bba8a5e31fd619a1fadc534c67f957b6e7972db5917d4dc852718_85462c93.webp',
  },

  // SHOULDER WEAPONS (can mount on SHOULDER_L or SHOULDER_R)
  as_rkt6: {
    id: 'as_rkt6',
    name: 'Rocket Pod',
    shortName: 'Rocket Pod',
    slot: 'SHOULDER_R',
    frames: 'ALL',
    priceCr: 9500,
    weightTons: 4.0,
    provenance: { source: 'Rimline surplus', maker: 'Rimline Armory', condition: 'REFIT' },
    stock: 2,
    bonuses: bonus({}),
    weaponId: 'as_rkt6',
    isWeapon: true,
    imageSrc:
      '/assets/aistudio/b38d132129fd6f9d80d026c98efeddfdd217a02b0d59939dc432134abf67630c_a7b1c5e3.webp',
  },
  as_thermobaric: {
    id: 'as_thermobaric',
    name: 'Nest-Buster',
    shortName: 'Nest-Buster',
    slot: 'SHOULDER_R',
    frames: ASSAULT_HEAVY_FRAMES,
    priceCr: 20500,
    weightTons: 4.6,
    provenance: { source: 'Helios stores', maker: 'Helios Armory', condition: 'FACTORY' },
    stock: 1,
    bonuses: bonus({}),
    weaponId: 'as_thermobaric',
    isWeapon: true,
    imageSrc:
      '/assets/aistudio/cdf44ceb33b4823bb5c82c099036ada9c7b88b401d7a876b6d1017bf3da10cb9_6516d41a.webp',
  },
  ar_mortar: {
    id: 'ar_mortar',
    name: '81mm Box Mortar',
    shortName: '81mm Mortar',
    slot: 'SHOULDER_L',
    frames: ASSAULT_HEAVY_FRAMES,
    priceCr: 17000,
    weightTons: 4.8,
    provenance: { source: 'Ironway freight', maker: 'Ironway Armory', condition: 'FACTORY' },
    stock: 1,
    bonuses: bonus({}),
    weaponId: 'ar_mortar',
    isWeapon: true,
    imageSrc:
      '/assets/aistudio/b819691b2d7c535a9b2d6bf291c8b25f56a6a3bbf5b22546644cba74662e125a_543afc46.webp',
  },
  ar_airburst: {
    id: 'ar_airburst',
    name: 'Airburst Mortar',
    shortName: 'Airburst',
    slot: 'SHOULDER_L',
    frames: HEAVY_FRAMES,
    priceCr: 19000,
    weightTons: 5.2,
    provenance: { source: 'Helios stores', maker: 'Helios Armory', condition: 'FACTORY' },
    stock: 1,
    bonuses: bonus({}),
    weaponId: 'ar_airburst',
    isWeapon: true,
    imageSrc:
      '/assets/aistudio/f2647634277bd3340f626a9d63e484591e7f840a89421f96e484c691377a0aa7_29de04d4.webp',
  },
};

export const PART_LIST: PartDef[] = Object.values(PARTS);

export const SLOT_DESCRIPTIONS: Partial<Record<PartSlot, string>> = {
  TORSO:
    'Main body and sealed cockpit: mounts head, arms, legs and generator; sets base armor, weight, eject and pilot protection.',
};

export const PART_SLOTS_ORDER: { slot: PartSlot; label: string }[] = [
  { slot: 'HEAD', label: 'HEAD' },
  { slot: 'TORSO', label: 'TORSO' },
  { slot: 'ARMS', label: 'ARMS' },
  { slot: 'LEGS', label: 'LEGS' },
  { slot: 'GENERATOR', label: 'GENERATOR' },
  { slot: 'THRUSTERS', label: 'THRUSTERS' },
  { slot: 'RIGHT_ARM', label: 'R-ARM' },
  { slot: 'LEFT_ARM', label: 'L-ARM' },
  { slot: 'SHOULDER_L', label: 'SHOULDER L' },
  { slot: 'SHOULDER_R', label: 'SHOULDER R' },
  { slot: 'PDAT', label: 'PDAT' },
];

export const FRAME_BASE_SPEED: Record<ChassisId, number> = {
  SCOUT: 76,
  ASSAULT: 58,
  HEAVY_BIPED: 46,
  HEAVY_QUAD: 40,
};

export const FRAME_BASE_ARMOR: Record<ChassisId, number> = {
  SCOUT: 32,
  ASSAULT: 52,
  HEAVY_BIPED: 62,
  HEAVY_QUAD: 68,
};

export const FRAME_BARE_WEIGHT_TONS: Record<ChassisId, number> = {
  SCOUT: 9.0,
  ASSAULT: 13.0,
  HEAVY_BIPED: 23.9,
  HEAVY_QUAD: 23.9,
};

export const LEGACY_TORSO_MIGRATION_MAP: Record<string, string> = {
  core_frame_std: 'torso_bay2_std',
  core_braced: 'torso_braced',
  ck_cage_std: 'torso_mki_util',
  ck_pod_eject: 'torso_sr9_eject',
  ck_sloped_era: 'torso_bastion_era',
  core_frame_lt: 'torso_scout_lt',
  ck_cage_lt: 'torso_scout_lt',
};

export const SCOUT_STARTER_MIGRATION_MAP: Record<string, string> = {
  hd_hood_std: 'hd_hood_lt',
  core_frame_std: 'torso_scout_lt',
  core_frame_lt: 'torso_scout_lt',
  ck_cage_std: 'torso_scout_lt',
  ck_cage_lt: 'torso_scout_lt',
  arm_util_std: 'arm_util_lt',
  leg_rj_kestrel: 'leg_rj_kestrel_lt',
  gen_diesel_3: 'gen_diesel_lt',
  thr_mine_std: 'thr_mine_lt',
  sc_ac20: 'sc_ac20_lt',
  sc_pile_mk1: 'sc_pile_mk1_lt',
};

export function createStarterLoadout(chassisId: ChassisId): LoadoutConfig {
  if (chassisId === 'SCOUT') {
    return {
      headId: 'hd_hood_lt',
      torsoId: 'torso_scout_lt',
      armsId: 'arm_util_lt',
      legsId: 'leg_rj_kestrel_lt',
      generatorId: 'gen_diesel_lt',
      thrustersId: 'thr_mine_lt',
      shoulderLeftId: null,
      shoulderRightId: null,
      rightArmId: 'sc_ac20_lt',
      leftArmId: 'sc_pile_mk1_lt',
      pdatCount: 0,
    };
  }
  if (chassisId === 'ASSAULT') {
    return {
      headId: 'hd_hood_std',
      torsoId: 'torso_mki_util',
      armsId: 'arm_util_std',
      legsId: 'leg_bipe_std',
      generatorId: 'gen_diesel_3',
      thrustersId: 'thr_mine_std',
      shoulderLeftId: null,
      shoulderRightId: null,
      rightArmId: 'as_ac35',
      leftArmId: null,
      pdatCount: 2,
    };
  }
  const legsId = chassisId === 'HEAVY_QUAD' ? 'leg_quad_anvil' : 'leg_bipe_hvy';
  return {
    headId: 'hd_hood_std',
    torsoId: 'torso_mki_util',
    armsId: 'arm_hvy_loader',
    legsId,
    generatorId: 'gen_diesel_3',
    thrustersId: 'thr_mine_std',
    shoulderLeftId: null,
    shoulderRightId: null,
    rightArmId: 'ar_120mm',
    leftArmId: null,
    pdatCount: 1,
  };
}

export function getStarterOwnedPartIds(chassisId: ChassisId): string[] {
  const starter = createStarterLoadout(chassisId);
  const ids = new Set<string>([
    starter.headId,
    starter.torsoId,
    starter.armsId,
    starter.legsId,
    starter.generatorId,
    starter.thrustersId,
  ]);
  if (starter.rightArmId) ids.add(starter.rightArmId);
  if (starter.leftArmId) ids.add(starter.leftArmId);
  if (starter.shoulderLeftId) ids.add(starter.shoulderLeftId);
  if (starter.shoulderRightId) ids.add(starter.shoulderRightId);
  if (starter.pdatCount > 0) ids.add('pd_mg');
  return Array.from(ids);
}

export function getInitialShopStock(): Record<string, number> {
  const stock: Record<string, number> = {};
  for (const part of PART_LIST) {
    stock[part.id] = part.stock;
  }
  return stock;
}

export function isPartCompatibleWithFrame(part: PartDef, chassisId: ChassisId): boolean {
  if (part.frames === 'ALL') return true;
  if (part.frames.includes(chassisId)) return true;
  // Allow swapping between Heavy biped and quad legs seamlessly.
  if (isHeavyFrame(chassisId) && part.frames.some((f) => isHeavyFrame(f))) return true;
  return false;
}

export function isPartAllowedInSlot(part: PartDef, slot: PartSlot, chassisId: ChassisId): boolean {
  if (slot === 'SHOULDER_L' || slot === 'SHOULDER_R') {
    if (part.slot === 'SHOULDER_L' || part.slot === 'SHOULDER_R') {
      return isPartCompatibleWithFrame(part, chassisId);
    }
    // Heavy frames may mount 120mm / 155mm cannons on shoulders.
    if (isHeavyFrame(chassisId) && (part.id === 'ar_120mm' || part.id === 'ar_155mm')) {
      return true;
    }
    return false;
  }
  if (slot === 'LEFT_ARM') {
    if (part.slot === 'LEFT_ARM' || part.slot === 'RIGHT_ARM') {
      return isPartCompatibleWithFrame(part, chassisId);
    }
    return false;
  }
  if (part.slot !== slot) return false;
  return isPartCompatibleWithFrame(part, chassisId);
}

export function getFrameLabelList(part: PartDef): string {
  if (part.frames === 'ALL') return 'ALL FRAMES';
  const hasBiped = part.frames.includes('HEAVY_BIPED');
  const hasQuad = part.frames.includes('HEAVY_QUAD');
  const labels: string[] = [];
  if (part.frames.includes('SCOUT')) labels.push('SCOUT');
  if (part.frames.includes('ASSAULT')) labels.push('ASSAULT');
  if (hasBiped || hasQuad) labels.push('HEAVY');
  return labels.join(' / ');
}

export function getLoadoutPartId(loadout: LoadoutConfig, slot: PartSlot): string | null {
  switch (slot) {
    case 'HEAD':
      return loadout.headId;
    case 'TORSO':
      return loadout.torsoId;
    case 'ARMS':
      return loadout.armsId;
    case 'LEGS':
      return loadout.legsId;
    case 'GENERATOR':
      return loadout.generatorId;
    case 'THRUSTERS':
      return loadout.thrustersId;
    case 'RIGHT_ARM':
      return loadout.rightArmId;
    case 'LEFT_ARM':
      return loadout.leftArmId;
    case 'SHOULDER_L':
      return loadout.shoulderLeftId;
    case 'SHOULDER_R':
      return loadout.shoulderRightId;
    case 'PDAT':
      return loadout.pdatCount > 0 ? 'pd_mg' : null;
  }
}

export function applyPartToLoadout(
  loadout: LoadoutConfig,
  slot: PartSlot,
  partId: string | null
): LoadoutConfig {
  const next = { ...loadout };
  switch (slot) {
    case 'HEAD':
      if (partId) next.headId = partId;
      break;
    case 'TORSO':
      if (partId) next.torsoId = partId;
      break;
    case 'ARMS':
      if (partId) next.armsId = partId;
      break;
    case 'LEGS':
      if (partId) next.legsId = partId;
      break;
    case 'GENERATOR':
      if (partId) next.generatorId = partId;
      break;
    case 'THRUSTERS':
      if (partId) next.thrustersId = partId;
      break;
    case 'RIGHT_ARM':
      next.rightArmId = partId;
      break;
    case 'LEFT_ARM':
      next.leftArmId = partId;
      break;
    case 'SHOULDER_L':
      next.shoulderLeftId = partId;
      break;
    case 'SHOULDER_R':
      next.shoulderRightId = partId;
      break;
    case 'PDAT':
      break;
  }
  return next;
}

export function getEquippedWeaponIds(loadout: LoadoutConfig): string[] {
  const ids: string[] = [];
  const candidates = [
    loadout.rightArmId,
    loadout.leftArmId,
    loadout.shoulderLeftId,
    loadout.shoulderRightId,
  ];
  for (const partId of candidates) {
    if (!partId) continue;
    const part = PARTS[partId];
    if (part?.weaponId && !ids.includes(part.weaponId)) {
      ids.push(part.weaponId);
    }
  }
  return ids;
}
