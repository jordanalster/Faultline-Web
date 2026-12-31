import { useState } from 'react';
import {
  BookOpen,
  Briefcase,
  ChevronLeft,
  FileText,
  ShoppingCart,
  Users,
  Wrench,
} from 'lucide-react';
import { CHASSIS, ORIGINS } from '../data/catalog';
import { OPS_LIST } from '../data/ops';
import { formatCredits } from '../engine/persistence';
import { useGame } from '../store/gameStore';
import { FieldCodex } from '../components/FieldCodex';
import { StoryViewportImage } from '../components/StoryViewportImage';
import { SavedFlash } from '../components/ToastBanner';
import { RefillInvoiceCard } from '../components/hangar/RefillInvoiceCard';
import { LedgerTab } from './hangar/LedgerTab';
import { LoadoutTab } from './hangar/LoadoutTab';
import { PilotDossierTab } from './hangar/PilotDossierTab';
import { ShopTab } from './hangar/ShopTab';
import type { HangarTab } from '../types/game';

const TABS: { id: HangarTab; label: string; icon: typeof Briefcase }[] = [
  { id: 'OPS', label: 'OPS', icon: Briefcase },
  { id: 'LOADOUT', label: 'LOADOUT', icon: Wrench },
  { id: 'CREW', label: 'CREW', icon: Users },
  { id: 'SHOP', label: 'SHOP', icon: ShoppingCart },
  { id: 'LEDGER', label: 'LEDGER', icon: FileText },
];

const SQUAD_OPTIONS: { id: string; label: string; short: string }[] = [
  { id: 'rossi', label: 'ROSS-02 (Assault)', short: 'ROSS-02' },
  { id: 'teague', label: 'TIG-09 (Scout)', short: 'TIG-09' },
  { id: 'droz', label: 'ANVIL-4 (Heavy)', short: 'ANVIL-4' },
];

function formatWingmanLabel(id: string): string {
  const key = id === 'tig' ? 'teague' : id;
  return SQUAD_OPTIONS.find((opt) => opt.id === key)?.short ?? id.toUpperCase();
}

export function HangarScreen() {
  const {
    state,
    activeCampaign,
    goToStartMenu,
    setHangarTab,
    launchSortie,
    fitPart,
    setPdatCount,
    adjustAmmoRack,
    restoreStarterRig,
    buyPart,
    sellPart,
    upgradePilotStat,
    dismissInvoice,
    setCodexOpen,
    markCodexSeen,
    answerCrewTalk,
    openPrologueReplay,
    payDownDebt,
  } = useGame();

  const [selectedCompanions, setSelectedCompanions] = useState<string[]>(['rossi', 'teague']);

  if (!activeCampaign) return null;

  const drozRecruited = Boolean(activeCampaign.storyFlags.recruited_droz);

  function toggleCompanion(id: string) {
    setSelectedCompanions((prev) => {
      if (prev.includes(id)) {
        if (prev.length <= 2) return prev;
        return prev.filter((item) => item !== id);
      }
      if (prev.length >= 2) {
        return [prev[1], id];
      }
      return [...prev, id];
    });
  }

  const chassis = CHASSIS[activeCampaign.chassis];
  const origin = ORIGINS[activeCampaign.origin];
  const unlockedOps = OPS_LIST.filter(
    (op) =>
      op.beats.length > 0 &&
      (!op.requiresCompleted ||
        op.requiresCompleted.every((req) => activeCampaign.completedContractIds.includes(req)))
  ).sort((a, b) => (a.order ?? 99) - (b.order ?? 99));
  const completedCount = unlockedOps.filter((op) =>
    activeCampaign.completedContractIds.includes(op.contractId)
  ).length;

  return (
    <div className="flex min-h-dvh flex-col">
      <main className="flex-1 px-4 pt-3 pb-24 pt-safe">
        <div className="mb-2.5 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={goToStartMenu}
            className="flex min-h-[44px] items-center gap-1 rounded-sm border border-[#343B32] bg-[#151914] px-3 font-stencil text-xs font-semibold tracking-[0.1em] text-[#D8D7C8] transition-colors hover:border-[#4E5B45]"
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            <span>MENU</span>
          </button>
          <div className="flex items-center gap-2">
            <SavedFlash seq={state.savedFlashSeq} label={state.savedFlashLabel} />
            <button
              type="button"
              onClick={() => setCodexOpen(true)}
              className="flex min-h-[44px] items-center gap-1.5 rounded-sm border border-[#4E5B45] bg-[#151914] px-3 font-stencil text-xs font-semibold tracking-[0.1em] text-[#D8D7C8] transition-colors hover:border-[#D69A3A]"
            >
              <BookOpen className="h-3.5 w-3.5 text-[#D69A3A]" aria-hidden="true" />
              <span>CODEX</span>
            </button>
            <span className="tabular-telemetry hidden text-[11px] text-[#8C9187] sm:inline">
              BAY 2
            </span>
          </div>
        </div>

        <StoryViewportImage
          src="/assets/aistudio/hangar-bay_b7e123bf.webp"
          alt="Bay 2 industrial gantry and maintenance bay in the Sinks"
          orientation="landscape"
          heightClass="h-36 sm:h-44"
          badge="BAY 2"
        />

        <header className="mt-3 rounded-sm border border-[#343B32] bg-[#151914] p-3">
          <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
            <div>
              <h1 className="font-stencil text-2xl font-bold leading-none text-[#D8D7C8]">
                {activeCampaign.callsign}
              </h1>
              {activeCampaign.fullName.trim() ? (
                <p className="mt-0.5 text-xs font-medium text-[#D8D7C8]/85">
                  {activeCampaign.fullName.trim()}
                </p>
              ) : null}
              <p className="mt-1 text-xs text-[#A2A496]">
                {origin.code}
                <span className="mx-1.5" aria-hidden="true">
                  ·
                </span>
                {chassis.designation}
              </p>
            </div>
            <div className="text-right">
              <p className="tabular-telemetry text-sm font-semibold text-[#7DA36B]">
                {formatCredits(activeCampaign.credits)}
              </p>
              <p className="tabular-telemetry text-[11px] text-[#D46B5E]">
                DEBT {formatCredits(activeCampaign.debt)}
              </p>
            </div>
          </div>
        </header>

        <div className="mt-3">
          {activeCampaign.pendingInvoice ? (
            <RefillInvoiceCard
              invoice={activeCampaign.pendingInvoice}
              onDismiss={dismissInvoice}
            />
          ) : null}

          {state.hangarTab === 'OPS' ? (
            <section className="space-y-3">
              <div className="flex items-center justify-between border-b border-[#343B32] pb-1.5">
                <h2 className="font-stencil text-sm font-semibold tracking-[0.12em] text-[#D69A3A]">
                  CONTRACT BOARD
                </h2>
                <span className="tabular-telemetry text-[11px] text-[#8C9187]">
                  {completedCount}/{unlockedOps.length} LOGGED
                </span>
              </div>

              {drozRecruited ? (
                <div className="rounded-sm border border-[#4E5B45] bg-[#151914] p-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-stencil text-[11px] font-semibold tracking-[0.12em] text-[#D69A3A]">
                      SQUAD PAIR (2 WINGMEN)
                    </span>
                    <span className="tabular-telemetry text-[10px] text-[#8C9187]">
                      {selectedCompanions.map(formatWingmanLabel).join(' + ')}
                    </span>
                  </div>
                  <div className="mt-2 grid grid-cols-3 gap-1.5">
                    {SQUAD_OPTIONS.map((opt) => {
                      const active = selectedCompanions.includes(opt.id);
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => toggleCompanion(opt.id)}
                          aria-pressed={active}
                          className={`min-h-[40px] rounded-sm border px-2 py-1.5 text-center font-stencil text-[10px] font-bold tracking-[0.06em] transition-colors ${
                            active
                              ? 'border-[#D69A3A] bg-[#D69A3A]/15 text-[#D69A3A]'
                              : 'border-[#343B32] bg-[#1F251C] text-[#A2A496] hover:border-[#4E5B45] hover:text-[#D8D7C8]'
                          }`}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ) : null}

              {unlockedOps.map((op) => {
                const kind = op.kind ?? 'MAIN_OP';
                const isScene = kind === 'CREW_SCENE';
                const isCompleted = activeCampaign.completedContractIds.includes(op.contractId);
                const isLockedOut = isScene && isCompleted;
                const hasLockedSquad = Boolean(op.lockedWingmen && op.lockedWingmen.length > 0);
                const deployPair = hasLockedSquad ? op.lockedWingmen!.slice(0, 2) : selectedCompanions;

                const pillStyle =
                  kind === 'MAIN_OP'
                    ? 'border-[#D69A3A]/80 bg-[#D69A3A]/15 text-[#D69A3A]'
                    : kind === 'SIDE_CONTRACT'
                      ? 'border-[#7DA36B]/80 bg-[#7DA36B]/15 text-[#7DA36B]'
                      : 'border-[#4E5B45] bg-[#151914] text-[#A2A496]';
                const pillLabel =
                  kind === 'MAIN_OP'
                    ? 'MAIN OP'
                    : kind === 'SIDE_CONTRACT'
                      ? 'SIDE CONTRACT'
                      : 'BAY 2 SCENE';

                return (
                  <article
                    key={op.contractId}
                    className={`rounded-sm border p-4 ${
                      isScene
                        ? 'border-[#4E5B45] bg-[#151914]'
                        : 'border-[#4E5B45] bg-[#1F251C]'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2 min-w-0">
                        <span
                          className={`font-stencil shrink-0 rounded-sm border px-1.5 py-0.5 text-[10px] font-bold tracking-[0.08em] ${pillStyle}`}
                        >
                          {pillLabel}
                        </span>
                        <span className="tabular-telemetry truncate text-[11px] text-[#A2A496]">
                          {op.location}
                        </span>
                      </div>
                      <span
                        className={`tabular-telemetry shrink-0 text-sm font-semibold ${
                          isScene ? 'text-[#A2A496]' : 'text-[#D69A3A]'
                        }`}
                      >
                        {isScene ? 'DOWNTIME' : formatCredits(op.payoutCredits)}
                      </span>
                    </div>

                    <h3 className="font-stencil mt-1.5 text-xl font-bold tracking-[0.06em] text-[#D8D7C8]">
                      {op.code} // {op.title}
                    </h3>

                    <p className="mt-2 text-xs leading-relaxed text-[#D8D7C8]/85">
                      {op.briefingSummary}
                    </p>

                    {op.enemyMix.length > 0 ? (
                      <p className="mt-2.5 border-t border-[#343B32] pt-2 text-xs text-[#A2A496]">
                        {op.enemyMix.join(' · ')}
                      </p>
                    ) : null}

                    {hasLockedSquad && !isScene ? (
                      <div className="mt-2 flex flex-wrap items-center gap-2">
                        <span className="font-stencil rounded-sm border border-[#4E5B45] bg-[#151914] px-1.5 py-0.5 text-[10px] font-bold tracking-[0.08em] text-[#A2A496]">
                          SCRIPTED SQUAD
                        </span>
                        <span className="tabular-telemetry text-[10px] text-[#D8D7C8]/85">
                          {deployPair.map(formatWingmanLabel).join(' + ')}
                        </span>
                      </div>
                    ) : null}

                    {isCompleted ? (
                      <p className="tabular-telemetry mt-2 text-[11px] text-[#7DA36B]">
                        {isScene ? 'LOGGED · SCENE COMPLETE' : 'COMPLETED · REPLAYABLE'}
                      </p>
                    ) : null}

                    {isLockedOut ? null : activeCampaign.permadied && !isScene ? (
                      <div className="mt-3 rounded-sm border border-[#B84537]/70 bg-[#151914] p-3 text-xs text-[#D46B5E]">
                        This Ironman chassis suffered catastrophic hull loss. Start a new campaign to deploy again.
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() =>
                          isScene
                            ? launchSortie(op.contractId)
                            : launchSortie(op.contractId, deployPair)
                        }
                        className={`mt-3.5 min-h-[48px] w-full rounded-sm border px-4 font-stencil text-base font-bold tracking-[0.12em] transition-opacity hover:opacity-90 ${
                          isScene
                            ? 'border-[#4E5B45] bg-[#2D3628] text-[#D8D7C8] hover:border-[#D69A3A]'
                            : 'border-[#D69A3A] bg-[#D69A3A] text-[#0E110E]'
                        }`}
                      >
                        {isScene ? 'ENTER SCENE' : 'LAUNCH SORTIE'}
                      </button>
                    )}
                  </article>
                );
              })}
            </section>
          ) : null}

          {state.hangarTab === 'LOADOUT' ? (
            <LoadoutTab
              campaign={activeCampaign}
              onFitPart={fitPart}
              onSetPdatCount={setPdatCount}
              onAdjustRack={adjustAmmoRack}
              onRestoreStarter={restoreStarterRig}
            />
          ) : null}

          {state.hangarTab === 'CREW' ? (
            <PilotDossierTab
              campaign={activeCampaign}
              onUpgradeStat={upgradePilotStat}
              onSelectTalkChoice={answerCrewTalk}
              onReplayPrologue={openPrologueReplay}
            />
          ) : null}

          {state.hangarTab === 'SHOP' ? (
            <ShopTab
              campaign={activeCampaign}
              onBuyPart={buyPart}
              onSellPart={sellPart}
            />
          ) : null}

          {state.hangarTab === 'LEDGER' ? (
            <LedgerTab campaign={activeCampaign} onPayDebt={payDownDebt} />
          ) : null}
        </div>
      </main>

      <nav
        aria-label="Bay sections"
        className="fixed bottom-0 left-1/2 z-30 w-full max-w-xl -translate-x-1/2 border-t border-[#4E5B45] bg-[#151914]/98 pb-safe"
      >
        <div className="grid grid-cols-5">
          {TABS.map(({ id, label, icon: Icon }) => {
            const active = state.hangarTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setHangarTab(id)}
                className={`flex min-h-[54px] flex-col items-center justify-center gap-0.5 border-t-2 px-1 transition-colors ${
                  active
                    ? 'border-[#D69A3A] bg-[#1F251C] text-[#D69A3A]'
                    : 'border-transparent text-[#A2A496] hover:text-[#D8D7C8]'
                }`}
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
                <span className="font-stencil whitespace-nowrap text-[11px] font-semibold tracking-[0.08em]">
                  {label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {state.codexOpen ? (
        <FieldCodex
          storyFlags={activeCampaign.storyFlags}
          completedContractIds={activeCampaign.completedContractIds}
          seenIds={activeCampaign.codexSeenIds}
          romance={activeCampaign.romance}
          playerSex={activeCampaign.playerSex}
          onOpenEntry={markCodexSeen}
          onClose={() => setCodexOpen(false)}
        />
      ) : null}
    </div>
  );
}
