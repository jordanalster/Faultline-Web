import { PILOT_META, SQUAD_ACTIONS } from '../data/squadActions';
import { hashString } from './actionResolver';
import type {
  CombatPilotId,
  SelectedSquadAction,
  SquadActionDef,
  SquadTag,
} from '../types/debrief';
import type { ActiveSortieSnapshot } from '../types/game';
import type { SortieBeat } from '../types/story';

const EXPLICIT_BEAT_TAGS: Record<string, SquadTag[]> = {
  op1a_b1_approach: ['APPROACH'],
  op1a_b1b_fiber_swarm: ['DRONES'],
  op1a_b2_viaduct_clash: ['DRONES', 'FIRST_CONTACT', 'ARMOR'],
  op1a_b2b_shrapnel_blind: ['PINNED', 'TURRETS'],
  op1a_b2c_downed_rig: ['TURRETS', 'ARMOR', 'HAZARD'],
  op1a_b3_ashhound: ['RIVAL', 'ENEMY_MECH'],
  op1a_b3b_pressure_test: ['RIVAL', 'ENEMY_MECH'],
  op1a_b4_disengage: ['DISENGAGE', 'RIVAL'],
  droz_b1_approach: ['APPROACH', 'ARTILLERY'],
  droz_b2_howitzer: ['ARTILLERY', 'PINNED'],
  droz_b3_contact: ['FIRST_CONTACT', 'DRONES', 'TURRETS', 'ARTILLERY'],
  droz_b4_bunker: ['ARMOR', 'INFANTRY', 'TURRETS'],
  droz_b5_pull: ['ARTILLERY', 'ARMOR', 'DISENGAGE'],
  droz_b6_extract: ['DRONES', 'DISENGAGE'],
  op1b_b1_approach: ['APPROACH', 'TURRETS', 'INFANTRY'],
  op1b_b2_drones: ['DRONES', 'INFANTRY'],
  op1b_b3_turrets_manifest: ['TURRETS', 'OBJECTIVE'],
  op1b_b4_rivet_entry: ['ENEMY_MECH', 'INFANTRY'],
  op1b_b5_rivet_clash: ['ENEMY_MECH', 'INFANTRY', 'FLANK_OPEN'],
  op1b_b5b_counterweight: ['ENEMY_MECH', 'HAZARD'],
  op1b_b6_rivet_resolution: ['AFTERMATH'],
  op1c_b1_descent: ['APPROACH'],
  op1c_b2_culvert_drones: ['DRONES'],
  op1c_b3_pipe_vent: ['HAZARD', 'ENEMY_MECH'],
  op1c_b4_wardens: ['ENEMY_MECH'],
  op1c_b5_sinkhole_split: ['HAZARD', 'ENEMY_MECH'],
  op1c_b6_ridge_silhouette: ['RIVAL'],
  op1c_b7_rourke_clash1: ['RIVAL', 'ENEMY_MECH'],
  op1c_b8_rourke_clash2: ['RIVAL', 'ENEMY_MECH'],
  op1c_b9_rourke_verdict: ['RIVAL', 'ENEMY_MECH'],
  op1c_b10_rourke_warning: ['RIVAL', 'DISENGAGE'],
  op1c_b11_pumphouse: ['DRONES', 'TURRETS', 'OBJECTIVE'],
  op1c_b12_thermal_anomaly: ['HAZARD', 'OBJECTIVE'],
  side1_b1_approach: ['APPROACH', 'ENEMY_MECH'],
  side1_b1b_culvert_run: ['HAZARD'],
  side1_b2_turrets: ['TURRETS'],
  side1_b3_second_walker: ['ENEMY_MECH'],
  side1_b5_siren: ['DISENGAGE', 'TURRETS'],
  side2_b1_cut_approach: ['APPROACH', 'DRONES', 'ARMOR', 'INFANTRY'],
  side2_b2_break_net: ['PINNED', 'ARMOR', 'INFANTRY', 'OBJECTIVE'],
  side2_b3_slag_ditch: ['CIVILIAN', 'INFANTRY', 'OBJECTIVE'],
  side2_b4_crossing_push: ['DISENGAGE', 'AFTERMATH'],
  sato_b1_turret_causeway: ['APPROACH', 'TURRETS', 'ENEMY_MECH'],
  sato_b2_dismount_hatch: ['OBJECTIVE'],
  sato_b3_blockhouse_catwalk: ['INFANTRY'],
  sato_b4_bailiff_standoff: ['INFANTRY', 'PINNED'],
  sato_b5_causeway_exfil: ['ENEMY_MECH', 'TURRETS', 'DISENGAGE'],
};

function detectReactionKind(
  lastChoiceId: string | undefined
): SquadActionDef['reactionTo'] | undefined {
  if (!lastChoiceId) return undefined;
  const id = lastChoiceId.toLowerCase();
  if (id.includes('brace') || id.includes('hold') || id.includes('shield') || id.includes('cover')) {
    return 'shield';
  }
  if (id.includes('flank') || id.includes('thruster') || id.includes('skip') || id.includes('burst')) {
    return 'flank';
  }
  if (id.includes('spare') || id.includes('stealth') || id.includes('quiet') || id.includes('transponder')) {
    return 'spare';
  }
  if (id.includes('primary') || id.includes('fire') || id.includes('melee') || id.includes('close')) {
    return 'hard_fire';
  }
  if (id.includes('retreat') || id.includes('disengage') || id.includes('pull')) {
    return 'retreat';
  }
  if (id.includes('dry')) {
    return 'dry';
  }
  return undefined;
}

export function deriveSituationTags(
  beat: SortieBeat,
  snapshot: ActiveSortieSnapshot
): SquadTag[] {
  const tags: SquadTag[] = [];
  const pushTag = (t: SquadTag) => {
    if (!tags.includes(t)) tags.push(t);
  };

  const explicit = EXPLICIT_BEAT_TAGS[beat.id];
  const pushLiveStateTags = () => {
    if (snapshot.maxHull > 0 && snapshot.hull / snapshot.maxHull < 0.5) {
      pushTag('HEAVY_DAMAGE');
    }
    const hasDryOrLowAmmo =
      Object.entries(snapshot.weaponRoundsMax).some(([wId, max]) => {
        if (max <= 0) return false;
        const cur = snapshot.weaponRounds[wId] ?? max;
        return cur / max <= 0.25;
      });
    if (hasDryOrLowAmmo) {
      pushTag('LOW_AMMO');
    }
    if (snapshot.staggeredTurns > 0) {
      pushTag('PINNED');
    }
  };

  if (explicit) {
    for (const t of explicit) pushTag(t);
    pushLiveStateTags();
    if (tags.length === 0) {
      pushTag('OBJECTIVE');
    }
    return tags;
  }

  const haystack = [
    beat.id,
    beat.title,
    beat.location,
    ...beat.narration,
    ...beat.dialogue.filter((d) => !d.showIfFlag).map((d) => `${d.name} ${d.text}`),
  ]
    .join(' ')
    .toLowerCase();

  if (
    haystack.includes('ashhound') ||
    haystack.includes('rourke') ||
    haystack.includes('rivet-8') ||
    haystack.includes('rival')
  ) {
    pushTag('RIVAL');
  }
  if ((beat.incomingDrones && beat.incomingDrones > 0) || haystack.includes('drone') || haystack.includes('spool')) {
    pushTag('DRONES');
  }
  if (beat.phase === 'POST_SORTIE' || haystack.includes('aftermath') || haystack.includes('wreck')) {
    pushTag('AFTERMATH');
  }
  pushLiveStateTags();
  if (haystack.includes('pinned')) {
    pushTag('PINNED');
  }
  if (haystack.includes('flank') || haystack.includes('blind side')) {
    pushTag('FLANK_OPEN');
  }
  if (haystack.includes('gap') || haystack.includes('crack') || haystack.includes('sleet')) {
    pushTag('HAZARD');
  }
  if (haystack.includes('civilian') || haystack.includes('yard hand')) {
    pushTag('CIVILIAN');
  }
  if (haystack.includes('withdraw') || haystack.includes('disengage') || haystack.includes('pull back')) {
    pushTag('DISENGAGE');
  }
  if (haystack.includes('approach') || beat.index === 1) {
    pushTag('APPROACH');
  }
  if (haystack.includes('crawler') || haystack.includes('salvager') || haystack.includes('burners')) {
    pushTag('FIRST_CONTACT');
  }
  if (tags.length === 0) {
    pushTag('OBJECTIVE');
  }

  return tags;
}

export function getDeployedCombatPilots(snapshot: ActiveSortieSnapshot): CombatPilotId[] {
  const rawList =
    snapshot.deployedCompanionIds && snapshot.deployedCompanionIds.length > 0
      ? snapshot.deployedCompanionIds
      : ['rossi', 'teague'];
  // Strictly exclude non-combat staff (Priya Nair and Doc).
  return rawList.filter((id): id is CombatPilotId => id in PILOT_META);
}

export function generateSquadActions(
  beat: SortieBeat,
  snapshot: ActiveSortieSnapshot
): SelectedSquadAction[] {
  if (beat.phase !== 'COMBAT') return [];

  const pilots = getDeployedCombatPilots(snapshot);
  const tags = deriveSituationTags(beat, snapshot);
  const primaryTag = tags[0];
  const lastChoiceId = snapshot.choiceHistory[snapshot.choiceHistory.length - 1];
  const reactionKind = detectReactionKind(lastChoiceId);
  const allFlags = snapshot.pendingFlags;

  return pilots.map((pilotId, pilotIdx) => {
    const meta = PILOT_META[pilotId];
    const pool = SQUAD_ACTIONS[pilotId];
    const recent = snapshot.recentSquadActionKeys?.[pilotId] ?? [];
    const lastActionId = recent[recent.length - 1];

    // 1. Exclude consecutive repeat strictly, and prefer actions never used in this sortie.
    const notConsecutive = pool.filter((a) => a.id !== lastActionId);
    const unused = notConsecutive.filter((a) => !recent.includes(a.id));
    const eligible = unused.length > 0 ? unused : notConsecutive.length > 0 ? notConsecutive : pool;

    // 2. Prefer tag-matched non-fallback actions, then "_gen_" fallbacks, then unrelated non-fallbacks.
    const nonFallbacks = eligible.filter((a) => !a.id.includes('_gen_'));
    const fallbacks = eligible.filter((a) => a.id.includes('_gen_'));

    const matchingNonFallbacks = nonFallbacks.filter(
      (a) => a.tags.includes(primaryTag) || a.tags.some((t) => tags.includes(t))
    );

    const candidatePool =
      matchingNonFallbacks.length > 0
        ? matchingNonFallbacks
        : fallbacks.length > 0
          ? fallbacks
          : nonFallbacks.length > 0
            ? nonFallbacks
            : eligible;

    // 3. Score candidates by tag specificity, flag hooks, and last-choice reaction.
    const scored = candidatePool.map((action) => {
      let score = 0;
      if (action.tags.includes(primaryTag)) score += 6;
      for (const t of tags) {
        if (action.tags.includes(t)) score += 2;
      }
      if (tags.includes('AFTERMATH') && action.tags.includes('AFTERMATH')) {
        score += 10;
      }
      if (action.flagHook && allFlags[action.flagHook]) {
        score += 5;
      }
      if (reactionKind && action.reactionTo === reactionKind && pilotIdx === 0) {
        score += 4;
      } else if (reactionKind && action.reactionTo === reactionKind) {
        score += 2;
      }
      return { action, score };
    });

    const maxScore = Math.max(...scored.map((s) => s.score));
    const topCandidates = scored.filter((s) => s.score === maxScore).map((s) => s.action);

    // 4. Deterministic hash selection (stable across renders and reloads).
    const seedKey = `${snapshot.contractId}|${beat.id}|${pilotId}|${snapshot.choiceHistory.join(',')}`;
    const chosen = topCandidates[hashString(seedKey) % topCandidates.length] ?? pool[0];

    const chip = snapshot.wingmen.find(
      (w) =>
        w.companionId === pilotId ||
        w.callsign === meta.callsign ||
        (pilotId === 'teague' && w.companionId === 'tig')
    );
    const projectedHeat = (chip?.heatPct ?? 15) + (chosen.heatDelta ?? 0);
    const isHot = projectedHeat >= 75 || chip?.status === 'HOT';

    return {
      pilotId,
      callsign: meta.callsign,
      name: meta.name,
      accent: meta.accent,
      action: chosen,
      isHot,
    };
  });
}
