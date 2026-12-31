import { CHASSIS } from '../data/catalog';
import { getSortieScript } from '../data/ops';
import { WEAPONS } from '../data/weapons';
import type { CombatLogEntry, SectionDamageProfile } from '../types/combat';
import type { CrewId, RomanceId } from '../types/crew';
import type { ActiveSortieSnapshot, CampaignLedger, StakesMode } from '../types/game';
import type { ChoiceDeltas, ChoiceOption, RollOutcomeTier, SortieBeat, SortieScript } from '../types/story';
import { createSortieSeed, resolveChoiceRoll } from './actionResolver';
import { isPartnerLost, isRomanceEligible } from './crewRelations';
import {
  addResupplyRounds,
  applyStability,
  canChassisBrace,
  computeHullFromSections,
  createFullArmor,
  createInitialPdat,
  createInitialWeaponRounds,
  createInitialWingmen,
  cycleAutoloaders,
  getSourceForSpeaker,
  isAttackChoice,
  pushCombatLog,
  resolveChoiceWeaponId,
  routeSectionDamage,
  runPointDefense,
  spendRounds,
  syncLegacyAmmoTotals,
} from './combatSim';
import { deriveMechStats, getEffectiveChassis } from './loadoutStats';
import { generateSquadActions } from './squadActionGenerator';

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

export function startSortie(
  ledger: CampaignLedger,
  contractId: string,
  nowMs = Date.now(),
  companionIds?: string[]
): ActiveSortieSnapshot {
  const script = getSortieScript(contractId);
  if (!script || script.beats.length === 0) {
    throw new Error(`Sortie script not found: ${contractId}`);
  }

  const derived = deriveMechStats(ledger.loadout, ledger.extraAmmoRacks, ledger.chassis);
  const chassis = CHASSIS[derived.effectiveChassis];
  const firstBeat = script.beats[0];
  const { weaponRounds, weaponRoundsMax } = createInitialWeaponRounds(
    derived.effectiveChassis,
    ledger.extraAmmoRacks,
    ledger.loadout
  );
  const legacyAmmo = syncLegacyAmmoTotals(weaponRounds, weaponRoundsMax);
  const pdat = createInitialPdat(
    derived.effectiveChassis,
    ledger.extraAmmoRacks,
    derived.pdatMounts
  );
  const rawCompanions =
    script.lockedWingmen && script.lockedWingmen.length > 0
      ? script.lockedWingmen
      : companionIds && companionIds.length > 0
        ? companionIds
        : ['rossi', 'teague'];
  const deployedCompanionIds = rawCompanions.slice(0, 2);
  const wingmen = createInitialWingmen(script.contractId, deployedCompanionIds);

  const initialLog: CombatLogEntry[] =
    firstBeat.entryLogLine && firstBeat.entryLogSource
      ? [{ beatIndex: 0, source: firstBeat.entryLogSource, text: firstBeat.entryLogLine }]
      : [];

  return {
    contractId: script.contractId,
    phase: 'SORTIE',
    beatIndex: 0,
    totalBeats: script.beats.length,
    currentBeatId: firstBeat.id,
    hull: derived.hull,
    maxHull: derived.hull,
    heat: 12,
    heatCap: derived.heatCap,
    stability: chassis.maxStability,
    maxStability: chassis.maxStability,
    isBraced: false,
    ammo: legacyAmmo.ammo,
    maxAmmo: legacyAmmo.maxAmmo,
    enemyProgress: 0,
    enemiesDown: 0,
    thrusterConditionPct: 100,
    rngSeed: createSortieSeed(script.contractId),
    rollCount: 0,
    pendingFlags: {},
    choiceHistory: [],
    lastResolutionLine: null,
    lastResolutionSpeaker: null,
    lastRollBreakdown: null,
    lastRollOutcome: null,
    victory: false,
    savedAtMs: nowMs,
    checkpointLabel: 'SORTIE START',
    armorSections: createFullArmor(),
    staggeredTurns: 0,
    weaponRounds,
    weaponRoundsMax,
    weaponCooldowns: {},
    cyclingWeaponIds: [],
    jettisonedWeaponIds: [],
    pdat,
    dronesIntercepted: 0,
    wingmen,
    wingmanCoverActive: false,
    priyaSignal: 85,
    combatLog: initialLog,
    critCount: 0,
    debrief: null,
    recentSquadActionKeys: {},
    deployedCompanionIds,
    buzzed: Boolean(ledger.vice?.buzzedNextSortie),
    pendingBonusCreditsCr: 0,
    pendingDebtDeltaCr: 0,
    pendingCreditDeltaCr: 0,
    pendingRespectDelta: {},
    pendingViceActions: [],
    pendingRomanceGates: [],
    opticsFlickerActive: Boolean(firstBeat.headOpticsFlicker),
  };
}

export function getCurrentBeat(script: SortieScript, snapshot: ActiveSortieSnapshot): SortieBeat {
  return script.beats.find((b) => b.id === snapshot.currentBeatId) ?? script.beats[snapshot.beatIndex] ?? script.beats[0];
}

function applyDeltaSet(snapshot: ActiveSortieSnapshot, deltas?: ChoiceDeltas, damageMultiplier = 1, progressBonus = 0) {
  let heat = snapshot.heat;
  let enemyProgress = snapshot.enemyProgress;
  let enemiesDown = snapshot.enemiesDown;
  let thrusterConditionPct = snapshot.thrusterConditionPct;
  let isBraced = snapshot.isBraced;
  let rawHullLoss = 0;
  let stabilityDelta = 0;

  if (deltas) {
    if (typeof deltas.hull === 'number') {
      if (deltas.hull < 0) {
        rawHullLoss = Math.round(Math.abs(deltas.hull) * damageMultiplier);
      }
    }
    if (typeof deltas.heat === 'number') {
      heat = clamp(heat + deltas.heat, 0, snapshot.heatCap);
    }
    if (typeof deltas.stability === 'number') {
      stabilityDelta = deltas.stability;
    }
    if (typeof deltas.enemyProgress === 'number') {
      enemyProgress = clamp(enemyProgress + deltas.enemyProgress + progressBonus, 0, 100);
    }
    if (typeof deltas.enemiesDown === 'number') {
      enemiesDown = Math.max(0, enemiesDown + deltas.enemiesDown);
    }
    if (typeof deltas.thrusterConditionPct === 'number') {
      thrusterConditionPct = clamp(thrusterConditionPct + deltas.thrusterConditionPct, 0, 100);
    }
    if (typeof deltas.setBraced === 'boolean') {
      isBraced = deltas.setBraced;
    }
  } else if (progressBonus > 0) {
    enemyProgress = clamp(enemyProgress + progressBonus, 0, 100);
  }

  return {
    heat,
    enemyProgress,
    enemiesDown,
    thrusterConditionPct,
    isBraced,
    rawHullLoss,
    stabilityDelta,
  };
}

export interface ApplyChoiceResult {
  snapshot: ActiveSortieSnapshot;
  shouldPersistCheckpoint: boolean;
  checkpointLabel: string | null;
  permadied: boolean;
}

export function getCheckpointDecision(
  stakesMode: StakesMode,
  previousSnapshot: ActiveSortieSnapshot,
  nextSnapshot: ActiveSortieSnapshot
): { shouldSave: boolean; label: string | null } {
  if (nextSnapshot.phase === 'WAR_ROOM') {
    return { shouldSave: true, label: 'WAR ROOM' };
  }
  if (nextSnapshot.phase === 'FINISHED') {
    return { shouldSave: true, label: 'SORTIE COMPLETE' };
  }

  if (stakesMode === 'CONTRACTOR' || stakesMode === 'IRONMAN') {
    return {
      shouldSave: true,
      label: `BEAT ${nextSnapshot.beatIndex + 1}`,
    };
  }

  // MANUAL_EJECT: save at start, ONE mid-mission checkpoint, and finish.
  const midBeatIndex = Math.floor(nextSnapshot.totalBeats / 2);
  const crossedMid = previousSnapshot.beatIndex < midBeatIndex && nextSnapshot.beatIndex === midBeatIndex;
  if (crossedMid) {
    return {
      shouldSave: true,
      label: 'CHECKPOINT',
    };
  }

  return { shouldSave: false, label: null };
}

export function applyChoice(
  ledger: CampaignLedger,
  snapshot: ActiveSortieSnapshot,
  script: SortieScript,
  choice: ChoiceOption,
  nowMs = Date.now(),
  selectedWeaponId?: string
): ApplyChoiceResult {
  const effectiveChassis = getEffectiveChassis(ledger.chassis, ledger.loadout);
  const allowBrace = canChassisBrace(effectiveChassis);
  const currentBeat = getCurrentBeat(script, snapshot);
  const shouldRoll = currentBeat.phase === 'COMBAT' && choice.risky;
  const newLogs: CombatLogEntry[] = [];
  const prevCooldowns: Record<string, number> = { ...(snapshot.weaponCooldowns ?? {}) };

  // Guard: refuse firing a weapon that is currently on cooldown.
  const attackSelected = Boolean(
    currentBeat.phase === 'COMBAT' &&
      (isAttackChoice(choice) || choice.selectedWeaponId)
  );
  const firedWeaponId = attackSelected
    ? resolveChoiceWeaponId(choice, effectiveChassis, snapshot, ledger.loadout, selectedWeaponId)
    : resolveChoiceWeaponId(choice, effectiveChassis, snapshot, ledger.loadout);

  if (firedWeaponId && currentBeat.phase === 'COMBAT' && (prevCooldowns[firedWeaponId] ?? 0) > 0) {
    const cdDef = WEAPONS[firedWeaponId];
    const rem = prevCooldowns[firedWeaponId];
    const cooldownNote: CombatLogEntry = {
      beatIndex: currentBeat.index,
      source: 'RIG',
      text: `${cdDef?.name ?? firedWeaponId} on cooldown (${rem}T remaining)`,
    };
    return {
      snapshot: {
        ...snapshot,
        weaponCooldowns: prevCooldowns,
        combatLog: pushCombatLog(snapshot.combatLog, [cooldownNote]),
      },
      shouldPersistCheckpoint: false,
      checkpointLabel: null,
      permadied: false,
    };
  }

  // Decrement existing weapon cooldowns for the new beat/turn.
  const nextCooldowns: Record<string, number> = {};
  for (const [wId, turns] of Object.entries(prevCooldowns)) {
    const next = Math.max(0, Math.round(turns) - 1);
    if (next > 0) {
      nextCooldowns[wId] = next;
    }
  }

  // 0. Generate deterministic squad actions for this combat beat before updating history.
  const beatSquadActions = currentBeat.phase === 'COMBAT' ? generateSquadActions(currentBeat, snapshot) : [];
  const nextRecentSquadActionKeys: Record<string, string[]> = {};
  if (snapshot.recentSquadActionKeys) {
    for (const [k, v] of Object.entries(snapshot.recentSquadActionKeys)) {
      nextRecentSquadActionKeys[k] = [...v];
    }
  }
  const squadHeatByPilot: Record<string, number> = {};
  let squadHullDelta = 0;
  let squadEnemyProgressDelta = 0;
  for (const selected of beatSquadActions) {
    const prevList = nextRecentSquadActionKeys[selected.pilotId] ?? [];
    nextRecentSquadActionKeys[selected.pilotId] = [...prevList, selected.action.id];
    if (typeof selected.action.heatDelta === 'number') {
      squadHeatByPilot[selected.pilotId] =
        (squadHeatByPilot[selected.pilotId] ?? 0) + selected.action.heatDelta;
    }
    if (typeof selected.action.hullDelta === 'number') {
      squadHullDelta += selected.action.hullDelta;
    }
    if (typeof selected.action.enemyProgressDelta === 'number') {
      squadEnemyProgressDelta += selected.action.enemyProgressDelta;
    }
  }
  const clampedSquadEnemyDelta = clamp(squadEnemyProgressDelta, 0, 8);
  const clampedSquadHullDelta = clamp(squadHullDelta, -6, 6);

  // 1. Run automatic PDAT point-defense before incoming damage resolves on drone beats.
  let workingPdat = { ...snapshot.pdat };
  let workingWingmen = snapshot.wingmen.map((w) => ({ ...w }));
  let workingDronesIntercepted = snapshot.dronesIntercepted;
  let workingHeat = snapshot.heat;
  let pdatHullLoss = 0;

  if (currentBeat.incomingDrones && currentBeat.incomingDrones > 0) {
    const pdatRes = runPointDefense(snapshot, currentBeat.incomingDrones, currentBeat.index);
    workingPdat = pdatRes.pdat;
    workingWingmen = pdatRes.wingmen;
    workingDronesIntercepted += pdatRes.intercepted;
    workingHeat = clamp(workingHeat + pdatRes.heatAdded, 0, snapshot.heatCap);
    pdatHullLoss = pdatRes.droneDamage;
    newLogs.push(...pdatRes.logs);
  }

  // 2. Spend weapon rounds, apply fire-mode logs/bonuses, & set cooldowns.
  let nextRounds = { ...snapshot.weaponRounds };
  const nextJettisoned = [...snapshot.jettisonedWeaponIds];
  let redlineHeatExtra = 0;
  let fireModeHeatDelta = 0;
  let fireModeProgressBonus = 0;

  if (firedWeaponId && !nextJettisoned.includes(firedWeaponId)) {
    const wDef = WEAPONS[firedWeaponId];
    const uses = choice.ammoUses ?? 1;
    if (wDef && wDef.ammoClass !== 'NONE') {
      const spentRes = spendRounds(nextRounds, firedWeaponId, uses);
      nextRounds = spentRes.nextRounds;
      if (spentRes.spent > 0) {
        newLogs.push({
          beatIndex: currentBeat.index,
          source: 'RIG',
          text: `${spentRes.hudLabel} -${spentRes.spent}`,
        });
        // Radiator strain: firing above 75% heat redline adds +6 extra heat.
        if (snapshot.heatCap > 0 && workingHeat / snapshot.heatCap >= 0.75) {
          redlineHeatExtra = 6;
          newLogs.push({
            beatIndex: currentBeat.index,
            source: 'RIG',
            text: 'REDLINE strain (+6 heat)',
          });
        }
      }
    }

    if (wDef) {
      if (wDef.fireMode === 'AUTO') {
        newLogs.push({
          beatIndex: currentBeat.index,
          source: 'RIG',
          text: `${wDef.name} — auto burst`,
        });
      } else if (wDef.fireMode === 'SEMI_AUTO') {
        newLogs.push({
          beatIndex: currentBeat.index,
          source: 'RIG',
          text: `${wDef.name} — semi-auto burst`,
        });
      } else if (wDef.fireMode === 'ARTILLERY') {
        fireModeHeatDelta += 4;
        fireModeProgressBonus += effectiveChassis === 'HEAVY_BIPED' && snapshot.isBraced ? 7 : 4;
        newLogs.push({
          beatIndex: currentBeat.index,
          source: 'RIG',
          text: `${wDef.name} — artillery fire`,
        });
      } else if (wDef.fireMode === 'ORDNANCE') {
        fireModeHeatDelta += 3;
        fireModeProgressBonus += 6;
        newLogs.push({
          beatIndex: currentBeat.index,
          source: 'RIG',
          text: `${wDef.name} — rocket salvo`,
        });
      } else if (wDef.fireMode === 'MELEE') {
        fireModeProgressBonus += 5;
        newLogs.push({
          beatIndex: currentBeat.index,
          source: 'RIG',
          text: `Closed distance — ${wDef.name} strike`,
        });
      }

      if (wDef.cooldownTurns > 0) {
        nextCooldowns[firedWeaponId] = wDef.cooldownTurns;
        newLogs.push({
          beatIndex: currentBeat.index,
          source: 'RIG',
          text: `${wDef.name} cooldown: ${wDef.cooldownTurns}T`,
        });
      }
    }
  }

  if (choice.jettisonWeaponId && !nextJettisoned.includes(choice.jettisonWeaponId)) {
    nextJettisoned.push(choice.jettisonWeaponId);
    const wDef = WEAPONS[choice.jettisonWeaponId];
    newLogs.push({
      beatIndex: currentBeat.index,
      source: 'RIG',
      text: `Jettisoned ${wDef?.name ?? choice.jettisonWeaponId}`,
    });
  }

  // 3. Roll resolution (keeping exact Prompt 01 deterministic RNG sequence).
  const preRollSnapshot: ActiveSortieSnapshot = {
    ...snapshot,
    heat: workingHeat,
    pdat: workingPdat,
    wingmen: workingWingmen,
  };

  let outcome = applyDeltaSet(preRollSnapshot, choice.deltas, 1, 0);
  let rollCount = snapshot.rollCount;
  let critCount = snapshot.critCount;
  const combinedStoryFlags: Record<string, boolean> = {
    ...ledger.storyFlags,
    ...snapshot.pendingFlags,
  };
  const matchedChoiceFlagText = choice.flagText?.find((f) => Boolean(combinedStoryFlags[f.flag]))?.text;
  let lastResolutionLine = choice.nonRiskyResolutionLine ?? choice.resolutionLines.SUCCESS;
  if (!shouldRoll && matchedChoiceFlagText) {
    lastResolutionLine = `${lastResolutionLine} ${matchedChoiceFlagText}`;
  }
  let lastRollBreakdown: string | null = null;
  let lastRollOutcome: string | null = null;
  let rolledTier: RollOutcomeTier | null = null;

  if (shouldRoll) {
    const roll = resolveChoiceRoll(choice, {
      stats: ledger.stats,
      chassisId: effectiveChassis,
      snapshot: preRollSnapshot,
      loadout: ledger.loadout,
      extraAmmoRacks: ledger.extraAmmoRacks,
      selectedWeaponId: firedWeaponId ?? undefined,
    });
    rollCount = roll.nextRollCount;
    rolledTier = roll.tier;
    lastResolutionLine = choice.resolutionLines[roll.tier];
    lastRollBreakdown = roll.breakdown;
    lastRollOutcome = roll.tier;

    if (roll.tier === 'CRIT') {
      critCount += 1;
      outcome = applyDeltaSet(preRollSnapshot, choice.deltas, 0.5, 10);
    } else if (roll.tier === 'SUCCESS') {
      outcome = applyDeltaSet(preRollSnapshot, choice.deltas, 1, 0);
    } else if (roll.tier === 'PARTIAL') {
      outcome = applyDeltaSet(preRollSnapshot, choice.deltas, 1, -6);
      if (choice.tactic === 'dodge' || choice.tactic === 'skip_hop' || choice.tactic === 'melee') {
        outcome.stabilityDelta -= 16;
      } else {
        outcome.heat = clamp(outcome.heat + 8, 0, snapshot.heatCap);
      }
    } else {
      const failBase = choice.failDeltas ?? {
        hull: -16,
        stability: -22,
        heat: 10,
      };
      outcome = applyDeltaSet(preRollSnapshot, failBase, 1, 0);
    }
  } else {
    newLogs.push({
      beatIndex: currentBeat.index,
      source: getSourceForSpeaker(choice.resolutionSpeaker),
      text: choice.label.slice(0, 44),
    });
  }

  // Apply extra redline & fire-mode heat/progress after firing.
  outcome.heat = clamp(outcome.heat + redlineHeatExtra + fireModeHeatDelta, 0, snapshot.heatCap);
  if (fireModeProgressBonus > 0) {
    outcome.enemyProgress = clamp(outcome.enemyProgress + fireModeProgressBonus, 0, 100);
  }

  // Brace/hold cools a touch extra heat and gives +35..45 stability recovery.
  // Only HEAVY_BIPED may enter braced stance.
  if (choice.tactic === 'brace' || choice.tactic === 'hold') {
    outcome.stabilityDelta = Math.max(outcome.stabilityDelta, 38);
    outcome.isBraced = allowBrace;
    outcome.heat = clamp(outcome.heat - 4, 0, snapshot.heatCap);
  } else if (choice.requiresMovement || choice.usesThrusterBurst) {
    outcome.isBraced = false;
  } else if (!allowBrace) {
    outcome.isBraced = false;
  }

  // 4. Route armor section damage (PDAT leaked drones + choice damage) and sync hull aggregate.
  let nextSections = { ...snapshot.armorSections };
  if (pdatHullLoss > 0) {
    const droneHit = routeSectionDamage(nextSections, pdatHullLoss, 'drone');
    nextSections = droneHit.nextSections;
    if (droneHit.damagedNotes.length > 0) {
      newLogs.push({
        beatIndex: currentBeat.index,
        source: 'RIG',
        text: `SECTION OUT: ${droneHit.damagedNotes.join(', ')}`,
      });
    }
  }

  if (outcome.rawHullLoss > 0) {
    const profile: SectionDamageProfile = choice.damageProfile ?? (currentBeat.incomingDrones ? 'drone' : 'standard');
    const hitRes = routeSectionDamage(nextSections, outcome.rawHullLoss, profile);
    nextSections = hitRes.nextSections;
    if (hitRes.damagedNotes.length > 0) {
      newLogs.push({
        beatIndex: currentBeat.index,
        source: 'RIG',
        text: `SECTION OUT: ${hitRes.damagedNotes.join(', ')}`,
      });
    }
  }

  let nextHull = computeHullFromSections(nextSections, snapshot.maxHull);
  // Apply small protective squad action hull delta (positive only when player hull < 50% and alive).
  if (nextHull > 0 && currentBeat.phase === 'COMBAT') {
    const lowHull = snapshot.maxHull > 0 && snapshot.hull / snapshot.maxHull < 0.5;
    if (clampedSquadHullDelta > 0 && lowHull) {
      nextHull = clamp(nextHull + Math.min(4, clampedSquadHullDelta), 1, snapshot.maxHull);
    } else if (clampedSquadHullDelta < 0) {
      nextHull = clamp(nextHull + clampedSquadHullDelta, 1, snapshot.maxHull);
    }
  }
  if (clampedSquadEnemyDelta > 0) {
    outcome.enemyProgress = clamp(outcome.enemyProgress + clampedSquadEnemyDelta, 0, 100);
  }

  // 5. Apply stability & staggered turns.
  const stabRes = applyStability(
    ledger.chassis,
    snapshot.stability,
    snapshot.maxStability,
    outcome.stabilityDelta,
    snapshot.staggeredTurns
  );
  if (stabRes.becameStaggered) {
    newLogs.push({
      beatIndex: currentBeat.index,
      source: 'RIG',
      text: 'STAGGERED — footing lost',
    });
  } else if (stabRes.recovered) {
    newLogs.push({
      beatIndex: currentBeat.index,
      source: 'RIG',
      text: 'Stability recovered',
    });
  }

  // 6. Check flags & ammo cache/wreck resupply.
  const nextFlags: Record<string, boolean> = { ...snapshot.pendingFlags };
  if (currentBeat.id === 'op1a_b0b_sealin' && ledger.origin === 'CASHIERED_REGULAR') {
    nextFlags.cr_breadcrumb_1 = true;
  }
  const interestWho = choice.romanceInterest;
  const allowStoryInterest = Boolean(
    interestWho &&
      !choice.flattery &&
      isRomanceEligible(ledger, interestWho) &&
      !isPartnerLost({ storyFlags: { ...ledger.storyFlags, ...nextFlags } }, interestWho) &&
      !ledger.romance?.[interestWho]?.closed
  );
  const skipSuccessOnlyOnFail = Boolean(choice.flagsOnSuccessOnly && rolledTier === 'FAIL');
  if (choice.setFlags && !skipSuccessOnlyOnFail) {
    for (const flag of choice.setFlags) {
      if (interestWho && !allowStoryInterest && flag === `rom_${interestWho}_interest`) {
        continue;
      }
      if (choice.flattery && flag.startsWith('rom_')) {
        continue;
      }
      nextFlags[flag] = true;
      if (flag === 'AMMO_CACHE' || flag === 'AMMO_WRECK') {
        const resupply = addResupplyRounds(nextRounds, snapshot.weaponRoundsMax, ledger.chassis, flag);
        nextRounds = resupply.nextRounds;
        newLogs.push({
          beatIndex: currentBeat.index,
          source: 'RIG',
          text: resupply.logText,
        });
      }
    }
  }
  if (rolledTier && choice.outcomeFlags?.[rolledTier]) {
    for (const flag of choice.outcomeFlags[rolledTier]!) {
      if (interestWho && !allowStoryInterest && flag === `rom_${interestWho}_interest`) {
        continue;
      }
      if (choice.flattery && flag.startsWith('rom_')) {
        continue;
      }
      nextFlags[flag] = true;
    }
  }

  // 7. Cycle autoloaders for next beat.
  const nextCyclingIds = cycleAutoloaders(snapshot.cyclingWeaponIds, firedWeaponId);
  if (nextCyclingIds.length > 0) {
    const cDef = WEAPONS[nextCyclingIds[0]];
    newLogs.push({
      beatIndex: currentBeat.index,
      source: 'RIG',
      text: `${cDef?.hudLabel ?? 'CANNON'} cycling autoloader`,
    });
  }

  // 8. Sync legacy ammo/maxAmmo.
  const legacyAmmo = syncLegacyAmmoTotals(nextRounds, snapshot.weaponRoundsMax);

  // 9. Advance beat & seed destination beat's entry log (e.g. STATIC-4 warning).
  const coreDestroyed = nextSections.core <= 0 || nextHull <= 0;
  const finishes = Boolean(choice.finishesSortie || !choice.nextBeatId || coreDestroyed);

  let nextBeatIndex = snapshot.beatIndex;
  let nextBeatId = snapshot.currentBeatId;
  let phase: 'SORTIE' | 'FINISHED' = 'SORTIE';
  let victory = false;
  let nextOpticsFlicker = false;

  if (finishes) {
    phase = 'FINISHED';
    victory = !coreDestroyed && (choice.victoryOnFinish ?? true);
  } else if (choice.nextBeatId) {
    const targetIdx = script.beats.findIndex((b) => b.id === choice.nextBeatId);
    if (targetIdx >= 0) {
      const targetBeat = script.beats[targetIdx];
      nextBeatIndex = targetIdx;
      nextBeatId = targetBeat.id;
      nextOpticsFlicker = Boolean(targetBeat.headOpticsFlicker);
      if (targetBeat.entryLogLine && targetBeat.entryLogSource) {
        newLogs.push({
          beatIndex: targetBeat.index,
          source: targetBeat.entryLogSource,
          text: targetBeat.entryLogLine,
        });
      }
    } else {
      phase = 'FINISHED';
      victory = !coreDestroyed;
    }
  }

  // Accumulate optional Phase 1/2A choice hooks
  const nextBonusCredits =
    (snapshot.pendingBonusCreditsCr ?? 0) +
    (!skipSuccessOnlyOnFail && typeof choice.bonusCredits === 'number' && choice.bonusCredits > 0
      ? Math.round(choice.bonusCredits)
      : 0);

  const nextDebtDeltaCr =
    (snapshot.pendingDebtDeltaCr ?? 0) +
    (typeof choice.debtDelta === 'number' && Number.isFinite(choice.debtDelta) ? Math.round(choice.debtDelta) : 0);

  const nextCreditDeltaCr =
    (snapshot.pendingCreditDeltaCr ?? 0) +
    (typeof choice.creditDelta === 'number' && Number.isFinite(choice.creditDelta) ? Math.round(choice.creditDelta) : 0);

  const nextPendingRespect: Partial<Record<CrewId, number>> = {
    ...(snapshot.pendingRespectDelta ?? {}),
  };
  if (choice.respectDelta) {
    for (const [k, delta] of Object.entries(choice.respectDelta)) {
      const crewKey = k as CrewId;
      if (typeof delta === 'number' && delta !== 0) {
        nextPendingRespect[crewKey] = (nextPendingRespect[crewKey] ?? 0) + delta;
      }
    }
  }

  const nextPendingVice: ('smoke' | 'drink')[] = [
    ...(snapshot.pendingViceActions ?? []),
    ...(choice.viceAction ? [choice.viceAction] : []),
  ];

  const nextPendingGates: { who: RomanceId; gate: 1 | 2 | 3 }[] = [
    ...(snapshot.pendingRomanceGates ?? []),
    ...(choice.romanceGate && !choice.flattery ? [choice.romanceGate] : []),
  ];

  // Wingman heat drift + squad action thruster heat deltas during combat
  workingWingmen = workingWingmen.map((w) => {
    const drift = currentBeat.phase === 'COMBAT' ? 6 : 0;
    const pilotKey =
      w.companionId === 'tig' || w.callsign === 'TIG-09' ? 'teague' : w.companionId;
    const actionHeat = squadHeatByPilot[pilotKey] ?? 0;
    const nextHeat = clamp(w.heatPct + drift + actionHeat, 10, 95);
    const nextStatus =
      w.hullPct <= 0
        ? 'OUT'
        : w.hullPct < 45
          ? 'HURT'
          : nextHeat >= 75
            ? 'HOT'
            : 'OK';
    return { ...w, heatPct: nextHeat, status: nextStatus };
  });

  const nextSnapshot: ActiveSortieSnapshot = {
    ...snapshot,
    phase,
    beatIndex: nextBeatIndex,
    currentBeatId: nextBeatId,
    hull: nextHull,
    heat: outcome.heat,
    stability: stabRes.stability,
    isBraced: outcome.isBraced,
    ammo: legacyAmmo.ammo,
    maxAmmo: legacyAmmo.maxAmmo,
    enemyProgress: outcome.enemyProgress,
    enemiesDown: outcome.enemiesDown,
    thrusterConditionPct: outcome.thrusterConditionPct,
    rollCount,
    pendingFlags: nextFlags,
    choiceHistory: [...snapshot.choiceHistory, choice.id],
    lastResolutionLine,
    lastResolutionSpeaker: choice.resolutionSpeaker,
    lastRollBreakdown,
    lastRollOutcome,
    victory,
    armorSections: nextSections,
    staggeredTurns: stabRes.staggeredTurns,
    weaponRounds: nextRounds,
    weaponRoundsMax: snapshot.weaponRoundsMax,
    weaponCooldowns: nextCooldowns,
    cyclingWeaponIds: nextCyclingIds,
    jettisonedWeaponIds: nextJettisoned,
    pdat: workingPdat,
    dronesIntercepted: workingDronesIntercepted,
    wingmen: workingWingmen,
    wingmanCoverActive: Boolean(choice.grantsWingmanCover),
    priyaSignal: snapshot.priyaSignal,
    combatLog: pushCombatLog(snapshot.combatLog, newLogs),
    critCount,
    recentSquadActionKeys: nextRecentSquadActionKeys,
    pendingBonusCreditsCr: nextBonusCredits,
    pendingDebtDeltaCr: nextDebtDeltaCr,
    pendingCreditDeltaCr: nextCreditDeltaCr,
    pendingRespectDelta: nextPendingRespect,
    pendingViceActions: nextPendingVice,
    pendingRomanceGates: nextPendingGates,
    opticsFlickerActive: nextOpticsFlicker,
  };

  const decision = getCheckpointDecision(ledger.stakesMode, snapshot, nextSnapshot);
  if (decision.shouldSave && decision.label) {
    nextSnapshot.savedAtMs = nowMs;
    nextSnapshot.checkpointLabel = decision.label;
  }

  return {
    snapshot: nextSnapshot,
    shouldPersistCheckpoint: decision.shouldSave,
    checkpointLabel: decision.label,
    permadied: coreDestroyed && ledger.stakesMode === 'IRONMAN',
  };
}
