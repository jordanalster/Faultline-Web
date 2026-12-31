export type ArmorSectionKey = 'head' | 'core' | 'leftArm' | 'rightArm' | 'legs';

export interface ArmorSections {
  head: number;
  core: number;
  leftArm: number;
  rightArm: number;
  legs: number;
}

export type WeaponKind = 'BALLISTIC' | 'MELEE';
export type WeaponMount = 'ARM' | 'SHOULDER' | 'PDAT';
export type WeaponMountKey = 'RIGHT_ARM' | 'LEFT_ARM' | 'SHOULDER_L' | 'SHOULDER_R';
export type WeaponAmmoClass = 'ROUND' | 'SHELL' | 'ROCKET' | 'NONE';
export type WeaponFireMode = 'AUTO' | 'SEMI_AUTO' | 'ARTILLERY' | 'ORDNANCE' | 'MELEE' | 'PDAT';

export interface MountedWeapon {
  mountKey: WeaponMountKey;
  partId: string;
  weaponId: string;
}

export interface WeaponDef {
  id: string;
  name: string;
  hudLabel: string;
  kind: WeaponKind;
  mount: WeaponMount;
  fireMode: WeaponFireMode;
  cooldownTurns: number;
  standardRounds: number;
  roundsPerUse: number;
  rackRounds: number;
  rackWeightTons: number;
  weightTons: number;
  autoloaderCycle: boolean;
  ammoClass: WeaponAmmoClass;
  slot?: 'LEFT_ARM' | 'RIGHT_ARM' | 'SHOULDER';
  notes?: string;
}

export interface LoadoutSpec {
  weaponIds: string[];
  rightArmWeaponId: string | null;
  leftArmWeaponId: string | null;
  shoulderWeaponId: string | null;
  pdatMounts: number;
  pdatWeightTons: number;
}

export interface PdatState {
  mounts: number;
  turretsOnline: number;
  rounds: number;
  roundsMax: number;
  heatAdded: number;
}

export type WingmanStatus = 'OK' | 'HOT' | 'HURT' | 'OUT';
export type WingmanPdatState = 'IDLE' | 'ENGAGING' | 'DRY' | 'NONE';

export interface WingmanChip {
  companionId: string;
  callsign: string;
  frame: string;
  hullPct: number;
  heatPct: number;
  status: WingmanStatus;
  pdatMounts: number;
  pdatRounds: number;
  pdatState: WingmanPdatState;
}

export type CombatLogSource =
  | 'RIG'
  | 'ROSSI-02'
  | 'TIG-09'
  | 'ANVIL-4'
  | 'STATIC-4'
  | 'PDAT'
  | 'ASHHOUND'
  | 'WEST'
  | 'BAY 2'
  | 'OKAFOR'
  | 'DROZ'
  | 'NEEDLE-3'
  | 'SYSTEM';

export interface CombatLogEntry {
  beatIndex: number;
  source: CombatLogSource;
  text: string;
}

export interface AmmoRefillSummary {
  roundsByWeapon: Record<string, number>;
  totalCr: number;
}

export type SectionDamageProfile = 'standard' | 'drone' | 'ambush' | 'heavy' | 'melee';
