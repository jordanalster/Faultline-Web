import type { RefillInvoiceLine } from './hangar';
import type { SpeakerId } from './story';

export type DebriefOutcome = 'VICTORY' | 'RETREAT' | 'EJECTED' | 'KIA';

export type ClosingReplyId = string;

export interface DebriefTableLine {
  id: string;
  speaker: SpeakerId;
  name: string;
  callsign: string;
  text: string;
  accentText: string;
  accentBorder: string;
}

export interface DebriefLedgerLine {
  key: string;
  label: string;
  amountCr: number;
  sublabel?: string;
}

export interface XpBreakdownLine {
  label: string;
  points: number;
}

export interface ClosingReplyOption {
  id: ClosingReplyId;
  label: string;
  playerLine: string;
  speaker: SpeakerId;
  speakerName: string;
  speakerCallsign: string;
  replyText: string;
  flag: 'wr_crew_first' | 'wr_pragmatic' | 'wr_quiet';
  requiresFlag?: string;
  hideIfFlag?: string;
}

export interface WarRoomDebrief {
  contractId: string;
  contractCode: string;
  contractTitle: string;
  settlementKey: string;
  outcome: DebriefOutcome;
  hullLostFraction: number;
  emergencyTow: boolean;
  tableLines: DebriefTableLine[];
  payoutCr: number;
  bonusCreditsCr?: number;
  repairCostCr: number;
  refillCostCr: number;
  refillLines: RefillInvoiceLine[];
  netCr: number;
  creditsAfterCr: number;
  debtAddedCr: number;
  debtAfterCr: number;
  brokerInterestCr?: number;
  guntherSummaryLine: string;
  xpTotal: number;
  xpLines: XpBreakdownLine[];
  unspentXpAfter: number;
  closingReplyId: ClosingReplyId | null;
  closingReply: ClosingReplyOption | null;
  closingOptions: ClosingReplyOption[];
  isAlreadySettled: boolean;
}

export interface SnapshotDebriefState {
  closingReplyId: ClosingReplyId | null;
}

export type SquadTag =
  | 'APPROACH'
  | 'FIRST_CONTACT'
  | 'DRONES'
  | 'FLANK_OPEN'
  | 'PINNED'
  | 'HEAVY_DAMAGE'
  | 'LOW_AMMO'
  | 'HAZARD'
  | 'OBJECTIVE'
  | 'RIVAL'
  | 'CIVILIAN'
  | 'DISENGAGE'
  | 'AFTERMATH'
  | 'INFANTRY'
  | 'TURRETS'
  | 'ARMOR'
  | 'ARTILLERY'
  | 'ENEMY_MECH';

export type CombatPilotId = 'rossi' | 'teague' | 'droz' | 'sato' | 'bram';

export interface SquadActionDef {
  id: string;
  pilotId: CombatPilotId;
  tags: SquadTag[];
  title: string;
  detail: string;
  usesThruster?: boolean;
  heatDelta?: number;
  hullDelta?: number;
  enemyProgressDelta?: number;
  reactionTo?: 'shield' | 'flank' | 'spare' | 'hard_fire' | 'retreat' | 'dry';
  flagHook?: string;
}

export interface SelectedSquadAction {
  pilotId: CombatPilotId;
  callsign: string;
  name: string;
  accent: 'green' | 'amber' | 'stencil';
  action: SquadActionDef;
  isHot: boolean;
}
