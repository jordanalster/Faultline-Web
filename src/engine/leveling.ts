import type { ActiveSortieSnapshot } from '../types/game';
import type { SortieXpBreakdown } from '../types/hangar';

export const MAX_STAT_LEVEL = 20;
export const MAX_SORTIE_XP = 5;

/**
 * Escalating XP cost to raise a stat from `currentLevel` to `currentLevel + 1`.
 * Level 3 -> 4: 1 XP
 * Level 4..7: 2 XP
 * Level 8..11: 3 XP
 * Level 12..15: 4 XP
 * Level 16..19: 5 XP
 */
export function upgradeCost(currentLevel: number): number {
  const safeLevel = Math.max(1, Math.floor(currentLevel));
  return 1 + Math.floor(safeLevel / 4);
}

export function canUpgradeStat(currentLevel: number, unspentXp: number): boolean {
  if (currentLevel >= MAX_STAT_LEVEL) return false;
  return unspentXp >= upgradeCost(currentLevel);
}

export function calculateSortieXp(
  snapshot: ActiveSortieSnapshot,
  abandoned: boolean,
  isKia: boolean
): SortieXpBreakdown {
  if (abandoned || isKia) {
    return {
      total: 0,
      reasons: [abandoned ? 'Sortie abandoned (0 XP)' : 'Pilot KIA (0 XP)'],
    };
  }

  let total = 0;
  const reasons: string[] = [];

  if (snapshot.victory) {
    total += 2;
    reasons.push('+2 Victory');
  } else {
    total += 1;
    reasons.push('+1 Survived');
  }

  if (snapshot.enemiesDown >= 2 || snapshot.dronesIntercepted >= 2) {
    total += 1;
    reasons.push(
      snapshot.enemiesDown >= 2
        ? `+1 ${snapshot.enemiesDown} kills`
        : `+1 ${snapshot.dronesIntercepted} intercepts`
    );
  }

  const anyWingmanOut = snapshot.wingmen.some((w) => w.status === 'OUT');
  if (!anyWingmanOut) {
    total += 1;
    reasons.push('+1 Full squad intact');
  }

  const lowHullSurvived =
    snapshot.maxHull > 0 && snapshot.hull > 0 && snapshot.hull / snapshot.maxHull <= 0.35;
  if (snapshot.critCount >= 1 || lowHullSurvived) {
    total += 1;
    reasons.push(snapshot.critCount >= 1 ? '+1 Critical execution' : '+1 Scraped home');
  }

  const capped = Math.min(MAX_SORTIE_XP, total);
  return { total: capped, reasons };
}
