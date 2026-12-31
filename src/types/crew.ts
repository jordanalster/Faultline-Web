import type { OriginId } from './game';

export type CrewId = 'west' | 'rossi' | 'tig' | 'priya' | 'doc' | 'droz' | 'sato';

export type LockedCrewId = 'droz' | 'sato' | 'bram';

export type PlayerSex = 'male' | 'female';

export type RomanceId = 'teague' | 'priya' | 'sato' | 'droz' | 'okafor' | 'rourke';

export type AttitudeLabel = 'COLD' | 'WARY' | 'STEADY' | 'WARM' | 'TRUSTED';

export type RelationshipLabel =
  | 'CREW'
  | 'SOMETHING UNSPOKEN'
  | 'CLOSE'
  | 'TOGETHER'
  | 'LOST';

export interface RomanceState {
  interest: boolean;
  gate1: boolean;
  gate2: boolean;
  gate3: boolean;
  locked: boolean;
  nightTogether: boolean;
  closed: boolean;
}

export type RomanceRecord = Record<RomanceId, RomanceState>;

export interface ViceState {
  smokedCount: number;
  drankCount: number;
  buzzedNextSortie: boolean;
}

export interface CrewTalkChoice {
  id: string;
  label: string;
  playerLine?: string;
  replySpeaker: string;
  replyText: string;
  originReplyText?: Partial<Record<OriginId, string>>;
  respectDelta?: number;
  setFlags?: string[];
  romanceInterest?: RomanceId;
  romanceGate?: { who: RomanceId; gate: 1 | 2 | 3 };
  flattery?: boolean;
  viceAction?: 'smoke' | 'decline_smoke' | 'drink' | 'decline_drink';
}

export interface CrewTalkOpeningLine {
  speaker: string;
  text: string;
  sexText?: Partial<Record<PlayerSex, string>>;
  originText?: Partial<Record<OriginId, string>>;
  flagText?: { flag: string; text: string }[];
}

export interface CrewTalk {
  id: string;
  crewId: CrewId;
  title: string;
  requiresOp1aSettled?: boolean;
  requiresFlag?: string;
  openingLines: CrewTalkOpeningLine[];
  choices: CrewTalkChoice[];
}

export interface CrewMemberDef {
  id: CrewId;
  name: string;
  callsign: string;
  role: string;
  bio: string;
  portraitSrc: string;
  nonCombat?: boolean;
  accent: 'amber' | 'green' | 'rust';
  originAttitudeBase: Record<OriginId, number>;
  originAttitudeLine: Record<OriginId, string>;
}

export interface LockedCrewDef {
  id: LockedCrewId;
  name: string;
  callsign: string;
  role: string;
  unlockFlag?: string;
}
