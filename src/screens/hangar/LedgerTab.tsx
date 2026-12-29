import { MOTIVATIONS, ORIGINS, STAKES_MODES } from '../../data/catalog';
import { formatCredits, formatSavedTime24 } from '../../engine/persistence';
import type { CampaignLedger } from '../../types/game';

interface LedgerTabProps {
  campaign: CampaignLedger;
}

export function LedgerTab({ campaign }: LedgerTabProps) {
  const origin = ORIGINS[campaign.origin];
  const motivation = MOTIVATIONS[campaign.motivation];
  const stakes = STAKES_MODES[campaign.stakesMode];

  return (
    <section className="space-y-3">
      <div className="border-b border-[#343B32] pb-1.5">
        <h2 className="font-stencil text-sm font-semibold tracking-[0.12em] text-[#D69A3A]">
          CONTRACT LEDGER
        </h2>
      </div>

      {/* Summary balances */}
      <div className="grid grid-cols-2 gap-2">
        <div className="rounded-sm border border-[#343B32] bg-[#151914] p-3">
          <p className="font-stencil text-[11px] tracking-[0.1em] text-[#A2A496]">
            CREDITS
          </p>
          <p className="tabular-telemetry mt-1 text-lg font-semibold text-[#7DA36B]">
            {formatCredits(campaign.credits)}
          </p>
        </div>
        <div className="rounded-sm border border-[#343B32] bg-[#151914] p-3">
          <p className="font-stencil text-[11px] tracking-[0.1em] text-[#A2A496]">
            DEBT
          </p>
          <p className="tabular-telemetry mt-1 text-lg font-semibold text-[#E08A7E]">
            {formatCredits(campaign.debt)}
          </p>
        </div>
      </div>

      {/* Account details */}
      <div className="space-y-2 rounded-sm border border-[#343B32] bg-[#151914] p-3.5 text-xs">
        <div className="flex justify-between gap-2 border-b border-[#343B32] pb-2">
          <span className="text-[#A2A496]">Origin</span>
          <span className="font-medium text-[#D8D7C8]">
            {origin.label} ({origin.code})
          </span>
        </div>
        <div className="flex justify-between gap-2 border-b border-[#343B32] pb-2">
          <span className="text-[#A2A496]">Motivation</span>
          <span className="text-right font-medium text-[#D8D7C8]">
            {motivation.title}
          </span>
        </div>
        <div className="flex justify-between gap-2 border-b border-[#343B32] pb-2">
          <span className="text-[#A2A496]">Stakes Mode</span>
          <span className="font-medium text-[#D69A3A]">{stakes.label}</span>
        </div>
        <div className="flex justify-between gap-2">
          <span className="text-[#A2A496]">Last Save</span>
          <span className="tabular-telemetry text-[#D8D7C8]">
            {formatSavedTime24(campaign.updatedAtMs)} · {campaign.lastSaveLabel}
          </span>
        </div>
      </div>

      {/* Newest-first transaction log */}
      <div className="rounded-sm border border-[#343B32] bg-[#151914] p-3">
        <div className="mb-2 flex items-center justify-between border-b border-[#343B32] pb-1.5">
          <h3 className="font-stencil text-xs font-semibold tracking-[0.12em] text-[#D8D7C8]">
            ENTRIES ({campaign.ledgerEntries.length})
          </h3>
          <span className="font-mono text-[10px] text-[#8C9187]">NEWEST FIRST</span>
        </div>

        {campaign.ledgerEntries.length === 0 ? (
          <p className="py-3 text-center text-xs text-[#8C9187]">
            No posted transactions yet. Buy gear or finish a sortie to record entries.
          </p>
        ) : (
          <div className="max-h-72 space-y-1.5 overflow-y-auto">
            {campaign.ledgerEntries.map((entry) => {
              const isIncome = entry.amountCr > 0;
              return (
                <div
                  key={entry.id}
                  className="flex items-center justify-between gap-2 rounded-sm border border-[#343B32] bg-[#0E110E] px-2.5 py-2 text-xs"
                >
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium text-[#D8D7C8]">{entry.label}</p>
                    <p className="tabular-telemetry text-[10px] text-[#8C9187]">
                      {entry.kind.replace('_', ' ')} · {formatSavedTime24(entry.atMs)} · BAL{' '}
                      {formatCredits(entry.balanceCr)}
                    </p>
                  </div>
                  <span
                    className={`tabular-telemetry shrink-0 font-semibold ${
                      isIncome ? 'text-[#7DA36B]' : 'text-[#E08A7E]'
                    }`}
                  >
                    {isIncome ? '+' : '−'}
                    {formatCredits(Math.abs(entry.amountCr))}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Story flags */}
      <div className="rounded-sm border border-[#343B32] bg-[#151914] p-3">
        <h3 className="font-stencil text-xs font-semibold tracking-[0.12em] text-[#D8D7C8]">
          SORTIE FLAGS ({Object.keys(campaign.storyFlags).length})
        </h3>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {Object.keys(campaign.storyFlags).map((flag) => (
            <span
              key={flag}
              className="tabular-telemetry rounded-sm border border-[#343B32] bg-[#1F251C] px-2 py-0.5 text-[10px] text-[#A2A496]"
            >
              {flag}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
