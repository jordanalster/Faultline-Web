import { X } from 'lucide-react';
import { formatCredits } from '../../engine/persistence';
import type { RefillInvoice } from '../../types/hangar';

interface RefillInvoiceCardProps {
  invoice: RefillInvoice;
  onDismiss: () => void;
}

export function RefillInvoiceCard({ invoice, onDismiss }: RefillInvoiceCardProps) {
  return (
    <section
      aria-label="Bay 2 Invoice"
      className="mb-3 rounded-sm border border-[#D69A3A]/80 bg-[#1F251C] p-3.5"
    >
      <div className="flex items-start justify-between gap-2 border-b border-[#343B32] pb-2">
        <div>
          <h2 className="font-stencil text-base font-bold tracking-[0.12em] text-[#D69A3A]">
            BAY 2 INVOICE
          </h2>
          <p className="tabular-telemetry text-[11px] text-[#A2A496]">
            {invoice.contractCode} {invoice.abandoned ? '· ABANDONED' : '· RETURNED'}
          </p>
        </div>
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss invoice"
          className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-sm border border-[#343B32] bg-[#151914] text-[#A2A496] hover:border-[#D69A3A] hover:text-[#D8D7C8]"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      <div className="tabular-telemetry mt-2.5 space-y-1.5 text-xs">
        <div className="flex justify-between gap-2">
          <span className="text-[#A2A496]">Contract payout</span>
          <span className="font-semibold text-[#7DA36B]">
            +{formatCredits(invoice.payoutCr)}
          </span>
        </div>

        <div className="flex justify-between gap-2">
          <span className="text-[#A2A496]">Hangar Ammo Refill</span>
          <span className="font-semibold text-[#E08A7E]">
            −{formatCredits(invoice.refillCostCr)}
          </span>
        </div>

        {invoice.lines.length > 0 ? (
          <div className="space-y-0.5 rounded-sm border border-[#343B32] bg-[#151914] px-2.5 py-2 text-[11px] text-[#A2A496]">
            {invoice.lines.map((line) => (
              <div key={line.weaponId} className="flex justify-between gap-2">
                <span>
                  {line.hudLabel} {line.roundsMissing} {line.unitWord} × {line.unitPriceCr}
                </span>
                <span className="text-[#D8D7C8]">−{formatCredits(line.subtotalCr)}</span>
              </div>
            ))}
          </div>
        ) : null}

        <div className="flex justify-between gap-2 border-t border-[#343B32] pt-2 text-sm font-semibold">
          <span className="font-stencil tracking-[0.1em] text-[#D8D7C8]">NET</span>
          <span className={invoice.netCr >= 0 ? 'text-[#7DA36B]' : 'text-[#E08A7E]'}>
            {invoice.netCr >= 0 ? '+' : '−'}
            {formatCredits(Math.abs(invoice.netCr))}
          </span>
        </div>

        {invoice.debtAddedCr > 0 ? (
          <p className="text-[11px] text-[#E08A7E]">
            Unpaid refill added to debt: +{formatCredits(invoice.debtAddedCr)}
          </p>
        ) : null}

        <div className="border-t border-[#343B32] pt-2">
          <div className="flex justify-between gap-2">
            <span className="font-stencil text-xs tracking-[0.1em] text-[#D69A3A]">
              RATING POINTS
            </span>
            <span className="font-semibold text-[#7DA36B]">+{invoice.xpAwarded}</span>
          </div>
          <p className="mt-0.5 text-[11px] text-[#A2A496]">
            {invoice.xpReasons.join(' · ')}
          </p>
        </div>
      </div>

      <p className="mt-2.5 border-t border-[#343B32] pt-2 text-xs italic text-[#D8D7C8]/85">
        Gunther West: “{invoice.guntherLine}”
      </p>
    </section>
  );
}
