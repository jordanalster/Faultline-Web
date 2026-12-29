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
  } = useGame();

  if (!activeCampaign) return null;

  const chassis = CHASSIS[activeCampaign.chassis];
  const origin = ORIGINS[activeCampaign.origin];
  const primaryOp = OPS_LIST[0];
  const completedOp = activeCampaign.completedContractIds.includes(primaryOp.contractId);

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
          badge="BAY 2 HANGAR"
        />

        <header className="mt-3 rounded-sm border border-[#343B32] bg-[#151914] p-3">
          <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
            <div>
              <h1 className="font-stencil text-2xl font-bold leading-none text-[#D8D7C8]">
                {activeCampaign.callsign}
              </h1>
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
                  {completedOp ? '1 LOGGED' : '1 ACTIVE'}
                </span>
              </div>

              <article className="rounded-sm border border-[#4E5B45] bg-[#1F251C] p-4">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="tabular-telemetry text-[11px] text-[#A2A496]">
                    {primaryOp.location}
                  </span>
                  <span className="tabular-telemetry text-sm font-semibold text-[#D69A3A]">
                    {formatCredits(primaryOp.payoutCredits)}
                  </span>
                </div>

                <h3 className="font-stencil mt-1.5 text-xl font-bold tracking-[0.06em] text-[#D8D7C8]">
                  {primaryOp.code} // {primaryOp.title}
                </h3>

                <p className="mt-2 text-xs leading-relaxed text-[#D8D7C8]/85">
                  {primaryOp.briefingSummary}
                </p>

                <p className="mt-2.5 border-t border-[#343B32] pt-2 text-xs text-[#A2A496]">
                  {primaryOp.enemyMix.join(' · ')}
                </p>

                {completedOp ? (
                  <p className="tabular-telemetry mt-2 text-[11px] text-[#7DA36B]">
                    SORTIE COMPLETE · REPLAYABLE SAMPLE
                  </p>
                ) : null}

                {activeCampaign.permadied ? (
                  <div className="mt-3 rounded-sm border border-[#B84537]/70 bg-[#151914] p-3 text-xs text-[#D46B5E]">
                    This Ironman chassis suffered catastrophic hull loss. Start a new campaign to deploy again.
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => launchSortie(primaryOp.contractId)}
                    className="mt-3.5 min-h-[48px] w-full rounded-sm border border-[#D69A3A] bg-[#D69A3A] px-4 font-stencil text-base font-bold tracking-[0.12em] text-[#0E110E] transition-opacity hover:opacity-90"
                  >
                    LAUNCH SORTIE
                  </button>
                )}
              </article>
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
            <LedgerTab campaign={activeCampaign} />
          ) : null}
        </div>
      </main>

      <nav
        aria-label="Hangar sections"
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
          onOpenEntry={markCodexSeen}
          onClose={() => setCodexOpen(false)}
        />
      ) : null}
    </div>
  );
}
