import { useState } from 'react';
import { MOTIVATIONS, ORIGINS, STAKES_MODES } from '../../data/catalog';
import { computeBrokerInterest } from '../../engine/hangarEconomy';
import { formatCredits, formatSavedTime24 } from '../../engine/persistence';
import type { CampaignLedger } from '../../types/game';

interface LedgerTabProps {
  campaign: CampaignLedger;
  onPayDebt: (amountCr: number) => void;
}

const PRESET_PAYMENTS = [1000, 5000, 10000];

export function LedgerTab({ campaign, onPayDebt }: LedgerTabProps) {
  const origin = ORIGINS[campaign.origin];
  const motivation = MOTIVATIONS[campaign.motivation];
  const stakes = STAKES_MODES[campaign.stakesMode];
  const [pendingAmount, setPendingAmount] = useState<number | null>(null);

  const maxPayable = Math.min(Math.max(0, campaign.credits), Math.max(0, campaign.debt));
  const canPayFull = campaign.credits >= campaign.debt && campaign.debt > 0;

  const confirmAmount =
    pendingAmount !== null
      ? Math.min(pendingAmount, Math.max(0, campaign.credits), Math.max(0, campaign.debt))
      : null;

  const projectedCredits = confirmAmount !== null ? Math.max(0, campaign.credits - confirmAmount) : 0;
  const projectedDebt = confirmAmount !== null ? Math.max(0, campaign.debt - confirmAmount) : 0;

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

      {/* PAY DOWN DEBT card */}
      <div className="rounded-sm border border-[#4E5B45] bg-[#151914] p-3.5">
        <div className="flex items-center justify-between gap-2 border-b border-[#343B32] pb-1.5">
          <h3 className="font-stencil text-xs font-semibold tracking-[0.12em] text-[#D69A3A]">
            PAY DOWN DEBT
          </h3>
          {campaign.debt <= 0 ? (
            <span className="font-stencil rounded-sm border border-[#7DA36B]/80 bg-[#7DA36B]/15 px-2 py-0.5 text-[10px] font-bold tracking-[0.08em] text-[#7DA36B]">
              PRINCIPAL CLEARED · 0 CR OWED
            </span>
          ) : (
            <span className="tabular-telemetry text-[10px] text-[#A2A496]">
              MAX {formatCredits(maxPayable)}
            </span>
          )}
        </div>

        {campaign.debt > 0 ? (
          <div className="mt-3 space-y-2.5">
            <div className="grid grid-cols-2 gap-2">
              {PRESET_PAYMENTS.map((amt) => {
                const disabled = campaign.credits < amt;
                const cappedAmt = Math.min(amt, campaign.debt);
                return (
                  <button
                    key={amt}
                    type="button"
                    disabled={disabled}
                    onClick={() => setPendingAmount(cappedAmt)}
                    className={`min-h-[44px] rounded-sm border px-2 font-stencil text-xs font-bold tracking-[0.08em] transition-colors ${
                      disabled
                        ? 'cursor-not-allowed border-[#343B32] bg-[#0E110E] text-[#6F756C]'
                        : pendingAmount === cappedAmt
                          ? 'border-[#D69A3A] bg-[#2D3628] text-[#D69A3A]'
                          : 'border-[#4E5B45] bg-[#1F251C] text-[#D8D7C8] hover:border-[#D69A3A]'
                    }`}
                  >
                    {formatCredits(amt)}
                  </button>
                );
              })}

              <button
                type="button"
                disabled={maxPayable <= 0}
                onClick={() => setPendingAmount(maxPayable)}
                className={`min-h-[44px] rounded-sm border px-2 font-stencil text-xs font-bold tracking-[0.08em] transition-colors ${
                  maxPayable <= 0
                    ? 'cursor-not-allowed border-[#343B32] bg-[#0E110E] text-[#6F756C]'
                    : pendingAmount === maxPayable
                      ? 'border-[#D69A3A] bg-[#2D3628] text-[#D69A3A]'
                      : 'border-[#D69A3A]/80 bg-[#1F251C] text-[#D69A3A] hover:border-[#D69A3A]'
                }`}
              >
                {canPayFull ? 'PAY IN FULL' : 'PAY MAX'}
              </button>
            </div>

            {confirmAmount !== null && confirmAmount > 0 ? (
              <div className="rounded-sm border border-[#D69A3A]/80 bg-[#0E110E] p-3">
                <p className="font-stencil text-xs font-bold tracking-[0.1em] text-[#D69A3A]">
                  PAY {formatCredits(confirmAmount)} TOWARD DEBT?
                </p>
                <div className="tabular-telemetry mt-2 grid grid-cols-2 gap-2 text-[11px]">
                  <div>
                    <span className="text-[#8C9187]">CREDITS AFTER</span>
                    <p className="font-semibold text-[#7DA36B]">
                      {formatCredits(projectedCredits)}
                    </p>
                  </div>
                  <div>
                    <span className="text-[#8C9187]">DEBT AFTER</span>
                    <p className="font-semibold text-[#E08A7E]">
                      {formatCredits(projectedDebt)}
                    </p>
                  </div>
                </div>
                <div className="mt-2.5 flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      onPayDebt(confirmAmount);
                      setPendingAmount(null);
                    }}
                    className="min-h-[44px] flex-1 rounded-sm border border-[#D69A3A] bg-[#D69A3A] px-3 font-stencil text-xs font-bold tracking-[0.1em] text-[#0E110E] transition-opacity hover:opacity-90"
                  >
                    CONFIRM PAYMENT
                  </button>
                  <button
                    type="button"
                    onClick={() => setPendingAmount(null)}
                    className="min-h-[44px] rounded-sm border border-[#4E5B45] bg-[#1F251C] px-3 font-stencil text-xs font-semibold tracking-[0.1em] text-[#D8D7C8] transition-colors hover:border-[#D69A3A]"
                  >
                    CANCEL
                  </button>
                </div>
              </div>
            ) : null}

            <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-0.5 border-t border-[#343B32] pt-2 text-[10px] tabular-telemetry">
              <span className="font-stencil tracking-[0.08em] text-[#A2A496]">
                INTEREST 2% PER SORTIE
              </span>
              <span className="font-semibold text-[#E08A7E]">
                NEXT INTEREST ~{formatCredits(computeBrokerInterest(campaign.debt))}
              </span>
            </div>

            <p className="text-[11px] leading-snug text-[#8C9187]">
              Reduces principal directly. Broker interest posts each settled sortie.
            </p>
          </div>
        ) : (
          <p className="mt-2 text-xs text-[#A2A496]">
            Bay 2 principal balance is clear. Keep your ledger clean.
          </p>
        )}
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
