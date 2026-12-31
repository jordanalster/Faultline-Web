export type OriginId = 'LEASE_BOUND' | 'RIM_SCAVENGER' | 'CASHIERED_REGULAR';

export type MotivationId =
  | 'mot_sinks_ledger'
  | 'mot_missing_survey'
  | 'mot_rim_permit'
  | 'mot_name_to_clear'
  | 'mot_payback'
  | 'mot_nothing_left';

export type ChassisId = 'SCOUT' | 'ASSAULT' | 'HEAVY_BIPED' | 'HEAVY_QUAD';

export type StakesMode = 'CONTRACTOR' | 'MANUAL_EJECT' | 'IRONMAN';

export type DifficultyMode = 'STANDARD' | 'HARD';

export type AppScreen = 'START_MENU' | 'NEW_CAMPAIGN' | 'PROLOGUE' | 'HANGAR' | 'SORTIE';

export type HangarTab = 'OPS' | 'LOADOUT' | 'CREW' | 'SHOP' | 'LEDGER';

export type StatKey = 'gunnery' | 'reflexes' | 'thermalDiscipline' | 'nerve';

export interface StatBonuses {
  gunnery: number;
  reflexes: number;
  thermalDiscipline: number;
  nerve: number;
}

export interface PilotStats extends StatBonuses {
  unspentXp: number;
}

export interface OriginSpec {
  id: OriginId;
  code: string;
  label: string;
  startingDebt: number;
  startingCredits: number;
  bonuses: StatBonuses;
  crewHook: string;
  summary: string;
}

export interface MotivationSpec {
  id: MotivationId;
  title: string;
  description: string;
}

export interface ChassisSpec {
  id: ChassisId;
  designation: string;
  tonnage: number;
  optics: string;
  hull: number;
  heatCap: number;
  maxStability: number;
  maxAmmo: number;
  roleNote: string;
  handlingNote: string;
  imageSrc: string;
  canSkipHop: boolean;
  requiresBraceForHeavy: boolean;
  heavyMovePenalty: boolean;
  smallArmsBonus: number;
}

export interface StakesModeSpec {
  id: StakesMode;
  label: string;
  shortRule: string;
  checkpointNote: string;
  detail: string;
}

export interface CodexEntry {
  id: string;
  title: string;
  category: string;
  summary: string;
  sections: {
    heading: string;
    body: string;
  }[];
  unlockedByDefault: boolean;
}

import type {
  ArmorSections,
  CombatLogEntry,
  PdatState,
  WingmanChip,
} from './combat';
import type { SnapshotDebriefState } from './debrief';
import type { CrewId, PlayerSex, RomanceId, RomanceRecord, ViceState } from './crew';
import type {
  LedgerEntry,
  LoadoutConfig,
  RefillInvoice,
} from './hangar';

export interface ActiveSortieSnapshot {
  contractId: string;
  phase: 'SORTIE' | 'FINISHED' | 'WAR_ROOM';
  beatIndex: number;
  totalBeats: number;
  currentBeatId: string;
  hull: number;
  maxHull: number;
  heat: number;
  heatCap: number;
  stability: number;
  maxStability: number;
  isBraced: boolean;
  ammo: number;
  maxAmmo: number;
  enemyProgress: number;
  enemiesDown: number;
  thrusterConditionPct: number;
  rngSeed: number;
  rollCount: number;
  pendingFlags: Record<string, boolean>;
  choiceHistory: string[];
  lastResolutionLine: string | null;
  lastResolutionSpeaker: string | null;
  lastRollBreakdown: string | null;
  lastRollOutcome: string | null;
  victory: boolean;
  savedAtMs: number;
  checkpointLabel: string;
  // Schema v2 combat telemetry extensions
  armorSections: ArmorSections;
  staggeredTurns: number;
  weaponRounds: Record<string, number>;
  weaponRoundsMax: Record<string, number>;
  weaponCooldowns: Record<string, number>;
  mountRounds: Record<string, number>;
  mountRoundsMax: Record<string, number>;
  mountCooldowns: Record<string, number>;
  cyclingWeaponIds: string[];
  jettisonedWeaponIds: string[];
  pdat: PdatState;
  dronesIntercepted: number;
  wingmen: WingmanChip[];
  wingmanCoverActive: boolean;
  priyaSignal: number;
  combatLog: CombatLogEntry[];
  critCount: number;
  // Schema v4 War Room debrief & Squad Actions extensions
  debrief: SnapshotDebriefState | null;
  recentSquadActionKeys: Record<string, string[]>;
  deployedCompanionIds: string[];
  // Schema v5 vice effect snapshot
  buzzed?: boolean;
  // Phase 1 Part A optional pending hooks
  pendingBonusCreditsCr?: number;
  pendingDebtDeltaCr?: number;
  pendingCreditDeltaCr?: number;
  pendingRespectDelta?: Partial<Record<CrewId, number>>;
  pendingViceActions?: ('smoke' | 'drink')[];
  pendingRomanceGates?: { who: RomanceId; gate: 1 | 2 | 3 }[];
  opticsFlickerActive?: boolean;
}

export interface CampaignLedger {
  schemaVersion: 6;
  slotId: number;
  callsign: string;
  fullName: string;
  playerSex?: PlayerSex;
  origin: OriginId;
  motivation: MotivationId;
  chassis: ChassisId;
  stakesMode: StakesMode;
  difficulty: DifficultyMode;
  credits: number;
  debt: number;
  stats: PilotStats;
  extraAmmoRacks: Record<string, number>;
  loadout: LoadoutConfig;
  ownedPartIds: string[];
  shopStock: Record<string, number>;
  ledgerEntries: LedgerEntry[];
  pendingInvoice: RefillInvoice | null;
  xpAwardedKeys: string[];
  billedSortieKeys: string[];
  settledSortieKeys: string[];
  codexSeenIds: string[];
  sortiesCompleted: number;
  storyFlags: Record<string, boolean>;
  completedContractIds: string[];
  permadied: boolean;
  updatedAtMs: number;
  lastSaveLabel: string;
  activeSortie: ActiveSortieSnapshot | null;
  // Schema v5 prologue, crew talks, romance & vice state
  prologueSeen: boolean;
  crewTalksDone: string[];
  crewTalkChoices: Record<string, string>;
  crewRespectDelta: Record<string, number>;
  romance: RomanceRecord;
  vice: ViceState;
}

export interface SaveStoreState {
  schemaVersion: 6;
  slots: [CampaignLedger | null, CampaignLedger | null, CampaignLedger | null];
  lastActiveSlotId: number | null;
}
