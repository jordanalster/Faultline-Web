import { CHASSIS } from '../data/catalog';
import { PARTS } from '../data/parts';
import { WEAPONS } from '../data/weapons';
import type { ActiveSortieSnapshot, ChassisId, PilotStats } from '../types/game';
import type { LoadoutConfig } from '../types/hangar';
import type { ChoiceOption, OddsPreview, OddsTier, RollOutcomeTier, RollResult } from '../types/story';
import { getReadyNonMeleeMounts, resolveChoiceWeaponId } from './combatSim';
import { deriveMechStats, getEffectiveChassis } from './loadoutStats';

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

export function hashString(input: string): number {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

export function createSortieSeed(contractId: string): number {
  const mixed = (Date.now() ^ hashString(contractId)) >>> 0;
  return mixed || 1337;
}

/** Deterministic mulberry32-derived step returning integer in [1, 100]. */
export function deterministicRoll100(rngSeed: number, rollCount: number): number {
  let state = (rngSeed + Math.imul(rollCount, 7919)) >>> 0;
  state = (state + 0x6d2b79f5) >>> 0;
  let t = state;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  const unit = ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  return Math.floor(unit * 100) + 1;
}

function getTier(chancePct: number): OddsTier {
  if (chancePct >= 70) return 'LIKELY';
  if (chancePct >= 40) return 'RISKY';
  return 'LONG SHOT';
}

function formatShortReason(helpedTags: string[], hurtTags: string[]): string {
  const chosen: string[] = [];
  if (hurtTags.length > 0 && helpedTags.length > 0) {
    chosen.push(hurtTags[0], helpedTags[0]);
  } else if (hurtTags.length > 0) {
    chosen.push(hurtTags[0]);
    if (hurtTags[1]) chosen.push(hurtTags[1]);
  } else if (helpedTags.length > 0) {
    chosen.push(helpedTags[0]);
    if (helpedTags[1]) chosen.push(helpedTags[1]);
  }
  const combined = chosen.join(', ');
  if (combined.length <= 30) {
    return combined || 'contested ground';
  }
  return chosen[0].slice(0, 30);
}

export interface OddsContext {
  stats: PilotStats;
  chassisId: ChassisId;
  snapshot: ActiveSortieSnapshot;
  loadout?: LoadoutConfig;
  extraAmmoRacks?: Record<string, number>;
  selectedWeaponId?: string;
  dismounted?: boolean;
}

export function previewChoiceOdds(choice: ChoiceOption, ctx: OddsContext): OddsPreview {
  const { stats, chassisId, snapshot, loadout, extraAmmoRacks = {}, selectedWeaponId } = ctx;
  const effectiveChassis = loadout ? getEffectiveChassis(chassisId, loadout) : chassisId;
  const chassis = CHASSIS[effectiveChassis];

  const baseMap = {
    disciplined: 56,
    standard: 50,
    aggressive: 44,
  };
  let chance = baseMap[choice.baseProfile ?? 'standard'];

  const helpedTags: string[] = [];
  const hurtTags: string[] = [];

  if (choice.stat) {
    const statValue =
      choice.stat === 'nerve' && snapshot.buzzed
        ? Math.max(1, stats.nerve - 1)
        : stats[choice.stat];
    const pilotMod = clamp((statValue - 5) * 2, -6, 30);
    chance += pilotMod;

    if (pilotMod >= 2) {
      const tagMap = {
        gunnery: 'sharp gunnery',
        reflexes: 'sharp reflexes',
        thermalDiscipline: 'cool discipline',
        nerve: 'steady nerve',
      };
      helpedTags.push(tagMap[choice.stat]);
    } else if (pilotMod <= -2) {
      const weakTagMap = {
        gunnery: 'unsteady aim',
        reflexes: 'slow hands',
        thermalDiscipline: 'poor venting',
        nerve: 'rattled pulse',
      };
      hurtTags.push(weakTagMap[choice.stat]);
    }
  }

  if (ctx.dismounted) {
    const chancePct = clamp(Math.round(chance), 15, 92);
    const tier = getTier(chancePct);
    const reason = formatShortReason(helpedTags, hurtTags);
    return {
      tier,
      reason,
      chancePct,
      helpedTags,
      hurtTags,
    };
  }

  // Chassis handling modifiers
  if (
    chassis.canSkipHop &&
    (choice.tactic === 'dodge' || choice.tactic === 'flank' || choice.tactic === 'skip_hop')
  ) {
    chance += 8;
    helpedTags.push('nimble scout');
  }

  if (chassis.heavyMovePenalty && choice.tactic === 'big_gun' && choice.requiresMovement) {
    chance -= 6;
    hurtTags.push('quad recoil');
  }

  if (chassis.requiresBraceForHeavy && choice.tactic === 'big_gun' && !snapshot.isBraced) {
    chance -= 18;
    hurtTags.push('unbraced frame');
  }

  if (chassis.smallArmsBonus > 0 && choice.tactic === 'small_arms') {
    chance += chassis.smallArmsBonus;
    helpedTags.push('steady frame');
  }

  // Installed part modifiers (Prompt 03)
  if (loadout) {
    const derived = deriveMechStats(loadout, extraAmmoRacks, chassisId);
    const isFireAction =
      choice.tactic === 'big_gun' ||
      choice.tactic === 'small_arms' ||
      choice.fireKind === 'PRIMARY' ||
      choice.fireKind === 'BIG_GUN' ||
      choice.fireKind === 'SHOULDER';
    const isMeleeAction = choice.tactic === 'melee' || choice.fireKind === 'MELEE';
    const isMoveAction =
      choice.tactic === 'dodge' ||
      choice.tactic === 'flank' ||
      choice.tactic === 'skip_hop' ||
      Boolean(choice.requiresMovement) ||
      Boolean(choice.usesThrusterBurst);

    const headPart = PARTS[loadout.headId];
    const sensorRating = headPart?.bonuses.sensorRating ?? 0;
    if (sensorRating > 1 && isFireAction) {
      chance += (sensorRating - 1) * 2;
      helpedTags.push('sharp optics');
    }

    if (
      (loadout.armsId === 'arm_damp_gun' || loadout.armsId === 'arm_hvy_loader') &&
      (isFireAction || isMeleeAction)
    ) {
      chance += 3;
      helpedTags.push(loadout.armsId === 'arm_damp_gun' ? 'damped arms' : 'heavy arms');
    }

    if (
      choice.stat === 'thermalDiscipline' &&
      (loadout.generatorId === 'gen_torque_ht' || loadout.generatorId === 'gen_cryo_baffle')
    ) {
      chance += 3;
      helpedTags.push('strong cooling');
    }

    if (
      derived.extraRackTons > 0 &&
      (choice.tactic === 'dodge' || choice.tactic === 'flank' || choice.tactic === 'skip_hop')
    ) {
      chance -= Math.round(derived.extraRackTons * 2);
      hurtTags.push('heavy ammo load');
    }

    if (derived.overweightTons > 0 && isMoveAction) {
      chance -= Math.round(derived.overweightTons * 2);
      hurtTags.push('overweight');
    }
  }

  // Situational modifiers
  const heatRatio = snapshot.heatCap > 0 ? snapshot.heat / snapshot.heatCap : 0;
  if (heatRatio >= 0.9) {
    chance -= 20;
    hurtTags.push('overheated rig');
  } else if (heatRatio >= 0.75) {
    chance -= 12;
    hurtTags.push('hot rig');
  }

  const stabilityRatio = snapshot.maxStability > 0 ? snapshot.stability / snapshot.maxStability : 1;
  if (stabilityRatio < 0.35) {
    chance -= 10;
    hurtTags.push('shaky footing');
  }

  if (choice.usesThrusterBurst) {
    if (choice.tactic === 'dodge' || choice.tactic === 'flank' || choice.tactic === 'skip_hop') {
      chance += 10;
      helpedTags.push('thruster surge');
    } else if (choice.tactic === 'big_gun' || choice.tactic === 'small_arms') {
      chance -= 8;
      hurtTags.push('burst vibration');
    }
  }

  if (snapshot.thrusterConditionPct < 50 && choice.usesThrusterBurst) {
    chance -= 8;
    hurtTags.push('worn thrusters');
  }

  // Schema v2 combat telemetry modifiers
  if (snapshot.staggeredTurns > 0) {
    chance -= 20;
    hurtTags.push('staggered');
  }

  if (snapshot.armorSections.head <= 0) {
    chance -= 14;
    hurtTags.push('backup cams');
  }

  if (snapshot.armorSections.legs < 30) {
    chance -= 10;
    hurtTags.push('damaged legs');
  }

  if (snapshot.wingmanCoverActive) {
    chance += 6;
    helpedTags.push('wingman cover');
  }

  const isDroneOrAmbush = choice.damageProfile === 'drone' || choice.damageProfile === 'ambush';
  if (snapshot.priyaSignal >= 70 && isDroneOrAmbush) {
    chance += 6;
    helpedTags.push('Priya spotted drones');
  } else if (snapshot.priyaSignal < 30) {
    chance -= 8;
    hurtTags.push('weak signal');
  }

  if (choice.alphaStrike) {
    const readyCount = getReadyNonMeleeMounts(snapshot, effectiveChassis, loadout).length;
    const alphaBonus = Math.min(9, Math.max(0, readyCount - 1) * 3);
    if (alphaBonus > 0) {
      chance += alphaBonus;
      helpedTags.push('alpha strike');
    }
  } else {
    const activeWeaponId = resolveChoiceWeaponId(
      choice,
      effectiveChassis,
      snapshot,
      loadout,
      selectedWeaponId
    );
    const activeWeapon = activeWeaponId ? WEAPONS[activeWeaponId] : undefined;
    const isAttack =
      choice.fireKind === 'PRIMARY' ||
      choice.fireKind === 'BIG_GUN' ||
      choice.fireKind === 'SHOULDER' ||
      choice.fireKind === 'MELEE' ||
      choice.actionTag === 'PRIMARY' ||
      choice.actionTag === 'MELEE';
    if (activeWeapon && isAttack) {
      if (activeWeapon.fireMode === 'AUTO' && isDroneOrAmbush) {
        chance += 4;
        helpedTags.push('auto track');
      } else if (activeWeapon.fireMode === 'SEMI_AUTO') {
        chance += 5;
        helpedTags.push('semi-auto precision');
      } else if (activeWeapon.fireMode === 'ARTILLERY') {
        if (effectiveChassis === 'HEAVY_BIPED') {
          if (snapshot.isBraced) {
            chance += 6;
            helpedTags.push('braced artillery');
          } else {
            chance -= 14;
            hurtTags.push('unbraced artillery');
          }
        } else if (effectiveChassis === 'HEAVY_QUAD') {
          chance += 2;
          helpedTags.push('quad stance');
        }
      } else if (activeWeapon.fireMode === 'ORDNANCE') {
        chance += 4;
        helpedTags.push('ordnance salvo');
      } else if (activeWeapon.fireMode === 'MELEE') {
        chance += 4;
        helpedTags.push('hydraulic spike');
      }
    }
  }

  const chancePct = clamp(Math.round(chance), 15, 92);
  const tier = getTier(chancePct);
  const reason = formatShortReason(helpedTags, hurtTags);

  return {
    tier,
    reason,
    chancePct,
    helpedTags,
    hurtTags,
  };
}

export function resolveChoiceRoll(choice: ChoiceOption, ctx: OddsContext): RollResult {
  const preview = previewChoiceOdds(choice, ctx);
  const rolled = deterministicRoll100(ctx.snapshot.rngSeed, ctx.snapshot.rollCount);
  const critThreshold = clamp(Math.round(preview.chancePct * 0.2), 5, 18);
  const partialThreshold = Math.min(96, preview.chancePct + 22);

  let tier: RollOutcomeTier;
  if (rolled <= critThreshold) {
    tier = 'CRIT';
  } else if (rolled <= preview.chancePct) {
    tier = 'SUCCESS';
  } else if (rolled <= partialThreshold) {
    tier = 'PARTIAL';
  } else {
    tier = 'FAIL';
  }

  const parts: string[] = [];
  if (preview.helpedTags.length > 0) {
    parts.push(`Helped: ${preview.helpedTags[0]}`);
  }
  if (preview.hurtTags.length > 0) {
    parts.push(`Hurt: ${preview.hurtTags[0]}`);
  }

  const suffix = parts.length > 0 ? ` — ${parts.join(' · ')}` : '';
  const breakdown = `${tier}${suffix}`;

  return {
    tier,
    rolled,
    chancePct: preview.chancePct,
    breakdown,
    nextSeed: ctx.snapshot.rngSeed,
    nextRollCount: ctx.snapshot.rollCount + 1,
    helpedTags: preview.helpedTags,
    hurtTags: preview.hurtTags,
  };
}
