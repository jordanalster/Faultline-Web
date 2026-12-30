import { Plus } from 'lucide-react';
import { CHASSIS, MOTIVATIONS, ORIGINS, STAT_LABELS } from '../../data/catalog';
import { MAX_STAT_LEVEL, canUpgradeStat, upgradeCost } from '../../engine/leveling';
import { CrewRoster } from './CrewRoster';
import type { CrewTalk, CrewTalkChoice } from '../../types/crew';
import type { CampaignLedger, StatKey } from '../../types/game';

interface PilotDossierTabProps {
  campaign: CampaignLedger;
  onUpgradeStat: (stat: StatKey) => void;
  onSelectTalkChoice: (talk: CrewTalk, choice: CrewTalkChoice) => void;
  onReplayPrologue: () => void;
}

const STAT_KEYS: StatKey[] = ['gunnery', 'reflexes', 'thermalDiscipline', 'nerve'];

export function PilotDossierTab({
  campaign,
  onUpgradeStat,
  onSelectTalkChoice,
  onReplayPrologue,
}: PilotDossierTabProps) {
  const origin = ORIGINS[campaign.origin];
  const motivation = MOTIVATIONS[campaign.motivation];
  const chassis = CHASSIS[campaign.chassis];

  return (
    <section className="space-y-3">
      <div className="flex items-center justify-between border-b border-[#343B32] pb-1.5">
        <h2 className="font-stencil text-sm font-semibold tracking-[0.12em] text-[#D69A3A]">
          PILOT DOSSIER
        </h2>
        <span className="tabular-telemetry text-xs font-semibold text-[#7DA36B]">
          UNSPENT POINTS: {campaign.stats.unspentXp}
        </span>
      </div>

      {/* Dossier header card */}
      <div className="rounded-sm border border-[#343B32] bg-[#151914] p-3.5">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h3 className="font-stencil text-2xl font-bold leading-none text-[#D8D7C8]">
              {campaign.callsign}
            </h3>
            {campaign.fullName.trim() ? (
              <p className="mt-0.5 text-xs font-medium text-[#D8D7C8]/85">
                {campaign.fullName.trim()}
              </p>
            ) : null}
            <p className="mt-1 text-xs text-[#D69A3A]">{origin.label} · {origin.code}</p>
          </div>
          <span className="tabular-telemetry text-xs text-[#A2A496]">
            SORTIES {campaign.sortiesCompleted}
          </span>
        </div>

        <div className="mt-3 space-y-1.5 border-t border-[#343B32] pt-2.5 text-xs">
          <p className="text-[#A2A496]">
            <span className="text-[#8C9187]">Chassis:</span>{' '}
            <span className="text-[#D8D7C8]">{chassis.designation}</span>
          </p>
          <p className="text-[#A2A496]">
            <span className="text-[#8C9187]">Motivation:</span>{' '}
            <span className="text-[#D8D7C8]">{motivation.title}</span>
          </p>
        </div>
      </div>

      {/* Slow 1-20 stat leveling */}
      <div className="space-y-2 rounded-sm border border-[#343B32] bg-[#151914] p-3.5">
        <div className="flex items-baseline justify-between border-b border-[#343B32] pb-1.5">
          <h3 className="font-stencil text-xs font-semibold tracking-[0.12em] text-[#D8D7C8]">
            PILOT RATINGS (1–20)
          </h3>
          <span className="font-mono text-[10px] text-[#8C9187]">
            ESCALATING COST
          </span>
        </div>

        {STAT_KEYS.map((stat) => {
          const val = campaign.stats[stat];
          const isMax = val >= MAX_STAT_LEVEL;
          const cost = upgradeCost(val);
          const affordable = canUpgradeStat(val, campaign.stats.unspentXp);
          const pct = Math.min(100, (val / MAX_STAT_LEVEL) * 100);

          return (
            <div
              key={stat}
              className="flex items-center gap-3 rounded-sm border border-[#343B32] bg-[#0E110E] px-3 py-2.5"
            >
              <div className="min-w-0 flex-1">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="font-stencil text-sm font-bold text-[#D8D7C8]">
                    {STAT_LABELS[stat].label}
                  </span>
                  <span className="tabular-telemetry text-xs text-[#7DA36B]">
                    LVL {val}/{MAX_STAT_LEVEL}
                  </span>
                </div>
                <div className="mt-1.5 h-2 w-full overflow-hidden border border-[#343B32] bg-[#151914]">
                  <div
                    className="h-full bg-[#7DA36B] transition-[width] duration-300"
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <p className="tabular-telemetry mt-1 text-[10px] text-[#8C9187]">
                  {isMax ? 'MAX LEVEL' : `NEXT: ${cost} PTS`}
                </p>
              </div>

              <button
                type="button"
                disabled={!affordable}
                onClick={() => onUpgradeStat(stat)}
                aria-label={`Upgrade ${STAT_LABELS[stat].label}`}
                className={`flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-sm border font-mono text-sm font-bold transition-colors ${
                  affordable
                    ? 'border-[#D69A3A] bg-[#D69A3A] text-[#0E110E] hover:opacity-90'
                    : 'cursor-not-allowed border-[#343B32] bg-[#151914] text-[#6F756C]'
                }`}
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          );
        })}

        <p className="pt-1 text-[11px] leading-snug text-[#8C9187]">
          Cost formula: 1 point at level 3 · 2 points (4–7) · 3 points (8–11) · 4 points (12–15) · 5 points (16–19).
        </p>
      </div>

      <CrewRoster campaign={campaign} onSelectTalkChoice={onSelectTalkChoice} />

      <div className="pt-2 text-center">
        <button
          type="button"
          onClick={onReplayPrologue}
          className="min-h-[44px] px-4 font-stencil text-xs font-semibold tracking-[0.14em] text-[#A2A496] underline decoration-[#4E5B45] underline-offset-4 transition-colors hover:text-[#D69A3A] hover:decoration-[#D69A3A]"
        >
          REPLAY PROLOGUE
        </button>
      </div>
    </section>
  );
}
