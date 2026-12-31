import { PARTS, createStarterLoadout, getStarterOwnedPartIds } from '../data/parts';
import { AMMO_REFILL_PRICES, PDAT_MOUNTS, WEAPONS, computeAmmoRefillCost } from '../data/weapons';
import type { ActiveSortieSnapshot, CampaignLedger, ChassisId } from '../types/game';
import type {
  LedgerEntry,
  LedgerEntryKind,
  LoadoutConfig,
  PartDef,
  RefillInvoice,
  RefillInvoiceLine,
} from '../types/hangar';
import { getMountedCombatWeapons } from './combatSim';
import { buildLoadoutWeaponIds } from './loadoutStats';

const MAX_LEDGER_ENTRIES = 60;
export const DEBT_INTEREST_RATE = 0.02;

export function computeBrokerInterest(debtCr: number): number {
  return debtCr > 0 ? Math.ceil((debtCr * DEBT_INTEREST_RATE) / 10) * 10 : 0;
}

export function createLedgerEntry(
  kind: LedgerEntryKind,
  label: string,
  amountCr: number,
  balanceCr: number,
  atMs = Date.now()
): LedgerEntry {
  return {
    id: `led_${atMs}_${Math.random().toString(36).slice(2, 7)}`,
    atMs,
    kind,
    label,
    amountCr: Math.round(amountCr),
    balanceCr: Math.round(balanceCr),
  };
}

export function prependLedgerEntry(
  entries: LedgerEntry[],
  entry: LedgerEntry
): LedgerEntry[] {
  return [entry, ...entries].slice(0, MAX_LEDGER_ENTRIES);
}

export function isPartStarter(partId: string, baseChassis: ChassisId): boolean {
  const starterIds = getStarterOwnedPartIds(baseChassis);
  return starterIds.includes(partId);
}

export function isPartEquipped(loadout: LoadoutConfig, partId: string): boolean {
  if (
    loadout.headId === partId ||
    loadout.torsoId === partId ||
    loadout.armsId === partId ||
    loadout.legsId === partId ||
    loadout.generatorId === partId ||
    loadout.thrustersId === partId ||
    loadout.rightArmId === partId ||
    loadout.leftArmId === partId ||
    loadout.shoulderLeftId === partId ||
    loadout.shoulderRightId === partId
  ) {
    return true;
  }
  if (partId === 'pd_mg' && loadout.pdatCount > 0) {
    return true;
  }
  return false;
}

export function getSellPrice(part: PartDef): number {
  return Math.floor(part.priceCr * 0.5);
}

export function canBuyPart(
  campaign: CampaignLedger,
  partId: string
): { ok: boolean; reason?: 'SHORT ON CREDITS' | 'SOLD OUT' | 'ALREADY OWNED' } {
  const part = PARTS[partId];
  if (!part) return { ok: false, reason: 'SOLD OUT' };
  const stockLeft = campaign.shopStock[partId] ?? 0;
  if (stockLeft <= 0) return { ok: false, reason: 'SOLD OUT' };
  if (part.id !== 'pd_mg' && campaign.ownedPartIds.includes(partId)) {
    return { ok: false, reason: 'ALREADY OWNED' };
  }
  if (campaign.credits < part.priceCr) {
    return { ok: false, reason: 'SHORT ON CREDITS' };
  }
  return { ok: true };
}

export function canSellPart(
  campaign: CampaignLedger,
  partId: string
): { ok: boolean; reason?: string } {
  const part = PARTS[partId];
  if (!part) return { ok: false, reason: 'Unknown part' };
  if (!campaign.ownedPartIds.includes(partId)) return { ok: false, reason: 'Not owned' };
  if (isPartStarter(partId, campaign.chassis)) return { ok: false, reason: 'Starter issue' };
  if (isPartEquipped(campaign.loadout, partId)) return { ok: false, reason: 'Currently fitted' };
  return { ok: true };
}

export function applyBuyPart(campaign: CampaignLedger, partId: string, nowMs = Date.now()): CampaignLedger {
  const check = canBuyPart(campaign, partId);
  if (!check.ok) return campaign;
  const part = PARTS[partId];
  const nextCredits = campaign.credits - part.priceCr;
  const nextStock = {
    ...campaign.shopStock,
    [partId]: Math.max(0, (campaign.shopStock[partId] ?? 0) - 1),
  };
  const nextOwned = campaign.ownedPartIds.includes(partId)
    ? campaign.ownedPartIds
    : [...campaign.ownedPartIds, partId];

  const entry = createLedgerEntry('PART_BUY', `BUY · ${part.name}`, -part.priceCr, nextCredits, nowMs);

  return {
    ...campaign,
    credits: nextCredits,
    shopStock: nextStock,
    ownedPartIds: nextOwned,
    ledgerEntries: prependLedgerEntry(campaign.ledgerEntries, entry),
    updatedAtMs: nowMs,
    lastSaveLabel: 'HANGAR',
  };
}

export function applySellPart(campaign: CampaignLedger, partId: string, nowMs = Date.now()): CampaignLedger {
  const check = canSellPart(campaign, partId);
  if (!check.ok) return campaign;
  const part = PARTS[partId];
  const saleCr = getSellPrice(part);
  const nextCredits = campaign.credits + saleCr;
  const nextOwned = campaign.ownedPartIds.filter((id) => id !== partId);
  const nextStock = {
    ...campaign.shopStock,
    [partId]: (campaign.shopStock[partId] ?? 0) + 1,
  };

  const entry = createLedgerEntry('PART_SELL', `SELL · ${part.name}`, saleCr, nextCredits, nowMs);

  return {
    ...campaign,
    credits: nextCredits,
    ownedPartIds: nextOwned,
    shopStock: nextStock,
    ledgerEntries: prependLedgerEntry(campaign.ledgerEntries, entry),
    updatedAtMs: nowMs,
    lastSaveLabel: 'HANGAR',
  };
}

export function buildSortieRefillInvoice(
  snapshot: ActiveSortieSnapshot,
  loadout: LoadoutConfig,
  chassisId: ChassisId,
  contractCode: string,
  payoutCr: number,
  xpAwarded: number,
  xpReasons: string[],
  abandoned: boolean,
  startingCreditsAfterPayout: number,
  nowMs = Date.now()
): { invoice: RefillInvoice; refillCostCr: number; debtAddedCr: number; finalCredits: number } {
  const weaponIds = buildLoadoutWeaponIds(loadout);
  const mountedWeapons = getMountedCombatWeapons(chassisId, loadout);
  const pdatMounts = Math.min(PDAT_MOUNTS[chassisId], loadout.pdatCount);
  const refillSummary = computeAmmoRefillCost(
    snapshot,
    {
      weaponIds,
      rightArmWeaponId: loadout.rightArmId ? PARTS[loadout.rightArmId]?.weaponId ?? null : null,
      leftArmWeaponId: loadout.leftArmId ? PARTS[loadout.leftArmId]?.weaponId ?? null : null,
      shoulderWeaponId: loadout.shoulderRightId ? PARTS[loadout.shoulderRightId]?.weaponId ?? null : null,
      pdatMounts,
      pdatWeightTons: 0,
    },
    mountedWeapons
  );

  const lines: RefillInvoiceLine[] = [];
  for (const [weaponId, missing] of Object.entries(refillSummary.roundsByWeapon)) {
    const def = WEAPONS[weaponId];
    if (!def || missing <= 0) continue;
    const unitPriceCr = AMMO_REFILL_PRICES[def.ammoClass];
    const unitWord =
      def.ammoClass === 'SHELL' ? 'shells' : def.ammoClass === 'ROCKET' ? 'rockets' : 'rds';
    lines.push({
      weaponId,
      hudLabel: def.hudLabel,
      roundsMissing: missing,
      unitPriceCr,
      subtotalCr: missing * unitPriceCr,
      unitWord,
    });
  }

  const refillCostCr = refillSummary.totalCr;
  let finalCredits = startingCreditsAfterPayout - refillCostCr;
  let debtAddedCr = 0;
  if (finalCredits < 0) {
    debtAddedCr = Math.abs(finalCredits);
    finalCredits = 0;
  }

  const guntherLine = abandoned
    ? 'Pulled out early, brass still spent. Ammo goes on the Bay 2 slate.'
    : debtAddedCr > 0
      ? "Short on cash, so the balance rolled onto the debt line. Bring the brass back next time."
      : "Ammo's on the ledger. Try to bring the brass back.";

  const invoice: RefillInvoice = {
    id: `inv_${snapshot.contractId}_${snapshot.rngSeed}`,
    contractCode,
    createdAtMs: nowMs,
    payoutCr,
    refillCostCr,
    debtAddedCr,
    netCr: payoutCr - refillCostCr,
    lines,
    xpAwarded,
    xpReasons,
    guntherLine,
    abandoned,
  };

  return {
    invoice,
    refillCostCr,
    debtAddedCr,
    finalCredits,
  };
}

export function getStarterLoadoutSafe(chassisId: ChassisId): LoadoutConfig {
  return createStarterLoadout(chassisId);
}

export function payDownDebt(
  campaign: CampaignLedger,
  amountCr: number,
  nowMs = Date.now()
): CampaignLedger {
  const requested = Math.max(0, Math.floor(amountCr));
  const paid = Math.min(requested, Math.max(0, campaign.credits), Math.max(0, campaign.debt));
  if (paid <= 0) return campaign;

  const nextCredits = Math.max(0, campaign.credits - paid);
  const nextDebt = Math.max(0, campaign.debt - paid);
  const entry = createLedgerEntry(
    'DEBT',
    'DEBT PAYMENT · BAY 2 LEDGER',
    -paid,
    nextCredits,
    nowMs
  );

  return {
    ...campaign,
    credits: nextCredits,
    debt: nextDebt,
    ledgerEntries: prependLedgerEntry(campaign.ledgerEntries, entry),
    updatedAtMs: nowMs,
    lastSaveLabel: 'HANGAR',
  };
}

