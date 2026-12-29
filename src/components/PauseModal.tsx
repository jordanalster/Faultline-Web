import { BookOpen, Play, LogOut, X } from 'lucide-react';
import { STAKES_MODES } from '../data/catalog';
import { formatSavedTime24 } from '../engine/persistence';
import { FieldCodex } from './FieldCodex';
import type { CampaignLedger } from '../types/game';

interface PauseModalProps {
  isOpen: boolean;
  codexOpen: boolean;
  campaign: CampaignLedger;
  beatLabel: string;
  onClose: () => void;
  onOpenCodex: () => void;
  onCloseCodex: () => void;
  onOpenCodexEntry?: (entryId: string) => void;
  onReturnToHangar: () => void;
  returnLabel?: string;
  returnNote?: string;
}

export function PauseModal({
  isOpen,
  codexOpen,
  campaign,
  beatLabel,
  onClose,
  onOpenCodex,
  onCloseCodex,
  onOpenCodexEntry,
  onReturnToHangar,
  returnLabel = 'RETURN TO HANGAR',
  returnNote = 'Returning early abandons this active sortie and restores Bay 2.',
}: PauseModalProps) {
  if (!isOpen) return null;

  if (codexOpen) {
    return (
      <FieldCodex
        storyFlags={campaign.storyFlags}
        completedContractIds={campaign.completedContractIds}
        seenIds={campaign.codexSeenIds}
        romance={campaign.romance}
        playerSex={campaign.playerSex}
        onOpenEntry={(entryId) => onOpenCodexEntry?.(entryId)}
        backLabel="PAUSE"
        onBack={onCloseCodex}
        onClose={onClose}
      />
    );
  }

  const stakesSpec = STAKES_MODES[campaign.stakesMode];
  const savedAtMs = campaign.activeSortie?.savedAtMs ?? campaign.updatedAtMs;
  const savedLabel = campaign.activeSortie?.checkpointLabel ?? campaign.lastSaveLabel;
  const savedTime = formatSavedTime24(savedAtMs);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0E110E]/88 p-4 pt-safe pb-safe"
      role="dialog"
      aria-modal="true"
      aria-label="Sortie Paused"
    >
      <div className="flex max-h-[88dvh] w-full max-w-md flex-col overflow-hidden rounded-sm border border-[#4E5B45] bg-[#151914]">
        <div className="flex items-start justify-between border-b border-[#343B32] bg-[#1F251C] px-4 py-3">
          <div>
            <h2 className="font-stencil text-xl font-bold text-[#D8D7C8]">
              SORTIE PAUSED
            </h2>
            <p className="tabular-telemetry mt-0.5 text-xs text-[#A2A496]">
              {beatLabel}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close pause menu"
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-sm border border-[#343B32] bg-[#151914] text-[#D8D7C8] transition-colors hover:border-[#4E5B45] hover:bg-[#2D3628]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="space-y-4 p-4">
          <div className="rounded-sm border border-[#343B32] bg-[#1F251C] p-3">
            <p className="tabular-telemetry text-xs font-medium text-[#7DA36B]">
              LAST SAVED {savedTime} · {savedLabel}
            </p>
            <p className="mt-1.5 text-xs leading-relaxed text-[#A2A496]">
              <span className="font-semibold text-[#D8D7C8]">{stakesSpec.label}:</span>{' '}
              {stakesSpec.checkpointNote}
            </p>
          </div>

          <div className="flex flex-col gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-sm border border-[#D69A3A] bg-[#D69A3A] px-4 font-stencil text-base font-bold tracking-[0.1em] text-[#0E110E] transition-opacity hover:opacity-90"
            >
              <Play className="h-4 w-4" aria-hidden="true" />
              <span>RESUME SORTIE</span>
            </button>

            <button
              type="button"
              onClick={onOpenCodex}
              className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-sm border border-[#4E5B45] bg-[#2D3628] px-4 font-stencil text-sm font-semibold tracking-[0.1em] text-[#D8D7C8] transition-colors hover:border-[#D69A3A]"
            >
              <BookOpen className="h-4 w-4 text-[#D69A3A]" aria-hidden="true" />
              <span>FIELD CODEX</span>
            </button>

            <button
              type="button"
              onClick={onReturnToHangar}
              className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-sm border border-[#B84537]/60 bg-[#1F251C] px-4 font-stencil text-sm font-semibold tracking-[0.1em] text-[#D46B5E] transition-colors hover:border-[#B84537] hover:bg-[#B84537]/15"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              <span>{returnLabel}</span>
            </button>
          </div>
          <p className="text-center text-[11px] text-[#8C9187]">
            {returnNote}
          </p>
        </div>
      </div>
    </div>
  );
}
