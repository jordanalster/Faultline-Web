import type {
  ChassisId,
  ChassisSpec,
  CodexEntry,
  MotivationId,
  MotivationSpec,
  OriginId,
  OriginSpec,
  StakesMode,
  StakesModeSpec,
  StatKey,
} from '../types/game';
import type { SpeakerId } from '../types/story';

export const ORIGINS: Record<OriginId, OriginSpec> = {
  LEASE_BOUND: {
    id: 'LEASE_BOUND',
    code: 'DEBTOR',
    label: 'Lease-Bound',
    startingDebt: 180000,
    startingCredits: 22000,
    bonuses: { gunnery: 0, reflexes: 1, thermalDiscipline: 2, nerve: 1 },
    crewHook: 'Tig calls you "Leash" — respects pilots who bleed heat before cracking a block.',
    summary: 'Syndicate chassis contract signed in red ink. Steep interest, clean radiator habits.',
  },
  RIM_SCAVENGER: {
    id: 'RIM_SCAVENGER',
    code: 'SALVOR',
    label: 'Rim Scavenger',
    startingDebt: 95000,
    startingCredits: 34000,
    bonuses: { gunnery: 0, reflexes: 2, thermalDiscipline: 1, nerve: 1 },
    crewHook: 'Tig ribs you about prying copper off dead turbines, but Ross trusts your ears.',
    summary: 'Raised on rust spans outside the tariff line. Quick hands, lean ledger, scavenged rigs.',
  },
  CASHIERED_REGULAR: {
    id: 'CASHIERED_REGULAR',
    code: 'EX-LINE',
    label: 'Cashiered Regular',
    startingDebt: 135000,
    startingCredits: 26000,
    bonuses: { gunnery: 2, reflexes: 0, thermalDiscipline: 0, nerve: 2 },
    crewHook: 'Tig mocks your "Textbook" posture. Doc recognizes the old garrison stamp on your seal.',
    summary: 'Discharged off an interior rail battery. Straight sightlines, iron pulse under incoming fire.',
  },
};

export const ORIGIN_LIST: OriginSpec[] = [
  ORIGINS.LEASE_BOUND,
  ORIGINS.RIM_SCAVENGER,
  ORIGINS.CASHIERED_REGULAR,
];

export const MOTIVATIONS: Record<MotivationId, MotivationSpec> = {
  mot_sinks_ledger: {
    id: 'mot_sinks_ledger',
    title: 'Clear the Sinks Ledger',
    description: 'Buy out the lien on your chassis seal and walk clear of broker paper.',
  },
  mot_missing_survey: {
    id: 'mot_missing_survey',
    title: 'Find the Missing Survey',
    description: 'A rail-core survey rig went quiet past Mile 14. Someone in the Sinks knows why.',
  },
  mot_rim_permit: {
    id: 'mot_rim_permit',
    title: 'Earn a Rim Permit',
    description: 'Stack clean sortie stamps until the transit board signs an outbound pass.',
  },
  mot_name_to_clear: {
    id: 'mot_name_to_clear',
    title: 'A Name to Clear',
    description: 'The tribunal buried the truth beneath steel and ash. You want the original log.',
  },
  mot_payback: {
    id: 'mot_payback',
    title: 'Payback',
    description: 'Redline left a crew on cold concrete once. You intend to balance the weight.',
  },
  mot_nothing_left: {
    id: 'mot_nothing_left',
    title: 'Nothing Left Up-Line',
    description: 'No home depot, no pension, just thirty tons of iron and tonight’s contract.',
  },
};

export const MOTIVATION_LIST: MotivationSpec[] = [
  MOTIVATIONS.mot_sinks_ledger,
  MOTIVATIONS.mot_missing_survey,
  MOTIVATIONS.mot_rim_permit,
  MOTIVATIONS.mot_name_to_clear,
  MOTIVATIONS.mot_payback,
  MOTIVATIONS.mot_nothing_left,
];

export const CHASSIS: Record<ChassisId, ChassisSpec> = {
  SCOUT: {
    id: 'SCOUT',
    designation: 'RJ-14 KESTREL',
    tonnage: 26,
    optics: 'Red visor slit',
    hull: 95,
    heatCap: 80,
    maxStability: 100,
    maxAmmo: 10,
    roleNote: 'Ground skip-hop capable',
    handlingNote: 'Nimble dodge/flank edge; light armor plates.',
    imageSrc: '/assets/aistudio/mech-scout_a83fdb15.webp',
    canSkipHop: true,
    requiresBraceForHeavy: false,
    heavyMovePenalty: false,
    smallArmsBonus: 0,
  },
  ASSAULT: {
    id: 'ASSAULT',
    designation: 'BP-32 BASTION',
    tonnage: 38,
    optics: 'Twin amber cameras',
    hull: 150,
    heatCap: 100,
    maxStability: 100,
    maxAmmo: 12,
    roleNote: 'Balanced line brawler',
    handlingNote: 'Forgiving hull buffer with steady radiator margin.',
    imageSrc: '/assets/aistudio/mech-assault_85f8a870.webp',
    canSkipHop: false,
    requiresBraceForHeavy: false,
    heavyMovePenalty: false,
    smallArmsBonus: 0,
  },
  HEAVY_BIPED: {
    id: 'HEAVY_BIPED',
    designation: 'QS-51 ANVIL // BRACED BIPED',
    tonnage: 54,
    optics: 'Triple green optics',
    hull: 135,
    heatCap: 115,
    maxStability: 110,
    maxAmmo: 14,
    roleNote: 'Braced fire platform',
    handlingNote: 'Must brace for heavy guns; steady with small arms.',
    imageSrc: '/assets/aistudio/mech-heavy-biped_dc9f3b9c.webp',
    canSkipHop: false,
    requiresBraceForHeavy: true,
    heavyMovePenalty: false,
    smallArmsBonus: 4,
  },
  HEAVY_QUAD: {
    id: 'HEAVY_QUAD',
    designation: 'QS-51 ANVIL // QUAD',
    tonnage: 54,
    optics: 'Triple green optics',
    hull: 145,
    heatCap: 115,
    maxStability: 125,
    maxAmmo: 14,
    roleNote: 'Four-leg gun carriage',
    handlingNote: 'Slower and durable; fires heavy guns on the move with slight recoil penalty.',
    imageSrc: '/assets/aistudio/mech-heavy-quad_e631a646.webp',
    canSkipHop: false,
    requiresBraceForHeavy: false,
    heavyMovePenalty: true,
    smallArmsBonus: 0,
  },
};

export const CHASSIS_LIST: ChassisSpec[] = [
  CHASSIS.SCOUT,
  CHASSIS.ASSAULT,
  CHASSIS.HEAVY_BIPED,
  CHASSIS.HEAVY_QUAD,
];

export const STAKES_MODES: Record<StakesMode, StakesModeSpec> = {
  CONTRACTOR: {
    id: 'CONTRACTOR',
    label: 'Contractor',
    shortRule: 'Saves every beat',
    checkpointNote: 'Autosaves at sortie start, after every resolved beat, and on return to Bay 2.',
    detail: 'Standard broker terms. Reloading returns you cleanly to the start of your current beat.',
  },
  MANUAL_EJECT: {
    id: 'MANUAL_EJECT',
    label: 'Manual-Eject',
    shortRule: 'Start + mid-op checkpoint',
    checkpointNote: 'Autosaves at sortie start, one mid-op checkpoint, and on sortie completion.',
    detail: 'Between checkpoints, reloading resets you to the last stamped checkpoint.',
  },
  IRONMAN: {
    id: 'IRONMAN',
    label: 'Ironman',
    shortRule: 'Single live save · Permadeath',
    checkpointNote: 'Overwrites one live record on every action. Hull breach loss is permanent.',
    detail: 'No second chances. Every resolved roll locks permanently into the ledger.',
  },
};

export const STAKES_MODE_LIST: StakesModeSpec[] = [
  STAKES_MODES.CONTRACTOR,
  STAKES_MODES.MANUAL_EJECT,
  STAKES_MODES.IRONMAN,
];

export const STAT_LABELS: Record<StatKey, { short: string; label: string }> = {
  gunnery: { short: 'GUN', label: 'Gunnery' },
  reflexes: { short: 'REF', label: 'Reflexes' },
  thermalDiscipline: { short: 'THM', label: 'Thermal Discipline' },
  nerve: { short: 'NRV', label: 'Nerve' },
};

export const SPEAKER_META: Record<
  SpeakerId,
  { accentBorder: string; accentText: string; badgeBg: string; label: string }
> = {
  GUNTHER_WEST: {
    accentBorder: 'border-[#D69A3A]/50',
    accentText: 'text-[#D69A3A]',
    badgeBg: 'bg-[#D69A3A]/15 text-[#D69A3A]',
    label: 'BROKER · BAY 2',
  },
  ROSSI: {
    accentBorder: 'border-[#7DA36B]/50',
    accentText: 'text-[#7DA36B]',
    badgeBg: 'bg-[#7DA36B]/15 text-[#7DA36B]',
    label: 'FLIGHT LEAD · ROSS-02',
  },
  TIG: {
    accentBorder: 'border-[#D69A3A]/45',
    accentText: 'text-[#D69A3A]',
    badgeBg: 'bg-[#D69A3A]/15 text-[#D69A3A]',
    label: 'FLANK · TIG-09',
  },
  DOC: {
    accentBorder: 'border-[#8D4E2F]/60',
    accentText: 'text-[#C88462]',
    badgeBg: 'bg-[#8D4E2F]/20 text-[#D8A589]',
    label: 'BAY MEDIC',
  },
  STATIC: {
    accentBorder: 'border-[#7DA36B]/45',
    accentText: 'text-[#7DA36B]',
    badgeBg: 'bg-[#7DA36B]/15 text-[#7DA36B]',
    label: 'EW COMMS · STATIC-4',
  },
  ASHHOUND: {
    accentBorder: 'border-[#B84537]/60',
    accentText: 'text-[#D46B5E]',
    badgeBg: 'bg-[#B84537]/20 text-[#E08A7E]',
    label: 'REDLINE · ASHHOUND',
  },
  RIVET_8: {
    accentBorder: 'border-[#B84537]/60',
    accentText: 'text-[#E08A7E]',
    badgeBg: 'bg-[#B84537]/20 text-[#E08A7E]',
    label: 'INDEPENDENT · RIVET-8',
  },
  DROZ: {
    accentBorder: 'border-[#7DA36B]/55',
    accentText: 'text-[#9BB88A]',
    badgeBg: 'bg-[#7DA36B]/15 text-[#9BB88A]',
    label: 'HEAVY · ANVIL-4',
  },
  OKAFOR: {
    accentBorder: 'border-[#D69A3A]/55',
    accentText: 'text-[#D69A3A]',
    badgeBg: 'bg-[#D69A3A]/15 text-[#D69A3A]',
    label: 'RIMLINE UNION · OKAFOR',
  },
  CLERK: {
    accentBorder: 'border-[#B84537]/55',
    accentText: 'text-[#E08A7E]',
    badgeBg: 'bg-[#B84537]/15 text-[#E08A7E]',
    label: 'K-TRUST · AUDIT CLERK',
  },
  NEEDLE_3: {
    accentBorder: 'border-[#7DA36B]/55',
    accentText: 'text-[#9BB88A]',
    badgeBg: 'bg-[#7DA36B]/15 text-[#9BB88A]',
    label: 'SCOUT · NEEDLE-3',
  },
  DELGADO: {
    accentBorder: 'border-[#D69A3A]/45',
    accentText: 'text-[#D69A3A]',
    badgeBg: 'bg-[#D69A3A]/15 text-[#D69A3A]',
    label: 'TAPROOM · SECTOR 04',
  },
  BAILIFF: {
    accentBorder: 'border-[#B84537]/55',
    accentText: 'text-[#E08A7E]',
    badgeBg: 'bg-[#B84537]/15 text-[#E08A7E]',
    label: 'K-TRUST · LIQUIDATION',
  },
  DANNY: {
    accentBorder: 'border-[#D69A3A]/45',
    accentText: 'text-[#D69A3A]',
    badgeBg: 'bg-[#D69A3A]/15 text-[#D69A3A]',
    label: 'BURNER · WICK-7',
  },
  TOMMY: {
    accentBorder: 'border-[#4E5B45]',
    accentText: 'text-[#A2A496]',
    badgeBg: 'bg-[#2D3628] text-[#D8D7C8]',
    label: 'YARD HAND · SPARE SCOUT LIST',
  },
  SYSTEM: {
    accentBorder: 'border-[#4E5B45]',
    accentText: 'text-[#A2A496]',
    badgeBg: 'bg-[#2D3628] text-[#D8D7C8]',
    label: 'CHASSIS LOG',
  },
};

export const CODEX_ENTRIES: CodexEntry[] = [
  {
    id: 'combat_telemetry_odds',
    title: 'COMBAT TELEMETRY & ODDS',
    category: 'OPERATIONS MANUAL',
    summary: 'How pilot ratings, cockpit heat, leg stability, and ground-locked thrusters govern every sortie choice.',
    unlockedByDefault: true,
    sections: [
      {
        heading: '1–20 Pilot Ratings',
        body: 'Gunnery sharpens primary and heavy weapon fire. Reflexes governs stealth, evasion, and skip-hop timing. Thermal Discipline keeps radiator margins clean under sustained fire. Nerve steadies close-in pressure and rival standoffs.',
      },
      {
        heading: 'Word-Tier Odds Only',
        body: 'Cockpit optics never promise exact percentages in a sleet storm. Risky calls display three broad estimates: LIKELY (strong footing), RISKY (contested margin), or LONG SHOT (bad geometry or strained hardware), paired with one short cause line.',
      },
      {
        heading: 'Heat Redline (75% / 90%)',
        body: 'Pushing past 75% radiator load muddies tracking and strains actuators. Above 90%, firing or bursting invites severe penalties until you vent heat through disciplined bursts or braced pauses.',
      },
      {
        heading: 'Stability & Bracing',
        body: 'A falling walker is scrap. Low stability degrades weapon balance. Heavy braced-biped frames like the QS-51 Anvil must plant and brace before firing heavy ordnance cleanly; quads absorb recoil on the move at a minor penalty.',
      },
      {
        heading: 'Ground-Locked Thrusters',
        body: 'Thirty-to-fifty-ton rigs never deploy by air. Thrusters are short ground-clearing skids and skip-hops over broken rails or blast gaps. Every burst adds heat and wears thruster seals; below half condition, maneuver margins fall sharply.',
      },
      {
        heading: 'Armor Sections & Backup Cams',
        body: 'Incoming hits route across Head, Core, Left Arm, Right Arm, and Legs. Losing an arm knocks its mounted weapon offline. Damaged legs degrade balance. Head at zero cuts primary cameras and forces backup monochrome optics. Core at zero ends the sortie.',
      },
      {
        heading: 'PDAT Auto Turrets by Frame',
        body: 'Point-defense 12.7mm turrets engage diving drones automatically before incoming damage lands, burning 30 rounds and +3 heat per burst. Scouts carry 0 mounts, Heavies carry 1, and Assault frames carry 2. ROSS-02 may intercept incoming drones with normal rolls on every beat.',
      },
      {
        heading: 'Ballistic Weapons & Autoloaders',
        body: 'Every weapon is belt-fed or autoloaded ballistic hardware—autocannons, rotary guns, sabot carbines, cannons, howitzers, mortars, and rockets. No reloads: heat limits firing tempo. Heavy cannons and howitzers cycle their autoloader for one beat after firing.',
      },
      {
        heading: 'Dry Weapons & Emergency Options',
        body: 'When a gun falls below rounds-per-use, its fire choices lock as DRY and turn amber below 25%. Emergency options unlock automatically: close-in melee, jettisoning empty iron to shed weight, or calling wingman ballistic cover.',
      },
      {
        heading: 'Tethered Fiber-Optic Drones',
        body: 'Salvager drones fly on hair-thin glass spools and dive in to detonate—they never shoot. Jamming cannot break a fiber tether, though Priya (STATIC-4) spots their control-signal waterfall early to sharpen intercept timing.',
      },
      {
        heading: 'Parts, Mass & Weight Limits',
        body: 'Every head, torso (with sealed cockpit), arm, leg, generator, thruster, weapon, PDAT, and extra ammo rack adds tonnage. Exceeding your frame weight limit slows movement and penalizes dodge and flank rolls until you trim iron.',
      },
      {
        heading: 'Heavy Leg Configurations',
        body: 'Heavy chassis can swap between Braced Heavy Striders (BP-40, must brace for big guns, +4 small arms) and Quad Siege Carriage (QS-60, higher armor/stability, fires big guns on the move with mild recoil).',
      },
      {
        heading: 'Ammo Racks & Bay Refill',
        body: 'There is no field resupply: rounds persist through every sortie. Back in Bay 2, Gunther bills 3 CR per round, 60 CR per shell, and 90 CR per rocket—unpaid balances roll onto your debt ledger.',
      },
      {
        heading: '1–20 Pilot Leveling',
        body: 'Stats climb slowly from 1 to 20. XP cost escalates every four levels: 1 XP at level 3, 2 XP at 4–7, 3 XP at 8–11, 4 XP at 12–15, and 5 XP at 16–19. Sortie performance awards up to 5 XP per completed op.',
      },
    ],
  },
];

export const CREW_ROSTER = [
  {
    id: 'west',
    name: 'Gunther West',
    callsign: 'BAY 2 BROKER',
    role: 'Contracts & Ledger',
    note: 'Loyal to Bay 2 crews. Keeps Ironway paper readable and flags bad debt clauses before you sign.',
    accent: 'amber' as const,
  },
  {
    id: 'rossi',
    name: 'John Ross',
    callsign: 'ROSS-02',
    role: 'Field Lead',
    note: 'Measured voice on point. Enforces 40-meter viaduct spacing and carries a quiet scar from Kestrel Ridge.',
    accent: 'green' as const,
  },
  {
    id: 'tig',
    name: 'Teague "Tig"',
    callsign: 'TIG-09',
    role: 'Flank Escort',
    note: 'Needles new pilots over the wire to test their temper. Never pulls off a stalled wingman.',
    accent: 'amber' as const,
  },
  {
    id: 'priya',
    name: 'Priya Nair',
    callsign: 'STATIC-4',
    role: 'EW Comms · Base',
    note: 'Reads sleet-band reflections and fiber-optic spools from the Bay 2 listening rack.',
    accent: 'green' as const,
  },
  {
    id: 'doc',
    name: 'Doc',
    callsign: 'BAY MEDIC',
    role: 'Medical & Salvage Triage',
    note: 'Former army medic. Smokes rolled leaf by the drainage grate.',
    accent: 'rust' as const,
  },
];

export const STARTING_STORY_FLAGS: Record<string, boolean> = {
  codex_combat_telemetry_odds: true,
};

export function createStartingStats(originId: OriginId) {
  const bonuses = ORIGINS[originId].bonuses;
  return {
    gunnery: 3 + bonuses.gunnery,
    reflexes: 3 + bonuses.reflexes,
    thermalDiscipline: 3 + bonuses.thermalDiscipline,
    nerve: 3 + bonuses.nerve,
    unspentXp: 1,
  };
}
