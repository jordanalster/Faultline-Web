import { useState } from 'react';
import { ChevronLeft } from 'lucide-react';
import {
  CHASSIS_LIST,
  MOTIVATION_LIST,
  ORIGIN_LIST,
  ORIGINS,
  STAKES_MODE_LIST,
  STAT_LABELS,
} from '../data/catalog';
import { createStarterLoadout } from '../data/parts';
import { deriveMechStats } from '../engine/loadoutStats';
import { formatCredits, getFirstOpenSlotId } from '../engine/persistence';
import { useGame } from '../store/gameStore';
import { StoryViewportImage } from '../components/StoryViewportImage';
import type { PlayerSex } from '../types/crew';
import type { ChassisId, MotivationId, OriginId, StakesMode, StatKey } from '../types/game';

const STAT_KEYS: StatKey[] = ['gunnery', 'reflexes', 'thermalDiscipline', 'nerve'];

export function NewCampaignScreen() {
  const { state, createCampaign, goToStartMenu } = useGame();
  const [callsign, setCallsign] = useState('BURNER-7');
  const [fullName, setFullName] = useState('');
  const [origin, setOrigin] = useState<OriginId>('LEASE_BOUND');
  const [playerSex, setPlayerSex] = useState<PlayerSex | null>(null);
  const [motivation, setMotivation] = useState<MotivationId>('mot_sinks_ledger');
  const [chassis, setChassis] = useState<ChassisId>('ASSAULT');
  const [stakesMode, setStakesMode] = useState<StakesMode>('CONTRACTOR');

  const targetSlot =
    state.newCampaignTargetSlot !== null
      ? state.newCampaignTargetSlot
      : getFirstOpenSlotId(state.saveStore);

  const selectedOrigin = ORIGINS[origin];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!playerSex) return;
    createCampaign({
      slotId: targetSlot,
      callsign,
      fullName,
      playerSex,
      origin,
      motivation,
      chassis,
      stakesMode,
      difficulty: 'STANDARD',
    });
  };

  return (
    <main className="flex min-h-dvh flex-col px-4 pt-3 pb-10 pt-safe pb-safe">
      <div className="mb-3 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={goToStartMenu}
          className="flex min-h-[44px] items-center gap-1 rounded-sm border border-[#343B32] bg-[#151914] px-3 font-stencil text-xs font-semibold tracking-[0.1em] text-[#D8D7C8] transition-colors hover:border-[#4E5B45]"
        >
          <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          <span>BACK</span>
        </button>
        <span className="tabular-telemetry text-xs text-[#8C9187]">
          SLOT 0{targetSlot + 1} INTAKE
        </span>
      </div>

      <StoryViewportImage
        src="/assets/aistudio/fracture-banner_6dc4e92b.webp"
        alt="Sinks depot rail yard at dusk"
        orientation="landscape"
        heightClass="h-32 sm:h-40"
        badge="NEW BURNER DOSSIER"
      />

      <form onSubmit={handleSubmit} className="mt-4 space-y-6">
        <section>
          <label
            htmlFor="callsign-input"
            className="font-stencil block text-sm font-semibold tracking-[0.12em] text-[#D69A3A]"
          >
            01. Callsign
          </label>
          <input
            id="callsign-input"
            type="text"
            value={callsign}
            onChange={(e) => setCallsign(e.target.value.toUpperCase().slice(0, 18))}
            placeholder="BURNER-7"
            maxLength={18}
            autoCapitalize="characters"
            autoCorrect="off"
            spellCheck={false}
            className="tabular-telemetry mt-2 min-h-[48px] w-full rounded-sm border border-[#4E5B45] bg-[#151914] px-3.5 text-base font-semibold uppercase tracking-[0.08em] text-[#D8D7C8] placeholder-[#8C9187]/60 focus:border-[#D69A3A] focus:outline-none"
          />
        </section>

        <section>
          <label
            htmlFor="name-input"
            className="font-stencil block text-sm font-semibold tracking-[0.12em] text-[#D69A3A]"
          >
            02. Name
          </label>
          <input
            id="name-input"
            type="text"
            value={fullName}
            onChange={(e) => setFullName(e.target.value.slice(0, 32))}
            placeholder="First Last"
            maxLength={32}
            autoCorrect="off"
            spellCheck={false}
            className="mt-2 min-h-[48px] w-full rounded-sm border border-[#4E5B45] bg-[#151914] px-3.5 text-base font-medium text-[#D8D7C8] placeholder-[#8C9187]/60 focus:border-[#D69A3A] focus:outline-none"
          />
          <p className="mt-1.5 text-xs text-[#8C9187]">
            What the crew calls you off the radio.
          </p>
        </section>

        <section>
          <h2 className="font-stencil text-sm font-semibold tracking-[0.12em] text-[#D69A3A]">
            03. Origin Contract
          </h2>
          <div className="mt-2 space-y-2.5">
            {ORIGIN_LIST.map((item) => {
              const active = item.id === origin;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setOrigin(item.id)}
                  className={`w-full rounded-sm border p-3.5 text-left transition-colors ${
                    active
                      ? 'border-[#D69A3A] bg-[#2D3628]'
                      : 'border-[#343B32] bg-[#151914] hover:border-[#4E5B45]'
                  }`}
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="font-stencil text-lg font-bold text-[#D8D7C8]">
                      {item.label}{' '}
                      <span className="text-xs font-semibold text-[#D69A3A]">
                        {item.code}
                      </span>
                    </span>
                    <span className="tabular-telemetry text-[11px] text-[#7DA36B]">
                      {formatCredits(item.startingCredits)}
                    </span>
                  </div>
                  <p className="tabular-telemetry mt-0.5 text-[11px] text-[#D46B5E]">
                    DEBT {formatCredits(item.startingDebt)}
                  </p>
                  <p className="mt-1.5 text-xs leading-snug text-[#A2A496]">
                    {item.summary}
                  </p>
                  <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 border-t border-[#343B32] pt-2 text-[11px]">
                    {STAT_KEYS.map((key) => {
                      const bonus = item.bonuses[key];
                      return (
                        <span
                          key={key}
                          className="tabular-telemetry text-[#A2A496]"
                        >
                          {STAT_LABELS[key].short}{' '}
                          <span className={bonus > 0 ? 'text-[#7DA36B]' : 'text-[#8C9187]'}>
                            {bonus > 0 ? `+${bonus}` : '0'}
                          </span>
                        </span>
                      );
                    })}
                  </div>
                  <p className="mt-1.5 text-[11px] italic text-[#A2A496]">
                    {item.crewHook}
                  </p>
                </button>
              );
            })}
          </div>
        </section>

        <section>
          <h2 className="font-stencil text-sm font-semibold tracking-[0.12em] text-[#D69A3A]">
            04. Player
          </h2>
          <div className="mt-2 grid grid-cols-2 gap-2.5">
            {(['male', 'female'] as const).map((option) => {
              const active = playerSex === option;
              return (
                <button
                  key={option}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setPlayerSex(option)}
                  className={`min-h-[52px] rounded-sm border px-3 font-stencil text-base font-bold tracking-[0.1em] transition-colors ${
                    active
                      ? 'border-[#D69A3A] bg-[#2D3628] text-[#D69A3A]'
                      : 'border-[#343B32] bg-[#151914] text-[#D8D7C8] hover:border-[#4E5B45]'
                  }`}
                >
                  {option === 'male' ? 'MALE' : 'FEMALE'}
                </button>
              );
            })}
          </div>
          <p className="mt-1.5 text-xs text-[#8C9187]">
            Sets how the crew refers to you. No effect on stats.
          </p>
        </section>

        <section>
          <h2 className="font-stencil text-sm font-semibold tracking-[0.12em] text-[#D69A3A]">
            05. Motivation
          </h2>
          <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
            {MOTIVATION_LIST.map((item) => {
              const active = item.id === motivation;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setMotivation(item.id)}
                  className={`min-h-[44px] rounded-sm border p-3 text-left transition-colors ${
                    active
                      ? 'border-[#D69A3A] bg-[#2D3628]'
                      : 'border-[#343B32] bg-[#151914] hover:border-[#4E5B45]'
                  }`}
                >
                  <p className="font-stencil text-sm font-bold text-[#D8D7C8]">
                    {item.title}
                  </p>
                  <p className="mt-1 text-xs leading-snug text-[#A2A496]">
                    {item.description}
                  </p>
                </button>
              );
            })}
          </div>
        </section>

        <section>
          <h2 className="font-stencil text-sm font-semibold tracking-[0.12em] text-[#D69A3A]">
            06. Starting Chassis
          </h2>
          <div className="mt-2 space-y-3">
            {CHASSIS_LIST.map((rig) => {
              const active = rig.id === chassis;
              const starterGross =
                deriveMechStats(createStarterLoadout(rig.id), {}, rig.id).grossTons ?? rig.tonnage;
              return (
                <button
                  key={rig.id}
                  type="button"
                  onClick={() => setChassis(rig.id)}
                  className={`w-full overflow-hidden rounded-sm border text-left transition-colors ${
                    active
                      ? 'border-[#D69A3A] bg-[#2D3628]'
                      : 'border-[#343B32] bg-[#151914] hover:border-[#4E5B45]'
                  }`}
                >
                  <StoryViewportImage
                    src={rig.imageSrc}
                    alt={`${rig.designation} chassis bay preview`}
                    orientation="landscape"
                    heightClass="h-36 sm:h-40"
                    className="rounded-none border-x-0 border-t-0"
                  />
                  <div className="p-3">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <span className="font-stencil text-base font-bold text-[#D8D7C8]">
                        {rig.designation}
                      </span>
                      <span className="tabular-telemetry text-xs text-[#D69A3A]">
                        {starterGross.toFixed(1)}T
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-[#A2A496]">
                      <span>{rig.optics}</span>
                      <span className="mx-1.5" aria-hidden="true">
                        ·
                      </span>
                      <span>{rig.roleNote}</span>
                    </p>
                    <p className="mt-1 text-xs leading-snug text-[#8C9187]">
                      {rig.handlingNote}
                    </p>
                    <div className="tabular-telemetry mt-2 flex items-center gap-4 border-t border-[#343B32] pt-2 text-[11px] text-[#D8D7C8]">
                      <span>HULL {rig.hull}</span>
                      <span>HEAT {rig.heatCap}</span>
                      <span>STAB {rig.maxStability}</span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        <section>
          <h2 className="font-stencil text-sm font-semibold tracking-[0.12em] text-[#D69A3A]">
            07. Stakes Mode
          </h2>
          <div className="mt-2 space-y-2">
            {STAKES_MODE_LIST.map((mode) => {
              const active = mode.id === stakesMode;
              return (
                <button
                  key={mode.id}
                  type="button"
                  onClick={() => setStakesMode(mode.id)}
                  className={`min-h-[44px] w-full rounded-sm border p-3 text-left transition-colors ${
                    active
                      ? 'border-[#D69A3A] bg-[#2D3628]'
                      : 'border-[#343B32] bg-[#151914] hover:border-[#4E5B45]'
                  }`}
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="font-stencil text-base font-bold text-[#D8D7C8]">
                      {mode.label}
                    </span>
                    <span
                      className={`text-[11px] font-medium ${
                        mode.id === 'IRONMAN' ? 'text-[#D46B5E]' : 'text-[#7DA36B]'
                      }`}
                    >
                      {mode.shortRule}
                    </span>
                  </div>
                  <p className="mt-1 text-xs leading-snug text-[#A2A496]">
                    {mode.checkpointNote}
                  </p>
                </button>
              );
            })}
          </div>
        </section>

        <div className="rounded-sm border border-[#343B32] bg-[#151914] p-3">
          <p className="tabular-telemetry text-[11px] text-[#A2A496]">
            STARTING STATS (3 + {selectedOrigin.code} BONUS, 1–20 SCALE)
          </p>
          <div className="tabular-telemetry mt-1.5 grid grid-cols-4 gap-2 text-xs text-[#D8D7C8]">
            {STAT_KEYS.map((key) => (
              <div key={key} className="rounded-sm border border-[#343B32] bg-[#1F251C] px-2 py-1.5 text-center">
                <div className="text-[10px] text-[#8C9187]">{STAT_LABELS[key].short}</div>
                <div className="font-semibold text-[#7DA36B]">
                  {3 + selectedOrigin.bonuses[key]}
                </div>
              </div>
            ))}
          </div>
          <p className="tabular-telemetry mt-2 text-[11px] text-[#8C9187]">
            UNSPENT POINTS: 1
          </p>
        </div>

        <div className="space-y-1.5">
          {!playerSex ? (
            <p className="text-center text-xs text-[#D69A3A]">
              Choose MALE or FEMALE to continue.
            </p>
          ) : null}
          <button
            type="submit"
            disabled={!playerSex}
            className={`min-h-[52px] w-full rounded-sm border px-4 font-stencil text-lg font-bold tracking-[0.12em] transition-opacity ${
              playerSex
                ? 'border-[#D69A3A] bg-[#D69A3A] text-[#0E110E] hover:opacity-90'
                : 'cursor-not-allowed border-[#343B32] bg-[#1F251C] text-[#8C9187] opacity-65'
            }`}
          >
            BEGIN
          </button>
        </div>
      </form>
    </main>
  );
}
