import { useEffect, useState } from 'react';
import { Pause } from 'lucide-react';
import { SPEAKER_META } from '../data/catalog';
import { getSortieScript } from '../data/ops';
import { WEAPONS } from '../data/weapons';
import { previewChoiceOdds } from '../engine/actionResolver';
import {
  buildDryWeaponOptions,
  canChassisBrace,
  getChoiceDisabledReason,
  getFireModeLabel,
  getMountCooldownRemaining,
  getMountRounds,
  getMountTagLabel,
  getMountedCombatWeapons,
  getReadyNonMeleeMounts,
  isAttackChoice,
  isBeatCloseRange,
  isMountArmOffline,
  isMountDry,
  isMountReady,
  resolveChoiceMountKey,
  resolveChoiceWeaponId,
} from '../engine/combatSim';
import { getEffectiveChassis } from '../engine/loadoutStats';
import { formatCredits } from '../engine/persistence';
import { displayName, fillPlayerPronouns } from '../engine/pronouns';
import { generateSquadActions } from '../engine/squadActionGenerator';
import { getCurrentBeat } from '../engine/storyEngine';
import { useGame } from '../store/gameStore';
import { PauseModal } from '../components/PauseModal';
import { SquadActionsPanel } from '../components/SquadActionsPanel';
import { StoryViewportImage } from '../components/StoryViewportImage';
import { ResumeBanner, SavedFlash } from '../components/ToastBanner';
import { CombatHud } from '../components/hud/CombatHud';
import { OpticsScreenFrame } from '../components/hud/OpticsScreenFrame';
import { WarRoomDebriefScreen } from './WarRoomDebriefScreen';
import type { WeaponDef, WeaponMountKey } from '../types/combat';
import type { ChoiceOption, OddsTier, SortieBeat, SpeakerId } from '../types/story';

function oddsBadgeStyle(tier: OddsTier): string {
  if (tier === 'LIKELY') {
    return 'border-[#7DA36B]/80 bg-[#7DA36B]/18 text-[#7DA36B]';
  }
  if (tier === 'RISKY') {
    return 'border-[#D69A3A]/80 bg-[#D69A3A]/18 text-[#D69A3A]';
  }
  return 'border-[#B84537]/80 bg-[#B84537]/20 text-[#E08A7E]';
}

function disabledTagStyle(reason: 'DRY' | 'CYCLING' | 'OFFLINE' | 'COOLDOWN'): string {
  if (reason === 'CYCLING' || reason === 'COOLDOWN') {
    return 'border-[#D69A3A]/80 bg-[#D69A3A]/15 text-[#D69A3A]';
  }
  return 'border-[#B84537]/80 bg-[#B84537]/20 text-[#E08A7E]';
}

function extractCaliber(weaponName: string): string {
  const match = weaponName.match(/\b\d+mm\b/i);
  return match ? match[0].toLowerCase() : 'shell';
}

function adaptTextForFireMode(text: string, def: WeaponDef): string {
  if (def.fireMode === 'AUTO' || def.fireMode === 'MELEE' || def.fireMode === 'PDAT') {
    return text;
  }
  const modeLabel = getFireModeLabel(def);
  if (modeLabel === 'SINGLE SHOT') {
    return text
      .replace(/\bBursts\b/g, 'Shells')
      .replace(/\bbursts\b/g, 'shells')
      .replace(/\bBurst\b/g, 'Shell')
      .replace(/\bburst\b/g, 'shell')
      .replace(/\bRaking\b/g, 'Firing a shell')
      .replace(/\braking\b/g, 'firing a shell')
      .replace(/\bRakes\b/g, 'Fires a shell')
      .replace(/\brakes\b/g, 'fires a shell')
      .replace(/\bRake\b/g, 'Fire a shell')
      .replace(/\brake\b/g, 'fire a shell');
  }
  if (modeLabel === 'SEMI-AUTO') {
    return text
      .replace(/\bBursts\b/g, 'Aimed shots')
      .replace(/\bbursts\b/g, 'aimed shots')
      .replace(/\bBurst\b/g, 'Aimed shots')
      .replace(/\bburst\b/g, 'aimed shots')
      .replace(/\bRaking\b/g, 'Aimed shots')
      .replace(/\braking\b/g, 'aimed shots')
      .replace(/\bRakes\b/g, 'Aimed shots')
      .replace(/\brakes\b/g, 'aimed shots')
      .replace(/\bRake\b/g, 'Aimed shots')
      .replace(/\brake\b/g, 'aimed shots');
  }
  // ARTILLERY salvo or ROCKETS
  return text
    .replace(/\bBursts\b/g, 'Salvo')
    .replace(/\bbursts\b/g, 'salvo')
    .replace(/\bBurst\b/g, 'Salvo')
    .replace(/\bburst\b/g, 'salvo')
    .replace(/\bRaking\b/g, 'Salvo')
    .replace(/\braking\b/g, 'salvo')
    .replace(/\bRakes\b/g, 'Salvo')
    .replace(/\brakes\b/g, 'salvo')
    .replace(/\bRake\b/g, 'Salvo')
    .replace(/\brake\b/g, 'salvo');
}

function isBraceChoice(choice: ChoiceOption): boolean {
  return choice.actionTag === 'BRACE' || choice.tactic === 'brace';
}

function softenBraceText(text: string): string {
  return text.replace(/\bBracing\b/g, 'Holding').replace(/\bbracing\b/g, 'holding').replace(/\bBrace\b/g, 'Hold').replace(/\bbrace\b/g, 'hold');
}

function isDirectCombatActionAllowed(beat: SortieBeat, choices: ChoiceOption[]): boolean {
  if (!beat.contacts || beat.contacts.length === 0) return false;
  if (beat.imageBadge === 'EXFIL' || /extract|exfil|disengage/i.test(beat.id)) return false;
  if (choices.length === 0) return false;
  if (!choices.some((c) => c.risky)) return false;
  if (!choices.some((c) => isAttackChoice(c))) return false;
  if (choices.some((c) => c.actionTag === 'STEALTH' && Boolean(c.setFlags?.length))) return false;
  if (choices.every((c) => Boolean(c.setFlags?.length || c.outcomeFlags || c.respectDelta))) return false;
  if (choices.some((c) => Boolean(c.setFlags?.length)) && choices.some((c) => Boolean(c.respectDelta))) return false;
  return true;
}

export function SortieStoryScreen() {
  const {
    state,
    activeCampaign,
    chooseOption,
    returnToHangarFromSortie,
    enterWarRoomDebrief,
    completeCrewScene,
    markCodexSeen,
    setPauseOpen,
    setCodexOpen,
  } = useGame();

  const snapshot = state.liveSortie;
  const currentBeatId = snapshot?.currentBeatId;
  const currentPhase = snapshot?.phase;

  const [selectedMountKey, setSelectedMountKey] = useState<WeaponMountKey | null>(null);

  const effectiveChassis = activeCampaign
    ? getEffectiveChassis(activeCampaign.chassis, activeCampaign.loadout)
    : null;
  const mountedWeapons =
    activeCampaign && effectiveChassis
      ? getMountedCombatWeapons(effectiveChassis, activeCampaign.loadout)
      : [];

  const readyMounts =
    activeCampaign && snapshot && effectiveChassis
      ? mountedWeapons.filter((mount) => isMountReady(snapshot, mount))
      : [];

  const firstReadyMountKey = readyMounts[0]?.mountKey ?? null;
  const isSelectedReady =
    selectedMountKey !== null && readyMounts.some((m) => m.mountKey === selectedMountKey);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [currentBeatId, currentPhase]);

  useEffect(() => {
    setSelectedMountKey(firstReadyMountKey);
    // Reset to default right-arm/first ready mount when advancing to a new beat.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentBeatId]);

  useEffect(() => {
    if (!isSelectedReady) {
      setSelectedMountKey(firstReadyMountKey);
    }
  }, [isSelectedReady, firstReadyMountKey]);

  if (!activeCampaign || !snapshot || !effectiveChassis) return null;

  if (snapshot.phase === 'WAR_ROOM') {
    return <WarRoomDebriefScreen />;
  }

  const playerName = displayName(activeCampaign);

  const script = getSortieScript(snapshot.contractId);
  if (!script) return null;

  const isCrewScene = Boolean(script.skipWarRoomDebrief);
  const beat = getCurrentBeat(script, snapshot);
  const isFinished = snapshot.phase === 'FINISHED';
  const showCombatHud = !isCrewScene && !isFinished && beat.phase === 'COMBAT';
  const squadActions = showCombatHud ? generateSquadActions(beat, snapshot) : [];
  const beatLabel = isFinished
    ? isCrewScene
      ? 'SCENE COMPLETE'
      : 'COMPLETE'
    : isCrewScene
      ? `${script.code} ${snapshot.beatIndex + 1}/${snapshot.totalBeats}`
      : `BEAT ${snapshot.beatIndex + 1}/${snapshot.totalBeats}`;

  const resolutionSpeakerKey = (snapshot.lastResolutionSpeaker ?? 'SYSTEM') as SpeakerId;
  const resolutionMeta = SPEAKER_META[resolutionSpeakerKey] ?? SPEAKER_META.SYSTEM;

  const earnedFlags = Object.keys(snapshot.pendingFlags);
  const alreadyCompleted = activeCampaign.completedContractIds.includes(script.contractId);

  const braceAllowed = canChassisBrace(effectiveChassis);
  const activeMountKey = isSelectedReady ? selectedMountKey : firstReadyMountKey;
  const activeMount = activeMountKey
    ? mountedWeapons.find((m) => m.mountKey === activeMountKey) ?? null
    : null;
  const activeWeaponDef = activeMount ? WEAPONS[activeMount.weaponId] : null;
  const beatIsDismounted = Boolean(beat.dismounted);
  const beatIsCloseRange = isBeatCloseRange(beat);

  const fallbackNextBeatId = beat.choices[0]?.nextBeatId ?? null;
  const fallbackFinishes = beat.choices[0]?.finishesSortie;
  const dryWeaponChoices =
    showCombatHud && !beatIsDismounted
      ? buildDryWeaponOptions(
          activeCampaign.chassis,
          snapshot,
          fallbackNextBeatId,
          fallbackFinishes,
          activeCampaign.loadout,
          beatIsCloseRange
        )
      : [];

  const chassisFilteredChoices = beat.choices.filter(
    (c) =>
      !c.onlyChassis ||
      c.onlyChassis.includes(activeCampaign.chassis) ||
      c.onlyChassis.includes(effectiveChassis)
  );

  let relabelBraceAsHold = false;
  let filteredBeatChoices = chassisFilteredChoices;
  if (!braceAllowed) {
    const withoutBrace = chassisFilteredChoices.filter((c) => !isBraceChoice(c));
    if (withoutBrace.length >= 2) {
      filteredBeatChoices = withoutBrace;
    } else if (withoutBrace.length !== chassisFilteredChoices.length) {
      relabelBraceAsHold = true;
    }
  }

  const lastChoiceId = snapshot.choiceHistory[snapshot.choiceHistory.length - 1];
  const lastChoice = lastChoiceId
    ? script.beats.flatMap((b) => b.choices).find((c) => c.id === lastChoiceId)
    : undefined;
  const displayedResolutionLine =
    snapshot.lastResolutionLine && !braceAllowed && lastChoice && isBraceChoice(lastChoice)
      ? softenBraceText(snapshot.lastResolutionLine)
      : snapshot.lastResolutionLine;

  const readyNonMeleeMounts = showCombatHud
    ? getReadyNonMeleeMounts(snapshot, effectiveChassis, activeCampaign.loadout)
    : [];

  const directWeaponChoices: ChoiceOption[] = [];
  if (showCombatHud && !beatIsDismounted && isDirectCombatActionAllowed(beat, filteredBeatChoices)) {
    const existingChoices = [...filteredBeatChoices, ...dryWeaponChoices];
    const hasDedicatedMelee = existingChoices.some(
      (c) => c.fireKind === 'MELEE' || c.actionTag === 'MELEE' || c.tactic === 'melee'
    );
    let addedMelee = false;

    for (const mount of readyMounts) {
      const def = WEAPONS[mount.weaponId];
      if (!def) continue;
      const mountTag = getMountTagLabel(mount.mountKey);

      if (def.fireMode !== 'MELEE' && mount.mountKey !== 'RIGHT_ARM') {
        const isShoulder = mount.mountKey === 'SHOULDER_L' || mount.mountKey === 'SHOULDER_R';
        const fireKind: ChoiceOption['fireKind'] = isShoulder
          ? 'SHOULDER'
          : def.fireMode === 'ARTILLERY'
            ? 'BIG_GUN'
            : 'PRIMARY';
        const cdNote = def.cooldownTurns > 0 ? ` · CD ${def.cooldownTurns}T` : '';
        const unitLabel =
          def.ammoClass === 'ROCKET' ? 'rockets' : def.ammoClass === 'SHELL' ? 'shells' : 'rds';
        const cal = extractCaliber(def.name);

        let subtext: string;
        let resolutionLines: ChoiceOption['resolutionLines'];
        let deltas: ChoiceOption['deltas'];
        let failDeltas: ChoiceOption['failDeltas'];

        if (def.fireMode === 'ORDNANCE') {
          subtext = `Direct rocket salvo · ${def.roundsPerUse} ${unitLabel}${cdNote}.`;
          deltas = { heat: 12, enemyProgress: 34, enemiesDown: 1 };
          failDeltas = { hull: -12, stability: -12, heat: 10, enemyProgress: 12 };
          resolutionLines = {
            CRIT: `${mountTag} ${def.name} salvo slams dead center through the contact line.`,
            SUCCESS: `${mountTag} ${def.name} salvo breaks across the target zone and scatters cover.`,
            PARTIAL: `${mountTag} ${def.name} blast rattles the lane and forces contacts back a step.`,
            FAIL: `${mountTag} ${def.name} salvo drifts wide in the crosswind as return fire rakes your armor.`,
          };
        } else if (def.fireMode === 'ARTILLERY' && def.roundsPerUse === 1) {
          subtext = `Direct single ${cal} shell · 1 shell${cdNote}.`;
          deltas = { heat: 10, stability: -8, enemyProgress: 32, enemiesDown: 1 };
          failDeltas = { hull: -12, stability: -14, heat: 10, enemyProgress: 10 };
          resolutionLines = {
            CRIT: `${mountTag} ${def.name} lands a single ${cal} shell square on target, shattering armor plate.`,
            SUCCESS: `${mountTag} ${def.name} punches a single ${cal} shell through their cover and drops the contact.`,
            PARTIAL: `${mountTag} ${def.name} clips near the target line; the shockwave forces contacts back.`,
            FAIL: `${mountTag} ${def.name} shell sails wide as recoil bucks the frame and return fire hits.`,
          };
        } else if (def.fireMode === 'ARTILLERY') {
          subtext = `Direct artillery salvo · ${def.roundsPerUse} shells${cdNote}.`;
          deltas = { heat: 12, stability: -8, enemyProgress: 36, enemiesDown: 1 };
          failDeltas = { hull: -12, stability: -14, heat: 12, enemyProgress: 12 };
          resolutionLines = {
            CRIT: `${mountTag} ${def.name} drops all ${def.roundsPerUse} shells squarely across the contact pocket.`,
            SUCCESS: `${mountTag} ${def.name} walks a ${def.roundsPerUse}-shell salvo through their firing line.`,
            PARTIAL: `${mountTag} ${def.name} shells tear up ground beside the contacts and stall their push.`,
            FAIL: `${mountTag} ${def.name} salvo scatters long while enemy return fire brackets your rig.`,
          };
        } else if (def.fireMode === 'SEMI_AUTO') {
          subtext = `Semi-auto aimed shots · ${def.roundsPerUse} ${unitLabel}${cdNote}.`;
          deltas = { heat: 6, enemyProgress: 26, enemiesDown: 1 };
          failDeltas = { hull: -10, stability: -10, heat: 6, enemyProgress: 8 };
          resolutionLines = {
            CRIT: `${mountTag} ${def.name} places aimed shots straight into an exposed weak point.`,
            SUCCESS: `${mountTag} ${def.name} cracks steady aimed shots across the lane and pushes them back.`,
            PARTIAL: `${mountTag} ${def.name} aimed shots spark off cover and keep heads down.`,
            FAIL: `${mountTag} ${def.name} shots stray off target as return fire hammers your front plate.`,
          };
        } else {
          subtext = `Full-auto fire · ${def.roundsPerUse} ${unitLabel}${cdNote}.`;
          deltas = { heat: 8, enemyProgress: 26, enemiesDown: 1 };
          failDeltas = { hull: -10, stability: -10, heat: 8, enemyProgress: 8 };
          resolutionLines = {
            CRIT: `${mountTag} ${def.name} full-auto burst tears straight through the contact line.`,
            SUCCESS: `${mountTag} ${def.name} drives a tight full-auto burst into target and clears space.`,
            PARTIAL: `${mountTag} ${def.name} tracers chew across cover and suppress the lane.`,
            FAIL: `${mountTag} ${def.name} burst climbs high as return fire strikes your armor.`,
          };
        }

        directWeaponChoices.push({
          id: `direct_${mount.mountKey}_${def.id}_${snapshot.beatIndex}`,
          actionTag: 'PRIMARY',
          label: `Fire ${def.name} (${mountTag})`,
          subtext,
          risky: true,
          stat: 'gunnery',
          baseProfile: 'aggressive',
          tactic: def.fireMode === 'AUTO' || def.fireMode === 'SEMI_AUTO' ? 'small_arms' : 'big_gun',
          fireKind,
          selectedWeaponId: mount.mountKey,
          ammoUses: 1,
          deltas,
          failDeltas,
          resolutionSpeaker: 'SYSTEM',
          resolutionLines,
          nextBeatId: fallbackNextBeatId,
          finishesSortie: fallbackFinishes,
          victoryOnFinish: true,
        });
      } else if (
        def.fireMode === 'MELEE' &&
        beatIsCloseRange &&
        !hasDedicatedMelee &&
        !addedMelee
      ) {
        addedMelee = true;
        directWeaponChoices.push({
          id: `direct_melee_${mount.mountKey}_${def.id}_${snapshot.beatIndex}`,
          actionTag: 'MELEE',
          label: `Strike with ${def.name}`,
          subtext: `Hydraulic close-quarters strike · Zero ammo${def.cooldownTurns > 0 ? ` · CD ${def.cooldownTurns}T` : ''}.`,
          risky: true,
          stat: 'nerve',
          baseProfile: 'aggressive',
          tactic: 'melee',
          fireKind: 'MELEE',
          selectedWeaponId: mount.mountKey,
          deltas: { hull: -8, stability: -10, heat: 6, enemyProgress: 30, enemiesDown: 1 },
          failDeltas: { hull: -18, stability: -20, heat: 8, enemyProgress: 10 },
          resolutionSpeaker: 'SYSTEM',
          resolutionLines: {
            CRIT: `The ${def.name} punches clean through armor plate—sparks shower the deck.`,
            SUCCESS: `You drive inside their firing arc and land a staggering ${def.name} blow.`,
            PARTIAL: `The ${def.name} clips hard enough to buy space, though recoil rings through your frame.`,
            FAIL: `You lunge short on slick steel and take a heavy grazing hit.`,
          },
          nextBeatId: fallbackNextBeatId,
          finishesSortie: fallbackFinishes,
          victoryOnFinish: true,
        });
      }
    }

    if (readyNonMeleeMounts.length >= 2) {
      const mountListText = readyNonMeleeMounts.map((m) => getMountTagLabel(m.mountKey)).join(' + ');
      directWeaponChoices.push({
        id: `alpha_strike_${snapshot.beatIndex}`,
        actionTag: 'PRIMARY',
        label: 'ALPHA STRIKE — ALL READY WEAPONS',
        subtext: `Fires ${mountListText} together · Heavy heat & recoil spike`,
        risky: true,
        stat: 'gunnery',
        baseProfile: 'aggressive',
        tactic: 'big_gun',
        fireKind: 'PRIMARY',
        alphaStrike: true,
        deltas: { heat: 10, enemyProgress: 34, enemiesDown: 1 },
        failDeltas: { hull: -14, stability: -18, heat: 14, enemyProgress: 14 },
        resolutionSpeaker: 'SYSTEM',
        resolutionLines: {
          CRIT: `Full alpha strike (${mountListText}) hammers the zone in one deafening volley and shreds the contact line.`,
          SUCCESS: `You trip every ready trigger (${mountListText}) at once—the combined volley tears open their cover.`,
          PARTIAL: `The combined volley (${mountListText}) shakes the rig hard on recoil, forcing contacts back a step.`,
          FAIL: `Recoil from ${mountListText} throws your aim wide while heat alarms scream and return fire hits.`,
        },
        nextBeatId: fallbackNextBeatId,
        finishesSortie: fallbackFinishes,
        victoryOnFinish: true,
      });
    }
  }

  const allChoices = [...filteredBeatChoices, ...directWeaponChoices, ...dryWeaponChoices];
  const combinedFlags: Record<string, boolean> = {
    ...activeCampaign.storyFlags,
    ...snapshot.pendingFlags,
  };

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="sticky top-0 z-30 border-b border-[#343B32] bg-[#151914]/95 px-4 py-2 pt-safe">
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="tabular-telemetry shrink-0 text-xs font-semibold text-[#D69A3A]">
                {beatLabel}
              </span>
              <span className="text-[#4E5B45]" aria-hidden="true">
                ·
              </span>
              <span className="font-stencil truncate text-xs tracking-[0.1em] text-[#D8D7C8]">
                {isFinished ? `${script.code} DEBRIEF` : beat.location}
              </span>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <SavedFlash seq={state.savedFlashSeq} label={state.savedFlashLabel} />
            <button
              type="button"
              onClick={() => setPauseOpen(true)}
              className="flex min-h-[44px] items-center gap-1.5 rounded-sm border border-[#4E5B45] bg-[#1F251C] px-3 font-stencil text-xs font-semibold tracking-[0.1em] text-[#D8D7C8] transition-colors hover:border-[#D69A3A]"
            >
              <Pause className="h-3.5 w-3.5" aria-hidden="true" />
              <span>PAUSE</span>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 px-4 pt-3 pb-10 pb-safe">
        <ResumeBanner seq={state.resumeBannerSeq} message={state.resumeBannerLabel} />

        {showCombatHud ? (
          beatIsDismounted ? (
            <>
              <StoryViewportImage
                src={beat.imageSrc}
                fallbackSrc={beat.fallbackImageSrc}
                alt={beat.imageAlt}
                orientation={beat.imageOrientation}
                heightClass={beat.imageOrientation === 'landscape' ? 'h-44 sm:h-52' : 'h-52 sm:h-60'}
                badge="ON FOOT"
              />
              <p className="mt-2 font-stencil text-[10px] font-semibold tracking-[0.14em] text-[#D69A3A]">
                ON FOOT · SIDEARM ONLY
              </p>
              <div className="opacity-30 pointer-events-none" aria-hidden="true">
                <CombatHud
                  chassisId={activeCampaign.chassis}
                  snapshot={snapshot}
                  loadout={activeCampaign.loadout}
                />
              </div>
            </>
          ) : (
            <>
              <OpticsScreenFrame
                beatCode={`${script.code} · B${snapshot.beatIndex + 1}`}
                armorSections={snapshot.armorSections}
                contacts={beat.contacts}
                headLost={snapshot.armorSections.head <= 0 || Boolean(snapshot.opticsFlickerActive)}
              >
                <StoryViewportImage
                  src={beat.imageSrc}
                  fallbackSrc={beat.fallbackImageSrc}
                  alt={beat.imageAlt}
                  orientation={beat.imageOrientation}
                  heightClass={beat.imageOrientation === 'landscape' ? 'h-44 sm:h-52' : 'h-52 sm:h-60'}
                  className="rounded-none border-0"
                />
              </OpticsScreenFrame>

              <CombatHud
                chassisId={activeCampaign.chassis}
                snapshot={snapshot}
                loadout={activeCampaign.loadout}
              />
            </>
          )
        ) : (
          <StoryViewportImage
            src={beat.imageSrc}
            fallbackSrc={beat.fallbackImageSrc}
            alt={beat.imageAlt}
            orientation={beat.imageOrientation}
            badge={isFinished ? (isCrewScene ? 'BAY 2 SCENE' : 'SORTIE COMPLETE') : beat.imageBadge}
          />
        )}

        {displayedResolutionLine ? (
          <section
            aria-label="Previous exchange outcome"
            className={`mt-3 rounded-sm border bg-[#1F251C] p-3 ${resolutionMeta.accentBorder}`}
          >
            <p className={`font-stencil text-[11px] font-semibold tracking-[0.1em] ${resolutionMeta.accentText}`}>
              {resolutionMeta.label}
            </p>
            <p className="mt-1 text-xs leading-relaxed text-[#D8D7C8]">
              {fillPlayerPronouns(displayedResolutionLine, activeCampaign.playerSex, playerName)}
            </p>
            {snapshot.lastRollBreakdown ? (
              <p className="tabular-telemetry mt-1.5 border-t border-[#343B32] pt-1.5 text-[11px] text-[#A2A496]">
                {snapshot.lastRollBreakdown}
              </p>
            ) : null}
          </section>
        ) : null}

        {isFinished ? (
          <section className="mt-4 rounded-sm border border-[#4E5B45] bg-[#151914] p-4">
            <p className="font-stencil text-xs tracking-[0.14em] text-[#7DA36B]">
              {script.code} // {script.title}
            </p>
            <h1 className="font-stencil mt-1 text-2xl font-bold text-[#D8D7C8]">
              {isCrewScene
                ? script.title
                : snapshot.victory
                  ? 'SORTIE COMPLETE'
                  : 'CORE BREACHED'}
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-[#A2A496]">
              {isCrewScene
                ? 'Lights step down to night amber in Bay 2. Your log is updated.'
                : snapshot.victory
                  ? script.completionText?.victory ??
                    (script.contractId === 'OP_1A'
                      ? 'The west viaduct span is clear and Redline has withdrawn back into the sleet. Bay 2 logbook is ready for debrief.'
                      : 'Sortie complete. Bay 2 logbook is ready for debrief.')
                  : script.completionText?.defeat ??
                    (script.contractId === 'OP_1A'
                      ? 'Core armor failed on the viaduct deck. Sortie ended as a defeat; return to Bay 2 for recovery.'
                      : 'Core armor failed. Sortie ended as a defeat; return to Bay 2 for recovery.')}
            </p>

            {isCrewScene ? (
              snapshot.pendingBonusCreditsCr && snapshot.pendingBonusCreditsCr > 0 ? (
                <div className="tabular-telemetry mt-4 rounded-sm border border-[#7DA36B]/60 bg-[#1F251C] px-3 py-2 text-xs">
                  <span className="text-[#A2A496]">CREDITS LOGGED: </span>
                  <span className="font-semibold text-[#7DA36B]">
                    +{formatCredits(snapshot.pendingBonusCreditsCr)}
                  </span>
                </div>
              ) : null
            ) : (
              <div className="tabular-telemetry mt-4 grid grid-cols-3 gap-2 border-t border-[#343B32] pt-3 text-xs">
                <div className="rounded-sm border border-[#343B32] bg-[#1F251C] p-2">
                  <div className="text-[10px] text-[#8C9187]">HULL LEFT</div>
                  <div className="mt-0.5 font-semibold text-[#7DA36B]">
                    {snapshot.hull}/{snapshot.maxHull}
                  </div>
                </div>
                <div className="rounded-sm border border-[#343B32] bg-[#1F251C] p-2">
                  <div className="text-[10px] text-[#8C9187]">INTERCEPTS</div>
                  <div className="mt-0.5 font-semibold text-[#D69A3A]">
                    {snapshot.dronesIntercepted} DRONES
                  </div>
                </div>
                <div className="rounded-sm border border-[#343B32] bg-[#1F251C] p-2">
                  <div className="text-[10px] text-[#8C9187]">PAYOUT</div>
                  <div className="mt-0.5 font-semibold text-[#D8D7C8]">
                    {snapshot.victory && !alreadyCompleted
                      ? formatCredits(script.payoutCredits)
                      : alreadyCompleted
                        ? 'LOGGED'
                        : '0 CR'}
                  </div>
                </div>
              </div>
            )}

            {earnedFlags.length > 0 ? (
              <div className="mt-3 border-t border-[#343B32] pt-3">
                <p className="font-stencil text-[11px] tracking-[0.1em] text-[#A2A496]">
                  FLAGS RECORDED
                </p>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {earnedFlags.map((flag) => (
                    <span
                      key={flag}
                      className="tabular-telemetry rounded-sm border border-[#4E5B45] bg-[#1F251C] px-2 py-0.5 text-[11px] text-[#D8D7C8]"
                    >
                      {flag}
                    </span>
                  ))}
                </div>
              </div>
            ) : null}

            <button
              type="button"
              onClick={isCrewScene ? completeCrewScene : enterWarRoomDebrief}
              className="mt-5 min-h-[50px] w-full rounded-sm border border-[#D69A3A] bg-[#D69A3A] px-4 font-stencil text-base font-bold tracking-[0.12em] text-[#0E110E] transition-opacity hover:opacity-90"
            >
              {isCrewScene ? 'RETURN TO BAY 2' : 'ENTER WAR ROOM DEBRIEF'}
            </button>
          </section>
        ) : (
          <>
            <article className="mt-4 rounded-sm border border-[#343B32] bg-[#151914] p-4">
              <h1 className="font-stencil text-2xl font-bold leading-tight text-[#D8D7C8]">
                {beat.title}
              </h1>

              <div className="mt-2.5 space-y-2.5">
                {beat.narration.map((para, idx) => (
                  <p key={idx} className="text-sm leading-relaxed text-[#D8D7C8]/90">
                    {fillPlayerPronouns(para, activeCampaign.playerSex, playerName)}
                  </p>
                ))}
                {beat.phase === 'PRE_SORTIE_BRIEFING' && snapshot.buzzed ? (
                  <p className="border-l-2 border-[#D69A3A]/70 pl-2.5 text-xs italic text-[#D69A3A]/90">
                    Doc&apos;s pour is still sitting behind your eyes.
                  </p>
                ) : null}
              </div>

              {beat.dialogue.length > 0 ? (
                <div className="mt-4 space-y-2.5 border-t border-[#343B32] pt-3.5">
                  {beat.dialogue.map((line, idx) => {
                    if (line.showIfFlag && !combinedFlags[line.showIfFlag]) {
                      return null;
                    }
                    const meta = SPEAKER_META[line.speaker] ?? SPEAKER_META.SYSTEM;
                    const sexLine = activeCampaign.playerSex
                      ? line.sexText?.[activeCampaign.playerSex]
                      : undefined;
                    const flagMatch = line.flagText?.find((f) => Boolean(combinedFlags[f.flag]));
                    const resolvedText = fillPlayerPronouns(
                      sexLine ??
                        flagMatch?.text ??
                        line.motivationText?.[activeCampaign.motivation] ??
                        line.originText?.[activeCampaign.origin] ??
                        line.text,
                      activeCampaign.playerSex,
                      playerName
                    );
                    return (
                      <div
                        key={`${line.speaker}-${idx}`}
                        className={`rounded-sm border bg-[#1F251C] p-3 ${meta.accentBorder}`}
                      >
                        <div className="flex flex-wrap items-baseline justify-between gap-2">
                          <span className={`font-stencil text-xs font-bold tracking-[0.1em] ${meta.accentText}`}>
                            {line.name}
                          </span>
                          {line.callsign ? (
                            <span className="tabular-telemetry text-[10px] text-[#8C9187]">
                              {line.callsign}
                            </span>
                          ) : null}
                        </div>
                        <p className="mt-1 text-xs leading-relaxed text-[#D8D7C8]">
                          {resolvedText}
                        </p>
                      </div>
                    );
                  })}
                </div>
              ) : null}
            </article>

            {showCombatHud && mountedWeapons.length > 0 ? (
              <div
                className={beatIsDismounted ? 'mt-3 opacity-30 pointer-events-none' : 'mt-4'}
                aria-hidden={beatIsDismounted ? 'true' : undefined}
              >
                {beatIsDismounted ? (
                  <p className="mb-1 font-stencil text-[10px] font-semibold tracking-[0.14em] text-[#D69A3A]">
                    ON FOOT · SIDEARM ONLY
                  </p>
                ) : null}
                <section aria-label="Armament selector" className="rounded-sm border border-[#343B32] bg-[#151914] p-2.5">
                <div className="mb-1.5 flex items-center justify-between gap-2">
                  <span className="font-stencil text-[11px] font-semibold tracking-[0.14em] text-[#A2A496]">
                    ARMAMENT
                  </span>
                  {activeMount && activeWeaponDef ? (
                    <span className="tabular-telemetry text-[10px] font-semibold tracking-[0.06em] text-[#D69A3A]">
                      ACTIVE: {getMountTagLabel(activeMount.mountKey)} {activeWeaponDef.name.toUpperCase()}
                    </span>
                  ) : (
                    <span className="tabular-telemetry text-[10px] font-semibold tracking-[0.06em] text-[#E08A7E]">
                      NO WEAPON READY
                    </span>
                  )}
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {mountedWeapons.map((mount) => {
                    const def = WEAPONS[mount.weaponId];
                    if (!def) return null;
                    const mountTag = getMountTagLabel(mount.mountKey);
                    const jettisoned = snapshot.jettisonedWeaponIds.includes(mount.weaponId);
                    const offline = isMountArmOffline(snapshot, mount.mountKey);
                    const cd = getMountCooldownRemaining(snapshot, mount.mountKey);
                    const dry =
                      def.ammoClass !== 'NONE' &&
                      isMountDry(snapshot, mount.mountKey, mount.weaponId);
                    const isReady = !jettisoned && !offline && cd === 0 && !dry;
                    const isSelected = activeMountKey === mount.mountKey && isReady;
                    const { current: currentRounds, max: maxRounds } = getMountRounds(
                      snapshot,
                      mount.mountKey,
                      mount.weaponId
                    );

                    return (
                      <button
                        key={mount.mountKey}
                        type="button"
                        disabled={!isReady}
                        onClick={() => {
                          if (isReady) {
                            setSelectedMountKey(mount.mountKey);
                          }
                        }}
                        className={`flex min-h-[40px] flex-col justify-center rounded-sm border px-2.5 py-1.5 text-left transition-colors ${
                          !isReady
                            ? 'cursor-not-allowed border-[#343B32] bg-[#10130F] opacity-55'
                            : isSelected
                              ? 'border-[#D69A3A] bg-[#2D3628] text-[#D8D7C8]'
                              : 'border-[#4E5B45] bg-[#1F251C] text-[#D8D7C8]/85 hover:border-[#D69A3A]/70'
                        }`}
                      >
                        <div className="flex items-center gap-1.5">
                          <span className="tabular-telemetry rounded-sm border border-[#4E5B45]/80 bg-[#0E110E] px-1 py-0.5 text-[9px] font-semibold tracking-[0.06em] text-[#D69A3A]">
                            {mountTag}
                          </span>
                          <span className="font-stencil text-[11px] font-semibold tracking-[0.06em]">
                            {def.name}
                          </span>
                          <span className="tabular-telemetry rounded-sm border border-[#4E5B45]/80 bg-[#151914] px-1 py-0.5 text-[9px] font-semibold tracking-[0.06em] text-[#A2A496]">
                            {getFireModeLabel(def)}
                          </span>
                        </div>
                        <div className="tabular-telemetry mt-0.5 flex items-center gap-2 text-[10px]">
                          <span className="text-[#A2A496]">
                            {def.ammoClass === 'NONE'
                              ? 'HYDRAULIC'
                              : `${currentRounds}/${maxRounds}`}
                          </span>
                          {jettisoned ? (
                            <span className="font-semibold text-[#E08A7E]">JETTISONED</span>
                          ) : offline ? (
                            <span className="font-semibold text-[#E08A7E]">OFFLINE</span>
                          ) : cd > 0 ? (
                            <span className="font-semibold text-[#D69A3A]">CD: {cd}T</span>
                          ) : dry ? (
                            <span className="font-semibold text-[#E08A7E]">DRY</span>
                          ) : isSelected ? (
                            <span className="font-semibold text-[#7DA36B]">READY</span>
                          ) : null}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </section>
              </div>
            ) : null}

            <section aria-label="Tactical choices" className="mt-4 space-y-2.5">
              <div className="flex items-center justify-between">
                <h2 className="font-stencil text-xs font-semibold tracking-[0.14em] text-[#A2A496]">
                  {beat.phase === 'PRE_SORTIE_BRIEFING' ? 'RESPONSE' : 'COMMAND ACTION'}
                </h2>
                {dryWeaponChoices.length > 0 ? (
                  <span className="font-mono text-[10px] font-semibold tracking-[0.06em] text-[#E08A7E]">
                    DRY OPTIONS ACTIVE
                  </span>
                ) : null}
              </div>

              {allChoices.map((choice) => {
                const choiceSelectedKey =
                  beat.phase === 'COMBAT' && !beatIsDismounted && !choice.alphaStrike
                    ? choice.selectedWeaponId
                      ? choice.selectedWeaponId
                      : choice.weaponId
                        ? choice.weaponId
                        : choice.fireKind === 'SHOULDER' || choice.fireKind === 'MELEE'
                          ? undefined
                          : isAttackChoice(choice)
                            ? activeMountKey ?? undefined
                            : undefined
                    : undefined;

                const disabledReason =
                  beat.phase === 'COMBAT' && !beatIsDismounted
                    ? getChoiceDisabledReason(
                        choice,
                        effectiveChassis,
                        snapshot,
                        activeCampaign.loadout,
                        choiceSelectedKey
                      )
                    : null;
                const isDisabled = disabledReason !== null;
                const resolvedMountKey =
                  beat.phase === 'COMBAT' && !beatIsDismounted && !choice.alphaStrike
                    ? resolveChoiceMountKey(
                        choice,
                        effectiveChassis,
                        snapshot,
                        activeCampaign.loadout,
                        choiceSelectedKey
                      )
                    : null;
                const resolvedWeaponId =
                  beat.phase === 'COMBAT' && !beatIsDismounted && !choice.alphaStrike
                    ? resolveChoiceWeaponId(
                        choice,
                        effectiveChassis,
                        snapshot,
                        activeCampaign.loadout,
                        choiceSelectedKey
                      )
                    : null;
                const resolvedWeaponDef = resolvedWeaponId ? WEAPONS[resolvedWeaponId] : undefined;
                const cooldownLeft =
                  disabledReason === 'COOLDOWN' && resolvedMountKey
                    ? getMountCooldownRemaining(snapshot, resolvedMountKey)
                    : 0;

                const showOdds = !isDisabled && beat.phase === 'COMBAT' && choice.risky;
                const odds = showOdds
                  ? previewChoiceOdds(choice, {
                      stats: activeCampaign.stats,
                      chassisId: effectiveChassis,
                      snapshot,
                      loadout: activeCampaign.loadout,
                      extraAmmoRacks: activeCampaign.extraAmmoRacks,
                      selectedWeaponId: choiceSelectedKey,
                      dismounted: beatIsDismounted,
                    })
                  : null;

                const isRelabeledHold = relabelBraceAsHold && isBraceChoice(choice);
                const badgeText = isRelabeledHold && choice.actionTag === 'BRACE' ? 'HOLD' : choice.actionTag;
                let rawLabel = isRelabeledHold ? softenBraceText(choice.label) : choice.label;
                let rawSubtext = isRelabeledHold ? softenBraceText(choice.subtext) : choice.subtext;

                if (
                  beat.phase === 'COMBAT' &&
                  !beatIsDismounted &&
                  !choice.alphaStrike &&
                  isAttackChoice(choice) &&
                  resolvedWeaponDef
                ) {
                  rawLabel = adaptTextForFireMode(rawLabel, resolvedWeaponDef);
                  rawSubtext = adaptTextForFireMode(rawSubtext, resolvedWeaponDef);
                  if (resolvedMountKey) {
                    const weaponTag = `${getMountTagLabel(resolvedMountKey)} ${resolvedWeaponDef.name} · ${getFireModeLabel(resolvedWeaponDef)}`;
                    rawSubtext = `${weaponTag} — ${rawSubtext}`;
                  }
                }

                const choiceToRun: ChoiceOption = isRelabeledHold
                  ? {
                      ...choice,
                      resolutionLines: {
                        CRIT: softenBraceText(choice.resolutionLines.CRIT),
                        SUCCESS: softenBraceText(choice.resolutionLines.SUCCESS),
                        PARTIAL: softenBraceText(choice.resolutionLines.PARTIAL),
                        FAIL: softenBraceText(choice.resolutionLines.FAIL),
                      },
                      nonRiskyResolutionLine:
                        choice.nonRiskyResolutionLine !== undefined
                          ? softenBraceText(choice.nonRiskyResolutionLine)
                          : undefined,
                    }
                  : choice;

                return (
                  <button
                    key={choice.id}
                    type="button"
                    disabled={isDisabled}
                    onClick={() => {
                      if (!isDisabled) {
                        chooseOption(choiceToRun, choiceSelectedKey);
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }
                    }}
                    className={`min-h-[60px] w-full rounded-sm border p-3.5 text-left transition-colors ${
                      isDisabled
                        ? 'cursor-not-allowed border-[#343B32] bg-[#151914] opacity-65'
                        : 'border-[#4E5B45] bg-[#2D3628] hover:border-[#D69A3A] hover:bg-[#354030] active:bg-[#242C20]'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-stencil text-[11px] font-semibold tracking-[0.12em] text-[#A2A496]">
                        {badgeText}
                      </span>

                      {disabledReason ? (
                        <span
                          className={`font-stencil shrink-0 rounded-sm border px-2 py-0.5 text-[11px] font-bold tracking-[0.08em] ${disabledTagStyle(disabledReason)}`}
                        >
                          {disabledReason === 'COOLDOWN' && cooldownLeft > 0
                            ? `CD: ${cooldownLeft}T`
                            : disabledReason}
                        </span>
                      ) : odds ? (
                        <div className="flex items-center gap-2">
                          <span className="text-[11px] text-[#A2A496]">
                            {odds.reason}
                          </span>
                          <span
                            className={`font-stencil shrink-0 rounded-sm border px-2 py-0.5 text-[11px] font-bold tracking-[0.08em] ${oddsBadgeStyle(odds.tier)}`}
                          >
                            {odds.tier}
                          </span>
                        </div>
                      ) : null}
                    </div>

                    <p className="mt-1.5 text-sm font-semibold leading-snug text-[#D8D7C8]">
                      {fillPlayerPronouns(rawLabel, activeCampaign.playerSex, playerName)}
                    </p>
                    <p className="mt-0.5 text-xs leading-snug text-[#A2A496]">
                      {fillPlayerPronouns(rawSubtext, activeCampaign.playerSex, playerName)}
                    </p>
                  </button>
                );
              })}
            </section>

            {showCombatHud ? <SquadActionsPanel actions={squadActions} /> : null}
          </>
        )}
      </main>

      <PauseModal
        isOpen={state.pauseOpen}
        codexOpen={state.codexOpen}
        campaign={activeCampaign}
        beatLabel={beatLabel}
        onClose={() => setPauseOpen(false)}
        onOpenCodex={() => setCodexOpen(true)}
        onCloseCodex={() => setCodexOpen(false)}
        onOpenCodexEntry={markCodexSeen}
        returnLabel={isFinished ? (isCrewScene ? 'RETURN TO BAY 2' : 'GO TO WAR ROOM') : undefined}
        returnNote={
          isFinished
            ? isCrewScene
              ? 'Records this Bay 2 scene and returns to the Bay.'
              : 'Opens the Bay 2 War Room debrief to settle payout, repairs, refill, and points.'
            : undefined
        }
        onReturnToHangar={() => {
          if (isFinished) {
            setPauseOpen(false);
            if (isCrewScene) {
              completeCrewScene();
            } else {
              enterWarRoomDebrief();
            }
          } else {
            returnToHangarFromSortie('ABANDON');
          }
        }}
      />
    </div>
  );
}
