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
  getEquippedCombatWeaponIds,
  getWeaponCooldownRemaining,
  isAttackChoice,
  isWeaponArmOffline,
  isWeaponDry,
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
import type { WeaponFireMode } from '../types/combat';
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

function fireModeBadge(mode: WeaponFireMode): string {
  if (mode === 'SEMI_AUTO') return 'SEMI';
  if (mode === 'ARTILLERY') return 'ARTY';
  return mode;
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

  const [selectedWeaponId, setSelectedWeaponId] = useState<string | null>(null);

  const effectiveChassis = activeCampaign
    ? getEffectiveChassis(activeCampaign.chassis, activeCampaign.loadout)
    : null;
  const equippedWeaponIds =
    activeCampaign && effectiveChassis
      ? getEquippedCombatWeaponIds(effectiveChassis, activeCampaign.loadout)
      : [];

  const readyWeaponIds =
    activeCampaign && snapshot && effectiveChassis
      ? equippedWeaponIds.filter((wId) => {
          const def = WEAPONS[wId];
          if (!def) return false;
          if (snapshot.jettisonedWeaponIds.includes(wId)) return false;
          if (isWeaponArmOffline(effectiveChassis, snapshot, wId)) return false;
          if (getWeaponCooldownRemaining(snapshot, wId) > 0) return false;
          if (def.ammoClass !== 'NONE' && isWeaponDry(snapshot, wId)) return false;
          return true;
        })
      : [];

  const firstReadyWeaponId = readyWeaponIds[0] ?? null;
  const isSelectedReady = selectedWeaponId !== null && readyWeaponIds.includes(selectedWeaponId);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [currentBeatId, currentPhase]);

  useEffect(() => {
    setSelectedWeaponId(firstReadyWeaponId);
    // Reset to default right-arm/first ready weapon when advancing to a new beat.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentBeatId]);

  useEffect(() => {
    if (!isSelectedReady) {
      setSelectedWeaponId(firstReadyWeaponId);
    }
  }, [isSelectedReady, firstReadyWeaponId]);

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
  const activeWeaponId = isSelectedReady ? selectedWeaponId : firstReadyWeaponId;

  const fallbackNextBeatId = beat.choices[0]?.nextBeatId ?? null;
  const fallbackFinishes = beat.choices[0]?.finishesSortie;
  const dryWeaponChoices = showCombatHud
    ? buildDryWeaponOptions(
        activeCampaign.chassis,
        snapshot,
        fallbackNextBeatId,
        fallbackFinishes,
        activeCampaign.loadout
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

  const directWeaponChoices: ChoiceOption[] = [];
  if (showCombatHud && isDirectCombatActionAllowed(beat, filteredBeatChoices)) {
    const existingChoices = [...filteredBeatChoices, ...dryWeaponChoices];
    const hasDedicatedMelee = existingChoices.some(
      (c) => c.fireKind === 'MELEE' || c.actionTag === 'MELEE' || c.tactic === 'melee'
    );
    const hasDedicatedShoulder = existingChoices.some(
      (c) => c.fireKind === 'SHOULDER' && !c.selectedWeaponId
    );
    let addedMelee = false;

    for (const wId of readyWeaponIds) {
      const def = WEAPONS[wId];
      if (!def) continue;

      if (def.fireMode === 'ORDNANCE' && !hasDedicatedShoulder) {
        directWeaponChoices.push({
          id: `direct_ordnance_${wId}_${snapshot.beatIndex}`,
          actionTag: 'PRIMARY',
          label: `Fire ${def.name}`,
          subtext: `Direct ordnance salvo · ${def.roundsPerUse} ${def.ammoClass === 'ROCKET' ? 'rockets' : 'rounds'}${def.cooldownTurns > 0 ? ` · CD ${def.cooldownTurns}T` : ''}.`,
          risky: true,
          stat: 'gunnery',
          baseProfile: 'aggressive',
          tactic: 'big_gun',
          fireKind: 'SHOULDER',
          selectedWeaponId: wId,
          ammoUses: 1,
          deltas: { heat: 12, enemyProgress: 34, enemiesDown: 1 },
          failDeltas: { hull: -12, stability: -12, heat: 10, enemyProgress: 12 },
          resolutionSpeaker: 'SYSTEM',
          resolutionLines: {
            CRIT: `${def.name} salvo slams dead center through the contact line.`,
            SUCCESS: `${def.name} salvo breaks across the target zone and scatters cover.`,
            PARTIAL: `${def.name} blast rattles the lane and forces contacts back a step.`,
            FAIL: `${def.name} salvo drifts wide in the crosswind as return fire rakes your armor.`,
          },
          nextBeatId: fallbackNextBeatId,
          finishesSortie: fallbackFinishes,
          victoryOnFinish: true,
        });
      } else if (def.fireMode === 'MELEE' && !hasDedicatedMelee && !addedMelee) {
        addedMelee = true;
        directWeaponChoices.push({
          id: `direct_melee_${wId}_${snapshot.beatIndex}`,
          actionTag: 'MELEE',
          label: `Strike with ${def.name}`,
          subtext: `Hydraulic close-quarters strike · Zero ammo${def.cooldownTurns > 0 ? ` · CD ${def.cooldownTurns}T` : ''}.`,
          risky: true,
          stat: 'nerve',
          baseProfile: 'aggressive',
          tactic: 'melee',
          fireKind: 'MELEE',
          selectedWeaponId: wId,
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

            {showCombatHud && equippedWeaponIds.length > 0 ? (
              <section aria-label="Armament selector" className="mt-4 rounded-sm border border-[#343B32] bg-[#151914] p-2.5">
                <div className="mb-1.5 flex items-center justify-between gap-2">
                  <span className="font-stencil text-[11px] font-semibold tracking-[0.14em] text-[#A2A496]">
                    ARMAMENT
                  </span>
                  {activeWeaponId && WEAPONS[activeWeaponId] ? (
                    <span className="tabular-telemetry text-[10px] font-semibold tracking-[0.06em] text-[#D69A3A]">
                      ACTIVE: {WEAPONS[activeWeaponId].name.toUpperCase()}
                    </span>
                  ) : (
                    <span className="tabular-telemetry text-[10px] font-semibold tracking-[0.06em] text-[#E08A7E]">
                      NO WEAPON READY
                    </span>
                  )}
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {equippedWeaponIds.map((wId) => {
                    const def = WEAPONS[wId];
                    if (!def) return null;
                    const jettisoned = snapshot.jettisonedWeaponIds.includes(wId);
                    const offline = isWeaponArmOffline(effectiveChassis, snapshot, wId);
                    const cd = getWeaponCooldownRemaining(snapshot, wId);
                    const dry = def.ammoClass !== 'NONE' && isWeaponDry(snapshot, wId);
                    const isReady = !jettisoned && !offline && cd === 0 && !dry;
                    const isSelected = activeWeaponId === wId && isReady;
                    const maxRounds = snapshot.weaponRoundsMax[wId] ?? def.standardRounds;
                    const currentRounds = snapshot.weaponRounds[wId] ?? 0;

                    return (
                      <button
                        key={wId}
                        type="button"
                        disabled={!isReady}
                        onClick={() => {
                          if (isReady) {
                            setSelectedWeaponId(wId);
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
                          <span className="font-stencil text-[11px] font-semibold tracking-[0.06em]">
                            {def.name}
                          </span>
                          <span className="tabular-telemetry rounded-sm border border-[#4E5B45]/80 bg-[#151914] px-1 py-0.5 text-[9px] font-semibold tracking-[0.06em] text-[#A2A496]">
                            {fireModeBadge(def.fireMode)}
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
                const choiceSelectedWeaponId =
                  beat.phase === 'COMBAT'
                    ? choice.selectedWeaponId
                      ? choice.selectedWeaponId
                      : choice.weaponId
                        ? choice.weaponId
                        : choice.fireKind === 'SHOULDER' || choice.fireKind === 'MELEE'
                          ? undefined
                          : isAttackChoice(choice)
                            ? activeWeaponId ?? undefined
                            : undefined
                    : undefined;

                const disabledReason =
                  beat.phase === 'COMBAT'
                    ? getChoiceDisabledReason(
                        choice,
                        activeCampaign.chassis,
                        snapshot,
                        activeCampaign.loadout,
                        choiceSelectedWeaponId
                      )
                    : null;
                const isDisabled = disabledReason !== null;
                const resolvedWeaponId =
                  beat.phase === 'COMBAT'
                    ? resolveChoiceWeaponId(
                        choice,
                        activeCampaign.chassis,
                        snapshot,
                        activeCampaign.loadout,
                        choiceSelectedWeaponId
                      )
                    : null;
                const cooldownLeft =
                  disabledReason === 'COOLDOWN' && resolvedWeaponId
                    ? getWeaponCooldownRemaining(snapshot, resolvedWeaponId)
                    : 0;

                const showOdds = !isDisabled && beat.phase === 'COMBAT' && choice.risky;
                const odds = showOdds
                  ? previewChoiceOdds(choice, {
                      stats: activeCampaign.stats,
                      chassisId: activeCampaign.chassis,
                      snapshot,
                      loadout: activeCampaign.loadout,
                      extraAmmoRacks: activeCampaign.extraAmmoRacks,
                      selectedWeaponId: choiceSelectedWeaponId,
                    })
                  : null;

                const isRelabeledHold = relabelBraceAsHold && isBraceChoice(choice);
                const badgeText = isRelabeledHold && choice.actionTag === 'BRACE' ? 'HOLD' : choice.actionTag;
                const rawLabel = isRelabeledHold ? softenBraceText(choice.label) : choice.label;
                const rawSubtext = isRelabeledHold ? softenBraceText(choice.subtext) : choice.subtext;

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
                        chooseOption(choiceToRun, choiceSelectedWeaponId);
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
