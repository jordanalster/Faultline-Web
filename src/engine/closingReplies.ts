import {
  CLOSING_REPLIES,
  CONTRACT_CLOSING_REPLIES,
  GENERIC_CLOSING_REPLIES,
  type ReplyOutcomeGroup,
} from '../data/debriefLines';
import { hashString } from './actionResolver';
import type { ClosingReplyOption, DebriefOutcome } from '../types/debrief';

const TONE_ORDER: readonly ClosingReplyOption['flag'][] = [
  'wr_crew_first',
  'wr_pragmatic',
  'wr_quiet',
];

export function getOutcomeGroup(outcome: DebriefOutcome): ReplyOutcomeGroup {
  if (outcome === 'VICTORY') return 'VICTORY';
  if (outcome === 'KIA') return 'KIA';
  return 'RETREAT_OR_EJECT';
}

function isOptionEligible(
  option: ClosingReplyOption,
  flags: Record<string, boolean>
): boolean {
  if (option.requiresFlag && !flags[option.requiresFlag]) return false;
  if (option.hideIfFlag && Boolean(flags[option.hideIfFlag])) return false;
  return true;
}

function pickForTone(
  candidates: ClosingReplyOption[],
  seed: string,
  tone: ClosingReplyOption['flag']
): ClosingReplyOption | null {
  if (candidates.length === 0) return null;
  if (candidates.length === 1) return candidates[0];
  return candidates[hashString(seed + tone) % candidates.length];
}

export function getClosingReplies(
  contractId: string,
  outcome: DebriefOutcome,
  flags: Record<string, boolean>,
  seed: string
): ClosingReplyOption[] {
  if (outcome === 'KIA') return [];

  const group = getOutcomeGroup(outcome);
  const contractEligible = (CONTRACT_CLOSING_REPLIES[contractId]?.[group] ?? []).filter((opt) =>
    isOptionEligible(opt, flags)
  );
  const contractFlaggedPool = contractEligible.filter((opt) => Boolean(opt.requiresFlag));
  const contractBasePool = contractEligible.filter((opt) => !opt.requiresFlag);
  const genericPool = (GENERIC_CLOSING_REPLIES[group] ?? []).filter((opt) =>
    isOptionEligible(opt, flags)
  );
  const fallbackPool = CLOSING_REPLIES.filter((opt) => isOptionEligible(opt, flags));

  const picked: ClosingReplyOption[] = [];
  for (const tone of TONE_ORDER) {
    const choice =
      pickForTone(
        contractFlaggedPool.filter((opt) => opt.flag === tone),
        seed,
        tone
      ) ??
      pickForTone(
        contractBasePool.filter((opt) => opt.flag === tone),
        seed,
        tone
      ) ??
      pickForTone(
        genericPool.filter((opt) => opt.flag === tone),
        seed,
        tone
      ) ??
      pickForTone(
        fallbackPool.filter((opt) => opt.flag === tone),
        seed,
        tone
      ) ??
      CLOSING_REPLIES.find((opt) => opt.flag === tone);

    if (choice) {
      picked.push(choice);
    }
  }

  return picked;
}

export function findClosingReplyById(id: string): ClosingReplyOption | null {
  const fromFallback = CLOSING_REPLIES.find((opt) => opt.id === id);
  if (fromFallback) return fromFallback;

  for (const list of Object.values(GENERIC_CLOSING_REPLIES)) {
    const found = list.find((opt) => opt.id === id);
    if (found) return found;
  }

  for (const byGroup of Object.values(CONTRACT_CLOSING_REPLIES)) {
    for (const list of Object.values(byGroup)) {
      if (!list) continue;
      const found = list.find((opt) => opt.id === id);
      if (found) return found;
    }
  }

  return null;
}
