import { CHASSIS, MOTIVATIONS, ORIGINS, STARTING_STORY_FLAGS, STAKES_MODES, createStartingStats } from '../data/catalog';
import {
  LEGACY_TORSO_MIGRATION_MAP,
  PARTS,
  SCOUT_STARTER_MIGRATION_MAP,
  createStarterLoadout,
  getInitialShopStock,
  getStarterOwnedPartIds,
} from '../data/parts';
import { WEAPONS } from '../data/weapons';
import {
  createInitialPdat,
  createInitialWeaponRounds,
  createInitialWingmen,
  createScaledArmorFromHull,
  getMountedCombatWeapons,
  syncLegacyAmmoTotals,
  syncWeaponTotalsFromMounts,
} from './combatSim';
import {
  ALL_ROMANCE_IDS,
  createDefaultRomance,
  createDefaultVice,
  createEmptyRomanceState,
} from './crewRelations';
import type {
  ActiveSortieSnapshot,
  CampaignLedger,
  ChassisId,
  MotivationId,
  OriginId,
  SaveStoreState,
  StakesMode,
} from '../types/game';
import type { ArmorSections, CombatLogEntry, PdatState, WingmanChip } from '../types/combat';
import type { CrewId, PlayerSex, RomanceId, RomanceRecord, RomanceState, ViceState } from '../types/crew';
import type { ClosingReplyId, SnapshotDebriefState } from '../types/debrief';
import type { LedgerEntry, LoadoutConfig, RefillInvoice } from '../types/hangar';

export const SAVE_STORAGE_KEY = 'faultline_web_saves_v1';
export const CURRENT_SCHEMA_VERSION = 6;

function emptyStore(): SaveStoreState {
  return {
    schemaVersion: CURRENT_SCHEMA_VERSION,
    slots: [null, null, null],
    lastActiveSlotId: null,
  };
}

function isOriginId(value: unknown): value is OriginId {
  return typeof value === 'string' && value in ORIGINS;
}

function isMotivationId(value: unknown): value is MotivationId {
  return typeof value === 'string' && value in MOTIVATIONS;
}

function isChassisId(value: unknown): value is ChassisId {
  return typeof value === 'string' && value in CHASSIS;
}

function isStakesMode(value: unknown): value is StakesMode {
  return typeof value === 'string' && value in STAKES_MODES;
}

function normalizeArmorSections(raw: unknown, hull: number, maxHull: number): ArmorSections {
  if (raw && typeof raw === 'object') {
    const a = raw as Partial<ArmorSections>;
    const valid = (v: unknown) =>
      typeof v === 'number' && Number.isFinite(v) ? Math.max(0, Math.min(100, Math.round(v))) : null;
    const head = valid(a.head);
    const core = valid(a.core);
    const leftArm = valid(a.leftArm);
    const rightArm = valid(a.rightArm);
    const legs = valid(a.legs);
    if (head !== null && core !== null && leftArm !== null && rightArm !== null && legs !== null) {
      return { head, core, leftArm, rightArm, legs };
    }
  }
  return createScaledArmorFromHull(hull, maxHull);
}

function normalizePdat(raw: unknown, chassisId: ChassisId, extraAmmoRacks: Record<string, number>): PdatState {
  const fallback = createInitialPdat(chassisId, extraAmmoRacks);
  if (!raw || typeof raw !== 'object') return fallback;
  const p = raw as Partial<PdatState>;
  return {
    mounts: typeof p.mounts === 'number' ? p.mounts : fallback.mounts,
    turretsOnline: typeof p.turretsOnline === 'number' ? p.turretsOnline : fallback.turretsOnline,
    rounds: typeof p.rounds === 'number' ? Math.max(0, p.rounds) : fallback.rounds,
    roundsMax: typeof p.roundsMax === 'number' ? Math.max(0, p.roundsMax) : fallback.roundsMax,
    heatAdded: typeof p.heatAdded === 'number' ? p.heatAdded : 0,
  };
}

function normalizeWingmen(raw: unknown, contractId: string): WingmanChip[] {
  if (Array.isArray(raw) && raw.length > 0) {
    return raw
      .filter((w): w is WingmanChip => Boolean(w && typeof w === 'object' && typeof (w as WingmanChip).callsign === 'string'))
      .map((w) => ({
        companionId: typeof w.companionId === 'string' ? w.companionId : w.callsign.toLowerCase(),
        callsign: w.callsign,
        frame: typeof w.frame === 'string' ? w.frame : 'ASSAULT',
        hullPct: typeof w.hullPct === 'number' ? w.hullPct : 100,
        heatPct: typeof w.heatPct === 'number' ? w.heatPct : 15,
        status: w.status === 'HOT' || w.status === 'HURT' || w.status === 'OUT' ? w.status : 'OK',
        pdatMounts: typeof w.pdatMounts === 'number' ? w.pdatMounts : 0,
        pdatRounds: typeof w.pdatRounds === 'number' ? w.pdatRounds : 0,
        pdatState:
          w.pdatState === 'ENGAGING' || w.pdatState === 'DRY' || w.pdatState === 'NONE' || w.pdatState === 'IDLE'
            ? w.pdatState
            : w.pdatMounts > 0
              ? 'IDLE'
              : 'NONE',
      }));
  }
  return createInitialWingmen(contractId);
}

function normalizeLog(raw: unknown): CombatLogEntry[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((entry): entry is CombatLogEntry => Boolean(entry && typeof entry === 'object' && typeof (entry as CombatLogEntry).text === 'string'))
    .slice(-12)
    .map((entry) => ({
      beatIndex: typeof entry.beatIndex === 'number' ? entry.beatIndex : 0,
      source:
        entry.source === 'ROSSI-02' ||
        entry.source === 'TIG-09' ||
        entry.source === 'ANVIL-4' ||
        entry.source === 'STATIC-4' ||
        entry.source === 'PDAT' ||
        entry.source === 'ASHHOUND' ||
        entry.source === 'WEST' ||
        entry.source === 'BAY 2' ||
        entry.source === 'OKAFOR' ||
        entry.source === 'DROZ' ||
        entry.source === 'NEEDLE-3' ||
        entry.source === 'SYSTEM' ||
        entry.source === 'RIG'
          ? entry.source
          : 'RIG',
      text: entry.text,
    }));
}

function mapLegacyPartId(id: string, chassisId: ChassisId, allowScoutMigration: boolean): string {
  if (allowScoutMigration && chassisId === 'SCOUT' && id in SCOUT_STARTER_MIGRATION_MAP) {
    return SCOUT_STARTER_MIGRATION_MAP[id];
  }
  if (id in LEGACY_TORSO_MIGRATION_MAP) {
    return LEGACY_TORSO_MIGRATION_MAP[id];
  }
  return id;
}

function normalizeLoadout(
  raw: unknown,
  chassisId: ChassisId,
  schemaBelowV4: boolean
): { loadout: LoadoutConfig; migrated: boolean; hasLegacyTorsoFields: boolean } {
  const starter = createStarterLoadout(chassisId);
  if (!raw || typeof raw !== 'object') {
    return { loadout: starter, migrated: false, hasLegacyTorsoFields: false };
  }
  const l = raw as Partial<LoadoutConfig> & { coreId?: unknown; cockpitId?: unknown };

  const hasLegacyTorsoFields = 'coreId' in l || 'cockpitId' in l;
  const allowScoutMigration = schemaBelowV4 || hasLegacyTorsoFields;
  let migrated = hasLegacyTorsoFields;

  let rawTorsoId: string | null = null;
  if (typeof l.torsoId === 'string' && l.torsoId) {
    rawTorsoId = l.torsoId;
  } else if (typeof l.coreId === 'string' && l.coreId) {
    // Starter core paired with starter cockpit merges to the starter torso variant (exact same mass).
    if (l.coreId === 'core_frame_std' && l.cockpitId === 'ck_cage_std') {
      rawTorsoId = chassisId === 'SCOUT' ? 'torso_scout_lt' : 'torso_mki_util';
    } else if (l.coreId === 'core_frame_lt' && (l.cockpitId === 'ck_cage_lt' || !l.cockpitId)) {
      rawTorsoId = 'torso_scout_lt';
    } else {
      rawTorsoId = mapLegacyPartId(l.coreId, chassisId, allowScoutMigration);
    }
    migrated = true;
  } else if (typeof l.cockpitId === 'string' && l.cockpitId) {
    rawTorsoId = mapLegacyPartId(l.cockpitId, chassisId, allowScoutMigration);
    migrated = true;
  }

  const mappedTorso = rawTorsoId
    ? mapLegacyPartId(rawTorsoId, chassisId, allowScoutMigration)
    : starter.torsoId;
  const torsoId = PARTS[mappedTorso]?.slot === 'TORSO' ? mappedTorso : starter.torsoId;
  if (rawTorsoId !== torsoId) {
    migrated = true;
  }

  return {
    migrated,
    hasLegacyTorsoFields,
    loadout: {
      headId: typeof l.headId === 'string' ? l.headId : starter.headId,
      torsoId,
      armsId: typeof l.armsId === 'string' ? l.armsId : starter.armsId,
      legsId: typeof l.legsId === 'string' ? l.legsId : starter.legsId,
      generatorId: typeof l.generatorId === 'string' ? l.generatorId : starter.generatorId,
      thrustersId: typeof l.thrustersId === 'string' ? l.thrustersId : starter.thrustersId,
      shoulderLeftId: typeof l.shoulderLeftId === 'string' ? l.shoulderLeftId : null,
      shoulderRightId: typeof l.shoulderRightId === 'string' ? l.shoulderRightId : null,
      rightArmId:
        typeof l.rightArmId === 'string'
          ? l.rightArmId
          : l.rightArmId === null
            ? null
            : starter.rightArmId,
      leftArmId:
        typeof l.leftArmId === 'string'
          ? l.leftArmId
          : l.leftArmId === null
            ? null
            : starter.leftArmId,
      pdatCount:
        typeof l.pdatCount === 'number' ? Math.max(0, Math.round(l.pdatCount)) : starter.pdatCount,
    },
  };
}

function normalizeLedgerEntries(raw: unknown): LedgerEntry[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((e): e is LedgerEntry => Boolean(e && typeof e === 'object' && typeof (e as LedgerEntry).id === 'string'))
    .slice(0, 60);
}

function normalizeInvoice(raw: unknown): RefillInvoice | null {
  if (!raw || typeof raw !== 'object') return null;
  const i = raw as Partial<RefillInvoice>;
  if (typeof i.id !== 'string' || typeof i.contractCode !== 'string') return null;
  return {
    id: i.id,
    contractCode: i.contractCode,
    createdAtMs: typeof i.createdAtMs === 'number' ? i.createdAtMs : Date.now(),
    payoutCr: typeof i.payoutCr === 'number' ? i.payoutCr : 0,
    refillCostCr: typeof i.refillCostCr === 'number' ? i.refillCostCr : 0,
    debtAddedCr: typeof i.debtAddedCr === 'number' ? i.debtAddedCr : 0,
    netCr: typeof i.netCr === 'number' ? i.netCr : 0,
    lines: Array.isArray(i.lines) ? i.lines : [],
    xpAwarded: typeof i.xpAwarded === 'number' ? i.xpAwarded : 0,
    xpReasons: Array.isArray(i.xpReasons) ? i.xpReasons : [],
    guntherLine: typeof i.guntherLine === 'string' ? i.guntherLine : "Ammo's on the ledger.",
    abandoned: Boolean(i.abandoned),
  };
}

function normalizeSnapshot(
  raw: unknown,
  chassisId: ChassisId,
  extraAmmoRacks: Record<string, number>,
  fromV1: boolean,
  loadout?: LoadoutConfig
): ActiveSortieSnapshot | null {
  if (!raw || typeof raw !== 'object') return null;
  const s = raw as Partial<ActiveSortieSnapshot>;
  if (typeof s.contractId !== 'string' || typeof s.currentBeatId !== 'string') return null;

  const maxHull = typeof s.maxHull === 'number' ? s.maxHull : CHASSIS[chassisId].hull;
  const hull = typeof s.hull === 'number' ? s.hull : maxHull;
  const legacyMaxAmmo = typeof s.maxAmmo === 'number' ? s.maxAmmo : CHASSIS[chassisId].maxAmmo;
  const legacyAmmo = typeof s.ammo === 'number' ? s.ammo : legacyMaxAmmo;
  const ammoRatio = legacyMaxAmmo > 0 ? Math.max(0, Math.min(1, legacyAmmo / legacyMaxAmmo)) : 1;

  const defaultRounds = createInitialWeaponRounds(chassisId, extraAmmoRacks, loadout);
  let weaponRounds: Record<string, number>;
  let weaponRoundsMax: Record<string, number>;

  if (s.weaponRounds && typeof s.weaponRounds === 'object' && Object.keys(s.weaponRounds).length > 0) {
    weaponRounds = { ...s.weaponRounds };
    weaponRoundsMax =
      s.weaponRoundsMax && typeof s.weaponRoundsMax === 'object'
        ? { ...s.weaponRoundsMax }
        : { ...defaultRounds.weaponRoundsMax };
  } else {
    weaponRoundsMax = { ...defaultRounds.weaponRoundsMax };
    weaponRounds = {};
    for (const key of Object.keys(weaponRoundsMax)) {
      weaponRounds[key] = fromV1
        ? Math.round(weaponRoundsMax[key] * ammoRatio)
        : weaponRoundsMax[key];
    }
  }

  const mounts = getMountedCombatWeapons(chassisId, loadout);
  let mountRounds: Record<string, number> = {};
  let mountRoundsMax: Record<string, number> = {};
  if (
    s.mountRounds &&
    typeof s.mountRounds === 'object' &&
    Object.keys(s.mountRounds).length > 0
  ) {
    mountRounds = { ...s.mountRounds };
    mountRoundsMax =
      s.mountRoundsMax && typeof s.mountRoundsMax === 'object'
        ? { ...s.mountRoundsMax }
        : { ...s.mountRounds };
  } else {
    // Mid-fight save migration: copy legacy weaponRounds[weaponId] into each mount carrying that weapon.
    for (const mount of mounts) {
      const def = WEAPONS[mount.weaponId];
      if (!def || def.ammoClass === 'NONE') continue;
      if (Object.prototype.hasOwnProperty.call(weaponRounds, mount.weaponId)) {
        mountRounds[mount.mountKey] = weaponRounds[mount.weaponId];
      } else {
        mountRounds[mount.mountKey] = defaultRounds.weaponRounds[mount.weaponId] ?? 0;
      }
      if (Object.prototype.hasOwnProperty.call(weaponRoundsMax, mount.weaponId)) {
        mountRoundsMax[mount.mountKey] = weaponRoundsMax[mount.weaponId];
      } else {
        mountRoundsMax[mount.mountKey] = defaultRounds.weaponRoundsMax[mount.weaponId] ?? 0;
      }
    }
  }

  if (Object.keys(mountRoundsMax).length > 0) {
    const syncedTotals = syncWeaponTotalsFromMounts(mounts, mountRounds, mountRoundsMax);
    weaponRounds = syncedTotals.weaponRounds;
    weaponRoundsMax = syncedTotals.weaponRoundsMax;
  }

  const mountCooldowns: Record<string, number> =
    s.mountCooldowns && typeof s.mountCooldowns === 'object'
      ? Object.fromEntries(
          Object.entries(s.mountCooldowns)
            .filter(([, v]) => typeof v === 'number' && Number.isFinite(v) && v > 0)
            .map(([k, v]) => [k, Math.max(0, Math.round(v as number))])
        )
      : {};

  const syncedLegacy = syncLegacyAmmoTotals(weaponRounds, weaponRoundsMax);

  const rawDebrief = s.debrief as Partial<SnapshotDebriefState> | null | undefined;
  let debrief: SnapshotDebriefState | null = null;
  if (rawDebrief && typeof rawDebrief === 'object') {
    const validReply: ClosingReplyId | null =
      typeof rawDebrief.closingReplyId === 'string' && rawDebrief.closingReplyId.trim()
        ? rawDebrief.closingReplyId
        : null;
    debrief = { closingReplyId: validReply };
  }

  const recentSquadActionKeys: Record<string, string[]> = {};
  if (s.recentSquadActionKeys && typeof s.recentSquadActionKeys === 'object') {
    for (const [pilotId, keys] of Object.entries(s.recentSquadActionKeys)) {
      if (Array.isArray(keys)) {
        recentSquadActionKeys[pilotId] = keys.filter((k): k is string => typeof k === 'string');
      }
    }
  }

  const deployedCompanionIds =
    Array.isArray(s.deployedCompanionIds) && s.deployedCompanionIds.length > 0
      ? s.deployedCompanionIds.filter((id): id is string => typeof id === 'string')
      : ['rossi', 'teague'];

  const phase: ActiveSortieSnapshot['phase'] =
    s.phase === 'WAR_ROOM' ? 'WAR_ROOM' : s.phase === 'FINISHED' ? 'FINISHED' : 'SORTIE';

  return {
    contractId: s.contractId,
    phase,
    beatIndex: typeof s.beatIndex === 'number' ? s.beatIndex : 0,
    totalBeats: typeof s.totalBeats === 'number' ? s.totalBeats : 4,
    currentBeatId: s.currentBeatId,
    hull,
    maxHull,
    heat: typeof s.heat === 'number' ? s.heat : 0,
    heatCap: typeof s.heatCap === 'number' ? s.heatCap : 100,
    stability: typeof s.stability === 'number' ? s.stability : 100,
    maxStability: typeof s.maxStability === 'number' ? s.maxStability : 100,
    isBraced: Boolean(s.isBraced),
    ammo: fromV1 ? syncedLegacy.ammo : legacyAmmo,
    maxAmmo: fromV1 ? syncedLegacy.maxAmmo : legacyMaxAmmo,
    enemyProgress: typeof s.enemyProgress === 'number' ? s.enemyProgress : 0,
    enemiesDown: typeof s.enemiesDown === 'number' ? s.enemiesDown : 0,
    thrusterConditionPct: typeof s.thrusterConditionPct === 'number' ? s.thrusterConditionPct : 100,
    rngSeed: typeof s.rngSeed === 'number' ? s.rngSeed >>> 0 : 1337,
    rollCount: typeof s.rollCount === 'number' ? s.rollCount : 0,
    pendingFlags: s.pendingFlags && typeof s.pendingFlags === 'object' ? { ...s.pendingFlags } : {},
    choiceHistory: Array.isArray(s.choiceHistory) ? s.choiceHistory.filter((x): x is string => typeof x === 'string') : [],
    lastResolutionLine: typeof s.lastResolutionLine === 'string' ? s.lastResolutionLine : null,
    lastResolutionSpeaker: typeof s.lastResolutionSpeaker === 'string' ? s.lastResolutionSpeaker : null,
    lastRollBreakdown: typeof s.lastRollBreakdown === 'string' ? s.lastRollBreakdown : null,
    lastRollOutcome: typeof s.lastRollOutcome === 'string' ? s.lastRollOutcome : null,
    victory: Boolean(s.victory),
    savedAtMs: typeof s.savedAtMs === 'number' ? s.savedAtMs : Date.now(),
    checkpointLabel: typeof s.checkpointLabel === 'string' ? s.checkpointLabel : 'SORTIE START',
    armorSections: normalizeArmorSections(s.armorSections, hull, maxHull),
    staggeredTurns: typeof s.staggeredTurns === 'number' ? Math.max(0, s.staggeredTurns) : 0,
    weaponRounds,
    weaponRoundsMax,
    weaponCooldowns:
      s.weaponCooldowns && typeof s.weaponCooldowns === 'object'
        ? Object.fromEntries(
            Object.entries(s.weaponCooldowns)
              .filter(([, v]) => typeof v === 'number' && Number.isFinite(v) && v > 0)
              .map(([k, v]) => [k, Math.max(0, Math.round(v as number))])
          )
        : {},
    mountRounds,
    mountRoundsMax,
    mountCooldowns,
    cyclingWeaponIds: Array.isArray(s.cyclingWeaponIds)
      ? s.cyclingWeaponIds.filter((x): x is string => typeof x === 'string')
      : [],
    jettisonedWeaponIds: Array.isArray(s.jettisonedWeaponIds)
      ? s.jettisonedWeaponIds.filter((x): x is string => typeof x === 'string')
      : [],
    pdat: normalizePdat(s.pdat, chassisId, extraAmmoRacks),
    dronesIntercepted: typeof s.dronesIntercepted === 'number' ? Math.max(0, s.dronesIntercepted) : 0,
    wingmen: normalizeWingmen(s.wingmen, s.contractId),
    wingmanCoverActive: Boolean(s.wingmanCoverActive),
    priyaSignal: typeof s.priyaSignal === 'number' ? Math.max(0, Math.min(100, s.priyaSignal)) : 85,
    combatLog: normalizeLog(s.combatLog),
    critCount: typeof s.critCount === 'number' ? Math.max(0, s.critCount) : 0,
    debrief,
    recentSquadActionKeys,
    deployedCompanionIds,
    buzzed: Boolean(s.buzzed),
    pendingBonusCreditsCr:
      typeof s.pendingBonusCreditsCr === 'number' && Number.isFinite(s.pendingBonusCreditsCr)
        ? Math.max(0, Math.round(s.pendingBonusCreditsCr))
        : 0,
    pendingDebtDeltaCr:
      typeof s.pendingDebtDeltaCr === 'number' && Number.isFinite(s.pendingDebtDeltaCr)
        ? Math.round(s.pendingDebtDeltaCr)
        : 0,
    pendingCreditDeltaCr:
      typeof s.pendingCreditDeltaCr === 'number' && Number.isFinite(s.pendingCreditDeltaCr)
        ? Math.round(s.pendingCreditDeltaCr)
        : 0,
    pendingRespectDelta:
      s.pendingRespectDelta && typeof s.pendingRespectDelta === 'object'
        ? (Object.fromEntries(
            Object.entries(s.pendingRespectDelta).filter(
              (entry): entry is [CrewId, number] =>
                typeof entry[1] === 'number' && Number.isFinite(entry[1])
            )
          ) as Partial<Record<CrewId, number>>)
        : {},
    pendingViceActions: Array.isArray(s.pendingViceActions)
      ? s.pendingViceActions.filter((v): v is 'smoke' | 'drink' => v === 'smoke' || v === 'drink')
      : [],
    pendingRomanceGates: Array.isArray(s.pendingRomanceGates)
      ? s.pendingRomanceGates.filter(
          (g): g is { who: RomanceId; gate: 1 | 2 | 3 } =>
            Boolean(
              g &&
                typeof g === 'object' &&
                ALL_ROMANCE_IDS.includes(g.who as RomanceId) &&
                (g.gate === 1 || g.gate === 2 || g.gate === 3)
            )
        )
      : [],
    opticsFlickerActive: Boolean(s.opticsFlickerActive),
  };
}

function normalizeRomanceState(raw: unknown): RomanceState {
  const empty = createEmptyRomanceState();
  if (!raw || typeof raw !== 'object') return empty;
  const r = raw as Partial<RomanceState>;
  return {
    interest: Boolean(r.interest),
    gate1: Boolean(r.gate1),
    gate2: Boolean(r.gate2),
    gate3: Boolean(r.gate3),
    locked: Boolean(r.locked),
    nightTogether: Boolean(r.nightTogether),
    closed: Boolean(r.closed),
  };
}

function normalizeRomance(raw: unknown): RomanceRecord {
  if (!raw || typeof raw !== 'object') return createDefaultRomance();
  const r = raw as Partial<RomanceRecord>;
  return {
    teague: normalizeRomanceState(r.teague),
    priya: normalizeRomanceState(r.priya),
    sato: normalizeRomanceState(r.sato),
    droz: normalizeRomanceState(r.droz),
    okafor: normalizeRomanceState(r.okafor),
    rourke: normalizeRomanceState(r.rourke),
  };
}

function normalizePlayerSex(raw: unknown): PlayerSex | undefined {
  if (raw === 'male' || raw === 'female') return raw;
  return undefined;
}

function normalizeVice(raw: unknown): ViceState {
  if (!raw || typeof raw !== 'object') return createDefaultVice();
  const v = raw as Partial<ViceState>;
  return {
    smokedCount: typeof v.smokedCount === 'number' && Number.isFinite(v.smokedCount) ? Math.max(0, Math.floor(v.smokedCount)) : 0,
    drankCount: typeof v.drankCount === 'number' && Number.isFinite(v.drankCount) ? Math.max(0, Math.floor(v.drankCount)) : 0,
    buzzedNextSortie: Boolean(v.buzzedNextSortie),
  };
}

function normalizeCampaign(
  raw: unknown,
  fallbackSlotId: number
): { campaign: CampaignLedger | null; migrated: boolean } {
  if (!raw || typeof raw !== 'object') return { campaign: null, migrated: false };
  const c = raw as Partial<CampaignLedger>;
  if (typeof c.callsign !== 'string' || !c.callsign.trim()) return { campaign: null, migrated: false };

  const schemaNum = typeof c.schemaVersion === 'number' ? c.schemaVersion : 1;
  const fromV1 = schemaNum < 2;
  const migrated = schemaNum < CURRENT_SCHEMA_VERSION;

  const origin: OriginId = isOriginId(c.origin) ? c.origin : 'LEASE_BOUND';
  const motivation: MotivationId = isMotivationId(c.motivation) ? c.motivation : 'mot_sinks_ledger';
  const chassis: ChassisId = isChassisId(c.chassis) ? c.chassis : 'ASSAULT';
  const stakesMode: StakesMode = isStakesMode(c.stakesMode) ? c.stakesMode : 'CONTRACTOR';
  const fallbackStats = createStartingStats(origin);
  const rawStats = c.stats && typeof c.stats === 'object' ? c.stats : fallbackStats;
  const extraAmmoRacks =
    c.extraAmmoRacks && typeof c.extraAmmoRacks === 'object' ? { ...c.extraAmmoRacks } : {};
  const completedContractIds = Array.isArray(c.completedContractIds)
    ? c.completedContractIds.filter((id): id is string => typeof id === 'string')
    : [];

  const normalizedLoadoutResult = normalizeLoadout(c.loadout, chassis, schemaNum < 4);
  let loadout = normalizedLoadoutResult.loadout;
  let partMigrated = normalizedLoadoutResult.migrated;
  const allowScoutMigration = schemaNum < 4 || normalizedLoadoutResult.hasLegacyTorsoFields;

  const mapSlotId = (id: string): string => {
    const next = mapLegacyPartId(id, chassis, allowScoutMigration);
    if (next !== id) partMigrated = true;
    return next;
  };
  const mapOptionalSlotId = (id: string | null): string | null => (id ? mapSlotId(id) : null);

  loadout = {
    ...loadout,
    headId: mapSlotId(loadout.headId),
    torsoId: mapSlotId(loadout.torsoId),
    armsId: mapSlotId(loadout.armsId),
    legsId: mapSlotId(loadout.legsId),
    generatorId: mapSlotId(loadout.generatorId),
    thrustersId: mapSlotId(loadout.thrustersId),
    rightArmId: mapOptionalSlotId(loadout.rightArmId),
    leftArmId: mapOptionalSlotId(loadout.leftArmId),
    shoulderLeftId: mapOptionalSlotId(loadout.shoulderLeftId),
    shoulderRightId: mapOptionalSlotId(loadout.shoulderRightId),
  };

  if (PARTS[loadout.torsoId]?.slot !== 'TORSO') {
    loadout.torsoId = createStarterLoadout(chassis).torsoId;
    partMigrated = true;
  }

  const starterOwned = getStarterOwnedPartIds(chassis);
  const ownedSet = new Set<string>(starterOwned);
  if (Array.isArray(c.ownedPartIds)) {
    for (const id of c.ownedPartIds) {
      if (typeof id !== 'string') continue;
      const mapped = mapLegacyPartId(id, chassis, allowScoutMigration);
      if (mapped !== id) {
        partMigrated = true;
      }
      if (PARTS[mapped]) {
        ownedSet.add(mapped);
      }
    }
  }
  ownedSet.add(loadout.torsoId);

  const defaultStock = getInitialShopStock();
  const shopStock: Record<string, number> = { ...defaultStock };
  if (c.shopStock && typeof c.shopStock === 'object') {
    for (const [rawKey, rawQty] of Object.entries(c.shopStock)) {
      if (typeof rawQty !== 'number') continue;
      if (rawKey in LEGACY_TORSO_MIGRATION_MAP) {
        const mappedKey = LEGACY_TORSO_MIGRATION_MAP[rawKey];
        if (mappedKey in shopStock) {
          shopStock[mappedKey] = Math.min(shopStock[mappedKey], Math.max(0, Math.floor(rawQty)));
        }
        partMigrated = true;
      } else if (rawKey in shopStock) {
        shopStock[rawKey] = Math.max(0, Math.floor(rawQty));
      }
    }
  }

  const xpAwardedKeys = Array.isArray(c.xpAwardedKeys)
    ? c.xpAwardedKeys.filter((k): k is string => typeof k === 'string')
    : [];
  const billedSortieKeys = Array.isArray(c.billedSortieKeys)
    ? c.billedSortieKeys.filter((k): k is string => typeof k === 'string')
    : [];
  const pendingInvoice = normalizeInvoice(c.pendingInvoice);
  const activeSortie = normalizeSnapshot(c.activeSortie, chassis, extraAmmoRacks, fromV1, loadout);

  const settledSet = new Set<string>(
    Array.isArray(c.settledSortieKeys)
      ? c.settledSortieKeys.filter((k): k is string => typeof k === 'string')
      : xpAwardedKeys
  );
  // Prevent double-charging any finished sortie that already showed a hangar invoice.
  if (activeSortie && activeSortie.phase === 'FINISHED') {
    const key = `${activeSortie.contractId}_${activeSortie.rngSeed}`;
    if (billedSortieKeys.includes(key) || (pendingInvoice && pendingInvoice.id.includes(activeSortie.contractId))) {
      settledSet.add(key);
    }
  }
  const codexSeenIds = Array.isArray(c.codexSeenIds)
    ? Array.from(new Set(c.codexSeenIds.filter((id): id is string => typeof id === 'string')))
    : [];

  return {
    migrated: migrated || partMigrated,
    campaign: {
      schemaVersion: CURRENT_SCHEMA_VERSION,
      slotId: typeof c.slotId === 'number' && c.slotId >= 0 && c.slotId <= 2 ? c.slotId : fallbackSlotId,
      callsign: c.callsign.trim().toUpperCase().slice(0, 18),
      fullName: typeof c.fullName === 'string' ? c.fullName.trim().slice(0, 32) : '',
      playerSex: normalizePlayerSex(c.playerSex),
      origin,
      motivation,
      chassis,
      stakesMode,
      difficulty: c.difficulty === 'HARD' ? 'HARD' : 'STANDARD',
      credits: typeof c.credits === 'number' ? c.credits : ORIGINS[origin].startingCredits,
      debt: typeof c.debt === 'number' ? c.debt : ORIGINS[origin].startingDebt,
      stats: {
        gunnery: typeof rawStats.gunnery === 'number' ? rawStats.gunnery : fallbackStats.gunnery,
        reflexes: typeof rawStats.reflexes === 'number' ? rawStats.reflexes : fallbackStats.reflexes,
        thermalDiscipline:
          typeof rawStats.thermalDiscipline === 'number' ? rawStats.thermalDiscipline : fallbackStats.thermalDiscipline,
        nerve: typeof rawStats.nerve === 'number' ? rawStats.nerve : fallbackStats.nerve,
        unspentXp: typeof rawStats.unspentXp === 'number' ? rawStats.unspentXp : 1,
      },
      extraAmmoRacks,
      loadout,
      ownedPartIds: Array.from(ownedSet),
      shopStock,
      ledgerEntries: normalizeLedgerEntries(c.ledgerEntries),
      pendingInvoice,
      xpAwardedKeys,
      billedSortieKeys,
      settledSortieKeys: Array.from(settledSet),
      codexSeenIds,
      sortiesCompleted:
        typeof c.sortiesCompleted === 'number' ? c.sortiesCompleted : completedContractIds.length,
      storyFlags: {
        ...STARTING_STORY_FLAGS,
        ...(c.storyFlags && typeof c.storyFlags === 'object' ? c.storyFlags : {}),
      },
      completedContractIds,
      permadied: Boolean(c.permadied),
      updatedAtMs: typeof c.updatedAtMs === 'number' ? c.updatedAtMs : Date.now(),
      lastSaveLabel: typeof c.lastSaveLabel === 'string' ? c.lastSaveLabel : 'HANGAR',
      activeSortie,
      prologueSeen: schemaNum < 5 ? true : Boolean(c.prologueSeen),
      crewTalksDone: Array.isArray(c.crewTalksDone)
        ? Array.from(new Set(c.crewTalksDone.filter((id): id is string => typeof id === 'string')))
        : [],
      crewTalkChoices:
        c.crewTalkChoices && typeof c.crewTalkChoices === 'object'
          ? Object.fromEntries(
              Object.entries(c.crewTalkChoices).filter((entry): entry is [string, string] => typeof entry[1] === 'string')
            )
          : {},
      crewRespectDelta:
        c.crewRespectDelta && typeof c.crewRespectDelta === 'object'
          ? Object.fromEntries(
              Object.entries(c.crewRespectDelta).filter(
                (entry): entry is [string, number] => typeof entry[1] === 'number' && Number.isFinite(entry[1])
              )
            )
          : {},
      romance: normalizeRomance(c.romance),
      vice: normalizeVice(c.vice),
    },
  };
}

export function loadSaveStore(): SaveStoreState {
  try {
    const raw = window.localStorage.getItem(SAVE_STORAGE_KEY);
    if (!raw) return emptyStore();
    const parsed = JSON.parse(raw) as Partial<SaveStoreState>;
    const rawSlots = Array.isArray(parsed.slots) ? parsed.slots : [];

    const r0 = normalizeCampaign(rawSlots[0], 0);
    const r1 = normalizeCampaign(rawSlots[1], 1);
    const r2 = normalizeCampaign(rawSlots[2], 2);

    const slots: [CampaignLedger | null, CampaignLedger | null, CampaignLedger | null] = [
      r0.campaign,
      r1.campaign,
      r2.campaign,
    ];
    const lastActiveSlotId =
      typeof parsed.lastActiveSlotId === 'number' &&
      parsed.lastActiveSlotId >= 0 &&
      parsed.lastActiveSlotId <= 2 &&
      slots[parsed.lastActiveSlotId]
        ? parsed.lastActiveSlotId
        : null;

    const nextStore: SaveStoreState = {
      schemaVersion: CURRENT_SCHEMA_VERSION,
      slots,
      lastActiveSlotId,
    };

    const needsMigrationSave =
      typeof parsed.schemaVersion !== 'number' ||
      parsed.schemaVersion < CURRENT_SCHEMA_VERSION ||
      r0.migrated ||
      r1.migrated ||
      r2.migrated;

    if (needsMigrationSave) {
      persistSaveStore(nextStore);
    }

    return nextStore;
  } catch {
    return emptyStore();
  }
}

export function persistSaveStore(store: SaveStoreState): boolean {
  try {
    window.localStorage.setItem(SAVE_STORAGE_KEY, JSON.stringify(store));
    return true;
  } catch {
    return false;
  }
}

export function saveCampaignToSlot(
  store: SaveStoreState,
  campaign: CampaignLedger,
  setActive = true
): SaveStoreState {
  const nextSlots: [CampaignLedger | null, CampaignLedger | null, CampaignLedger | null] = [...store.slots];
  nextSlots[campaign.slotId] = {
    ...campaign,
    schemaVersion: CURRENT_SCHEMA_VERSION,
  };
  const nextStore: SaveStoreState = {
    schemaVersion: CURRENT_SCHEMA_VERSION,
    slots: nextSlots,
    lastActiveSlotId: setActive ? campaign.slotId : store.lastActiveSlotId,
  };
  persistSaveStore(nextStore);
  return nextStore;
}

export function deleteSlotFromStore(store: SaveStoreState, slotId: number): SaveStoreState {
  const nextSlots: [CampaignLedger | null, CampaignLedger | null, CampaignLedger | null] = [...store.slots];
  nextSlots[slotId] = null;

  let nextActive = store.lastActiveSlotId === slotId ? null : store.lastActiveSlotId;
  if (nextActive === null) {
    const firstOccupied = nextSlots.findIndex((slot) => slot !== null);
    nextActive = firstOccupied >= 0 ? firstOccupied : null;
  }

  const nextStore: SaveStoreState = {
    schemaVersion: CURRENT_SCHEMA_VERSION,
    slots: nextSlots,
    lastActiveSlotId: nextActive,
  };
  persistSaveStore(nextStore);
  return nextStore;
}

export function getMostRecentCampaign(store: SaveStoreState): CampaignLedger | null {
  if (store.lastActiveSlotId !== null && store.slots[store.lastActiveSlotId]) {
    return store.slots[store.lastActiveSlotId];
  }
  const occupied = store.slots.filter((s): s is CampaignLedger => s !== null);
  if (occupied.length === 0) return null;
  return occupied.sort((a, b) => b.updatedAtMs - a.updatedAtMs)[0];
}

export function getFirstOpenSlotId(store: SaveStoreState): number {
  const open = store.slots.findIndex((s) => s === null);
  return open >= 0 ? open : 0;
}

export function formatSavedTime24(timestampMs: number): string {
  const d = new Date(timestampMs);
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  return `${hh}:${mm}`;
}

export function formatCredits(amount: number): string {
  return `${Math.round(amount).toLocaleString('en-US')} CR`;
}
