import React, { createContext, useCallback, useContext, useMemo, useReducer, useRef } from 'react';
import { ORIGINS, STARTING_STORY_FLAGS, createStartingStats } from '../data/catalog';
import { getSortieScript } from '../data/ops';
import {
  PARTS,
  applyPartToLoadout,
  createStarterLoadout,
  getInitialShopStock,
  getStarterOwnedPartIds,
  isHeavyFrame,
  isPartAllowedInSlot,
} from '../data/parts';
import { PDAT_MOUNTS } from '../data/weapons';
import {
  applyBuyPart,
  applySellPart,
  buildSortieRefillInvoice,
  createLedgerEntry,
  payDownDebt as payDownDebtEngine,
  prependLedgerEntry,
} from '../engine/hangarEconomy';
import { calculateSortieXp, canUpgradeStat, upgradeCost } from '../engine/leveling';
import { getEffectiveChassis, getMaxExtraRacks } from '../engine/loadoutStats';
import {
  deleteSlotFromStore,
  getFirstOpenSlotId,
  loadSaveStore,
  saveCampaignToSlot,
} from '../engine/persistence';
import { applyChoice, startSortie } from '../engine/storyEngine';
import { settleCrewScene, settleDebrief } from '../engine/debrief';
import {
  applyCrewTalkChoice,
  createDefaultRomance,
  createDefaultVice,
} from '../engine/crewRelations';
import type { CrewTalk, CrewTalkChoice, PlayerSex } from '../types/crew';
import type { ClosingReplyId } from '../types/debrief';
import type {
  ActiveSortieSnapshot,
  AppScreen,
  CampaignLedger,
  ChassisId,
  DifficultyMode,
  HangarTab,
  MotivationId,
  OriginId,
  SaveStoreState,
  StakesMode,
  StatKey,
} from '../types/game';
import type { PartSlot } from '../types/hangar';
import type { ChoiceOption } from '../types/story';

interface CreateCampaignInput {
  slotId?: number;
  callsign: string;
  fullName: string;
  playerSex: PlayerSex;
  origin: OriginId;
  motivation: MotivationId;
  chassis: ChassisId;
  stakesMode: StakesMode;
  difficulty?: DifficultyMode;
}

interface GameState {
  screen: AppScreen;
  saveStore: SaveStoreState;
  activeSlotId: number | null;
  liveSortie: ActiveSortieSnapshot | null;
  hangarTab: HangarTab;
  pauseOpen: boolean;
  codexOpen: boolean;
  savedFlashSeq: number;
  savedFlashLabel: string;
  resumeBannerSeq: number;
  resumeBannerLabel: string;
  newCampaignTargetSlot: number | null;
}

type GameAction =
  | { type: 'SET_SCREEN'; screen: AppScreen }
  | { type: 'OPEN_NEW_CAMPAIGN'; slotId: number | null }
  | { type: 'SET_HANGAR_TAB'; tab: HangarTab }
  | { type: 'SET_PAUSE_OPEN'; open: boolean }
  | { type: 'SET_CODEX_OPEN'; open: boolean }
  | {
      type: 'CREATE_CAMPAIGN';
      saveStore: SaveStoreState;
      slotId: number;
    }
  | {
      type: 'LOAD_SLOT';
      slotId: number;
      screen: AppScreen;
      liveSortie: ActiveSortieSnapshot | null;
      showResumeBanner: boolean;
      resumeLabel: string;
    }
  | {
      type: 'DELETE_SLOT';
      saveStore: SaveStoreState;
      clearedActive: boolean;
    }
  | {
      type: 'UPDATE_CAMPAIGN';
      saveStore: SaveStoreState;
      flashLabel?: string;
    }
  | {
      type: 'LAUNCH_SORTIE';
      saveStore: SaveStoreState;
      liveSortie: ActiveSortieSnapshot;
    }
  | {
      type: 'RESOLVE_CHOICE';
      saveStore: SaveStoreState;
      liveSortie: ActiveSortieSnapshot;
      savedCheckpoint: boolean;
      flashLabel: string;
    }
  | {
      type: 'EXIT_SORTIE_TO_HANGAR';
      saveStore: SaveStoreState;
    };

function buildInitialState(): GameState {
  const saveStore = loadSaveStore();
  return {
    screen: 'START_MENU',
    saveStore,
    activeSlotId: saveStore.lastActiveSlotId,
    liveSortie: null,
    hangarTab: 'OPS',
    pauseOpen: false,
    codexOpen: false,
    savedFlashSeq: 0,
    savedFlashLabel: 'SAVED',
    resumeBannerSeq: 0,
    resumeBannerLabel: 'RESUMING FROM CHECKPOINT',
    newCampaignTargetSlot: null,
  };
}

function gameReducer(state: GameState, action: GameAction): GameState {
  switch (action.type) {
    case 'SET_SCREEN':
      return {
        ...state,
        screen: action.screen,
        pauseOpen: false,
        codexOpen: false,
      };
    case 'OPEN_NEW_CAMPAIGN':
      return {
        ...state,
        screen: 'NEW_CAMPAIGN',
        newCampaignTargetSlot: action.slotId,
        pauseOpen: false,
        codexOpen: false,
      };
    case 'SET_HANGAR_TAB':
      return { ...state, hangarTab: action.tab };
    case 'SET_PAUSE_OPEN':
      return { ...state, pauseOpen: action.open, codexOpen: action.open ? state.codexOpen : false };
    case 'SET_CODEX_OPEN':
      return { ...state, codexOpen: action.open };
    case 'CREATE_CAMPAIGN':
      return {
        ...state,
        saveStore: action.saveStore,
        activeSlotId: action.slotId,
        liveSortie: null,
        hangarTab: 'OPS',
        screen: 'PROLOGUE',
        newCampaignTargetSlot: null,
        savedFlashSeq: state.savedFlashSeq + 1,
        savedFlashLabel: 'SAVED',
      };
    case 'LOAD_SLOT':
      return {
        ...state,
        activeSlotId: action.slotId,
        screen: action.screen,
        liveSortie: action.liveSortie,
        hangarTab: 'OPS',
        pauseOpen: false,
        codexOpen: false,
        resumeBannerSeq: action.showResumeBanner ? state.resumeBannerSeq + 1 : state.resumeBannerSeq,
        resumeBannerLabel: action.resumeLabel,
      };
    case 'DELETE_SLOT':
      return {
        ...state,
        saveStore: action.saveStore,
        activeSlotId: action.clearedActive ? action.saveStore.lastActiveSlotId : state.activeSlotId,
        liveSortie: action.clearedActive ? null : state.liveSortie,
        screen: action.clearedActive ? 'START_MENU' : state.screen,
      };
    case 'UPDATE_CAMPAIGN':
      return {
        ...state,
        saveStore: action.saveStore,
        savedFlashSeq: state.savedFlashSeq + 1,
        savedFlashLabel: action.flashLabel ?? 'SAVED',
      };
    case 'LAUNCH_SORTIE':
      return {
        ...state,
        saveStore: action.saveStore,
        liveSortie: action.liveSortie,
        screen: 'SORTIE',
        pauseOpen: false,
        codexOpen: false,
        savedFlashSeq: state.savedFlashSeq + 1,
        savedFlashLabel: 'SAVED',
      };
    case 'RESOLVE_CHOICE':
      return {
        ...state,
        saveStore: action.saveStore,
        liveSortie: action.liveSortie,
        savedFlashSeq: action.savedCheckpoint ? state.savedFlashSeq + 1 : state.savedFlashSeq,
        savedFlashLabel: action.flashLabel,
      };
    case 'EXIT_SORTIE_TO_HANGAR':
      return {
        ...state,
        saveStore: action.saveStore,
        liveSortie: null,
        screen: 'HANGAR',
        hangarTab: 'OPS',
        pauseOpen: false,
        codexOpen: false,
        savedFlashSeq: state.savedFlashSeq + 1,
        savedFlashLabel: 'SAVED',
      };
    default:
      return state;
  }
}

interface GameContextValue {
  state: GameState;
  activeCampaign: CampaignLedger | null;
  goToStartMenu: () => void;
  openNewCampaign: (slotId?: number | null) => void;
  createCampaign: (input: CreateCampaignInput) => void;
  loadSlot: (slotId: number) => void;
  deleteSlot: (slotId: number) => void;
  setHangarTab: (tab: HangarTab) => void;
  launchSortie: (contractId: string, companionIds?: string[]) => void;
  chooseOption: (choice: ChoiceOption, selectedWeaponId?: string) => void;
  returnToHangarFromSortie: (mode: 'COMPLETE' | 'ABANDON') => void;
  enterWarRoomDebrief: () => void;
  submitClosingReply: (replyId: ClosingReplyId) => void;
  completeDebriefToHangar: () => void;
  markCodexSeen: (entryId: string) => void;
  setPauseOpen: (open: boolean) => void;
  setCodexOpen: (open: boolean) => void;
  fitPart: (slot: PartSlot, partId: string | null) => void;
  setPdatCount: (count: number) => void;
  adjustAmmoRack: (weaponId: string, delta: number) => void;
  restoreStarterRig: () => void;
  buyPart: (partId: string) => void;
  sellPart: (partId: string) => void;
  upgradePilotStat: (stat: StatKey) => void;
  dismissInvoice: () => void;
  payDownDebt: (amountCr: number) => void;
  completeCrewScene: () => void;
  finishPrologue: () => void;
  openPrologueReplay: () => void;
  answerCrewTalk: (talk: CrewTalk, choice: CrewTalkChoice) => void;
  setPlayerSex: (sex: PlayerSex) => void;
}

const GameContext = createContext<GameContextValue | null>(null);

export function GameProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(gameReducer, undefined, buildInitialState);
  const storeRef = useRef(state.saveStore);
  storeRef.current = state.saveStore;

  const activeCampaign = useMemo(() => {
    if (state.activeSlotId === null) return null;
    return state.saveStore.slots[state.activeSlotId] ?? null;
  }, [state.activeSlotId, state.saveStore.slots]);

  const commitCampaign = useCallback(
    (updated: CampaignLedger, flashLabel = 'SAVED') => {
      const nextStore = saveCampaignToSlot(storeRef.current, updated, true);
      storeRef.current = nextStore;
      dispatch({ type: 'UPDATE_CAMPAIGN', saveStore: nextStore, flashLabel });
    },
    []
  );

  const goToStartMenu = useCallback(() => {
    dispatch({ type: 'SET_SCREEN', screen: 'START_MENU' });
  }, []);

  const openNewCampaign = useCallback((slotId: number | null = null) => {
    dispatch({ type: 'OPEN_NEW_CAMPAIGN', slotId });
  }, []);

  const createCampaign = useCallback((input: CreateCampaignInput) => {
    const nowMs = Date.now();
    const targetSlot =
      typeof input.slotId === 'number' && input.slotId >= 0 && input.slotId <= 2
        ? input.slotId
        : getFirstOpenSlotId(storeRef.current);

    const originSpec = ORIGINS[input.origin];
    const cleanCallsign = input.callsign.trim().toUpperCase().slice(0, 18) || 'BURNER-7';
    const cleanFullName = input.fullName.trim().slice(0, 32);

    const campaign: CampaignLedger = {
      schemaVersion: 6,
      slotId: targetSlot,
      callsign: cleanCallsign,
      fullName: cleanFullName,
      playerSex: input.playerSex,
      origin: input.origin,
      motivation: input.motivation,
      chassis: input.chassis,
      stakesMode: input.stakesMode,
      difficulty: input.difficulty ?? 'STANDARD',
      credits: originSpec.startingCredits,
      debt: originSpec.startingDebt,
      stats: createStartingStats(input.origin),
      extraAmmoRacks: {},
      loadout: createStarterLoadout(input.chassis),
      ownedPartIds: getStarterOwnedPartIds(input.chassis),
      shopStock: getInitialShopStock(),
      ledgerEntries: [],
      pendingInvoice: null,
      xpAwardedKeys: [],
      billedSortieKeys: [],
      settledSortieKeys: [],
      codexSeenIds: [],
      sortiesCompleted: 0,
      storyFlags: { ...STARTING_STORY_FLAGS },
      completedContractIds: [],
      permadied: false,
      updatedAtMs: nowMs,
      lastSaveLabel: 'HANGAR',
      activeSortie: null,
      prologueSeen: false,
      crewTalksDone: [],
      crewTalkChoices: {},
      crewRespectDelta: {},
      romance: createDefaultRomance(),
      vice: createDefaultVice(),
    };

    const nextStore = saveCampaignToSlot(storeRef.current, campaign, true);
    storeRef.current = nextStore;
    dispatch({ type: 'CREATE_CAMPAIGN', saveStore: nextStore, slotId: targetSlot });
  }, []);

  const loadSlot = useCallback((slotId: number) => {
    const campaign = storeRef.current.slots[slotId];
    if (!campaign) return;

    const updatedStore = saveCampaignToSlot(storeRef.current, campaign, true);
    storeRef.current = updatedStore;

    if (campaign.activeSortie) {
      dispatch({
        type: 'LOAD_SLOT',
        slotId,
        screen: 'SORTIE',
        liveSortie: campaign.activeSortie,
        showResumeBanner: true,
        resumeLabel: `RESUMING FROM CHECKPOINT · ${campaign.activeSortie.checkpointLabel}`,
      });
    } else {
      dispatch({
        type: 'LOAD_SLOT',
        slotId,
        screen: 'HANGAR',
        liveSortie: null,
        showResumeBanner: false,
        resumeLabel: '',
      });
    }
  }, []);

  const deleteSlot = useCallback(
    (slotId: number) => {
      const nextStore = deleteSlotFromStore(storeRef.current, slotId);
      storeRef.current = nextStore;
      dispatch({
        type: 'DELETE_SLOT',
        saveStore: nextStore,
        clearedActive: state.activeSlotId === slotId,
      });
    },
    [state.activeSlotId]
  );

  const setHangarTab = useCallback((tab: HangarTab) => {
    dispatch({ type: 'SET_HANGAR_TAB', tab });
  }, []);

  const launchSortie = useCallback(
    (contractId: string, companionIds?: string[]) => {
      if (state.activeSlotId === null) return;
      const campaign = storeRef.current.slots[state.activeSlotId];
      if (!campaign || campaign.permadied) return;

      const nowMs = Date.now();
      const snapshot = startSortie(campaign, contractId, nowMs, companionIds);
      const updatedCampaign: CampaignLedger = {
        ...campaign,
        updatedAtMs: nowMs,
        lastSaveLabel: snapshot.checkpointLabel,
        activeSortie: snapshot,
      };

      const nextStore = saveCampaignToSlot(storeRef.current, updatedCampaign, true);
      storeRef.current = nextStore;
      dispatch({ type: 'LAUNCH_SORTIE', saveStore: nextStore, liveSortie: snapshot });
    },
    [state.activeSlotId]
  );

  const chooseOption = useCallback(
    (choice: ChoiceOption, selectedWeaponId?: string) => {
      if (state.activeSlotId === null || !state.liveSortie) return;
      const campaign = storeRef.current.slots[state.activeSlotId];
      if (!campaign) return;
      const script = getSortieScript(state.liveSortie.contractId);
      if (!script) return;

      const nowMs = Date.now();
      const result = applyChoice(campaign, state.liveSortie, script, choice, nowMs, selectedWeaponId);

      let nextStore = storeRef.current;
      if (result.shouldPersistCheckpoint) {
        const updatedCampaign: CampaignLedger = {
          ...campaign,
          permadied: campaign.permadied || result.permadied,
          updatedAtMs: nowMs,
          lastSaveLabel: result.checkpointLabel ?? campaign.lastSaveLabel,
          activeSortie: result.snapshot,
        };
        nextStore = saveCampaignToSlot(storeRef.current, updatedCampaign, true);
        storeRef.current = nextStore;
      }

      dispatch({
        type: 'RESOLVE_CHOICE',
        saveStore: nextStore,
        liveSortie: result.snapshot,
        savedCheckpoint: result.shouldPersistCheckpoint,
        flashLabel: 'SAVED',
      });
    },
    [state.activeSlotId, state.liveSortie]
  );

  const returnToHangarFromSortie = useCallback(
    (mode: 'COMPLETE' | 'ABANDON') => {
      if (state.activeSlotId === null) return;
      const campaign = storeRef.current.slots[state.activeSlotId];
      if (!campaign) return;

      const nowMs = Date.now();
      const live = state.liveSortie;
      let nextCredits = campaign.credits;
      let nextDebt = campaign.debt;
      let nextFlags = { ...campaign.storyFlags };
      let nextCompleted = [...campaign.completedContractIds];
      let nextPermadied = campaign.permadied;
      let nextSortiesCompleted = campaign.sortiesCompleted;
      let nextLedger = [...campaign.ledgerEntries];
      let nextBilled = [...campaign.billedSortieKeys];
      let nextXpKeys = [...campaign.xpAwardedKeys];
      let nextStats = { ...campaign.stats };
      let nextInvoice = campaign.pendingInvoice;

      if (live) {
        const script = getSortieScript(live.contractId);
        const sortieKey = `${live.contractId}_${live.rngSeed}`;
        const abandoned = mode === 'ABANDON';
        const isKia = live.hull <= 0 && campaign.stakesMode === 'IRONMAN';
        const payoutCr = !abandoned && live.victory && script ? script.payoutCredits : 0;

        if (!abandoned) {
          nextFlags = { ...nextFlags, ...live.pendingFlags };
          if (live.victory && script && !nextCompleted.includes(script.contractId)) {
            nextCompleted.push(script.contractId);
          }
          if (live.victory) {
            nextSortiesCompleted += 1;
          }
          if (isKia) {
            nextPermadied = true;
          }
        }

        // Prevent double billing / double XP on reloads or repeated returns.
        if (!nextBilled.includes(sortieKey)) {
          nextBilled.push(sortieKey);
          if (payoutCr > 0 && script) {
            nextCredits += payoutCr;
            nextLedger = prependLedgerEntry(
              nextLedger,
              createLedgerEntry('PAYOUT', `${script.code} PAYOUT`, payoutCr, nextCredits, nowMs)
            );
          }

          let xpAwarded = 0;
          let xpReasons: string[] = [];
          if (!nextXpKeys.includes(sortieKey)) {
            nextXpKeys.push(sortieKey);
            const xpBreak = calculateSortieXp(live, abandoned, isKia);
            xpAwarded = xpBreak.total;
            xpReasons = xpBreak.reasons;
            if (xpAwarded > 0) {
              nextStats = {
                ...nextStats,
                unspentXp: nextStats.unspentXp + xpAwarded,
              };
            }
          }

          const invoiceRes = buildSortieRefillInvoice(
            live,
            campaign.loadout,
            campaign.chassis,
            script?.code ?? live.contractId,
            payoutCr,
            xpAwarded,
            xpReasons,
            abandoned,
            nextCredits,
            nowMs
          );

          nextCredits = invoiceRes.finalCredits;
          if (invoiceRes.refillCostCr > 0) {
            nextLedger = prependLedgerEntry(
              nextLedger,
              createLedgerEntry(
                'AMMO_REFILL',
                `${script?.code ?? live.contractId} AMMO REFILL`,
                -invoiceRes.refillCostCr,
                nextCredits,
                nowMs + 1
              )
            );
          }
          if (invoiceRes.debtAddedCr > 0) {
            nextDebt += invoiceRes.debtAddedCr;
            nextLedger = prependLedgerEntry(
              nextLedger,
              createLedgerEntry(
                'DEBT',
                'UNPAID REFILL TO DEBT',
                -invoiceRes.debtAddedCr,
                nextCredits,
                nowMs + 2
              )
            );
          }
          nextInvoice = invoiceRes.invoice;
        }
      }

      const updatedCampaign: CampaignLedger = {
        ...campaign,
        credits: nextCredits,
        debt: nextDebt,
        stats: nextStats,
        storyFlags: nextFlags,
        completedContractIds: nextCompleted,
        permadied: nextPermadied,
        sortiesCompleted: nextSortiesCompleted,
        ledgerEntries: nextLedger,
        billedSortieKeys: nextBilled,
        xpAwardedKeys: nextXpKeys,
        pendingInvoice: nextInvoice,
        updatedAtMs: nowMs,
        lastSaveLabel: 'HANGAR',
        activeSortie: null,
        vice: { ...campaign.vice, buzzedNextSortie: false },
      };

      const nextStore = saveCampaignToSlot(storeRef.current, updatedCampaign, true);
      storeRef.current = nextStore;
      dispatch({ type: 'EXIT_SORTIE_TO_HANGAR', saveStore: nextStore });
    },
    [state.activeSlotId, state.liveSortie]
  );

  const fitPart = useCallback(
    (slot: PartSlot, partId: string | null) => {
      if (state.activeSlotId === null) return;
      const campaign = storeRef.current.slots[state.activeSlotId];
      if (!campaign || campaign.activeSortie) return;

      if (partId !== null) {
        const part = PARTS[partId];
        if (!part || !campaign.ownedPartIds.includes(partId)) return;
        if (!isPartAllowedInSlot(part, slot, campaign.chassis)) return;
        // Heavy arm cannon check
        if (
          (slot === 'RIGHT_ARM' || slot === 'LEFT_ARM') &&
          part.requiresHeavyArms &&
          campaign.loadout.armsId !== 'arm_hvy_loader'
        ) {
          return;
        }
      }

      const nextLoadout = applyPartToLoadout(campaign.loadout, slot, partId);
      const nextChassis = isHeavyFrame(campaign.chassis)
        ? getEffectiveChassis(campaign.chassis, nextLoadout)
        : campaign.chassis;

      commitCampaign({
        ...campaign,
        chassis: nextChassis,
        loadout: nextLoadout,
        updatedAtMs: Date.now(),
        lastSaveLabel: 'HANGAR',
      });
    },
    [state.activeSlotId, commitCampaign]
  );

  const setPdatCount = useCallback(
    (count: number) => {
      if (state.activeSlotId === null) return;
      const campaign = storeRef.current.slots[state.activeSlotId];
      if (!campaign || campaign.activeSortie) return;
      const maxMounts = PDAT_MOUNTS[campaign.chassis];
      const clamped = Math.max(0, Math.min(maxMounts, Math.floor(count)));
      if (clamped > 0 && !campaign.ownedPartIds.includes('pd_mg')) return;

      commitCampaign({
        ...campaign,
        loadout: { ...campaign.loadout, pdatCount: clamped },
        updatedAtMs: Date.now(),
        lastSaveLabel: 'HANGAR',
      });
    },
    [state.activeSlotId, commitCampaign]
  );

  const adjustAmmoRack = useCallback(
    (weaponId: string, delta: number) => {
      if (state.activeSlotId === null) return;
      const campaign = storeRef.current.slots[state.activeSlotId];
      if (!campaign || campaign.activeSortie) return;

      const maxRacks = getMaxExtraRacks(weaponId, campaign.chassis);
      const current = Math.floor(campaign.extraAmmoRacks[weaponId] ?? 0);
      const next = Math.max(0, Math.min(maxRacks, current + delta));
      if (next === current) return;

      commitCampaign({
        ...campaign,
        extraAmmoRacks: {
          ...campaign.extraAmmoRacks,
          [weaponId]: next,
        },
        updatedAtMs: Date.now(),
        lastSaveLabel: 'HANGAR',
      });
    },
    [state.activeSlotId, commitCampaign]
  );

  const restoreStarterRig = useCallback(() => {
    if (state.activeSlotId === null) return;
    const campaign = storeRef.current.slots[state.activeSlotId];
    if (!campaign || campaign.activeSortie) return;

    const starter = createStarterLoadout(campaign.chassis);
    commitCampaign({
      ...campaign,
      loadout: starter,
      extraAmmoRacks: {},
      updatedAtMs: Date.now(),
      lastSaveLabel: 'HANGAR',
    });
  }, [state.activeSlotId, commitCampaign]);

  const buyPart = useCallback(
    (partId: string) => {
      if (state.activeSlotId === null) return;
      const campaign = storeRef.current.slots[state.activeSlotId];
      if (!campaign || campaign.activeSortie) return;
      const next = applyBuyPart(campaign, partId, Date.now());
      if (next !== campaign) commitCampaign(next);
    },
    [state.activeSlotId, commitCampaign]
  );

  const sellPart = useCallback(
    (partId: string) => {
      if (state.activeSlotId === null) return;
      const campaign = storeRef.current.slots[state.activeSlotId];
      if (!campaign || campaign.activeSortie) return;
      const next = applySellPart(campaign, partId, Date.now());
      if (next !== campaign) commitCampaign(next);
    },
    [state.activeSlotId, commitCampaign]
  );

  const upgradePilotStat = useCallback(
    (stat: StatKey) => {
      if (state.activeSlotId === null) return;
      const campaign = storeRef.current.slots[state.activeSlotId];
      if (!campaign) return;
      const currentVal = campaign.stats[stat];
      if (!canUpgradeStat(currentVal, campaign.stats.unspentXp)) return;
      const cost = upgradeCost(currentVal);
      commitCampaign({
        ...campaign,
        stats: {
          ...campaign.stats,
          [stat]: currentVal + 1,
          unspentXp: campaign.stats.unspentXp - cost,
        },
        updatedAtMs: Date.now(),
        lastSaveLabel: 'HANGAR',
      });
    },
    [state.activeSlotId, commitCampaign]
  );

  const dismissInvoice = useCallback(() => {
    if (state.activeSlotId === null) return;
    const campaign = storeRef.current.slots[state.activeSlotId];
    if (!campaign || !campaign.pendingInvoice) return;
    commitCampaign({
      ...campaign,
      pendingInvoice: null,
      updatedAtMs: Date.now(),
      lastSaveLabel: 'HANGAR',
    });
  }, [state.activeSlotId, commitCampaign]);

  const enterWarRoomDebrief = useCallback(() => {
    if (state.activeSlotId === null || !state.liveSortie) return;
    const campaign = storeRef.current.slots[state.activeSlotId];
    if (!campaign) return;

    const nowMs = Date.now();
    const nextSnapshot: ActiveSortieSnapshot = {
      ...state.liveSortie,
      phase: 'WAR_ROOM',
      debrief: state.liveSortie.debrief ?? { closingReplyId: null },
      savedAtMs: nowMs,
      checkpointLabel: 'WAR ROOM',
    };
    const updatedCampaign: CampaignLedger = {
      ...campaign,
      updatedAtMs: nowMs,
      lastSaveLabel: 'WAR ROOM',
      activeSortie: nextSnapshot,
    };
    const nextStore = saveCampaignToSlot(storeRef.current, updatedCampaign, true);
    storeRef.current = nextStore;
    dispatch({
      type: 'RESOLVE_CHOICE',
      saveStore: nextStore,
      liveSortie: nextSnapshot,
      savedCheckpoint: true,
      flashLabel: 'WAR ROOM',
    });
  }, [state.activeSlotId, state.liveSortie]);

  const submitClosingReply = useCallback(
    (replyId: ClosingReplyId) => {
      if (state.activeSlotId === null || !state.liveSortie) return;
      const campaign = storeRef.current.slots[state.activeSlotId];
      if (!campaign) return;
      // Lock after one pick.
      if (state.liveSortie.debrief?.closingReplyId) return;

      const nowMs = Date.now();
      const isIronman = campaign.stakesMode === 'IRONMAN';
      const nextSnapshot: ActiveSortieSnapshot = {
        ...state.liveSortie,
        phase: 'WAR_ROOM',
        debrief: { closingReplyId: replyId },
        savedAtMs: nowMs,
        checkpointLabel: isIronman ? 'WAR ROOM REPLY' : 'WAR ROOM',
      };
      const updatedCampaign: CampaignLedger = {
        ...campaign,
        updatedAtMs: nowMs,
        lastSaveLabel: nextSnapshot.checkpointLabel,
        activeSortie: nextSnapshot,
      };
      const nextStore = saveCampaignToSlot(storeRef.current, updatedCampaign, true);
      storeRef.current = nextStore;
      dispatch({
        type: 'RESOLVE_CHOICE',
        saveStore: nextStore,
        liveSortie: nextSnapshot,
        savedCheckpoint: isIronman,
        flashLabel: 'WAR ROOM REPLY',
      });
    },
    [state.activeSlotId, state.liveSortie]
  );

  const completeDebriefToHangar = useCallback(() => {
    if (state.activeSlotId === null) return;
    const campaign = storeRef.current.slots[state.activeSlotId];
    if (!campaign) return;

    const live = state.liveSortie ?? campaign.activeSortie;
    const nowMs = Date.now();
    const updatedCampaign: CampaignLedger = live
      ? settleDebrief(campaign, live, nowMs)
      : {
          ...campaign,
          pendingInvoice: null,
          activeSortie: null,
          updatedAtMs: nowMs,
          lastSaveLabel: 'HANGAR',
        };

    const nextStore = saveCampaignToSlot(storeRef.current, updatedCampaign, true);
    storeRef.current = nextStore;
    dispatch({ type: 'EXIT_SORTIE_TO_HANGAR', saveStore: nextStore });
  }, [state.activeSlotId, state.liveSortie]);

  const completeCrewScene = useCallback(() => {
    if (state.activeSlotId === null) return;
    const campaign = storeRef.current.slots[state.activeSlotId];
    if (!campaign) return;

    const live = state.liveSortie ?? campaign.activeSortie;
    const nowMs = Date.now();
    const updatedCampaign: CampaignLedger = live
      ? settleCrewScene(campaign, live, nowMs)
      : {
          ...campaign,
          activeSortie: null,
          updatedAtMs: nowMs,
          lastSaveLabel: 'HANGAR',
        };

    const nextStore = saveCampaignToSlot(storeRef.current, updatedCampaign, true);
    storeRef.current = nextStore;
    dispatch({ type: 'EXIT_SORTIE_TO_HANGAR', saveStore: nextStore });
  }, [state.activeSlotId, state.liveSortie]);

  const payDownDebt = useCallback(
    (amountCr: number) => {
      if (state.activeSlotId === null) return;
      const campaign = storeRef.current.slots[state.activeSlotId];
      if (!campaign) return;
      const updated = payDownDebtEngine(campaign, amountCr, Date.now());
      if (updated === campaign) return;
      commitCampaign(updated, 'DEBT PAID');
    },
    [state.activeSlotId, commitCampaign]
  );

  const markCodexSeen = useCallback(
    (entryId: string) => {
      if (state.activeSlotId === null) return;
      const campaign = storeRef.current.slots[state.activeSlotId];
      if (!campaign || campaign.codexSeenIds.includes(entryId)) return;

      const updatedCampaign: CampaignLedger = {
        ...campaign,
        codexSeenIds: [...campaign.codexSeenIds, entryId],
      };
      const nextStore = saveCampaignToSlot(storeRef.current, updatedCampaign, false);
      storeRef.current = nextStore;
      dispatch({
        type: 'UPDATE_CAMPAIGN',
        saveStore: nextStore,
        flashLabel: state.savedFlashLabel,
      });
    },
    [state.activeSlotId, state.savedFlashLabel]
  );

  const setPauseOpen = useCallback((open: boolean) => {
    dispatch({ type: 'SET_PAUSE_OPEN', open });
  }, []);

  const setCodexOpen = useCallback((open: boolean) => {
    dispatch({ type: 'SET_CODEX_OPEN', open });
  }, []);

  const finishPrologue = useCallback(() => {
    if (state.activeSlotId !== null) {
      const campaign = storeRef.current.slots[state.activeSlotId];
      if (campaign && !campaign.prologueSeen) {
        const updatedCampaign: CampaignLedger = {
          ...campaign,
          prologueSeen: true,
          updatedAtMs: Date.now(),
          lastSaveLabel: 'HANGAR',
        };
        const nextStore = saveCampaignToSlot(storeRef.current, updatedCampaign, true);
        storeRef.current = nextStore;
        dispatch({ type: 'EXIT_SORTIE_TO_HANGAR', saveStore: nextStore });
        return;
      }
    }
    dispatch({ type: 'SET_HANGAR_TAB', tab: 'OPS' });
    dispatch({ type: 'SET_SCREEN', screen: 'HANGAR' });
  }, [state.activeSlotId]);

  const openPrologueReplay = useCallback(() => {
    dispatch({ type: 'SET_SCREEN', screen: 'PROLOGUE' });
  }, []);

  const answerCrewTalk = useCallback(
    (talk: CrewTalk, choice: CrewTalkChoice) => {
      if (state.activeSlotId === null) return;
      const campaign = storeRef.current.slots[state.activeSlotId];
      if (!campaign) return;
      const updated = applyCrewTalkChoice(campaign, talk, choice, Date.now());
      if (updated === campaign) return;
      commitCampaign(updated, 'SAVED');
    },
    [state.activeSlotId, commitCampaign]
  );

  const setPlayerSex = useCallback(
    (sex: PlayerSex) => {
      if (state.activeSlotId === null) return;
      const campaign = storeRef.current.slots[state.activeSlotId];
      if (!campaign || campaign.playerSex) return;
      commitCampaign(
        {
          ...campaign,
          playerSex: sex,
          updatedAtMs: Date.now(),
        },
        'SAVED'
      );
    },
    [state.activeSlotId, commitCampaign]
  );

  const value = useMemo<GameContextValue>(
    () => ({
      state,
      activeCampaign,
      goToStartMenu,
      openNewCampaign,
      createCampaign,
      loadSlot,
      deleteSlot,
      setHangarTab,
      launchSortie,
      chooseOption,
      returnToHangarFromSortie,
      enterWarRoomDebrief,
      submitClosingReply,
      completeDebriefToHangar,
      markCodexSeen,
      setPauseOpen,
      setCodexOpen,
      fitPart,
      setPdatCount,
      adjustAmmoRack,
      restoreStarterRig,
      buyPart,
      sellPart,
      upgradePilotStat,
      dismissInvoice,
      payDownDebt,
      completeCrewScene,
      finishPrologue,
      openPrologueReplay,
      answerCrewTalk,
      setPlayerSex,
    }),
    [
      state,
      activeCampaign,
      goToStartMenu,
      openNewCampaign,
      createCampaign,
      loadSlot,
      deleteSlot,
      setHangarTab,
      launchSortie,
      chooseOption,
      returnToHangarFromSortie,
      enterWarRoomDebrief,
      submitClosingReply,
      completeDebriefToHangar,
      markCodexSeen,
      setPauseOpen,
      setCodexOpen,
      fitPart,
      setPdatCount,
      adjustAmmoRack,
      restoreStarterRig,
      buyPart,
      sellPart,
      upgradePilotStat,
      dismissInvoice,
      payDownDebt,
      completeCrewScene,
      finishPrologue,
      openPrologueReplay,
      answerCrewTalk,
      setPlayerSex,
    ]
  );

  return <GameContext.Provider value={value}>{children}</GameContext.Provider>;
}

export function useGame() {
  const ctx = useContext(GameContext);
  if (!ctx) {
    throw new Error('useGame must be used inside GameProvider');
  }
  return ctx;
}
