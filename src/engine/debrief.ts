import {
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
import { findClosingReplyById, getClosingReplies } from './closingReplies';
import { applyRomanceGateCosts, recordGate } from './crewRelations';
import { hashString } from './actionResolver';
import { computeBrokerInterest, createLedgerEntry, prependLedgerEntry } from './hangarEconomy';
import { calculateSortieXp } from './leveling';
import { getMountedCombatWeapons } from './combatSim';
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

function pickVariant(options: (string | null)[], seedKey: string): string | null {
  if (options.length === 0) return null;
  const picked = options[hashString(seedKey) % options.length];
  return picked && picked.trim().length > 0 ? picked : null;
}

function pickVariantFromSet(
  set: {
    victory: (string | null)[];
    retreatOrEject: (string | null)[];
    kia: (string | null)[];
    byFlag?: Record<string, string | null>;
    byContract?: Record<string, Partial<Record<DebriefOutcome, string | null>>>;
  },
  outcome: DebriefOutcome,
  flags: Record<string, boolean>,
  seedKey: string,
  contractId?: string
): string | null {
  if (contractId && set.byContract?.[contractId] && outcome in set.byContract[contractId]!) {
    const pinned = set.byContract[contractId]![outcome];
    return pinned && pinned.trim().length > 0 ? pinned : null;
  }
  if (set.byFlag) {
    for (const [flag, line] of Object.entries(set.byFlag)) {
      if (flags[flag]) return line && line.trim().length > 0 ? line : null;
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
  const sortieFlags = snapshot.pendingFlags;

  // 1. Table lines: Gunther West, deployed combat wingmen, support (Doc or Priya only when warranted).
  const tableLines: DebriefTableLine[] = [];
  const westText = pickVariantFromSet(
    WEST_DEBRIEF_LINES,
    outcome,
    sortieFlags,
    `${settlementKey}_west`,
    snapshot.contractId
  );
  if (westText) {
    tableLines.push({
      id: 'west',
      speaker: 'GUNTHER_WEST',
      name: 'Gunther West',
      callsign: 'BROKER · BAY 2',
      text: westText,
      accentText: 'text-[#D69A3A]',
      accentBorder: 'border-[#D69A3A]/60',
    });
  }

  for (const pilotId of getWingmanList(snapshot)) {
    const deadKey = pilotId === 'teague' ? 'tig' : pilotId;
    if (campaign.storyFlags[`${deadKey}_dead`] || campaign.storyFlags[`${pilotId}_dead`]) continue;
    const meta = PILOT_META[pilotId];
    const lineSet = PILOT_DEBRIEF_LINES[pilotId];
    const pilotText = pickVariantFromSet(
      lineSet,
      outcome,
      sortieFlags,
      `${settlementKey}_${pilotId}`,
      snapshot.contractId
    );
    if (!pilotText) continue;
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
      text: pilotText,
      accentText,
      accentBorder,
    });
  }

  // Support line: Doc only on heavy damage (>= 45% hull lost) or eject; Priya only when she has a signal event.
  const { hullLostFraction, repairCostCr, emergencyTow } = computeRepairCost(
    snapshot.hull,
    snapshot.maxHull,
    outcome
  );
  const useDoc = outcome === 'EJECTED' || (outcome !== 'KIA' && hullLostFraction >= 0.45);
  if (useDoc) {
    const docText = pickVariant(DOC_DEBRIEF_LINES, `${settlementKey}_doc`);
    if (docText) {
      tableLines.push({
        id: 'doc',
        speaker: 'DOC',
        name: 'Doc',
        callsign: 'BAY MEDIC',
        text: docText,
        accentText: 'text-[#D8D7C8]',
        accentBorder: 'border-[#4E5B45]',
      });
    }
  } else {
    const priyaText = pickVariantFromSet(
      PRIYA_DEBRIEF_LINES,
      outcome,
      sortieFlags,
      `${settlementKey}_priya`,
      snapshot.contractId
    );
    if (priyaText && !campaign.storyFlags.priya_dead) {
      tableLines.push({
        id: 'priya',
        speaker: 'STATIC',
        name: 'Priya Nair',
        callsign: 'STATIC-4',
        text: priyaText,
        accentText: 'text-[#7DA36B]',
        accentBorder: 'border-[#7DA36B]/55',
      });
    }
  }

  // 2. Contract settlement math
  const isReplay = campaign.completedContractIds.includes(snapshot.contractId);
  const payoutCr = outcome === 'VICTORY' && script && !isReplay ? script.payoutCredits : 0;
  const bonusCreditsCr =
    outcome === 'VICTORY' && !isReplay
      ? Math.max(0, Math.round(snapshot.pendingBonusCreditsCr ?? 0))
      : 0;
  const weaponIds = buildLoadoutWeaponIds(campaign.loadout);
  const mountedWeapons = getMountedCombatWeapons(campaign.chassis, campaign.loadout);
  const pdatMounts = Math.min(PDAT_MOUNTS[campaign.chassis], campaign.loadout.pdatCount);
  const refillSummary = computeAmmoRefillCost(
    snapshot,
    {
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
    },
    mountedWeapons
  );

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
  const netCr = payoutCr + bonusCreditsCr - totalCostsCr;

  const isAlreadySettled =
    campaign.settledSortieKeys.includes(settlementKey) ||
    campaign.billedSortieKeys.includes(settlementKey) ||
    campaign.xpAwardedKeys.includes(settlementKey);

  let creditsAfterCr = campaign.credits;
  let debtAddedCr = 0;
  let debtAfterCr = campaign.debt;
  let brokerInterestCr = 0;
  if (!isAlreadySettled) {
    const rawCredits = campaign.credits + payoutCr + bonusCreditsCr - totalCostsCr;
    if (rawCredits < 0) {
      debtAddedCr = Math.abs(rawCredits);
      creditsAfterCr = 0;
      debtAfterCr = campaign.debt + debtAddedCr;
    } else {
      creditsAfterCr = rawCredits;
    }
    brokerInterestCr = computeBrokerInterest(debtAfterCr);
    debtAfterCr += brokerInterestCr;
  }

  // 3. Performance XP (reusing Prompt 03 calculateSortieXp unchanged)
  const xpBreak = calculateSortieXp(snapshot, false, isKia);
  const xpLines = parseXpLines(xpBreak.reasons);
  const unspentXpAfter = isAlreadySettled
    ? campaign.stats.unspentXp
    : campaign.stats.unspentXp + xpBreak.total;

  // 4. Closing reply state
  const closingOptions = getClosingReplies(
    snapshot.contractId,
    outcome,
    { ...campaign.storyFlags, ...snapshot.pendingFlags },
    settlementKey
  );
  const closingReplyId: ClosingReplyId | null =
    outcome === 'KIA' ? null : (snapshot.debrief?.closingReplyId ?? null);
  const closingReply = closingReplyId ? findClosingReplyById(closingReplyId) : null;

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
    bonusCreditsCr,
    repairCostCr,
    refillCostCr,
    refillLines,
    netCr,
    creditsAfterCr,
    debtAddedCr,
    debtAfterCr,
    brokerInterestCr,
    guntherSummaryLine: pickVariant(GUNTHER_SUMMARY_LINES, `${settlementKey}_sum`) ?? '',
    xpTotal: xpBreak.total,
    xpLines,
    unspentXpAfter,
    closingReplyId,
    closingReply,
    closingOptions,
    isAlreadySettled,
  };
}

function applyPendingCrewHooks(
  campaign: CampaignLedger,
  snapshot: ActiveSortieSnapshot,
  clearPriorBuzzed: boolean
): Pick<CampaignLedger, 'crewRespectDelta' | 'vice' | 'romance' | 'storyFlags'> {
  let working: CampaignLedger = {
    ...campaign,
    storyFlags: {
      ...campaign.storyFlags,
      ...snapshot.pendingFlags,
    },
    crewRespectDelta: { ...campaign.crewRespectDelta },
    vice: {
      ...campaign.vice,
      buzzedNextSortie: clearPriorBuzzed ? false : campaign.vice.buzzedNextSortie,
    },
  };

  if (snapshot.pendingRespectDelta) {
    for (const [k, delta] of Object.entries(snapshot.pendingRespectDelta)) {
      if (typeof delta === 'number' && delta !== 0) {
        working.crewRespectDelta[k] = (working.crewRespectDelta[k] ?? 0) + delta;
      }
    }
  }

  if (snapshot.pendingViceActions) {
    for (const action of snapshot.pendingViceActions) {
      if (action === 'smoke') {
        working.vice.smokedCount += 1;
      } else if (action === 'drink') {
        working.vice.drankCount += 1;
        working.vice.buzzedNextSortie = true;
      }
    }
  }

  if (snapshot.pendingRomanceGates && snapshot.pendingRomanceGates.length > 0) {
    for (const g of snapshot.pendingRomanceGates) {
      const gated = recordGate(working, g.who, g.gate);
      if (gated !== working) {
        working = applyRomanceGateCosts(gated, g.who, g.gate);
      } else {
        // Gate was blocked (ineligible, timing, lost, closed, or already locked): strip gate flag if unrecorded.
        const gateKey = g.gate === 1 ? 'gate1' : g.gate === 2 ? 'gate2' : 'gate3';
        if (!working.romance[g.who]?.[gateKey]) {
          delete working.storyFlags[`rom_${g.who}_gate${g.gate}`];
        }
      }
    }
  }

  return {
    crewRespectDelta: working.crewRespectDelta,
    vice: working.vice,
    romance: working.romance,
    storyFlags: working.storyFlags,
  };
}

function applyPendingCreditAndDebt(
  credits: number,
  debt: number,
  ledger: CampaignLedger['ledgerEntries'],
  snapshot: ActiveSortieSnapshot,
  label: string,
  nowMs: number
): { credits: number; debt: number; ledger: CampaignLedger['ledgerEntries'] } {
  let nextCredits = credits;
  let nextDebt = debt;
  let nextLedger = ledger;

  const creditDelta = Math.round(snapshot.pendingCreditDeltaCr ?? 0);
  if (creditDelta > 0) {
    nextCredits += creditDelta;
    nextLedger = prependLedgerEntry(
      nextLedger,
      createLedgerEntry('PAYOUT', `${label} CREDIT ADJUSTMENT`, creditDelta, nextCredits, nowMs + 0.6)
    );
  } else if (creditDelta < 0) {
    const raw = nextCredits + creditDelta;
    nextCredits = Math.max(0, raw);
    nextLedger = prependLedgerEntry(
      nextLedger,
      createLedgerEntry('DEBT', `${label} CHARGE`, creditDelta, nextCredits, nowMs + 0.6)
    );
    if (raw < 0) {
      const shortfall = Math.abs(raw);
      nextDebt += shortfall;
      nextLedger = prependLedgerEntry(
        nextLedger,
        createLedgerEntry('DEBT', `${label} UNPAID SHORTFALL TO DEBT`, -shortfall, nextCredits, nowMs + 0.7)
      );
    }
  }

  const debtDelta = Math.round(snapshot.pendingDebtDeltaCr ?? 0);
  if (debtDelta !== 0) {
    const prevDebt = nextDebt;
    nextDebt = Math.max(0, nextDebt + debtDelta);
    const actualChange = nextDebt - prevDebt;
    if (actualChange !== 0) {
      nextLedger = prependLedgerEntry(
        nextLedger,
        createLedgerEntry(
          'DEBT',
          `${label} ${actualChange > 0 ? 'DEBT ADDED' : 'DEBT REDUCED'}`,
          -actualChange,
          nextCredits,
          nowMs + 0.8
        )
      );
    }
  }

  return { credits: nextCredits, debt: nextDebt, ledger: nextLedger };
}

export function settleCrewScene(
  campaign: CampaignLedger,
  snapshot: ActiveSortieSnapshot,
  nowMs = Date.now()
): CampaignLedger {
  const script = getSortieScript(snapshot.contractId);
  const key = getSettlementKey(snapshot);
  const alreadyDone = campaign.settledSortieKeys.includes(key);

  const nextFlags: Record<string, boolean> = {
    ...campaign.storyFlags,
    ...snapshot.pendingFlags,
  };

  const nextCompleted = campaign.completedContractIds.includes(snapshot.contractId)
    ? campaign.completedContractIds
    : [...campaign.completedContractIds, snapshot.contractId];

  if (alreadyDone) {
    return {
      ...campaign,
      storyFlags: nextFlags,
      completedContractIds: nextCompleted,
      updatedAtMs: nowMs,
      lastSaveLabel: 'HANGAR',
      activeSortie: null,
    };
  }

  let nextCredits = campaign.credits;
  let nextDebt = campaign.debt;
  let nextLedger = [...campaign.ledgerEntries];
  const bonusCr = Math.max(0, Math.round(snapshot.pendingBonusCreditsCr ?? 0));
  if (bonusCr > 0) {
    nextCredits += bonusCr;
    nextLedger = prependLedgerEntry(
      nextLedger,
      createLedgerEntry(
        'PAYOUT',
        `${script?.code ?? snapshot.contractId} · ${script?.title ?? 'SCENE'} BONUS`,
        bonusCr,
        nextCredits,
        nowMs
      )
    );
  }

  const adjusted = applyPendingCreditAndDebt(
    nextCredits,
    nextDebt,
    nextLedger,
    snapshot,
    script?.code ?? snapshot.contractId,
    nowMs
  );
  nextCredits = adjusted.credits;
  nextDebt = adjusted.debt;
  nextLedger = adjusted.ledger;

  // Crew scenes do not clear a buzz carried in from before; if the player drinks here, it buzzes the next sortie.
  const hooks = applyPendingCrewHooks({ ...campaign, storyFlags: nextFlags }, snapshot, false);

  return {
    ...campaign,
    credits: nextCredits,
    debt: nextDebt,
    ledgerEntries: nextLedger,
    storyFlags: hooks.storyFlags,
    completedContractIds: nextCompleted,
    crewRespectDelta: hooks.crewRespectDelta,
    vice: hooks.vice,
    romance: hooks.romance,
    settledSortieKeys: [...campaign.settledSortieKeys, key],
    pendingInvoice: null,
    updatedAtMs: nowMs,
    lastSaveLabel: 'HANGAR',
    activeSortie: null,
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

  const bonusCr = debrief.bonusCreditsCr ?? 0;
  if (bonusCr > 0) {
    nextCredits += bonusCr;
    nextLedger = prependLedgerEntry(
      nextLedger,
      createLedgerEntry('PAYOUT', `${debrief.contractCode} SALVAGE / BONUS`, bonusCr, nextCredits, nowMs + 0.5)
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

  const adjusted = applyPendingCreditAndDebt(
    nextCredits,
    nextDebt,
    nextLedger,
    snapshot,
    debrief.contractCode,
    nowMs + 4.2
  );
  nextCredits = adjusted.credits;
  nextDebt = adjusted.debt;
  nextLedger = adjusted.ledger;

  const brokerInterestCr = computeBrokerInterest(nextDebt);
  if (brokerInterestCr > 0) {
    nextDebt += brokerInterestCr;
    nextLedger = prependLedgerEntry(
      nextLedger,
      createLedgerEntry('DEBT', 'Broker interest (2%)', -brokerInterestCr, nextCredits, nowMs + 5)
    );
  }

  const nextStats =
    debrief.xpTotal > 0
      ? { ...campaign.stats, unspentXp: campaign.stats.unspentXp + debrief.xpTotal }
      : { ...campaign.stats };

  const hooks = applyPendingCrewHooks({ ...campaign, storyFlags: nextFlags }, snapshot, true);

  return {
    ...campaign,
    credits: nextCredits,
    debt: nextDebt,
    stats: nextStats,
    storyFlags: hooks.storyFlags,
    completedContractIds: nextCompleted,
    permadied: nextPermadied,
    sortiesCompleted: nextSortiesCompleted,
    ledgerEntries: nextLedger,
    crewRespectDelta: hooks.crewRespectDelta,
    vice: hooks.vice,
    romance: hooks.romance,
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
  };
}
