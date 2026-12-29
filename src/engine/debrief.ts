import {
  CLOSING_REPLIES,
  DOC_DEBRIEF_LINES,
  GUNTHER_SUMMARY_LINES,
  PILOT_DEBRIEF_LINES,
  PRIYA_DEBRIEF_LINES,
  WEST_DEBRIEF_LINES,
} from '../data/debriefLines';
import { getSortieScript } from '../data/ops';
import { PILOT_META } from '../data/squadActions';
import { PARTS } from '../data/parts';
import { AMMO_REFILL_PRICES, PDAT_MOUNTS, WEAPONS, computeAmmoRefillCost } from '../data/weapons';
import { hashString } from './actionResolver';
import { createLedgerEntry, prependLedgerEntry } from './hangarEconomy';
import { calculateSortieXp } from './leveling';
import { buildLoadoutWeaponIds } from './loadoutStats';
import type { ActiveSortieSnapshot, CampaignLedger } from '../types/game';
import type {
  ClosingReplyId,
  CombatPilotId,
  DebriefOutcome,
  DebriefTableLine,
  WarRoomDebrief,
  XpBreakdownLine,
} from '../types/debrief';
import type { RefillInvoiceLine } from '../types/hangar';

export const REPAIR_BASE_COST_CR = 9500;
export const EMERGENCY_TOW_REBUILD_CR = 12000;

export function getSettlementKey(snapshot: ActiveSortieSnapshot): string {
  return `${snapshot.contractId}_${snapshot.rngSeed}`;
}

export function deriveDebriefOutcome(
  snapshot: ActiveSortieSnapshot,
  stakesMode: CampaignLedger['stakesMode']
): DebriefOutcome {
  if (snapshot.victory) return 'VICTORY';
  if (snapshot.hull <= 0) {
    return stakesMode === 'IRONMAN' ? 'KIA' : 'EJECTED';
  }
  if (snapshot.pendingFlags.ejected) return 'EJECTED';
  return 'RETREAT';
}

export function computeRepairCost(
  hull: number,
  maxHull: number,
  outcome: DebriefOutcome
): { hullLostFraction: number; repairCostCr: number; emergencyTow: boolean } {
  const safeMax = Math.max(1, maxHull);
  const clampedHull = Math.max(0, Math.min(safeMax, hull));
  const hullLostFraction = Math.max(0, Math.min(1, 1 - clampedHull / safeMax));
  const emergencyTow = outcome === 'EJECTED';
  const baseRepair = Math.round(hullLostFraction * REPAIR_BASE_COST_CR);
  const repairCostCr = baseRepair + (emergencyTow ? EMERGENCY_TOW_REBUILD_CR : 0);
  return { hullLostFraction, repairCostCr, emergencyTow };
}

function pickVariant(options: string[], seedKey: string): string {
  if (options.length === 0) return '';
  return options[hashString(seedKey) % options.length];
}

function pickVariantFromSet(
  set: { victory: string[]; retreatOrEject: string[]; kia: string[]; byFlag?: Record<string, string> },
  outcome: DebriefOutcome,
  flags: Record<string, boolean>,
  seedKey: string
): string {
  if (set.byFlag) {
    for (const [flag, line] of Object.entries(set.byFlag)) {
      if (flags[flag]) return line;
    }
  }
  if (outcome === 'VICTORY') return pickVariant(set.victory, seedKey);
  if (outcome === 'KIA') return pickVariant(set.kia, seedKey);
  return pickVariant(set.retreatOrEject, seedKey);
}

function parseXpLines(reasons: string[]): XpBreakdownLine[] {
  return reasons.map((reason) => {
    const match = reason.match(/^\+(\d+)\s+(.+)$/);
    if (match) {
      return { points: Number(match[1]), label: match[2] };
    }
    return { points: 0, label: reason };
  });
}

function getWingmanList(snapshot: ActiveSortieSnapshot): CombatPilotId[] {
  const ids =
    snapshot.deployedCompanionIds && snapshot.deployedCompanionIds.length > 0
      ? snapshot.deployedCompanionIds
      : ['rossi', 'teague'];
  return ids.filter((id): id is CombatPilotId => id in PILOT_META);
}

export function buildWarRoomDebrief(
  campaign: CampaignLedger,
  snapshot: ActiveSortieSnapshot
): WarRoomDebrief {
  const script = getSortieScript(snapshot.contractId);
  const contractCode = script?.code ?? snapshot.contractId;
  const contractTitle = script?.title ?? snapshot.contractId;
  const settlementKey = getSettlementKey(snapshot);
  const outcome = deriveDebriefOutcome(snapshot, campaign.stakesMode);
  const isKia = outcome === 'KIA';
  const combinedFlags = { ...campaign.storyFlags, ...snapshot.pendingFlags };

  // 1. Table lines: Gunther West, deployed combat wingmen, support (Doc or Priya).
  const tableLines: DebriefTableLine[] = [];
  tableLines.push({
    id: 'west',
    speaker: 'GUNTHER_WEST',
    name: 'Gunther West',
    callsign: 'BROKER · BAY 2',
    text: pickVariantFromSet(WEST_DEBRIEF_LINES, outcome, combinedFlags, `${settlementKey}_west`),
    accentText: 'text-[#D69A3A]',
    accentBorder: 'border-[#D69A3A]/60',
  });

  for (const pilotId of getWingmanList(snapshot)) {
    const meta = PILOT_META[pilotId];
    const lineSet = PILOT_DEBRIEF_LINES[pilotId];
    const accentText =
      meta.accent === 'green'
        ? 'text-[#7DA36B]'
        : meta.accent === 'amber'
          ? 'text-[#D69A3A]'
          : 'text-[#D8D7C8]';
    const accentBorder =
      meta.accent === 'green'
        ? 'border-[#7DA36B]/55'
        : meta.accent === 'amber'
          ? 'border-[#D69A3A]/55'
          : 'border-[#4E5B45]';

    tableLines.push({
      id: pilotId,
      speaker: pilotId === 'rossi' ? 'ROSSI' : pilotId === 'teague' ? 'TIG' : 'SYSTEM',
      name: meta.name,
      callsign: meta.callsign,
      text: pickVariantFromSet(lineSet, outcome, combinedFlags, `${settlementKey}_${pilotId}`),
      accentText,
      accentBorder,
    });
  }

  // Support line: Doc if hull lost >= 45% or ejected; otherwise Priya.
  const { hullLostFraction, repairCostCr, emergencyTow } = computeRepairCost(
    snapshot.hull,
    snapshot.maxHull,
    outcome
  );
  const useDoc = hullLostFraction >= 0.45 || outcome === 'EJECTED';
  if (useDoc) {
    tableLines.push({
      id: 'doc',
      speaker: 'DOC',
      name: 'Doc',
      callsign: 'BAY MEDIC',
      text: pickVariant(DOC_DEBRIEF_LINES, `${settlementKey}_doc`),
      accentText: 'text-[#D8D7C8]',
      accentBorder: 'border-[#4E5B45]',
    });
  } else {
    tableLines.push({
      id: 'priya',
      speaker: 'STATIC',
      name: 'Priya Nair',
      callsign: 'STATIC-4',
      text: pickVariant(PRIYA_DEBRIEF_LINES, `${settlementKey}_priya`),
      accentText: 'text-[#7DA36B]',
      accentBorder: 'border-[#7DA36B]/55',
    });
  }

  // 2. Contract settlement math
  const payoutCr = outcome === 'VICTORY' && script ? script.payoutCredits : 0;
  const weaponIds = buildLoadoutWeaponIds(campaign.loadout);
  const pdatMounts = Math.min(PDAT_MOUNTS[campaign.chassis], campaign.loadout.pdatCount);
  const refillSummary = computeAmmoRefillCost(snapshot, {
    weaponIds,
    rightArmWeaponId: campaign.loadout.rightArmId
      ? PARTS[campaign.loadout.rightArmId]?.weaponId ?? null
      : null,
    leftArmWeaponId: campaign.loadout.leftArmId
      ? PARTS[campaign.loadout.leftArmId]?.weaponId ?? null
      : null,
    shoulderWeaponId: campaign.loadout.shoulderRightId
      ? PARTS[campaign.loadout.shoulderRightId]?.weaponId ?? null
      : null,
    pdatMounts,
    pdatWeightTons: 0,
  });

  const refillLines: RefillInvoiceLine[] = [];
  for (const [weaponId, missing] of Object.entries(refillSummary.roundsByWeapon)) {
    const def = WEAPONS[weaponId];
    if (!def || missing <= 0) continue;
    const unitPriceCr = AMMO_REFILL_PRICES[def.ammoClass];
    const unitWord =
      def.ammoClass === 'SHELL' ? 'shells' : def.ammoClass === 'ROCKET' ? 'rockets' : 'rds';
    refillLines.push({
      weaponId,
      hudLabel: def.hudLabel,
      roundsMissing: missing,
      unitPriceCr,
      subtotalCr: missing * unitPriceCr,
      unitWord,
    });
  }

  const refillCostCr = refillSummary.totalCr;
  const totalCostsCr = repairCostCr + refillCostCr;
  const netCr = payoutCr - totalCostsCr;

  const isAlreadySettled =
    campaign.settledSortieKeys.includes(settlementKey) ||
    campaign.billedSortieKeys.includes(settlementKey) ||
    campaign.xpAwardedKeys.includes(settlementKey);

  let creditsAfterCr = campaign.credits;
  let debtAddedCr = 0;
  let debtAfterCr = campaign.debt;
  if (!isAlreadySettled) {
    const rawCredits = campaign.credits + payoutCr - totalCostsCr;
    if (rawCredits < 0) {
      debtAddedCr = Math.abs(rawCredits);
      creditsAfterCr = 0;
      debtAfterCr = campaign.debt + debtAddedCr;
    } else {
      creditsAfterCr = rawCredits;
    }
  }

  // 3. Performance XP (reusing Prompt 03 calculateSortieXp unchanged)
  const xpBreak = calculateSortieXp(snapshot, false, isKia);
  const xpLines = parseXpLines(xpBreak.reasons);
  const unspentXpAfter = isAlreadySettled
    ? campaign.stats.unspentXp
    : campaign.stats.unspentXp + xpBreak.total;

  // 4. Closing reply state
  const closingReplyId: ClosingReplyId | null = snapshot.debrief?.closingReplyId ?? null;
  const closingReply = closingReplyId
    ? CLOSING_REPLIES.find((r) => r.id === closingReplyId) ?? null
    : null;

  return {
    contractId: snapshot.contractId,
    contractCode,
    contractTitle,
    settlementKey,
    outcome,
    hullLostFraction,
    emergencyTow,
    tableLines,
    payoutCr,
    repairCostCr,
    refillCostCr,
    refillLines,
    netCr,
    creditsAfterCr,
    debtAddedCr,
    debtAfterCr,
    guntherSummaryLine: pickVariant(GUNTHER_SUMMARY_LINES, `${settlementKey}_sum`),
    xpTotal: xpBreak.total,
    xpLines,
    unspentXpAfter,
    closingReplyId,
    closingReply,
    isAlreadySettled,
  };
}

export function settleDebrief(
  campaign: CampaignLedger,
  snapshot: ActiveSortieSnapshot,
  nowMs = Date.now()
): CampaignLedger {
  const debrief = buildWarRoomDebrief(campaign, snapshot);
  const key = debrief.settlementKey;

  const nextFlags: Record<string, boolean> = {
    ...campaign.storyFlags,
    ...snapshot.pendingFlags,
  };
  if (debrief.closingReply) {
    nextFlags[debrief.closingReply.flag] = true;
  }

  const nextCompleted = [...campaign.completedContractIds];
  if (debrief.outcome === 'VICTORY' && !nextCompleted.includes(snapshot.contractId)) {
    nextCompleted.push(snapshot.contractId);
  }

  const nextPermadied = campaign.permadied || debrief.outcome === 'KIA';
  const nextSortiesCompleted =
    debrief.outcome === 'VICTORY' && !campaign.settledSortieKeys.includes(key)
      ? campaign.sortiesCompleted + 1
      : campaign.sortiesCompleted;

  // Guard: never pay, charge, or award XP twice.
  if (debrief.isAlreadySettled) {
    return {
      ...campaign,
      storyFlags: nextFlags,
      completedContractIds: nextCompleted,
      permadied: nextPermadied,
      pendingInvoice: null,
      settledSortieKeys: campaign.settledSortieKeys.includes(key)
        ? campaign.settledSortieKeys
        : [...campaign.settledSortieKeys, key],
      updatedAtMs: nowMs,
      lastSaveLabel: 'HANGAR',
      activeSortie: null,
      vice: { ...campaign.vice, buzzedNextSortie: false },
    };
  }

  let nextCredits = campaign.credits;
  let nextDebt = campaign.debt;
  let nextLedger = [...campaign.ledgerEntries];

  if (debrief.payoutCr > 0) {
    nextCredits += debrief.payoutCr;
    nextLedger = prependLedgerEntry(
      nextLedger,
      createLedgerEntry('PAYOUT', `${debrief.contractCode} PAYOUT`, debrief.payoutCr, nextCredits, nowMs)
    );
  }

  if (debrief.repairCostCr > 0) {
    const rawAfterRepair = nextCredits - debrief.repairCostCr;
    const repairLabel = debrief.emergencyTow
      ? `${debrief.contractCode} EMERGENCY TOW & HULL REBUILD`
      : `${debrief.contractCode} BAY 2 REPAIRS`;
    nextCredits = Math.max(0, rawAfterRepair);
    nextLedger = prependLedgerEntry(
      nextLedger,
      createLedgerEntry('REPAIR', repairLabel, -debrief.repairCostCr, nextCredits, nowMs + 1)
    );
    if (rawAfterRepair < 0) {
      const repairDebt = Math.abs(rawAfterRepair);
      nextDebt += repairDebt;
      nextLedger = prependLedgerEntry(
        nextLedger,
        createLedgerEntry('DEBT', 'UNPAID REPAIRS TO DEBT', -repairDebt, nextCredits, nowMs + 2)
      );
    }
  }

  if (debrief.refillCostCr > 0) {
    const rawAfterRefill = nextCredits - debrief.refillCostCr;
    nextCredits = Math.max(0, rawAfterRefill);
    nextLedger = prependLedgerEntry(
      nextLedger,
      createLedgerEntry(
        'AMMO_REFILL',
        `${debrief.contractCode} AMMO REFILL`,
        -debrief.refillCostCr,
        nextCredits,
        nowMs + 3
      )
    );
    if (rawAfterRefill < 0) {
      const refillDebt = Math.abs(rawAfterRefill);
      nextDebt += refillDebt;
      nextLedger = prependLedgerEntry(
        nextLedger,
        createLedgerEntry('DEBT', 'UNPAID REFILL TO DEBT', -refillDebt, nextCredits, nowMs + 4)
      );
    }
  }

  const nextStats =
    debrief.xpTotal > 0
      ? { ...campaign.stats, unspentXp: campaign.stats.unspentXp + debrief.xpTotal }
      : { ...campaign.stats };

  return {
    ...campaign,
    credits: nextCredits,
    debt: nextDebt,
    stats: nextStats,
    storyFlags: nextFlags,
    completedContractIds: nextCompleted,
    permadied: nextPermadied,
    sortiesCompleted: nextSortiesCompleted,
    ledgerEntries: nextLedger,
    xpAwardedKeys: campaign.xpAwardedKeys.includes(key)
      ? campaign.xpAwardedKeys
      : [...campaign.xpAwardedKeys, key],
    billedSortieKeys: campaign.billedSortieKeys.includes(key)
      ? campaign.billedSortieKeys
      : [...campaign.billedSortieKeys, key],
    settledSortieKeys: campaign.settledSortieKeys.includes(key)
      ? campaign.settledSortieKeys
      : [...campaign.settledSortieKeys, key],
    // Never show Prompt 03 RefillInvoiceCard again for a sortie settled in the War Room debrief.
    pendingInvoice: null,
    updatedAtMs: nowMs,
    lastSaveLabel: 'HANGAR',
    activeSortie: null,
    vice: { ...campaign.vice, buzzedNextSortie: false },
  };
}
