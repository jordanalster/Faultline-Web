import { useEffect } from 'react';
import { Pause } from 'lucide-react';
import { SPEAKER_META } from '../data/catalog';
import { getSortieScript } from '../data/ops';
import { previewChoiceOdds } from '../engine/actionResolver';
import { buildDryWeaponOptions, getChoiceDisabledReason } from '../engine/combatSim';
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
import type { OddsTier, SpeakerId } from '../types/story';

function oddsBadgeStyle(tier: OddsTier): string {
  if (tier === 'LIKELY') {
    return 'border-[#7DA36B]/80 bg-[#7DA36B]/18 text-[#7DA36B]';
  }
  if (tier === 'RISKY') {
    return 'border-[#D69A3A]/80 bg-[#D69A3A]/18 text-[#D69A3A]';
  }
  return 'border-[#B84537]/80 bg-[#B84537]/20 text-[#E08A7E]';
}

function disabledTagStyle(reason: 'DRY' | 'CYCLING' | 'OFFLINE'): string {
  if (reason === 'CYCLING') {
    return 'border-[#D69A3A]/80 bg-[#D69A3A]/15 text-[#D69A3A]';
  }
  return 'border-[#B84537]/80 bg-[#B84537]/20 text-[#E08A7E]';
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

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [currentBeatId, currentPhase]);

  if (!activeCampaign || !snapshot) return null;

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

  const filteredBeatChoices = beat.choices.filter(
    (c) => !c.onlyChassis || c.onlyChassis.includes(activeCampaign.chassis)
  );
  const allChoices = [...filteredBeatChoices, ...dryWeaponChoices];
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

        {snapshot.lastResolutionLine ? (
          <section
            aria-label="Previous exchange outcome"
            className={`mt-3 rounded-sm border bg-[#1F251C] p-3 ${resolutionMeta.accentBorder}`}
          >
            <p className={`font-stencil text-[11px] font-semibold tracking-[0.1em] ${resolutionMeta.accentText}`}>
              {resolutionMeta.label}
            </p>
            <p className="mt-1 text-xs leading-relaxed text-[#D8D7C8]">
              {fillPlayerPronouns(snapshot.lastResolutionLine, activeCampaign.playerSex, playerName)}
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
                const disabledReason =
                  beat.phase === 'COMBAT'
                    ? getChoiceDisabledReason(
                        choice,
                        activeCampaign.chassis,
                        snapshot,
                        activeCampaign.loadout
                      )
                    : null;
                const isDisabled = disabledReason !== null;

                const showOdds = !isDisabled && beat.phase === 'COMBAT' && choice.risky;
                const odds = showOdds
                  ? previewChoiceOdds(choice, {
                      stats: activeCampaign.stats,
                      chassisId: activeCampaign.chassis,
                      snapshot,
                      loadout: activeCampaign.loadout,
                      extraAmmoRacks: activeCampaign.extraAmmoRacks,
                    })
                  : null;

                return (
                  <button
                    key={choice.id}
                    type="button"
                    disabled={isDisabled}
                    onClick={() => {
                      if (!isDisabled) {
                        chooseOption(choice);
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
                        {choice.actionTag}
                      </span>

                      {disabledReason ? (
                        <span
                          className={`font-stencil shrink-0 rounded-sm border px-2 py-0.5 text-[11px] font-bold tracking-[0.08em] ${disabledTagStyle(disabledReason)}`}
                        >
                          {disabledReason}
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
                      {fillPlayerPronouns(choice.label, activeCampaign.playerSex, playerName)}
                    </p>
                    <p className="mt-0.5 text-xs leading-snug text-[#A2A496]">
                      {fillPlayerPronouns(choice.subtext, activeCampaign.playerSex, playerName)}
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
              ? 'Records this Bay 2 scene and returns to the hangar.'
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
