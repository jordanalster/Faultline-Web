import { Pause } from 'lucide-react';
import { buildWarRoomDebrief } from '../engine/debrief';
import { formatCredits } from '../engine/persistence';
import { displayName, fillPlayerPronouns } from '../engine/pronouns';
import { useGame } from '../store/gameStore';
import { PauseModal } from '../components/PauseModal';
import { StoryViewportImage } from '../components/StoryViewportImage';
import { ResumeBanner, SavedFlash } from '../components/ToastBanner';

function outcomeBadgeStyle(outcome: string): string {
  if (outcome === 'VICTORY') {
    return 'border-[#7DA36B]/80 bg-[#0E110E]/85 text-[#7DA36B]';
  }
  if (outcome === 'RETREAT') {
    return 'border-[#D69A3A]/80 bg-[#0E110E]/85 text-[#D69A3A]';
  }
  return 'border-[#B84537]/80 bg-[#0E110E]/85 text-[#E08A7E]';
}

export function WarRoomDebriefScreen() {
  const {
    state,
    activeCampaign,
    submitClosingReply,
    completeDebriefToHangar,
    setPauseOpen,
    setCodexOpen,
    markCodexSeen,
  } = useGame();

  const snapshot = state.liveSortie;
  if (!activeCampaign || !snapshot) return null;

  const debrief = buildWarRoomDebrief(activeCampaign, snapshot);
  const playerName = displayName(activeCampaign);
  const pickedReply = debrief.closingReply;
  const hasReplied = Boolean(debrief.closingReplyId);

  const hullLostPct = Math.round(debrief.hullLostFraction * 100);
  const signedNet =
    debrief.netCr > 0
      ? `+${formatCredits(debrief.netCr)}`
      : debrief.netCr < 0
        ? `-${formatCredits(Math.abs(debrief.netCr))}`
        : formatCredits(0);

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="sticky top-0 z-30 border-b border-[#343B32] bg-[#151914]/95 px-4 py-2 pt-safe">
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="tabular-telemetry shrink-0 text-xs font-semibold text-[#D69A3A]">
                WAR ROOM
              </span>
              <span className="text-[#4E5B45]" aria-hidden="true">
                ·
              </span>
              <span className="font-stencil truncate text-xs tracking-[0.1em] text-[#D8D7C8]">
                {debrief.contractCode} DEBRIEF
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

      <main className="flex-1 px-4 pt-3 pb-12 pb-safe">
        <ResumeBanner seq={state.resumeBannerSeq} message={state.resumeBannerLabel} />

        <div className="relative">
          <StoryViewportImage
            src="/assets/aistudio/scene-war-room_26370edc.webp"
            alt="Bay 2 steel drafting table after the sortie"
            orientation="portrait"
            heightClass="h-64 sm:h-72"
            badge={`WAR ROOM // ${debrief.contractCode}`}
          />
          <span
            className={`font-stencil pointer-events-none absolute top-2.5 right-2.5 rounded-sm border px-2 py-0.5 text-[11px] font-bold tracking-[0.1em] ${outcomeBadgeStyle(debrief.outcome)}`}
          >
            {debrief.outcome}
          </span>
        </div>

        {/* Panel A: Table Lines */}
        <section
          aria-label="War Room table debrief"
          className="mt-4 rounded-sm border border-[#343B32] bg-[#151914] p-4"
        >
          <div className="flex items-baseline justify-between gap-2 border-b border-[#343B32] pb-2">
            <h1 className="font-stencil text-sm font-bold tracking-[0.14em] text-[#D69A3A]">
              TABLE
            </h1>
            <span className="tabular-telemetry text-[11px] text-[#8C9187]">
              {debrief.contractTitle}
            </span>
          </div>

          <div className="mt-3 space-y-2.5">
            {debrief.tableLines.filter((line) => line.text.trim().length > 0).map((line) => (
              <div
                key={line.id}
                className={`rounded-sm border bg-[#1F251C] p-3 ${line.accentBorder}`}
              >
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <span className={`font-stencil text-xs font-bold tracking-[0.1em] ${line.accentText}`}>
                    {line.name}
                  </span>
                  <span className="tabular-telemetry text-[10px] text-[#8C9187]">
                    {line.callsign}
                  </span>
                </div>
                <p className="mt-1 text-xs leading-relaxed text-[#D8D7C8]">
                  {fillPlayerPronouns(line.text, activeCampaign.playerSex, playerName)}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Panel B: Contract Settlement Ledger */}
        <section
          aria-label="Contract settlement ledger"
          className="mt-4 rounded-sm border border-[#4E5B45] bg-[#151914] p-4"
        >
          <div className="flex items-baseline justify-between gap-2 border-b border-[#343B32] pb-2">
            <h2 className="font-stencil text-sm font-bold tracking-[0.14em] text-[#D69A3A]">
              CONTRACT SETTLEMENT
            </h2>
            {debrief.isAlreadySettled ? (
              <span className="tabular-telemetry text-[10px] text-[#7DA36B]">
                ALREADY SETTLED
              </span>
            ) : (
              <span className="tabular-telemetry text-[10px] text-[#8C9187]">
                {debrief.contractCode}
              </span>
            )}
          </div>

          <div className="font-mono mt-3 space-y-2 text-xs tabular-nums">
            <div className="flex items-baseline justify-between gap-2">
              <span className="text-[#D8D7C8]">Contract Payout</span>
              <span className={debrief.payoutCr > 0 ? 'font-semibold text-[#7DA36B]' : 'text-[#8C9187]'}>
                {debrief.payoutCr > 0 ? `+${formatCredits(debrief.payoutCr)}` : formatCredits(0)}
              </span>
            </div>

            {debrief.bonusCreditsCr && debrief.bonusCreditsCr > 0 ? (
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-[#D8D7C8]">Salvage / Bonus</span>
                <span className="font-semibold text-[#7DA36B]">
                  +{formatCredits(debrief.bonusCreditsCr)}
                </span>
              </div>
            ) : null}

            <div className="border-t border-[#343B32]/80 pt-2">
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-[#D8D7C8]">
                  Bay 2 Repairs
                  <span className="ml-1.5 text-[10px] text-[#8C9187]">
                    ({hullLostPct}% lost)
                  </span>
                </span>
                <span className={debrief.repairCostCr > 0 ? 'font-semibold text-[#E08A7E]' : 'text-[#8C9187]'}>
                  {debrief.repairCostCr > 0 ? `-${formatCredits(debrief.repairCostCr)}` : formatCredits(0)}
                </span>
              </div>
              {debrief.emergencyTow ? (
                <p className="mt-0.5 text-[10px] text-[#E08A7E]">
                  Includes Emergency Tow &amp; Hull Rebuild (12,000 CR)
                </p>
              ) : null}
            </div>

            <div className="border-t border-[#343B32]/80 pt-2">
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-[#D8D7C8]">Bay Ammo Refill</span>
                <span className={debrief.refillCostCr > 0 ? 'font-semibold text-[#E08A7E]' : 'text-[#8C9187]'}>
                  {debrief.refillCostCr > 0 ? `-${formatCredits(debrief.refillCostCr)}` : formatCredits(0)}
                </span>
              </div>
              {debrief.refillLines.length > 0 ? (
                <ul className="mt-1.5 space-y-1 border-l border-[#343B32] pl-2.5 text-[11px] text-[#A2A496]">
                  {debrief.refillLines.map((line) => (
                    <li key={line.weaponId} className="flex items-baseline justify-between gap-2">
                      <span className="truncate">
                        {line.hudLabel} · {line.roundsMissing} {line.unitWord}
                      </span>
                      <span className="shrink-0 text-[#E08A7E]">
                        -{formatCredits(line.subtotalCr)}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-0.5 text-[10px] text-[#8C9187]">No rounds spent.</p>
              )}
            </div>

            {debrief.brokerInterestCr && debrief.brokerInterestCr > 0 ? (
              <div className="border-t border-[#343B32]/80 pt-2">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="font-stencil text-[11px] tracking-[0.06em] text-[#E08A7E]">
                    BROKER INTEREST
                  </span>
                  <span className="font-semibold text-[#E08A7E]">
                    +{formatCredits(debrief.brokerInterestCr)}
                  </span>
                </div>
                <p className="mt-0.5 text-[10px] text-[#8C9187]">
                  2% sortie interest added to debt principal.
                </p>
              </div>
            ) : null}

            <div className="mt-2 space-y-1.5 border-t border-[#4E5B45] pt-2.5">
              <div className="flex items-baseline justify-between gap-2 text-sm font-semibold">
                <span className="font-stencil tracking-[0.08em] text-[#D8D7C8]">NET</span>
                <span
                  className={
                    debrief.netCr > 0
                      ? 'text-[#7DA36B]'
                      : debrief.netCr < 0
                        ? 'text-[#E08A7E]'
                        : 'text-[#D8D7C8]'
                  }
                >
                  {signedNet}
                </span>
              </div>

              <div className="flex items-baseline justify-between gap-2">
                <span className="text-[#A2A496]">CREDITS AFTER</span>
                <span className="font-semibold text-[#7DA36B]">
                  {formatCredits(debrief.creditsAfterCr)}
                </span>
              </div>

              <div className="flex items-baseline justify-between gap-2">
                <span className="text-[#A2A496]">DEBT</span>
                <span className={debrief.debtAfterCr > 0 ? 'font-semibold text-[#E08A7E]' : 'text-[#A2A496]'}>
                  {formatCredits(debrief.debtAfterCr)}
                </span>
              </div>

              {debrief.debtAddedCr > 0 ? (
                <div className="flex items-baseline justify-between gap-2 text-[11px]">
                  <span className="text-[#E08A7E]">ADDED TO DEBT</span>
                  <span className="font-semibold text-[#E08A7E]">
                    +{formatCredits(debrief.debtAddedCr)}
                  </span>
                </div>
              ) : null}

              {debrief.debtAfterCr > 0 ? (
                <p className="pt-1 font-sans text-[11px] text-[#8C9187]">
                  Pay down principal anytime in Bay → LEDGER.
                </p>
              ) : null}
            </div>
          </div>

          <p className="mt-3 border-t border-[#343B32] pt-2.5 text-xs italic text-[#A2A496]">
            {fillPlayerPronouns(debrief.guntherSummaryLine, activeCampaign.playerSex, playerName)}
          </p>
        </section>

        {/* Panel C: Rating Points */}
        <section
          aria-label="Rating points breakdown"
          className="mt-4 rounded-sm border border-[#343B32] bg-[#151914] p-4"
        >
          <div className="flex items-baseline justify-between gap-2 border-b border-[#343B32] pb-2">
            <h2 className="font-stencil text-sm font-bold tracking-[0.14em] text-[#D69A3A]">
              RATING POINTS
            </h2>
            <span className="tabular-telemetry text-xs font-semibold text-[#7DA36B]">
              TOTAL +{debrief.xpTotal} (max 5)
            </span>
          </div>

          {debrief.xpLines.length > 0 ? (
            <ul className="font-mono mt-2.5 space-y-1.5 text-xs tabular-nums">
              {debrief.xpLines.map((line, idx) => (
                <li
                  key={`${line.label}-${idx}`}
                  className="flex items-baseline justify-between gap-2 text-[#D8D7C8]"
                >
                  <span>{line.label}</span>
                  <span className="shrink-0 font-semibold text-[#7DA36B]">
                    +{line.points}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-2.5 text-xs text-[#8C9187]">
              No rating points this sortie.
            </p>
          )}

          <div className="font-mono mt-3 flex items-baseline justify-between border-t border-[#343B32] pt-2 text-xs tabular-nums">
            <span className="text-[#A2A496]">UNSPENT POINTS</span>
            <span className="font-semibold text-[#D69A3A]">
              {debrief.unspentXpAfter}
            </span>
          </div>
        </section>

        {/* Panel D: Closing Reply (omitted on KIA) */}
        {debrief.outcome === 'KIA' ? (
          <button
            type="button"
            onClick={completeDebriefToHangar}
            className="mt-4 min-h-[50px] w-full rounded-sm border border-[#D69A3A] bg-[#D69A3A] px-4 font-stencil text-base font-bold tracking-[0.12em] text-[#0E110E] transition-opacity hover:opacity-90"
          >
            RETURN TO BAY 2
          </button>
        ) : (
          <section
            aria-label="Closing response"
            className="mt-4 rounded-sm border border-[#4E5B45] bg-[#151914] p-4"
          >
            <div className="border-b border-[#343B32] pb-2">
              <h2 className="font-stencil text-sm font-bold tracking-[0.14em] text-[#D69A3A]">
                YOUR RESPONSE
              </h2>
            </div>

            <div className="mt-3 space-y-2">
              {debrief.closingOptions.map((option) => {
                const isSelected = debrief.closingReplyId === option.id;
                const isLockedOut = hasReplied && !isSelected;

                return (
                  <button
                    key={option.id}
                    type="button"
                    disabled={hasReplied}
                    onClick={() => submitClosingReply(option.id)}
                    className={`min-h-[52px] w-full rounded-sm border px-3.5 py-2.5 text-left transition-colors ${
                      isSelected
                        ? 'border-[#D69A3A] bg-[#2D3628]'
                        : isLockedOut
                          ? 'cursor-not-allowed border-[#343B32] bg-[#151914] opacity-45'
                          : 'border-[#4E5B45] bg-[#1F251C] hover:border-[#D69A3A] hover:bg-[#2D3628]'
                    }`}
                  >
                    <div className="font-stencil text-xs font-bold tracking-[0.12em] text-[#D69A3A]">
                      {option.label}
                    </div>
                    <p className="mt-0.5 text-xs leading-snug text-[#D8D7C8]">
                      {fillPlayerPronouns(option.playerLine, activeCampaign.playerSex, playerName)}
                    </p>
                  </button>
                );
              })}
            </div>

            {pickedReply ? (
              <div className="mt-3 rounded-sm border border-[#7DA36B]/60 bg-[#1F251C] p-3">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <span className="font-stencil text-xs font-bold tracking-[0.1em] text-[#7DA36B]">
                    {pickedReply.speakerName}
                  </span>
                  <span className="tabular-telemetry text-[10px] text-[#8C9187]">
                    {pickedReply.speakerCallsign}
                  </span>
                </div>
                <p className="mt-1 text-xs leading-relaxed text-[#D8D7C8]">
                  {fillPlayerPronouns(pickedReply.replyText, activeCampaign.playerSex, playerName)}
                </p>
              </div>
            ) : null}

            <button
              type="button"
              disabled={!hasReplied}
              onClick={completeDebriefToHangar}
              className={`mt-4 min-h-[50px] w-full rounded-sm border px-4 font-stencil text-base font-bold tracking-[0.12em] transition-opacity ${
                hasReplied
                  ? 'border-[#D69A3A] bg-[#D69A3A] text-[#0E110E] hover:opacity-90'
                  : 'cursor-not-allowed border-[#343B32] bg-[#1F251C] text-[#8C9187] opacity-65'
              }`}
            >
              RETURN TO BAY 2
            </button>
          </section>
        )}
      </main>

      <PauseModal
        isOpen={state.pauseOpen}
        codexOpen={state.codexOpen}
        campaign={activeCampaign}
        beatLabel={`WAR ROOM · ${debrief.contractCode}`}
        onClose={() => setPauseOpen(false)}
        onOpenCodex={() => setCodexOpen(true)}
        onCloseCodex={() => setCodexOpen(false)}
        onOpenCodexEntry={markCodexSeen}
        returnLabel="RETURN TO BAY 2"
        returnNote="Settles this sortie through Bay 2 once and returns to the Bay."
        onReturnToHangar={() => {
          setPauseOpen(false);
          completeDebriefToHangar();
        }}
      />
    </div>
  );
}
