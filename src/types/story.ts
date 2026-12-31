import type { SectionDamageProfile } from './combat';
import type { CrewId, PlayerSex, RomanceId } from './crew';
import type { ChassisId, MotivationId, OriginId, StatKey } from './game';

export type BeatPhase = 'PRE_SORTIE_BRIEFING' | 'COMBAT' | 'POST_SORTIE';

export type ImageOrientation = 'landscape' | 'portrait' | 'square';

export type SpeakerId =
  | 'GUNTHER_WEST'
  | 'ROSSI'
  | 'TIG'
  | 'DOC'
  | 'STATIC'
  | 'ASHHOUND'
  | 'RIVET_8'
  | 'DROZ'
  | 'OKAFOR'
  | 'CLERK'
  | 'NEEDLE_3'
  | 'DELGADO'
  | 'BAILIFF'
  | 'DANNY'
  | 'TOMMY'
  | 'SYSTEM';

export type OddsTier = 'LIKELY' | 'RISKY' | 'LONG SHOT';

export type RollOutcomeTier = 'CRIT' | 'SUCCESS' | 'PARTIAL' | 'FAIL';

export type ChoiceActionTag =
  | 'BRIEFING'
  | 'DISCIPLINE'
  | 'CHALLENGE'
  | 'OBSERVE'
  | 'STEALTH'
  | 'THRUSTER'
  | 'BRACE'
  | 'PRIMARY'
  | 'MELEE'
  | 'THERMAL'
  | 'COMMS';

export type ChoiceTacticType =
  | 'dodge'
  | 'flank'
  | 'skip_hop'
  | 'big_gun'
  | 'small_arms'
  | 'melee'
  | 'thermal'
  | 'brace'
  | 'hold'
  | 'dialogue';

export interface DialogueLine {
  speaker: SpeakerId;
  name: string;
  callsign?: string;
  text: string;
  sexText?: Partial<Record<PlayerSex, string>>;
  originText?: Partial<Record<OriginId, string>>;
  motivationText?: Partial<Record<MotivationId, string>>;
  flagText?: { flag: string; text: string }[];
  showIfFlag?: string;
}

export interface ChoiceDeltas {
  hull?: number;
  heat?: number;
  stability?: number;
  ammo?: number;
  enemyProgress?: number;
  enemiesDown?: number;
  thrusterConditionPct?: number;
  setBraced?: boolean;
}

export interface OddsPreview {
  tier: OddsTier;
  reason: string;
  /** Internal only — never render on combat choice cards. */
  chancePct: number;
  helpedTags: string[];
  hurtTags: string[];
}

export interface RollResult {
  tier: RollOutcomeTier;
  rolled: number;
  chancePct: number;
  breakdown: string;
  nextSeed: number;
  nextRollCount: number;
  helpedTags: string[];
  hurtTags: string[];
}

export interface ChoiceOption {
  id: string;
  actionTag: ChoiceActionTag;
  label: string;
  subtext: string;
  risky: boolean;
  stat?: StatKey;
  baseProfile?: 'disciplined' | 'standard' | 'aggressive';
  tactic?: ChoiceTacticType;
  usesThrusterBurst?: boolean;
  requiresMovement?: boolean;
  weaponId?: string;
  selectedWeaponId?: string;
  ammoUses?: number;
  fireKind?: 'PRIMARY' | 'BIG_GUN' | 'SHOULDER' | 'MELEE' | 'NONE';
  alphaStrike?: boolean;
  jettisonWeaponId?: string;
  grantsWingmanCover?: boolean;
  damageProfile?: SectionDamageProfile;
  deltas?: ChoiceDeltas;
  failDeltas?: ChoiceDeltas;
  setFlags?: string[];
  flagsOnSuccessOnly?: boolean;
  resolutionSpeaker: SpeakerId;
  resolutionLines: Record<RollOutcomeTier, string>;
  nonRiskyResolutionLine?: string;
  flagText?: { flag: string; text: string }[];
  nextBeatId: string | null;
  finishesSortie?: boolean;
  victoryOnFinish?: boolean;
  onlyChassis?: ChassisId[];
  bonusCredits?: number;
  debtDelta?: number;
  creditDelta?: number;
  outcomeFlags?: Partial<Record<RollOutcomeTier, string[]>>;
  respectDelta?: Partial<Record<CrewId, number>>;
  viceAction?: 'smoke' | 'drink';
  romanceInterest?: RomanceId;
  flattery?: boolean;
  romanceGate?: { who: RomanceId; gate: 1 | 2 | 3 };
}

export interface SortieBeat {
  id: string;
  index: number;
  phase: BeatPhase;
  location: string;
  title: string;
  imageSrc: string;
  fallbackImageSrc?: string;
  imageAlt: string;
  imageOrientation: ImageOrientation;
  imageBadge?: string;
  headOpticsFlicker?: boolean;
  contacts?: string[];
  incomingDrones?: number;
  incomingRockets?: number;
  dismounted?: boolean;
  entryLogSource?:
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
  entryLogLine?: string;
  narration: string[];
  dialogue: DialogueLine[];
  choices: ChoiceOption[];
}

export type SortieScriptKind = 'MAIN_OP' | 'SIDE_CONTRACT' | 'CREW_SCENE';

export interface SortieScript {
  contractId: string;
  code: string;
  title: string;
  location: string;
  payoutCredits: number;
  enemyMix: string[];
  briefingSummary: string;
  beats: SortieBeat[];
  kind?: SortieScriptKind;
  requiresCompleted?: string[];
  skipWarRoomDebrief?: boolean;
  order?: number;
  lockedWingmen?: string[];
  completionText?: { victory: string; defeat: string };
}
