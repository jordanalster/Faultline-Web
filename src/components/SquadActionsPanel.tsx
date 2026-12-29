import type { SelectedSquadAction } from '../types/debrief';

interface SquadActionsPanelProps {
  actions: SelectedSquadAction[];
}

function getAccentClasses(accent: SelectedSquadAction['accent']): {
  border: string;
  callsign: string;
} {
  if (accent === 'green') {
    return {
      border: 'border-[#7DA36B]/55',
      callsign: 'text-[#7DA36B]',
    };
  }
  if (accent === 'amber') {
    return {
      border: 'border-[#D69A3A]/55',
      callsign: 'text-[#D69A3A]',
    };
  }
  return {
    border: 'border-[#4E5B45]',
    callsign: 'text-[#D8D7C8]',
  };
}

export function SquadActionsPanel({ actions }: SquadActionsPanelProps) {
  if (actions.length === 0) return null;

  return (
    <section
      aria-label="Squad actions"
      className="mt-4 rounded-sm border border-[#343B32] bg-[#151914] p-3.5"
    >
      <div className="border-b border-[#343B32] pb-1.5">
        <h2 className="font-stencil text-xs font-semibold tracking-[0.14em] text-[#A2A496]">
          SQUAD ACTIONS
        </h2>
      </div>

      <div className="mt-2.5 space-y-2">
        {actions.map((item) => {
          const accent = getAccentClasses(item.accent);
          return (
            <article
              key={`${item.pilotId}-${item.action.id}`}
              className={`rounded-sm border bg-[#1F251C] p-3 ${accent.border}`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className={`font-stencil text-[11px] font-bold tracking-[0.12em] ${accent.callsign}`}>
                  {item.callsign}
                </span>
                {item.isHot ? (
                  <span className="font-stencil rounded-sm border border-[#B84537]/80 bg-[#B84537]/20 px-1.5 py-0.5 text-[10px] font-bold tracking-[0.08em] text-[#E08A7E]">
                    HOT
                  </span>
                ) : null}
              </div>

              <p className="mt-1 text-xs font-semibold leading-snug text-[#D8D7C8]">
                {item.action.title}
              </p>
              <p className="mt-0.5 text-xs leading-relaxed text-[#A2A496]">
                {item.action.detail}
              </p>
            </article>
          );
        })}
      </div>
    </section>
  );
}
