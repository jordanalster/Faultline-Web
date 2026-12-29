import { useState } from 'react';
import { ChevronRight, Plus, Trash2 } from 'lucide-react';
import { CHASSIS, ORIGINS, STAKES_MODES } from '../data/catalog';
import { getSortieScript } from '../data/ops';
import { formatCredits, formatSavedTime24, getMostRecentCampaign } from '../engine/persistence';
import { useGame } from '../store/gameStore';
import { StoryViewportImage } from '../components/StoryViewportImage';

export function StartMenuScreen() {
  const { state, loadSlot, deleteSlot, openNewCampaign } = useGame();
  const [confirmDeleteSlot, setConfirmDeleteSlot] = useState<number | null>(null);

  const recent = getMostRecentCampaign(state.saveStore);
  const recentSortieCode = recent?.activeSortie
    ? getSortieScript(recent.activeSortie.contractId)?.code ?? recent.activeSortie.contractId
    : null;

  return (
    <main className="flex min-h-dvh flex-col px-4 pt-4 pb-8 pt-safe pb-safe">
      <div className="relative overflow-hidden rounded-sm border border-[#343B32] bg-[#151914]">
        <StoryViewportImage
          src="/assets/aistudio/fracture-banner_6dc4e92b.webp"
          alt="Thirty-ton ground walkers staged inside the Sinks under sleet"
          orientation="landscape"
          heightClass="h-44 sm:h-52"
          className="rounded-none border-0"
        />
        <div className="border-t border-[#343B32] bg-[#151914] px-4 py-4">
          <h1 className="font-stencil text-4xl font-bold leading-none tracking-[0.12em] text-[#D8D7C8] sm:text-5xl">
            FAULTLINE
          </h1>
          <p className="font-stencil mt-1 text-xs tracking-[0.2em] text-[#D69A3A]">
            SINKS OPERATIONS TERMINAL
          </p>
        </div>
      </div>

      {recent ? (
        <section className="mt-4">
          <button
            type="button"
            onClick={() => loadSlot(recent.slotId)}
            className="w-full rounded-sm border border-[#D69A3A]/70 bg-[#1F251C] p-4 text-left transition-colors hover:border-[#D69A3A] hover:bg-[#2D3628]"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="font-stencil text-sm font-bold tracking-[0.12em] text-[#D69A3A]">
                RESUME CAMPAIGN
              </span>
              <ChevronRight className="h-4 w-4 shrink-0 text-[#D69A3A]" aria-hidden="true" />
            </div>

            <div className="mt-2 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
              <span className="font-stencil text-2xl font-bold text-[#D8D7C8]">
                {recent.callsign}
              </span>
              <span className="tabular-telemetry text-xs text-[#A2A496]">
                DEBT {formatCredits(recent.debt)}
              </span>
            </div>

            <p className="mt-1 text-xs text-[#A2A496]">
              <span>{ORIGINS[recent.origin].code}</span>
              <span className="mx-1.5" aria-hidden="true">
                ·
              </span>
              <span>{CHASSIS[recent.chassis].designation}</span>
              <span className="mx-1.5" aria-hidden="true">
                ·
              </span>
              <span>{STAKES_MODES[recent.stakesMode].label}</span>
            </p>

            {recent.permadied ? (
              <p className="font-stencil mt-2 border-t border-[#343B32] pt-2 text-xs font-bold tracking-[0.1em] text-[#D46B5E]">
                UNIT LOST · IRONMAN ARCHIVED
              </p>
            ) : recent.activeSortie && recentSortieCode ? (
              <p className="font-stencil mt-2 border-t border-[#343B32] pt-2 text-xs font-bold tracking-[0.1em] text-[#D69A3A]">
                SORTIE IN PROGRESS · {recentSortieCode}
              </p>
            ) : (
              <p className="tabular-telemetry mt-2 border-t border-[#343B32] pt-2 text-[11px] text-[#7DA36B]">
                BAY 2 STANDBY · SAVED {formatSavedTime24(recent.updatedAtMs)}
              </p>
            )}
          </button>
        </section>
      ) : null}

      <section className="mt-3">
        <button
          type="button"
          onClick={() => openNewCampaign(null)}
          className={`flex min-h-[48px] w-full items-center justify-center gap-2 rounded-sm border px-4 font-stencil text-base font-bold tracking-[0.12em] transition-colors ${
            recent
              ? 'border-[#4E5B45] bg-[#2D3628] text-[#D8D7C8] hover:border-[#D69A3A]'
              : 'border-[#D69A3A] bg-[#D69A3A] text-[#0E110E] hover:opacity-90'
          }`}
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>NEW CAMPAIGN</span>
        </button>
      </section>

      <section className="mt-6">
        <div className="mb-2 flex items-center justify-between border-b border-[#343B32] pb-1.5">
          <h2 className="font-stencil text-sm font-semibold tracking-[0.12em] text-[#A2A496]">
            SAVE SLOTS (3)
          </h2>
          <span className="tabular-telemetry text-[11px] text-[#8C9187]">
            LOCAL STORAGE
          </span>
        </div>

        <div className="space-y-2.5">
          {state.saveStore.slots.map((slot, index) => {
            if (!slot) {
              return (
                <div
                  key={index}
                  className="flex items-center justify-between gap-3 rounded-sm border border-[#343B32] bg-[#151914] px-3 py-2.5"
                >
                  <div>
                    <p className="tabular-telemetry text-[11px] text-[#8C9187]">
                      SLOT 0{index + 1}
                    </p>
                    <p className="text-xs text-[#A2A496]">Empty bay ledger</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => openNewCampaign(index)}
                    className="min-h-[44px] whitespace-nowrap shrink-0 rounded-sm border border-[#4E5B45] bg-[#1F251C] px-3 font-stencil text-xs font-semibold tracking-[0.1em] text-[#D8D7C8] transition-colors hover:border-[#D69A3A]"
                  >
                    INITIALIZE
                  </button>
                </div>
              );
            }

            const activeCode = slot.activeSortie
              ? getSortieScript(slot.activeSortie.contractId)?.code ?? slot.activeSortie.contractId
              : null;
            const isConfirmingDelete = confirmDeleteSlot === index;

            return (
              <div
                key={index}
                className="rounded-sm border border-[#343B32] bg-[#151914] p-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                      <span className="tabular-telemetry text-[11px] text-[#8C9187]">
                        0{index + 1}
                      </span>
                      <span className="font-stencil truncate text-base font-bold text-[#D8D7C8]">
                        {slot.callsign}
                      </span>
                      <span className="text-[11px] text-[#A2A496]">
                        {ORIGINS[slot.origin].code}
                      </span>
                    </div>
                    <p className="mt-0.5 truncate text-xs text-[#8C9187]">
                      {CHASSIS[slot.chassis].designation}
                    </p>
                    <p className="tabular-telemetry mt-1 text-[11px] text-[#A2A496]">
                      {formatCredits(slot.credits)} · DEBT {formatCredits(slot.debt)}
                    </p>
                    {slot.activeSortie && activeCode ? (
                      <p className="font-stencil mt-1 text-[11px] font-semibold tracking-[0.08em] text-[#D69A3A]">
                        SORTIE IN PROGRESS · {activeCode}
                      </p>
                    ) : slot.permadied ? (
                      <p className="font-stencil mt-1 text-[11px] font-semibold tracking-[0.08em] text-[#D46B5E]">
                        IRONMAN LOST
                      </p>
                    ) : (
                      <p className="tabular-telemetry mt-1 text-[11px] text-[#7DA36B]">
                        {slot.lastSaveLabel} · {formatSavedTime24(slot.updatedAtMs)}
                      </p>
                    )}
                  </div>
                </div>

                {isConfirmingDelete ? (
                  <div className="mt-3 flex items-center gap-2 border-t border-[#343B32] pt-2.5">
                    <span className="flex-1 text-xs text-[#D46B5E]">
                      Erase slot 0{index + 1}?
                    </span>
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteSlot(null)}
                      className="min-h-[44px] whitespace-nowrap rounded-sm border border-[#4E5B45] bg-[#1F251C] px-3 font-stencil text-xs tracking-[0.08em] text-[#D8D7C8]"
                    >
                      CANCEL
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        deleteSlot(index);
                        setConfirmDeleteSlot(null);
                      }}
                      className="min-h-[44px] whitespace-nowrap rounded-sm border border-[#B84537] bg-[#B84537] px-3 font-stencil text-xs font-bold tracking-[0.08em] text-[#D8D7C8]"
                    >
                      DELETE
                    </button>
                  </div>
                ) : (
                  <div className="mt-3 flex items-center gap-2 border-t border-[#343B32] pt-2.5">
                    <button
                      type="button"
                      onClick={() => loadSlot(index)}
                      className="min-h-[44px] flex-1 rounded-sm border border-[#4E5B45] bg-[#2D3628] px-3 font-stencil text-xs font-semibold tracking-[0.1em] text-[#D8D7C8] transition-colors hover:border-[#D69A3A]"
                    >
                      LOAD
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteSlot(index)}
                      aria-label={`Delete save slot ${index + 1}`}
                      className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-sm border border-[#343B32] bg-[#1F251C] text-[#A2A496] transition-colors hover:border-[#B84537] hover:text-[#D46B5E]"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </main>
  );
}
