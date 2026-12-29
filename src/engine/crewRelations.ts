import { CREW_DEFS, CREW_TALKS } from '../data/crew';
import type {
  AttitudeLabel,
  CrewId,
  CrewTalk,
  CrewTalkChoice,
  RelationshipLabel,
  RomanceId,
  RomanceRecord,
  RomanceState,
  ViceState,
} from '../types/crew';
import type { CampaignLedger } from '../types/game';

export function createEmptyRomanceState(): RomanceState {
  return {
    interest: false,
    gate1: false,
    gate2: false,
    gate3: false,
    locked: false,
    nightTogether: false,
    closed: false,
  };
}

export function createDefaultRomance(): RomanceRecord {
  return {
    teague: createEmptyRomanceState(),
    priya: createEmptyRomanceState(),
  };
}

export function createDefaultVice(): ViceState {
  return {
    smokedCount: 0,
    drankCount: 0,
    buzzedNextSortie: false,
  };
}

export function isOp1aSettled(campaign: Pick<CampaignLedger, 'settledSortieKeys'>): boolean {
  return campaign.settledSortieKeys.some((key) => key.startsWith('OP_1A'));
}

export function crewIdToRomanceKey(crewId: CrewId): RomanceId | null {
  if (crewId === 'tig') return 'teague';
  if (crewId === 'priya') return 'priya';
  return null;
}

export function getAttitudeLabel(score: number): AttitudeLabel {
  if (score < 30) return 'COLD';
  if (score <= 44) return 'WARY';
  if (score <= 59) return 'STEADY';
  if (score <= 74) return 'WARM';
  return 'TRUSTED';
}

export function getAttitudeScore(
  campaign: Pick<CampaignLedger, 'origin' | 'completedContractIds' | 'storyFlags' | 'crewRespectDelta'>,
  crewId: CrewId
): number {
  const def = CREW_DEFS[crewId];
  let score = def.originAttitudeBase[campaign.origin] ?? 50;

  // Derived sortie adjustments (not stored permanently).
  const completedCount = campaign.completedContractIds.length;
  if (completedCount > 0 && (crewId === 'rossi' || crewId === 'tig')) {
    score += completedCount * 2;
  }

  const flags = campaign.storyFlags;
  if (flags.wr_crew_first) {
    if (crewId === 'rossi') score += 3;
    if (crewId === 'tig') score += 2;
    if (crewId === 'doc') score += 2;
  }
  if (flags.wr_pragmatic) {
    if (crewId === 'west') score += 3;
    if (crewId === 'tig') score -= 1;
  }
  if (flags.wr_quiet && crewId === 'priya') {
    score += 1;
  }
  if (flags.op1a_b0_disciplined && crewId === 'rossi') {
    score += 1;
  }
  if (flags.op1a_b0_challenged_tig && crewId === 'tig') {
    score += 1;
  }
  if (flags.op1a_b0_checked_buoy && crewId === 'priya') {
    score += 2;
  }
  if (flags.op1a_held_line && (crewId === 'rossi' || crewId === 'tig')) {
    score += 2;
  }
  if (flags.op1a_stealth_approach && crewId === 'priya') {
    score += 1;
  }

  // Persisted deltas from crew talks.
  const storedDelta = campaign.crewRespectDelta?.[crewId] ?? 0;
  score += storedDelta;

  return Math.max(0, Math.min(100, Math.round(score)));
}

export function getRelationshipLabel(
  campaign: Pick<CampaignLedger, 'romance' | 'storyFlags'>,
  crewId: CrewId
): RelationshipLabel | null {
  const who = crewIdToRomanceKey(crewId);
  if (!who) return null;

  if (who === 'priya' && campaign.storyFlags.priya_dead) {
    return 'LOST';
  }

  const rec = campaign.romance?.[who];
  if (!rec) return 'CREW';
  if (rec.closed) return 'CREW';
  if (rec.locked || rec.gate3) return 'TOGETHER';
  if (rec.gate2) return 'CLOSE';
  if (rec.interest || rec.gate1) return 'SOMETHING UNSPOKEN';
  return 'CREW';
}

type RomanceGateInput = Pick<CampaignLedger, 'romance' | 'storyFlags'>;

function isPartnerUnavailable(state: RomanceGateInput, who: RomanceId): boolean {
  return who === 'priya' && Boolean(state.storyFlags.priya_dead);
}

export function canOpenGate1(state: RomanceGateInput, who: RomanceId): boolean {
  if (isPartnerUnavailable(state, who)) return false;
  const rec = state.romance?.[who];
  if (!rec || rec.closed) return false;
  return rec.interest && !rec.gate1;
}

export function canOpenGate2(state: RomanceGateInput, who: RomanceId): boolean {
  if (isPartnerUnavailable(state, who)) return false;
  const rec = state.romance?.[who];
  if (!rec || rec.closed) return false;
  return rec.gate1 && !rec.gate2;
}

export function canLockRomance(state: RomanceGateInput, who: RomanceId): boolean {
  if (isPartnerUnavailable(state, who)) return false;
  const rec = state.romance?.[who];
  if (!rec || rec.closed || rec.locked) return false;
  const other: RomanceId = who === 'teague' ? 'priya' : 'teague';
  if (state.romance?.[other]?.locked) return false;
  return rec.gate2;
}

export function recordGate(
  state: RomanceRecord,
  who: RomanceId,
  gate: 1 | 2 | 3
): RomanceRecord {
  const current = state[who];
  const next: RomanceState = { ...current };
  if (gate === 1) next.gate1 = true;
  if (gate === 2) next.gate2 = true;
  if (gate === 3) {
    next.gate3 = true;
    next.locked = true;
  }
  return {
    ...state,
    [who]: next,
  };
}

export function closeRomance(state: RomanceRecord, who: RomanceId): RomanceRecord {
  return {
    ...state,
    [who]: {
      ...state[who],
      closed: true,
      locked: false,
    },
  };
}

export function getAvailableCrewTalks(
  campaign: Pick<CampaignLedger, 'settledSortieKeys' | 'storyFlags'>,
  crewId: CrewId
): CrewTalk[] {
  if (crewId === 'priya' && campaign.storyFlags.priya_dead) {
    return [];
  }
  const op1aDone = isOp1aSettled(campaign);
  return CREW_TALKS.filter(
    (talk) => talk.crewId === crewId && (!talk.requiresOp1aSettled || op1aDone)
  );
}

export function applyCrewTalkChoice(
  campaign: CampaignLedger,
  talk: CrewTalk,
  choice: CrewTalkChoice,
  nowMs = Date.now()
): CampaignLedger {
  if (campaign.crewTalksDone.includes(talk.id)) {
    return campaign;
  }

  const nextTalksDone = [...campaign.crewTalksDone, talk.id];
  const nextTalkChoices: Record<string, string> = {
    ...campaign.crewTalkChoices,
    [talk.id]: choice.id,
  };

  const nextRespectDelta: Record<string, number> = { ...campaign.crewRespectDelta };
  if (typeof choice.respectDelta === 'number' && choice.respectDelta !== 0) {
    nextRespectDelta[talk.crewId] = (nextRespectDelta[talk.crewId] ?? 0) + choice.respectDelta;
  }

  const nextFlags: Record<string, boolean> = { ...campaign.storyFlags };
  if (choice.setFlags) {
    for (const flag of choice.setFlags) {
      nextFlags[flag] = true;
    }
  }

  let nextRomance: RomanceRecord = {
    teague: { ...campaign.romance.teague },
    priya: { ...campaign.romance.priya },
  };
  if (choice.romanceInterest) {
    const who = choice.romanceInterest;
    if (!(who === 'priya' && nextFlags.priya_dead) && !nextRomance[who].closed) {
      nextRomance = {
        ...nextRomance,
        [who]: {
          ...nextRomance[who],
          interest: true,
        },
      };
    }
  }

  const nextVice: ViceState = { ...campaign.vice };
  if (choice.viceAction === 'smoke') {
    nextVice.smokedCount += 1;
  } else if (choice.viceAction === 'drink') {
    nextVice.drankCount += 1;
    nextVice.buzzedNextSortie = true;
  }

  return {
    ...campaign,
    crewTalksDone: nextTalksDone,
    crewTalkChoices: nextTalkChoices,
    crewRespectDelta: nextRespectDelta,
    storyFlags: nextFlags,
    romance: nextRomance,
    vice: nextVice,
    updatedAtMs: nowMs,
    lastSaveLabel: 'HANGAR',
  };
}
