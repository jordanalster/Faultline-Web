import { useState } from 'react';
import { ChevronLeft, ChevronRight, Lock, MessageSquare } from 'lucide-react';
import { ACTIVE_CREW_ORDER, CREW_DEFS, LOCKED_CREW_DEFS } from '../../data/crew';
import {
  crewIdToRomanceKey,
  getAttitudeLabel,
  getAttitudeScore,
  getAvailableCrewTalks,
  getRelationshipLabel,
  isPartnerLost,
} from '../../engine/crewRelations';
import { displayName, fillPlayerPronouns } from '../../engine/pronouns';
import { CrewPortrait } from '../../components/CrewPortrait';
import type {
  AttitudeLabel,
  CrewId,
  CrewMemberDef,
  CrewTalk,
  CrewTalkChoice,
  RelationshipLabel,
} from '../../types/crew';
import type { CampaignLedger } from '../../types/game';

interface CrewRosterProps {
  campaign: CampaignLedger;
  onSelectTalkChoice: (talk: CrewTalk, choice: CrewTalkChoice) => void;
}

function attitudeBadgeClass(label: AttitudeLabel): string {
  switch (label) {
    case 'TRUSTED':
      return 'border-[#7DA36B]/80 bg-[#7DA36B]/18 text-[#7DA36B]';
    case 'WARM':
      return 'border-[#7DA36B]/55 bg-[#7DA36B]/10 text-[#9AB88B]';
    case 'STEADY':
      return 'border-[#4E5B45] bg-[#1F251C] text-[#D8D7C8]';
    case 'WARY':
      return 'border-[#D69A3A]/70 bg-[#D69A3A]/15 text-[#D69A3A]';
    case 'COLD':
      return 'border-[#B84537]/75 bg-[#B84537]/18 text-[#E08A7E]';
  }
}

function relationshipBadgeClass(label: RelationshipLabel): string {
  switch (label) {
    case 'TOGETHER':
      return 'border-[#D69A3A]/85 bg-[#D69A3A]/18 text-[#D69A3A]';
    case 'CLOSE':
      return 'border-[#7DA36B]/80 bg-[#7DA36B]/15 text-[#7DA36B]';
    case 'SOMETHING UNSPOKEN':
      return 'border-[#D69A3A]/55 bg-[#1F251C] text-[#E6B86C]';
    case 'LOST':
      return 'border-[#B84537]/80 bg-[#B84537]/20 text-[#E08A7E]';
    default:
      return 'border-[#343B32] bg-[#0E110E] text-[#A2A496]';
  }
}

function accentTextClass(accent: CrewMemberDef['accent']): string {
  if (accent === 'amber') return 'text-[#D69A3A]';
  if (accent === 'green') return 'text-[#7DA36B]';
  return 'text-[#C4825F]';
}

export function CrewRoster({ campaign, onSelectTalkChoice }: CrewRosterProps) {
  const [selectedCrewId, setSelectedCrewId] = useState<CrewId | null>(null);
  const [activeTalkId, setActiveTalkId] = useState<string | null>(null);
  const playerName = displayName(campaign);
  const visibleActiveCrew: CrewId[] = [...ACTIVE_CREW_ORDER];
  if (campaign.storyFlags.recruited_droz) visibleActiveCrew.push('droz');
  if (campaign.storyFlags.recruited_sato) visibleActiveCrew.push('sato');
  const visibleLockedCrew = LOCKED_CREW_DEFS.filter(
    (locked) =>
      !(
        locked.unlockFlag &&
        campaign.storyFlags[locked.unlockFlag] &&
        visibleActiveCrew.includes(locked.id as CrewId)
      )
  );

  if (selectedCrewId) {
    const def = CREW_DEFS[selectedCrewId];
    const score = getAttitudeScore(campaign, selectedCrewId);
    const attitudeLabel = getAttitudeLabel(score);
    const relationshipLabel = getRelationshipLabel(campaign, selectedCrewId);
    const romKey = crewIdToRomanceKey(selectedCrewId);
    const isLost = romKey ? isPartnerLost(campaign, romKey) : false;
    const talks = getAvailableCrewTalks(campaign, selectedCrewId);
    const activeTalk = activeTalkId
      ? talks.find((t) => t.id === activeTalkId) ?? null
      : null;

    return (
      <section className="space-y-3">
        <div className="flex items-center justify-between border-b border-[#343B32] pb-1.5">
          <button
            type="button"
            onClick={() => {
              setActiveTalkId(null);
              setSelectedCrewId(null);
            }}
            className="flex min-h-[44px] items-center gap-1 rounded-sm border border-[#4E5B45] bg-[#1F251C] px-3 font-stencil text-xs font-semibold tracking-[0.1em] text-[#D8D7C8] transition-colors hover:border-[#D69A3A]"
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            <span>BACK TO CREW</span>
          </button>

          <span className="font-stencil text-xs tracking-[0.12em] text-[#D69A3A]">
            {def.callsign}
          </span>
        </div>

        {/* Detail header card */}
        <article className="rounded-sm border border-[#343B32] bg-[#151914] p-3.5">
          <div className="flex items-start gap-3.5">
            <CrewPortrait
              src={def.portraitSrc}
              fallbackSrc={selectedCrewId === 'droz' ? '/assets/aistudio/portrait-rossi_d46d7265.webp' : undefined}
              alt={`${def.name} (${def.callsign})`}
              callsign={def.callsign}
              sizeClass="h-24 w-24"
              muted={isLost}
            />
            <div className="min-w-0 flex-1">
              <h3 className="font-stencil text-xl font-bold leading-tight text-[#D8D7C8]">
                {def.name}
              </h3>
              <p className={`mt-0.5 text-xs ${accentTextClass(def.accent)}`}>
                {def.role}
              </p>

              <div className="mt-2 flex flex-wrap gap-1.5">
                {isLost ? (
                  <span className="font-stencil rounded-sm border border-[#B84537]/80 bg-[#B84537]/20 px-2 py-0.5 text-[10px] font-bold tracking-[0.08em] text-[#E08A7E]">
                    LOST
                  </span>
                ) : (
                  <span
                    className={`font-stencil rounded-sm border px-2 py-0.5 text-[10px] font-bold tracking-[0.08em] ${attitudeBadgeClass(attitudeLabel)}`}
                  >
                    {attitudeLabel}
                  </span>
                )}
                {relationshipLabel && !isLost ? (
                  <span
                    className={`font-stencil rounded-sm border px-2 py-0.5 text-[10px] font-bold tracking-[0.08em] ${relationshipBadgeClass(relationshipLabel)}`}
                  >
                    {relationshipLabel}
                  </span>
                ) : null}
                {def.nonCombat ? (
                  <span className="font-stencil rounded-sm border border-[#4E5B45] bg-[#1F251C] px-2 py-0.5 text-[10px] font-semibold tracking-[0.08em] text-[#A2A496]">
                    BAY SUPPORT · NON-COMBAT
                  </span>
                ) : null}
              </div>
            </div>
          </div>

          <p className="mt-3 border-t border-[#343B32] pt-2.5 text-xs leading-relaxed text-[#D8D7C8]/90">
            {def.bio}
          </p>

          <div className="mt-2.5 rounded-sm border border-[#4E5B45]/70 bg-[#1F251C] p-2.5">
            <p className="font-stencil text-[10px] tracking-[0.12em] text-[#A2A496]">
              FIRST IMPRESSION
            </p>
            <p className="mt-1 text-xs leading-relaxed text-[#D8D7C8]">
              “{def.originAttitudeLine[campaign.origin]}”
            </p>
          </div>
        </article>

        {/* Crew talks */}
        <div className="space-y-2.5 rounded-sm border border-[#343B32] bg-[#151914] p-3.5">
          <div className="flex items-center justify-between border-b border-[#343B32] pb-1.5">
            <h4 className="font-stencil text-xs font-semibold tracking-[0.12em] text-[#D69A3A]">
              BAY CONVERSATIONS
            </h4>
            <span className="tabular-telemetry text-[10px] text-[#8C9187]">
              {isLost ? 'ARCHIVED' : `${talks.length} AVAILABLE`}
            </span>
          </div>

          {isLost ? (
            <p className="text-xs leading-relaxed text-[#A2A496]">
              Station desk is dark. No further conversations available.
            </p>
          ) : talks.length === 0 ? (
            <p className="text-xs leading-relaxed text-[#A2A496]">
              Nothing new to talk through yet. Check back after your next sortie.
            </p>
          ) : (
            talks.map((talk) => {
              const isDone = campaign.crewTalksDone.includes(talk.id);
              const chosenId = campaign.crewTalkChoices[talk.id];
              const chosen = isDone
                ? talk.choices.find((c) => c.id === chosenId) ?? null
                : null;
              const isOpen = activeTalk?.id === talk.id;

              if (isDone && chosen) {
                const replyText = fillPlayerPronouns(
                  chosen.originReplyText?.[campaign.origin] ?? chosen.replyText,
                  campaign.playerSex,
                  playerName
                );
                return (
                  <div
                    key={talk.id}
                    className="rounded-sm border border-[#343B32] bg-[#0E110E] p-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-stencil text-xs font-bold tracking-[0.1em] text-[#A2A496]">
                        {talk.title}
                      </span>
                      <span className="font-stencil text-[10px] tracking-[0.1em] text-[#7DA36B]">
                        LOGGED
                      </span>
                    </div>
                    <p className="mt-2 text-xs text-[#A2A496]">
                      <span className="text-[#8C9187]">You:</span>{' '}
                      {fillPlayerPronouns(chosen.label, campaign.playerSex, playerName)}
                    </p>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#D8D7C8]/90">
                      <span className="text-[#D69A3A]">{chosen.replySpeaker}:</span>{' '}
                      {replyText}
                    </p>
                  </div>
                );
              }

              return (
                <div
                  key={talk.id}
                  className="rounded-sm border border-[#4E5B45] bg-[#1F251C]"
                >
                  <button
                    type="button"
                    onClick={() => {
                      setActiveTalkId(isOpen ? null : talk.id);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="flex min-h-[48px] w-full items-center justify-between gap-2 px-3 py-2.5 text-left transition-colors hover:bg-[#2D3628]"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <MessageSquare className="h-4 w-4 shrink-0 text-[#D69A3A]" aria-hidden="true" />
                      <span className="font-stencil truncate text-sm font-bold tracking-[0.08em] text-[#D8D7C8]">
                        {talk.title}
                      </span>
                    </div>
                    <span className="font-stencil shrink-0 text-[10px] font-semibold tracking-[0.1em] text-[#D69A3A]">
                      {isOpen ? 'CLOSE' : 'TALK'}
                    </span>
                  </button>

                  {isOpen ? (
                    <div className="space-y-3 border-t border-[#343B32] bg-[#0E110E] p-3">
                      <div className="space-y-2">
                        {talk.openingLines.map((line, idx) => {
                          const sexLine = campaign.playerSex
                            ? line.sexText?.[campaign.playerSex]
                            : undefined;
                          const flagMatch = line.flagText?.find((f) => Boolean(campaign.storyFlags[f.flag]));
                          const text = fillPlayerPronouns(
                            sexLine ??
                              flagMatch?.text ??
                              line.originText?.[campaign.origin] ??
                              line.text,
                            campaign.playerSex,
                            playerName
                          );
                          return (
                            <p key={idx} className="text-xs leading-relaxed text-[#D8D7C8]">
                              <span className={`font-semibold ${accentTextClass(def.accent)}`}>
                                {line.speaker}:
                              </span>{' '}
                              {text}
                            </p>
                          );
                        })}
                      </div>

                      <div className="space-y-2 border-t border-[#343B32] pt-2.5">
                        {talk.choices.map((choice) => (
                          <button
                            key={choice.id}
                            type="button"
                            onClick={() => {
                              onSelectTalkChoice(talk, choice);
                              window.scrollTo({ top: 0, behavior: 'smooth' });
                            }}
                            className="min-h-[48px] w-full rounded-sm border border-[#4E5B45] bg-[#2D3628] px-3 py-2.5 text-left transition-colors hover:border-[#D69A3A] hover:bg-[#354030]"
                          >
                            <p className="text-xs font-semibold text-[#D8D7C8]">
                              {fillPlayerPronouns(choice.label, campaign.playerSex, playerName)}
                            </p>
                            {choice.playerLine ? (
                              <p className="mt-0.5 text-[11px] leading-snug text-[#A2A496]">
                                {fillPlayerPronouns(choice.playerLine, campaign.playerSex, playerName)}
                              </p>
                            ) : null}
                          </button>
                        ))}
                      </div>
                    </div>
                  ) : null}
                </div>
              );
            })
          )}
        </div>
      </section>
    );
  }

  return (
    <section className="space-y-3">
      <div className="flex items-center justify-between border-b border-[#343B32] pb-1.5">
        <h3 className="font-stencil text-xs font-semibold tracking-[0.12em] text-[#D69A3A]">
          BAY 2 CREW
        </h3>
        <span className="tabular-telemetry text-[10px] text-[#8C9187]">
          {visibleActiveCrew.length} ON ROSTER
        </span>
      </div>

      {/* Active Crew Cards */}
      <div className="space-y-2">
        {visibleActiveCrew.map((crewId) => {
          const def = CREW_DEFS[crewId];
          const romKey = crewIdToRomanceKey(crewId);
          const isLost = romKey ? isPartnerLost(campaign, romKey) : false;
          const score = getAttitudeScore(campaign, crewId);
          const attitudeLabel = getAttitudeLabel(score);
          const relationshipLabel = getRelationshipLabel(campaign, crewId);
          const availableTalks = getAvailableCrewTalks(campaign, crewId);
          const unplayedCount = availableTalks.filter(
            (t) => !campaign.crewTalksDone.includes(t.id)
          ).length;

          return (
            <button
              key={crewId}
              type="button"
              onClick={() => {
                setActiveTalkId(null);
                setSelectedCrewId(crewId);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="flex min-h-[92px] w-full items-center gap-3 rounded-sm border border-[#343B32] bg-[#151914] p-2.5 text-left transition-colors hover:border-[#D69A3A]"
            >
              <CrewPortrait
                src={def.portraitSrc}
                fallbackSrc={crewId === 'droz' ? '/assets/aistudio/portrait-rossi_d46d7265.webp' : undefined}
                alt={`${def.name} (${def.callsign})`}
                callsign={def.callsign}
                muted={isLost}
              />

              <div className="min-w-0 flex-1">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="font-stencil truncate text-base font-bold leading-tight text-[#D8D7C8]">
                    {def.name}
                  </span>
                  <ChevronRight className="h-4 w-4 shrink-0 text-[#8C9187]" aria-hidden="true" />
                </div>

                <p className="tabular-telemetry mt-0.5 truncate text-[10px] text-[#A2A496]">
                  {def.callsign} · {def.role}
                </p>

                <div className="mt-2 flex flex-wrap items-center gap-1.5">
                  {isLost ? (
                    <span className="font-stencil rounded-sm border border-[#B84537]/80 bg-[#B84537]/20 px-1.5 py-0.5 text-[10px] font-bold tracking-[0.08em] text-[#E08A7E]">
                      LOST
                    </span>
                  ) : (
                    <span
                      className={`font-stencil rounded-sm border px-1.5 py-0.5 text-[10px] font-bold tracking-[0.08em] ${attitudeBadgeClass(attitudeLabel)}`}
                    >
                      {attitudeLabel}
                    </span>
                  )}

                  {relationshipLabel && !isLost ? (
                    <span
                      className={`font-stencil rounded-sm border px-1.5 py-0.5 text-[10px] font-bold tracking-[0.08em] ${relationshipBadgeClass(relationshipLabel)}`}
                    >
                      {relationshipLabel}
                    </span>
                  ) : null}

                  {def.nonCombat ? (
                    <span className="font-stencil rounded-sm border border-[#4E5B45] bg-[#1F251C] px-1.5 py-0.5 text-[10px] font-semibold tracking-[0.06em] text-[#A2A496]">
                      BAY SUPPORT · NON-COMBAT
                    </span>
                  ) : null}

                  {unplayedCount > 0 ? (
                    <span className="font-stencil rounded-sm border border-[#D69A3A]/75 bg-[#D69A3A]/15 px-1.5 py-0.5 text-[10px] font-semibold tracking-[0.08em] text-[#D69A3A]">
                      {unplayedCount} TALK
                    </span>
                  ) : null}
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* 4 Locked / Future Crew Rows */}
      <div className="pt-2">
        <div className="mb-1.5 flex items-center justify-between">
          <h4 className="font-stencil text-[11px] font-semibold tracking-[0.12em] text-[#8C9187]">
            UNFILED DOSSIERS
          </h4>
        </div>

        <div className="space-y-1.5">
          {visibleLockedCrew.map((locked) => {
            const isUnlocked = locked.unlockFlag
              ? Boolean(campaign.storyFlags[locked.unlockFlag])
              : false;

            return (
              <div
                key={locked.id}
                aria-disabled="true"
                className="flex min-h-[60px] items-center gap-3 rounded-sm border border-[#343B32] bg-[#0E110E] px-2.5 py-2 opacity-75"
              >
                <CrewPortrait
                  src={null}
                  alt={locked.name}
                  callsign={locked.callsign}
                  sizeClass="h-11 w-11"
                  muted
                />
                <div className="min-w-0 flex-1">
                  <p className="font-stencil truncate text-sm font-semibold text-[#8C9187]">
                    {locked.name}
                  </p>
                  <p className="tabular-telemetry truncate text-[10px] text-[#6F756C]">
                    {locked.callsign} · {isUnlocked ? locked.role : 'NO FILE YET'}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-1 text-[10px] font-stencil tracking-[0.08em] text-[#6F756C]">
                  <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{isUnlocked ? 'FILED' : 'NO FILE YET'}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
