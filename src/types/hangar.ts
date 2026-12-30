import type { ChassisId, StatKey } from './game';

export type PartSlot =
  | 'HEAD'
  | 'TORSO'
  | 'ARMS'
  | 'LEGS'
  | 'GENERATOR'
  | 'THRUSTERS'
  | 'SHOULDER_L'
  | 'SHOULDER_R'
  | 'RIGHT_ARM'
  | 'LEFT_ARM'
  | 'PDAT';

export type PartCondition = 'FACTORY' | 'REFIT' | 'SALVAGED' | 'REBUILT';

export interface PartProvenance {
  source: string;
  maker: string;
  condition: PartCondition;
}

export interface PartBonuses {
  hull: number;
  armor: number;
  speed: number;
  heatCap: number;
  cooling: number;
  sensorRating: number;
  weightLimitTons: number;
}

export interface PartDef {
  id: string;
  name: string;
  shortName: string;
  slot: PartSlot;
  frames: ChassisId[] | 'ALL';
  priceCr: number;
  weightTons: number;
  provenance: PartProvenance;
  stock: number;
  bonuses: PartBonuses;
  weaponId?: string;
  isWeapon?: boolean;
  requiresHeavyArms?: boolean;
  setsChassis?: ChassisId;
  loadLimitTons?: number;
  description?: string;
  imageSrc?: string;
}

export interface LoadoutConfig {
  headId: string;
  torsoId: string;
  armsId: string;
  legsId: string;
  generatorId: string;
  thrustersId: string;
  shoulderLeftId: string | null;
  shoulderRightId: string | null;
  rightArmId: string | null;
  leftArmId: string | null;
  pdatCount: number;
}

export type LedgerEntryKind = 'PAYOUT' | 'REPAIR' | 'AMMO_REFILL' | 'PART_BUY' | 'PART_SELL' | 'DEBT';

export interface LedgerEntry {
  id: string;
  atMs: number;
  kind: LedgerEntryKind;
  label: string;
  amountCr: number;
  balanceCr: number;
}

export interface RefillInvoiceLine {
  weaponId: string;
  hudLabel: string;
  roundsMissing: number;
  unitPriceCr: number;
  subtotalCr: number;
  unitWord: string;
}

export interface SortieXpBreakdown {
  total: number;
  reasons: string[];
}

export interface RefillInvoice {
  id: string;
  contractCode: string;
  createdAtMs: number;
  payoutCr: number;
  refillCostCr: number;
  debtAddedCr: number;
  netCr: number;
  lines: RefillInvoiceLine[];
  xpAwarded: number;
  xpReasons: string[];
  guntherLine: string;
  abandoned: boolean;
}

export interface DerivedMechStats {
  hull: number;
  armor: number;
  speed: number;
  baseSpeed: number;
  heatCap: number;
  cooling: number;
  sensorRating: number;
  massTons: number;
  grossTons: number;
  extraRackTons: number;
  weightLimitTons: number;
  overweightTons: number;
  isOverweight: boolean;
  pdatMounts: number;
  effectiveChassis: ChassisId;
}

export interface LoadoutValidationResult {
  valid: boolean;
  issues: string[];
}

export interface StatUpgradeResult {
  stat: StatKey;
  newLevel: number;
  cost: number;
}
