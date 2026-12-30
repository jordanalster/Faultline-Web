import { CREW_DEFS, CREW_TALKS } from '../data/crew';
import type {
  AttitudeLabel,
  CrewId,
  CrewTalk,
  CrewTalkChoice,
  PlayerSex,
  RelationshipLabel,
  RomanceId,
  RomanceRecord,
  RomanceState,
  ViceState,
} from '../types/crew';
import type { CampaignLedger } from '../types/game';

export const ALL_ROMANCE_IDS: RomanceId[] = [
  'teague',
  'priya',
  'sato',
  'droz',
  'okafor',
  'rourke',
];

export const ROMANCE_ELIGIBILITY: Record<RomanceId, 'any' | PlayerSex> = {
  teague: 'any',
  rourke: 'any',
  priya: 'male',
  sato: 'male',
  droz: 'female',
  okafor: 'female',
};

export interface GateRule {
  minAct: 1 | 2 | 3 | 4;
  requiresFlags?: string[];
  requiresAnyCompleted?: string[];
}

export const ROMANCE_GATE_RULES: Record<RomanceId, Record<1 | 2 | 3, GateRule>> = {
  teague: {
    1: { minAct: 1 },
    2: { minAct: 1 },
    3: { minAct: 1 },
  },
  priya: {
    1: { minAct: 1 },
    2: { minAct: 1 },
    3: { minAct: 1 },
  },
  droz: {
    1: { minAct: 1, requiresFlags: ['recruited_droz'] },
    2: { minAct: 2 },
    3: { minAct: 3 },
  },
  sato: {
    1: { minAct: 1, requiresFlags: ['recruited_sato'] },
    2: { minAct: 2 },
    3: { minAct: 3 },
  },
  okafor: {
    1: { minAct: 1, requiresFlags: ['okafor_met'] },
    2: { minAct: 2 },
    3: { minAct: 3 },
  },
  rourke: {
    1: { minAct: 2, requiresFlags: ['op1f_reckoning_done'] },
    2: { minAct: 3 },
    3: { minAct: 4 },
  },
};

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
    sato: createEmptyRomanceState(),
    droz: createEmptyRomanceState(),
    okafor: createEmptyRomanceState(),
    rourke: createEmptyRomanceState(),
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

export function getCurrentAct(campaign: Pick<CampaignLedger, 'storyFlags'>): 1 | 2 | 3 | 4 {
  const flags = campaign.storyFlags;
  if (!flags.op1f_reckoning_done) return 1;
  if (!flags.act2_done) return 2;
  if (!flags.act3_done) return 3;
  return 4;
}

export function crewIdToRomanceKey(crewId: CrewId | string): RomanceId | null {
  if (crewId === 'tig' || crewId === 'teague') return 'teague';
  if (crewId === 'priya') return 'priya';
  if (crewId === 'sato') return 'sato';
  if (crewId === 'droz') return 'droz';
  if (crewId === 'okafor') return 'okafor';
  if (crewId === 'rourke') return 'rourke';
  return null;
}

export function isRomanceEligible(
  campaign: Pick<CampaignLedger, 'playerSex'>,
  who: RomanceId
): boolean {
  if (!campaign.playerSex) return false;
  const rule = ROMANCE_ELIGIBILITY[who];
  return rule === 'any' || rule === campaign.playerSex;
}

export function isPartnerLost(
  campaign: Pick<CampaignLedger, 'storyFlags'>,
  who: RomanceId
): boolean {
  return Boolean(campaign.storyFlags[`${who}_dead`]);
}

function isGateRuleMet(
  campaign: Pick<CampaignLedger, 'storyFlags' | 'completedContractIds'>,
  who: RomanceId,
  gate: 1 | 2 | 3
): boolean {
  const rule = ROMANCE_GATE_RULES[who][gate];
  if (getCurrentAct(campaign) < rule.minAct) return false;
  if (rule.requiresFlags && !rule.requiresFlags.every((f) => Boolean(campaign.storyFlags[f]))) {
    return false;
  }
  if (
    rule.requiresAnyCompleted &&
    !rule.requiresAnyCompleted.some((cid) => campaign.completedContractIds.includes(cid))
  ) {
    return false;
  }
  return true;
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
  if (flags['1a_spared_kid'] && crewId === 'tig') {
    score += 1;
  }
  if (flags['1a_turned_in_kid']) {
    if (crewId === 'west') score += 1;
    if (crewId === 'tig') score -= 1;
  }
  if (flags['1a_stripped_gyro'] && crewId === 'west') {
    score += 2;
  }
  if (flags.side1_kept_helios_crate && crewId === 'priya') {
    score += 2;
  }
  if (flags.side1_sold_crate_ktrust) {
    if (crewId === 'west') score += 1;
    if (crewId === 'priya') score -= 1;
  }
  if (flags['1b_siphoned_manifest'] && crewId === 'priya') {
    score += 2;
  }
  if (flags['1b_spared_rivet'] && crewId === 'tig') {
    score += 1;
  }
  if (flags['1b_executed_rivet']) {
    if (crewId === 'rossi') score -= 1;
    if (crewId === 'tig') score -= 2;
    if (crewId === 'west') score += 1;
  }
  if (flags.droz_pulled_clean && crewId === 'droz') {
    score += 3;
  }
  if (flags.droz_blew_overhang && crewId === 'droz') {
    score += 1;
  }

  // Persisted deltas from crew talks.
  const storedDelta = campaign.crewRespectDelta?.[crewId] ?? 0;
  score += storedDelta;

  return Math.max(0, Math.min(100, Math.round(score)));
}

export function getRelationshipLabelForRomanceId(
  campaign: Pick<CampaignLedger, 'romance' | 'storyFlags' | 'playerSex'>,
  who: RomanceId
): RelationshipLabel | null {
  if (!isRomanceEligible(campaign, who)) return null;
  if (isPartnerLost(campaign, who)) return 'LOST';

  const rec = campaign.romance?.[who];
  if (!rec) return 'CREW';
  if (rec.closed) return 'CREW';
  if (rec.locked || rec.gate3) return 'TOGETHER';
  if (rec.gate2) return 'CLOSE';
  if (rec.interest || rec.gate1) return 'SOMETHING UNSPOKEN';
  return 'CREW';
}

export function getRelationshipLabel(
  campaign: Pick<CampaignLedger, 'romance' | 'storyFlags' | 'playerSex'>,
  crewId: CrewId
): RelationshipLabel | null {
  const who = crewIdToRomanceKey(crewId);
  if (!who) return null;
  return getRelationshipLabelForRomanceId(campaign, who);
}

type RomanceGateInput = Pick<
  CampaignLedger,
  'romance' | 'storyFlags' | 'playerSex' | 'completedContractIds'
>;

export function canOpenGate1(state: RomanceGateInput, who: RomanceId): boolean {
  if (!isRomanceEligible(state, who)) return false;
  if (isPartnerLost(state, who)) return false;
  const rec = state.romance?.[who];
  if (!rec || rec.closed || rec.gate1) return false;
  if (!isGateRuleMet(state, who, 1)) return false;
  return rec.interest;
}

export function canOpenGate2(state: RomanceGateInput, who: RomanceId): boolean {
  if (!isRomanceEligible(state, who)) return false;
  if (isPartnerLost(state, who)) return false;
  const rec = state.romance?.[who];
  if (!rec || rec.closed || rec.gate2) return false;
  if (!isGateRuleMet(state, who, 2)) return false;
  return rec.gate1;
}

export function canOpenGate3(state: RomanceGateInput, who: RomanceId): boolean {
  if (!isRomanceEligible(state, who)) return false;
  if (isPartnerLost(state, who)) return false;
  const rec = state.romance?.[who];
  if (!rec || rec.closed || rec.gate3) return false;
  if (!isGateRuleMet(state, who, 3)) return false;
  return rec.gate2;
}

export function canLockRomance(state: RomanceGateInput, who: RomanceId): boolean {
  if (!isRomanceEligible(state, who)) return false;
  if (isPartnerLost(state, who)) return false;
  const rec = state.romance?.[who];
  if (!rec || rec.closed || rec.locked) return false;
  if (!isGateRuleMet(state, who, 3)) return false;
  const anotherLocked = ALL_ROMANCE_IDS.some(
    (other) => other !== who && Boolean(state.romance?.[other]?.locked)
  );
  if (anotherLocked) return false;
  return rec.gate2;
}

export function recordGate(
  campaign: CampaignLedger,
  who: RomanceId,
  gate: 1 | 2 | 3
): CampaignLedger {
  const current = campaign.romance?.[who];
  if (!current || current.closed) return campaign;
  if (!isRomanceEligible(campaign, who) || isPartnerLost(campaign, who)) return campaign;
  if (!isGateRuleMet(campaign, who, gate)) return campaign;

  if (gate === 1) {
    if (current.gate1) return campaign;
    return {
      ...campaign,
      romance: {
        ...campaign.romance,
        [who]: {
          ...current,
          interest: true,
          gate1: true,
        },
      },
    };
  }

  if (gate === 2) {
    if (!current.gate1 || current.gate2) return campaign;
    return {
      ...campaign,
      romance: {
        ...campaign.romance,
        [who]: {
          ...current,
          gate2: true,
        },
      },
    };
  }

  // Gate 3: requires gate2, no other romance locked; closes all others.
  if (!canLockRomance(campaign, who)) return campaign;
  const nextRomance: RomanceRecord = { ...campaign.romance };
  for (const id of ALL_ROMANCE_IDS) {
    if (id === who) {
      nextRomance[id] = {
        ...nextRomance[id],
        gate3: true,
        locked: true,
      };
    } else {
      nextRomance[id] = {
        ...nextRomance[id],
        locked: false,
        closed: true,
      };
    }
  }
  return {
    ...campaign,
    romance: nextRomance,
  };
}

export function applyRomanceGateCosts(
  campaign: CampaignLedger,
  who: RomanceId,
  gate: 1 | 2 | 3
): CampaignLedger {
  if (who === 'okafor') {
    return {
      ...campaign,
      storyFlags: {
        ...campaign.storyFlags,
        [`okafor_political_cost_${gate}`]: true,
      },
    };
  }

  if (who === 'rourke') {
    const nextRespect: Record<string, number> = { ...campaign.crewRespectDelta };
    nextRespect.rossi = (nextRespect.rossi ?? 0) - 4;
    nextRespect.tig = (nextRespect.tig ?? 0) - 2;
    if (campaign.storyFlags.recruited_droz) {
      nextRespect.droz = (nextRespect.droz ?? 0) - 2;
    }
    if (campaign.storyFlags.recruited_sato) {
      nextRespect.sato = (nextRespect.sato ?? 0) - 2;
    }
    if (campaign.storyFlags.recruited_bram) {
      nextRespect.bram = (nextRespect.bram ?? 0) - 2;
    }
    return {
      ...campaign,
      crewRespectDelta: nextRespect,
    };
  }

  return campaign;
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
  const romKey = crewIdToRomanceKey(crewId);
  if (romKey && isPartnerLost(campaign, romKey)) {
    return [];
  }
  const op1aDone = isOp1aSettled(campaign);
  return CREW_TALKS.filter(
    (talk) =>
      talk.crewId === crewId &&
      (!talk.requiresOp1aSettled || op1aDone) &&
      (!talk.requiresFlag || Boolean(campaign.storyFlags[talk.requiresFlag]))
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

  const interestWho = choice.romanceInterest;
  const allowInterest = Boolean(
    interestWho &&
      !choice.flattery &&
      isRomanceEligible(campaign, interestWho) &&
      !isPartnerLost(campaign, interestWho) &&
      !campaign.romance?.[interestWho]?.closed
  );

  const nextFlags: Record<string, boolean> = { ...campaign.storyFlags };
  if (choice.setFlags) {
    for (const flag of choice.setFlags) {
      if (interestWho && !allowInterest && flag === `rom_${interestWho}_interest`) {
        continue;
      }
      nextFlags[flag] = true;
    }
  }

  const nextRomance: RomanceRecord = { ...campaign.romance };
  if (interestWho && allowInterest) {
    nextRomance[interestWho] = {
      ...nextRomance[interestWho],
      interest: true,
    };
  }

  const nextVice: ViceState = { ...campaign.vice };
  if (choice.viceAction === 'smoke') {
    nextVice.smokedCount += 1;
  } else if (choice.viceAction === 'drink') {
    nextVice.drankCount += 1;
    nextVice.buzzedNextSortie = true;
  }

  let updated: CampaignLedger = {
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

  if (choice.romanceGate && !choice.flattery) {
    const gated = recordGate(updated, choice.romanceGate.who, choice.romanceGate.gate);
    if (gated !== updated) {
      updated = applyRomanceGateCosts(gated, choice.romanceGate.who, choice.romanceGate.gate);
    }
  }

  return updated;
}
