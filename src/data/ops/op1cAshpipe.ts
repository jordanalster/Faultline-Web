import type { SortieScript } from '../../types/story';

const SULFUR_IMG = '/assets/aistudio/scene-sulfur-trench.webp';
const SULFUR_FALLBACK = '/assets/aistudio/scene-viaduct-approach_d6dbd0a2.webp';
const ROURKE_DUEL_IMG = '/assets/aistudio/scene-rourke-trench-duel.webp';
const ROURKE_DUEL_FALLBACK = '/assets/aistudio/scene-ashhound-encounter_ebbe30fe.webp';
const PRIYA_ALCOVE_IMG = '/assets/aistudio/scene-priya-alcove.webp';
const PRIYA_ALCOVE_FALLBACK = '/assets/aistudio/scene-war-room_26370edc.webp';
const WAR_ROOM_IMG = '/assets/aistudio/scene-war-room_26370edc.webp';
const HANGAR_IMG = '/assets/aistudio/hangar-bay_b7e123bf.webp';

export const OP_1C_ASHPIPE: SortieScript = {
  contractId: 'act1_c_ashpipe',
  code: 'OP-1C',
  title: 'ASH-PIPE ESCORT',
  location: 'SECTOR 06 // HELIOS SULFUR TRENCH',
  kind: 'MAIN_OP',
  lockedWingmen: ['rossi', 'teague'],
  requiresCompleted: ['act1_event_debt_01'],
  order: 7,
  payoutCredits: 24500,
  enemyMix: [
    '2 Automated Helios Pipe-Wardens',
    'Tethered Culvert Drones',
    'ASHHOUND (Kael Rourke)',
  ],
  briefingSummary:
    'Sweep Helios Corporation’s high-pressure geothermal ash-pipe corridor in Sector 06, clear rogue automated pipe-wardens, and survive whatever is watching from the sulfur rim.',
  completionText: {
    victory: 'Sector 06 ash-pipe sweep logged. Bay 2 logbook is ready for debrief.',
    defeat: 'Torso armor failed in the Sector 06 sulfur trench. Return to Bay 2 for recovery.',
  },
  beats: [
    // B0 — SECTOR 06 // HOT LINE
    {
      id: 'op1c_b0_briefing',
      index: 0,
      phase: 'PRE_SORTIE_BRIEFING',
      location: 'BAY 2 WAR ROOM // NIGHT',
      title: 'SECTOR 06 // HOT LINE',
      imageSrc: WAR_ROOM_IMG,
      imageAlt: 'Yellow-edged Helios work order pinned beside the red-ink audit carbon in Bay 2 War Room',
      imageOrientation: 'portrait',
      imageBadge: 'BRIEFING',
      narration: [
        "Gunther West pins a yellow-edged Helios work order beside the red-ink audit carbon on the War Room board. Sector 06's geothermal ash-pipe corridor has been running forty degrees over municipal spec since Tuesday, and two automated Helios pipe-wardens locked their patrol loops after a pressure fault.",
        'Priya sits at the corner of the table with her acoustic headset slung around her neck, eyes dark from a double shift. Nobody in the room believes Helios is paying twenty-four thousand five hundred credits just to clear two broken patrol drums.',
      ],
      dialogue: [
        {
          speaker: 'GUNTHER_WEST',
          name: 'Gunther West',
          callsign: 'BROKER · BAY 2',
          text: "Helios wants that trench swept and the north gate cleared before their inspectors show up. They're paying twenty-four five. That's a real dent in your note, and I don't like how clean it sounds.",
          motivationText: {
            mot_payback:
              "Same 'maintenance fault' stamp Helios used when they buried your people. Keep your head cool down there.",
          },
        },
        {
          speaker: 'STATIC',
          name: 'Priya Nair',
          callsign: 'STATIC-4',
          text: "Burner, that fog cuts your sight in half, and the pipe is already too hot to read. Watch the culverts. That's where they'll be waiting.",
        },
        {
          speaker: 'ROSSI',
          name: 'Sgt. John Rossi',
          callsign: 'ROSSI-02',
          text: "Stay on my forty-meter spacing. If the pipe's running hot, your radiator won't bleed heat fast down there.",
        },
      ],
      choices: [
        {
          id: 'op1c_b0_check_thermal',
          actionTag: 'OBSERVE',
          label: "Check Priya's thermal overlay for cold pockets along the trench wall.",
          subtext: 'Study the hot-pipe layout before launching',
          risky: false,
          tactic: 'dialogue',
          setFlags: ['op1c_checked_thermal'],
          resolutionSpeaker: 'STATIC',
          resolutionLines: {
            CRIT: "Priya taps two shaded culvert recesses on the screen. 'Stay off the pipe cradle unless you want to cook before anyone shoots.'",
            SUCCESS:
              "Priya taps two shaded culvert recesses on the screen. 'Stay off the pipe cradle unless you want to cook before anyone shoots.'",
            PARTIAL:
              "Priya taps two shaded culvert recesses on the screen. 'Stay off the pipe cradle unless you want to cook before anyone shoots.'",
            FAIL: "Priya taps two shaded culvert recesses on the screen. 'Stay off the pipe cradle unless you want to cook before anyone shoots.'",
          },
          nonRiskyResolutionLine:
            "Priya taps two shaded culvert recesses on the screen. 'Stay off the pipe cradle unless you want to cook before anyone shoots.'",
          nextBeatId: 'op1c_b1_descent',
        },
        {
          id: 'op1c_b0_check_rourke',
          actionTag: 'COMMS',
          label: 'Ask Gunther if Redline Brokerage bid on this corridor.',
          subtext: 'Check whether ASHHOUND might be on the rim',
          risky: false,
          tactic: 'dialogue',
          setFlags: ['op1c_asked_redline'],
          resolutionSpeaker: 'GUNTHER_WEST',
          resolutionLines: {
            CRIT: "Gunther exhales slowly through his teeth. 'Rourke's name wasn't on the bid sheet. That doesn't mean Helios didn't hire him to watch that manifold.'",
            SUCCESS:
              "Gunther exhales slowly through his teeth. 'Rourke's name wasn't on the bid sheet. That doesn't mean Helios didn't hire him to watch that manifold.'",
            PARTIAL:
              "Gunther exhales slowly through his teeth. 'Rourke's name wasn't on the bid sheet. That doesn't mean Helios didn't hire him to watch that manifold.'",
            FAIL: "Gunther exhales slowly through his teeth. 'Rourke's name wasn't on the bid sheet. That doesn't mean Helios didn't hire him to watch that manifold.'",
          },
          nonRiskyResolutionLine:
            "Gunther exhales slowly through his teeth. 'Rourke's name wasn't on the bid sheet. That doesn't mean Helios didn't hire him to watch that manifold.'",
          nextBeatId: 'op1c_b1_descent',
        },
      ],
    },

    // B1 — YELLOW FOG DESCENT
    {
      id: 'op1c_b1_descent',
      index: 1,
      phase: 'COMBAT',
      location: 'SECTOR 06 // SULFUR TRENCH ENTRY',
      title: 'YELLOW FOG DESCENT',
      imageSrc: SULFUR_IMG,
      fallbackImageSrc: SULFUR_FALLBACK,
      imageAlt: 'High-pressure geothermal ash-pipe winding through thick yellow sulfur fog',
      imageOrientation: 'landscape',
      imageBadge: 'APPROACH',
      contacts: ['PIPE-THERMAL-WASH', 'UNKNOWN-ECHO'],
      entryLogSource: 'STATIC-4',
      entryLogLine: 'Sulfur density rising. Forward optic contrast degraded; keep heat low.',
      narration: [
        'Inside your sealed armored torso, the helmet foam smells of dried sweat, stale copper, and sharp rotten-egg sulfur bleeding through the intake scrubber. Acid mist beads across your head-optic lenses, turning the forty-meter trench walls into smeared yellow shadows.',
        "Beside the rusted rail bed, the two-meter-wide Helios ash-pipe ticks and groans under pressure, radiating a shimmering wave of heat that washes straight across your thermal screen. In the brief lull between footsteps, only your cooling fan's rhythmic tick fills the cab.",
      ],
      dialogue: [
        {
          speaker: 'TIG',
          name: "Teague 'Tig'",
          callsign: 'TIG-09',
          text: 'Rossi, I can barely see your tail lights twenty meters out. Whole trench tastes like a dead battery.',
        },
        {
          speaker: 'ROSSI',
          name: 'Sgt. John Rossi',
          callsign: 'ROSSI-02',
          text: "Keep your voice flat and your thrusters off unless I call it. Something's scraping metal down by the first culvert.",
        },
      ],
      choices: [
        {
          id: 'op1c_b1_creep',
          actionTag: 'STEALTH',
          label: 'Kill thrusters and creep along the iron pipe catwalk.',
          subtext: 'Thermal Discipline · Stay cool in the sulfur haze',
          risky: true,
          stat: 'thermalDiscipline',
          baseProfile: 'disciplined',
          tactic: 'hold',
          deltas: { heat: -4, enemyProgress: 10 },
          failDeltas: { hull: -6, heat: 10, stability: -6 },
          setFlags: ['op1c_quiet_entry'],
          resolutionSpeaker: 'ROSSI',
          resolutionLines: {
            CRIT: 'Your radiator vents stay closed and your heels settle silently on the iron grating. You slip past the first blind bend before anything wakes up.',
            SUCCESS:
              'Measured steps keep your heat bar flat while the yellow fog swallows your silhouette.',
            PARTIAL:
              'A corroded grate snaps under your boot—metal clangs loud down the trench and your heat needle nudges up.',
            FAIL: 'Hot condensation hisses off your shin actuator, throwing a bright steam plume straight across the catwalk.',
          },
          nextBeatId: 'op1c_b2_culvert_drones',
        },
        {
          id: 'op1c_b1_ping',
          actionTag: 'COMMS',
          label: 'Run a narrow acoustic ping with Priya to map the culvert mouths.',
          subtext: 'Nerve · Reveals drone ambush lanes early',
          risky: true,
          stat: 'nerve',
          baseProfile: 'standard',
          tactic: 'dialogue',
          deltas: { heat: 6, enemyProgress: 14 },
          failDeltas: { hull: -7, heat: 12, stability: -6 },
          resolutionSpeaker: 'STATIC',
          resolutionLines: {
            CRIT: "Priya catches three fiber-optic spool reflections inside the east drain before they launch. 'Culvert two—drones stacked inside!'",
            SUCCESS:
              "The acoustic return paints the drainage grating clearly, giving Rossi's PDAT turrets a clean firing arc.",
            PARTIAL:
              'The ping marks the culvert, though sulfur static scrambles half the return and warns whatever is downrange.',
            FAIL: "Feedback screams through your headset and alerts the ambush nest a full second before you're ready.",
          },
          nextBeatId: 'op1c_b2_culvert_drones',
        },
        {
          id: 'op1c_b1_pace_center',
          actionTag: 'BRACE',
          label: "Hold center silt behind Rossi's twin amber optics, weapons raised.",
          subtext: 'Reflexes · Ready for sudden contact',
          risky: true,
          stat: 'reflexes',
          baseProfile: 'standard',
          tactic: 'brace',
          deltas: { heat: 8, stability: 6, setBraced: true, enemyProgress: 12 },
          failDeltas: { hull: -8, heat: 12, stability: -10 },
          resolutionSpeaker: 'ROSSI',
          resolutionLines: {
            CRIT: "You lock onto Rossi's forty-meter pace without drifting an inch; your crosshairs are already tracking the culvert lip when the grating blows.",
            SUCCESS:
              'Solid footing in the center silt keeps your frame balanced and ready for the first rush.',
            PARTIAL:
              'Soft ash sucks at your ankle joints, forcing extra actuator draw that warms your cab.',
            FAIL: 'A hidden sump hole twists your right heel sideways and knocks your stability needle red.',
          },
          nextBeatId: 'op1c_b2_culvert_drones',
        },
      ],
    },

    // B2 — CULVERT SPOOL AMBUSH
    {
      id: 'op1c_b2_culvert_drones',
      index: 2,
      phase: 'COMBAT',
      location: 'SECTOR 06 // EAST CULVERT',
      title: 'CULVERT SPOOL AMBUSH',
      imageSrc: SULFUR_IMG,
      fallbackImageSrc: SULFUR_FALLBACK,
      imageAlt: 'Three tethered FPV drones erupting from the east drainage culvert into sulfur mist',
      imageOrientation: 'landscape',
      imageBadge: 'AMBUSH',
      contacts: ['FPV-DRONE-1', 'FPV-DRONE-2', 'FPV-DRONE-3'],
      incomingDrones: 3,
      entryLogSource: 'PDAT',
      entryLogLine: 'THREE tethered FPV kamikaze drones emerging from east culvert!',
      narration: [
        "The rusted grate on the east drainage culvert pops outward and three tethered FPV kamikaze drones spill into the yellow fog, their trailing fiber-optic spools glinting like wet spiderwebs. They don't carry guns—just shaped charges strapped to cheap plastic frames diving straight for your head-optic mast.",
        "Inside your cab, the muffled thump of Rossi's twin PDAT turrets starts chewing the air above your left shoulder as the lead drone banks hard through the steam.",
      ],
      dialogue: [
        {
          speaker: 'ROSSI',
          name: 'Sgt. John Rossi',
          callsign: 'ROSSI-02',
          text: "Three on wire! My PDAT's taking the high pair—watch the low skinner hugging the pipe!",
        },
        {
          speaker: 'STATIC',
          name: 'Priya Nair',
          callsign: 'STATIC-4',
          text: "Optical guidance—don't try to jam them. Shoot them or sidestep the dive!",
        },
      ],
      choices: [
        {
          id: 'op1c_b2_pdat_hold',
          actionTag: 'BRACE',
          label: "Hold tight on Rossi's PDAT umbrella and angle your shoulder slab.",
          subtext: "Nerve · Lets Rossi's twin PDATs shred the dive · Low ammo use",
          risky: true,
          stat: 'nerve',
          baseProfile: 'disciplined',
          tactic: 'brace',
          deltas: { heat: 6, setBraced: true, enemyProgress: 16, enemiesDown: 2 },
          failDeltas: { hull: -9, heat: 10, stability: -8 },
          resolutionSpeaker: 'ROSSI',
          resolutionLines: {
            CRIT: "Rossi's twin turrets bark in crisp bursts and turn all three tethered drones into wet sparks twenty meters out. Not a scratch on your optics.",
            SUCCESS:
              'Two drones disintegrate in mid-air and the third bounces harmlessly off your angled shoulder plate.',
            PARTIAL:
              'PDAT catches two, but the low skinner detonates near your knee joint and rattles your teeth.',
            FAIL: 'Sulfur haze delays the PDAT lock—a shaped charge slams your upper chest armor and shakes every console warning lit.',
          },
          nextBeatId: 'op1c_b3_pipe_vent',
        },
        {
          id: 'op1c_b2_snap_culvert',
          actionTag: 'PRIMARY',
          label: 'Snap short ballistic bursts straight into the culvert mouth.',
          subtext: 'Gunnery · Shreds the low drone before it clears the pipe · Uses 2 ammo',
          risky: true,
          stat: 'gunnery',
          baseProfile: 'standard',
          tactic: 'small_arms',
          fireKind: 'PRIMARY',
          ammoUses: 2,
          deltas: { heat: 10, enemyProgress: 20, enemiesDown: 3 },
          failDeltas: { hull: -10, heat: 14, stability: -8 },
          resolutionSpeaker: 'TIG',
          resolutionLines: {
            CRIT: 'Inside the torso, your cannon thumps like a hammer on an oil drum. Dashed tracers detonate the third drone inside the concrete mouth, collapsing the nest.',
            SUCCESS:
              "Your burst clips the low skinner cleanly while Rossi's PDAT sweeps the upper pair out of the fog.",
            PARTIAL:
              'You pop the lead drone, but its blast wave splashes hot sulfur mud across your forward camera lenses.',
            FAIL: 'Your burst chews empty concrete while the low drone slams straight into your forearm guard.',
          },
          nextBeatId: 'op1c_b3_pipe_vent',
        },
        {
          id: 'op1c_b2_lateral_dash',
          actionTag: 'THRUSTER',
          label: "Burn a lateral thruster burst to snap the low drone's dive angle.",
          subtext: 'Reflexes · Breaks the lock · High heat in a hot trench',
          risky: true,
          stat: 'reflexes',
          baseProfile: 'aggressive',
          tactic: 'dodge',
          usesThrusterBurst: true,
          requiresMovement: true,
          deltas: { heat: 16, thrusterConditionPct: -6, enemyProgress: 16, enemiesDown: 2 },
          failDeltas: { hull: -10, heat: 20, stability: -12 },
          resolutionSpeaker: 'TIG',
          resolutionLines: {
            CRIT: 'Orange exhaust flares through the yellow mist as you sidestep clean; the drone buries its charge in empty silt and Rossi clears the rest.',
            SUCCESS:
              'You clear the blast cone cleanly, though your heat gauge jumps from the ambient trench warmth.',
            PARTIAL:
              'You dodge the direct hit, but shrapnel scores your calf armor and your radiator fan howls.',
            FAIL: 'Thruster wash kicks up blinding sulfur dust and the low drone clips your hip actuator anyway.',
          },
          nextBeatId: 'op1c_b3_pipe_vent',
        },
      ],
    },

    // B3 — PRESSURE RELIEF COLLAR
    {
      id: 'op1c_b3_pipe_vent',
      index: 3,
      phase: 'COMBAT',
      location: 'SECTOR 06 // RELIEF MANIFOLD',
      title: 'PRESSURE RELIEF COLLAR',
      imageSrc: SULFUR_IMG,
      fallbackImageSrc: SULFUR_FALLBACK,
      imageAlt: 'High-pressure geothermal ash-pipe relief collar venting steam into sulfur fog',
      imageOrientation: 'landscape',
      imageBadge: 'HAZARD',
      contacts: ['PIPE-WARDEN-1', 'PIPE-WARDEN-2'],
      entryLogSource: 'RIG',
      entryLogLine: 'Ambient heat elevated. Main Helios conduit pressure valve at redline.',
      narration: [
        'Ahead in the choking yellow soup, the main Helios coolant pipe screams through a rusted relief collar. Somewhere thirty meters beyond the steam wall, heavy hydraulic footsteps clank in flat, mechanical rhythm—two automated Helios pipe-wardens pacing their locked loop.',
        'Cracking the relief collar with a round will blow the yellow fog clear across the trench for clean optic locks, but the superheated steam wash will cook your radiator bars right up toward redline.',
      ],
      dialogue: [
        {
          speaker: 'STATIC',
          name: 'Priya Nair',
          callsign: 'STATIC-4',
          text: "Two Helios wardens ahead, Burner. Nobody inside them. Crack that valve and you'll see them clear, but your cab will bake.",
        },
        {
          speaker: 'ROSSI',
          name: 'Sgt. John Rossi',
          callsign: 'ROSSI-02',
          text: 'Your call, Burner. Clear sightlines or cool iron.',
        },
      ],
      choices: [
        {
          id: 'op1c_b3_vent',
          actionTag: 'PRIMARY',
          label: 'Shoot the relief collar to blow the sulfur fog clear.',
          subtext: 'Gunnery · Sets 1c_vented_pipe · Clear optics, steep heat spike',
          risky: true,
          stat: 'gunnery',
          baseProfile: 'standard',
          tactic: 'small_arms',
          fireKind: 'PRIMARY',
          ammoUses: 1,
          deltas: { heat: 18, enemyProgress: 20 },
          failDeltas: { hull: -7, heat: 24, stability: -6 },
          setFlags: ['1c_vented_pipe'],
          resolutionSpeaker: 'STATIC',
          resolutionLines: {
            CRIT: 'One clean round shears the bronze collar. A howling jet of white steam punches a fifty-meter tunnel straight through the yellow fog, painting both wardens stark and blind.',
            SUCCESS:
              'The valve blows wide and strips the fog off the trench floor; sweat pours inside your helmet as your heat bar climbs.',
            PARTIAL:
              'The steam jet clears the lane, though blistering wash scorches your forward louvers and pushes your cab toward redline.',
            FAIL: 'Your round glances off the flange before cracking it late—hot vapor blinds your cams for two seconds while your heat gauge spikes hard.',
          },
          nextBeatId: 'op1c_b4_wardens',
        },
        {
          id: 'op1c_b3_leave_sealed',
          actionTag: 'STEALTH',
          label: 'Leave the pipe sealed and creep under the steam wall.',
          subtext: 'Thermal Discipline · Keeps cab cool · Fog stays thick',
          risky: true,
          stat: 'thermalDiscipline',
          baseProfile: 'disciplined',
          tactic: 'hold',
          deltas: { heat: -6, enemyProgress: 12 },
          failDeltas: { hull: -8, heat: 8, stability: -6 },
          resolutionSpeaker: 'ROSSI',
          resolutionLines: {
            CRIT: "You leave the screaming valve alone and bleed heat down to safe green while easing onto the first warden's blind flank.",
            SUCCESS:
              'Cool iron and quiet feet carry you within forty meters of the automated walkers without tripping their optical drums.',
            PARTIAL:
              'You stay cool, though the yellow haze lets the lead warden snap an early 25mm burst across your chest plate.',
            FAIL: 'Blind fog hides a slick pipe bracket—your foot slips and both wardens swing their twin 25mm barrels straight toward the noise.',
          },
          nextBeatId: 'op1c_b4_wardens',
        },
        {
          id: 'op1c_b3_thermal_scan',
          actionTag: 'OBSERVE',
          label: 'Brace behind a stanchion and read their patrol loop through the wash.',
          subtext: 'Nerve · Times their 30-degree sensor notches',
          risky: true,
          stat: 'nerve',
          baseProfile: 'standard',
          tactic: 'thermal',
          deltas: { heat: 6, enemyProgress: 16 },
          failDeltas: { hull: -8, heat: 12, stability: -8 },
          resolutionSpeaker: 'TIG',
          resolutionLines: {
            CRIT: 'You count their flat ninety-second patrol cycle down to the second and mark the exact dead gap on the crew net.',
            SUCCESS:
              'Their mechanical sensor hoods turn in predictable notches, giving you and Rossi the opening shot.',
            PARTIAL:
              "You read the lead walker's rhythm, though the second warden catches your silhouette with a glancing burst.",
            FAIL: 'Thermal wash off the pipe masks the second walker completely until its 25mm tracers rake your shoulder.',
          },
          nextBeatId: 'op1c_b4_wardens',
        },
      ],
    },

    // B4 — HELIO PIPE-WARDENS
    {
      id: 'op1c_b4_wardens',
      index: 4,
      phase: 'COMBAT',
      location: 'SECTOR 06 // PIPE CRADLE',
      title: 'HELIO PIPE-WARDENS',
      imageSrc: SULFUR_IMG,
      fallbackImageSrc: SULFUR_FALLBACK,
      imageAlt: 'Two automated Helios pipe-wardens advancing along the hot geothermal ash-pipe',
      imageOrientation: 'landscape',
      imageBadge: 'CONTACT',
      contacts: ['PIPE-WARDEN-1', 'PIPE-WARDEN-2'],
      entryLogSource: 'ROSSI-02',
      entryLogLine: 'Two automated Helios wardens in the lane. Aim for knee actuators.',
      narration: [
        'Two boxy, headless Helios patrol walkers step out of the yellow vapor, twin 25mm autocannons bolted beneath rotating optical drums. No human hesitation, no fear—just flat hydraulic whines and dashed tracer streams chewing up the pipe cradles.',
        "Your hands feel slick on the rubber control grips as the first warden's burst hammers the concrete stanchion beside your knee. Inside the torso, every return shot thuds heavy through your seat pan.",
      ],
      dialogue: [
        {
          speaker: 'ROSSI',
          name: 'Sgt. John Rossi',
          callsign: 'ROSSI-02',
          text: "Automated drums can't adapt once you break a knee joint. Put lead low and don't trade straight-up in the steam!",
        },
        {
          speaker: 'TIG',
          name: "Teague 'Tig'",
          callsign: 'TIG-09',
          text: "I'm looping wide along the north shelf—watch the slag crust, it's thin over here!",
        },
      ],
      choices: [
        {
          id: 'op1c_b4_knee_focus',
          actionTag: 'PRIMARY',
          label: "Focus-fire the lead warden's knee actuator to topple its drum.",
          subtext: 'Gunnery · Fells the first walker cleanly · Uses 2 ammo',
          risky: true,
          stat: 'gunnery',
          baseProfile: 'standard',
          tactic: 'small_arms',
          fireKind: 'PRIMARY',
          ammoUses: 2,
          deltas: { heat: 10, enemyProgress: 22, enemiesDown: 1 },
          failDeltas: { hull: -10, heat: 14, stability: -8 },
          resolutionSpeaker: 'ROSSI',
          resolutionLines: {
            CRIT: 'Your cannon hammers three rounds straight into the hydraulic knee pin. The headless walker folds sideways into the ash and its optical drum goes dark.',
            SUCCESS:
              'Dashed tracers chew through the joint; the lead warden pitches nose-first into the silt.',
            PARTIAL:
              'You cripple its stride, though its twin 25mm rakes your forearm plating before it tips.',
            FAIL: 'Steam bends your sightline and the burst sparks off its thick frontal drum while return fire punishes your chest plate.',
          },
          nextBeatId: 'op1c_b5_sinkhole_split',
        },
        {
          id: 'op1c_b4_cradle_flank',
          actionTag: 'THRUSTER',
          label: 'Dash along the pipe cradle to punch through the rear radiator vents.',
          subtext: 'Reflexes · High-heat flank · Fast kill',
          risky: true,
          stat: 'reflexes',
          baseProfile: 'aggressive',
          tactic: 'flank',
          usesThrusterBurst: true,
          requiresMovement: true,
          fireKind: 'PRIMARY',
          ammoUses: 2,
          deltas: { heat: 16, thrusterConditionPct: -6, enemyProgress: 24, enemiesDown: 1 },
          failDeltas: { hull: -12, heat: 20, stability: -12 },
          resolutionSpeaker: 'TIG',
          resolutionLines: {
            CRIT: "You skate past the optical drum's slow traverse and punch straight through the unarmored rear vents—the warden locks up in a shower of black oil.",
            SUCCESS:
              'Your flank forces the walker into a slow pivot, letting you and Rossi tear its back plate open.',
            PARTIAL:
              'You wreck the lead drum, but running thrusters next to the hot pipe pushes your cab dangerously warm.',
            FAIL: 'The second warden tracks your orange exhaust plume and hammers your flank with 25mm rounds mid-dash.',
          },
          nextBeatId: 'op1c_b5_sinkhole_split',
        },
        {
          id: 'op1c_b4_braced_sweep',
          actionTag: 'BRACE',
          label: 'Plant legs behind a pipe stanchion and walk cool bursts across both drums.',
          subtext: 'Thermal Discipline · Steady braced fire · Saves heat',
          risky: true,
          stat: 'thermalDiscipline',
          baseProfile: 'disciplined',
          tactic: 'brace',
          fireKind: 'PRIMARY',
          ammoUses: 2,
          deltas: { heat: 6, setBraced: true, enemyProgress: 18, enemiesDown: 1 },
          failDeltas: { hull: -8, heat: 12, stability: -6 },
          resolutionSpeaker: 'ROSSI',
          resolutionLines: {
            CRIT: "Measured bursts chew through the lead warden's optic housing while keeping your radiator well below redline.",
            SUCCESS:
              'You and Rossi pin both automated walkers in a clean crossfire until the first one collapses.',
            PARTIAL:
              'Your brace holds, though 25mm splinters chip concrete and steel across your shoulder guard.',
            FAIL: 'Overlapping bursts from both drums force you behind the stanchion with bruised armor.',
          },
          nextBeatId: 'op1c_b5_sinkhole_split',
        },
      ],
    },

    // B5 — SINKHOLE SPLIT // TIG-09 DOWN
    {
      id: 'op1c_b5_sinkhole_split',
      index: 5,
      phase: 'COMBAT',
      location: 'SECTOR 06 // NORTH SLAG SHELF',
      title: 'SINKHOLE SPLIT // TIG-09 DOWN',
      imageSrc: SULFUR_IMG,
      fallbackImageSrc: SULFUR_FALLBACK,
      imageAlt: 'TIG-09 trapped inside a steaming slag sinkhole below a Helios pipe-warden',
      imageOrientation: 'landscape',
      imageBadge: 'SPLIT',
      contacts: ['PIPE-WARDEN-2', 'SINKHOLE-PIT'],
      entryLogSource: 'TIG-09',
      entryLogLine: 'MAYDAY: Crust gave way! TIG-09 ten meters down in a slag sinkhole!',
      narration: [
        "A hollow crack splits the north shelf. The thin sulfur crust shears out from under Tig's rig, and TIG-09 slides ten meters down into a steaming slag sinkhole with sparks spitting from her jammed left thruster baffle. Above the pit, the second Helios pipe-warden pivots its twin 25mm barrels straight down toward her trapped frame.",
        "Forty meters south, Rossi is pinned behind a cracked concrete saddle taking sustained bursts from the same warden's flank arc. You cannot reach both lanes at once.",
      ],
      dialogue: [
        {
          speaker: 'TIG',
          name: "Teague 'Tig'",
          callsign: 'TIG-09',
          text: "Crust—I'm in the slag, ankle's wedged! Warden's coming to the rim—somebody—",
        },
        {
          speaker: 'ROSSI',
          name: 'Sgt. John Rossi',
          callsign: 'ROSSI-02',
          text: "Hold spacing, Burner! If you burn thrusters across that open gap you'll light up the whole trench—stay on the pipe and I'll walk fire onto its drum!",
        },
      ],
      choices: [
        {
          id: 'op1c_b5_bail_tig',
          actionTag: 'THRUSTER',
          label: 'Burst across the sinkhole gap to kill the warden and pull Tig out.',
          subtext:
            'Reflexes · Orange thruster soot gives away your flank · Saves Tig (Tig +2, Rossi -1)',
          risky: true,
          stat: 'reflexes',
          baseProfile: 'aggressive',
          tactic: 'flank',
          usesThrusterBurst: true,
          requiresMovement: true,
          fireKind: 'PRIMARY',
          ammoUses: 2,
          deltas: { heat: 18, thrusterConditionPct: -8, enemyProgress: 22, enemiesDown: 1 },
          failDeltas: { hull: -12, heat: 22, stability: -12 },
          setFlags: ['1c_bailed_vex'],
          respectDelta: { tig: 2, rossi: -1 },
          resolutionSpeaker: 'TIG',
          resolutionLines: {
            CRIT: "Orange thruster soot rips through the sulfur fog as you clear the fissure and slam a point-blank burst straight into the warden's optical drum. Tig catches your hand rail and hauls out.",
            SUCCESS:
              'You break formation, wreck the warden over the pit lip, and drag TIG-09 back onto solid rock while your heat gauge screams.',
            PARTIAL:
              'You fell the warden before it can fire down into the hole, though your reckless burst leaves your radiator glowing and Rossi cursing on the net.',
            FAIL: 'Your dash eats a heavy 25mm burst across the ribs before you finish the walker and haul Tig clear.',
          },
          nextBeatId: 'op1c_b6_ridge_silhouette',
        },
        {
          id: 'op1c_b5_hold_rossi',
          actionTag: 'STEALTH',
          label: "Kill thrusters and creep along the hot pipe to hold Rossi's firing line.",
          subtext:
            'Thermal Discipline · Keeps spacing & cool heat · Tig climbs out bruised (Rossi +2, Tig -1)',
          risky: true,
          stat: 'thermalDiscipline',
          baseProfile: 'disciplined',
          tactic: 'hold',
          fireKind: 'PRIMARY',
          ammoUses: 2,
          deltas: { heat: 4, enemyProgress: 20, enemiesDown: 1 },
          failDeltas: { hull: -8, heat: 10, stability: -6 },
          setFlags: ['1c_held_hale_line'],
          respectDelta: { rossi: 2, tig: -1 },
          resolutionSpeaker: 'ROSSI',
          resolutionLines: {
            CRIT: 'You stay dead quiet along the iron cradle and catch the warden clean in a crossfire with Rossi. It folds into the silt before firing down; Tig scrambles out cursing.',
            SUCCESS:
              "Disciplined crossfire scraps the second warden without lighting up the trench, though Tig's rig takes slag burns climbing free alone.",
            PARTIAL:
              'You and Rossi break the walker, but Tig takes a glancing 25mm burst in the pit before dragging herself onto the lip.',
            FAIL: "The warden's return fire pins both you and Rossi for three long seconds while Tig claws out of the slag on redline thrusters.",
          },
          nextBeatId: 'op1c_b6_ridge_silhouette',
        },
        {
          id: 'op1c_b5_scout_skip',
          actionTag: 'THRUSTER',
          onlyChassis: ['SCOUT'],
          label: '[SCOUT] Two-second horizontal skip-hop across the fissure to blind the warden.',
          subtext: 'Reflexes · Scout skip-hop · Saves Tig cleanly · Tig +2',
          risky: true,
          stat: 'reflexes',
          baseProfile: 'disciplined',
          tactic: 'skip_hop',
          usesThrusterBurst: true,
          requiresMovement: true,
          fireKind: 'PRIMARY',
          ammoUses: 1,
          deltas: { heat: 12, thrusterConditionPct: -4, enemyProgress: 24, enemiesDown: 1 },
          failDeltas: { hull: -8, heat: 16, stability: -8 },
          setFlags: ['1c_bailed_vex'],
          respectDelta: { tig: 2 },
          resolutionSpeaker: 'TIG',
          resolutionLines: {
            CRIT: "Your rig skates flat over the boiling fissure in two clean seconds and shears the warden's sensor drum off its collar. Tig hauls herself over the lip, breathing hard. 'Christ, Burner—thought I was cooked. Don't tell Rossi I said thanks.'",
            SUCCESS:
              'Clean horizontal skip-hop puts you right over the rim in time to scrap the walker before it shoots.',
            PARTIAL:
              'You save Tig and kill the drum, though loose shale rattles your ankle joints on landing.',
            FAIL: 'Sulfur updraft throws your landing wide—you still break the warden, taking 25mm hits across your shoulder.',
          },
          nextBeatId: 'op1c_b6_ridge_silhouette',
        },
      ],
    },

    // B6 — RIDGE SILHOUETTE // ASHHOUND
    {
      id: 'op1c_b6_ridge_silhouette',
      index: 6,
      phase: 'COMBAT',
      location: 'SECTOR 06 // UPPER TRENCH LIP',
      title: 'RIDGE SILHOUETTE // ASHHOUND',
      imageSrc: ROURKE_DUEL_IMG,
      fallbackImageSrc: ROURKE_DUEL_FALLBACK,
      imageAlt: 'ASHHOUND silhouetted on the yellow-veiled sulfur trench lip holding a tungsten-dart railgun',
      imageOrientation: 'landscape',
      imageBadge: 'RIVAL',
      contacts: ['ASHHOUND'],
      entryLogSource: 'RIG',
      entryLogLine: 'THREAT RECEIVER: Open radar sweep from upper trench lip. Contact: ASHHOUND.',
      narration: [
        'With both automated wardens smoking in the ash, the gunfire dies away completely. For three long seconds the only sounds inside your helmet are the rhythmic ticking of your cooling fan and a single, flat chime from your threat receiver—not a missile lock, just an open radar sweep letting you know someone could have killed you two minutes ago.',
        "Forty meters up on the yellow-veiled trench lip stands Kael Rourke's dark, rain-slicked Assault-class chassis, ASHHOUND. Twin amber optics burn steady through the sulfur mist, his sabot-launched tungsten-dart railgun resting loose across his hip. He watched the entire ambush without firing a single round.",
      ],
      dialogue: [
        {
          speaker: 'ASHHOUND',
          name: 'Kael Rourke',
          callsign: 'ASHHOUND · REDLINE',
          text: "Didn't think Gunther's new Burner would still be standing after the wardens.",
          flagText: [
            {
              flag: '1c_bailed_vex',
              text: "You broke forty-meter spacing to pull your Scout out of a hole. Sloppy, loud, and it'll get you killed against a real driver. Still—she walked out on two legs.",
            },
            {
              flag: '1c_held_hale_line',
              text: "You held your sergeant's line and let the Scout eat slag to stay alive. Cold math. John Rossi taught you fast.",
            },
          ],
        },
        {
          speaker: 'ASHHOUND',
          name: 'Kael Rourke',
          callsign: 'ASHHOUND · REDLINE',
          text: "Helios paid me to keep people off the north manifold, not to scrape Bay 2 off the floor. Walk past it, rookie—or come up here. Oh, and John? Somebody's still asking what that viaduct kid told you.",
          originText: {
            LEASE_BOUND:
              "Still wearing Gunther's brass lease plate beside your throttle, Debtor. Don't lose your knees on a ridge you don't own.",
            RIM_SCAVENGER:
              "Salvor hands, steady on the sticks. You know when a wreck isn't worth stripping—walk away.",
            CASHIERED_REGULAR:
              "Regular-army spacing on that last crossfire. Shame whoever signed your discharge didn't teach you when to fold.",
          },
        },
        {
          speaker: 'ROSSI',
          name: 'Sgt. John Rossi',
          callsign: 'ROSSI-02',
          text: "Burner, ease off the trigger—now. That's Rourke. Don't give him an excuse.",
        },
      ],
      choices: [
        {
          id: 'op1c_b6_contest',
          actionTag: 'CHALLENGE',
          label: 'Lock onto ASHHOUND and contest the sulfur ridge.',
          subtext: 'Triggers a 3-beat duel against Kael Rourke (outmatched, survivable)',
          risky: false,
          tactic: 'dialogue',
          setFlags: ['1c_contested_rourke'],
          resolutionSpeaker: 'ASHHOUND',
          resolutionLines: {
            CRIT: "Rourke doesn't raise his voice. 'Alright, rookie. Let's see how long you stay upright.' ASHHOUND drops off the lip into the scree without a sound.",
            SUCCESS:
              "Rourke doesn't raise his voice. 'Alright, rookie. Let's see how long you stay upright.' ASHHOUND drops off the lip into the scree without a sound.",
            PARTIAL:
              "Rourke doesn't raise his voice. 'Alright, rookie. Let's see how long you stay upright.' ASHHOUND drops off the lip into the scree without a sound.",
            FAIL: "Rourke doesn't raise his voice. 'Alright, rookie. Let's see how long you stay upright.' ASHHOUND drops off the lip into the scree without a sound.",
          },
          nonRiskyResolutionLine:
            "Rourke doesn't raise his voice. 'Alright, rookie. Let's see how long you stay upright.' ASHHOUND drops off the lip into the scree without a sound.",
          nextBeatId: 'op1c_b7_rourke_clash1',
        },
        {
          id: 'op1c_b6_reckless_charge',
          actionTag: 'THRUSTER',
          label: "Burn straight up the sulfur scree—don't give him the high ground.",
          subtext: 'Reckless charge · +12 heat entering the 3-beat duel · Tig +1, Rossi -1',
          risky: false,
          tactic: 'flank',
          deltas: { heat: 12 },
          setFlags: ['1c_contested_rourke', '1c_reckless_charge'],
          respectDelta: { rossi: -1, tig: 1 },
          resolutionSpeaker: 'ASHHOUND',
          resolutionLines: {
            CRIT: "Your thrusters roar orange soot into the fog. Rourke steps two paces left, already reading your ankle load. 'Angry drivers burn fast.'",
            SUCCESS:
              "Your thrusters roar orange soot into the fog. Rourke steps two paces left, already reading your ankle load. 'Angry drivers burn fast.'",
            PARTIAL:
              "Your thrusters roar orange soot into the fog. Rourke steps two paces left, already reading your ankle load. 'Angry drivers burn fast.'",
            FAIL: "Your thrusters roar orange soot into the fog. Rourke steps two paces left, already reading your ankle load. 'Angry drivers burn fast.'",
          },
          nonRiskyResolutionLine:
            "Your thrusters roar orange soot into the fog. Rourke steps two paces left, already reading your ankle load. 'Angry drivers burn fast.'",
          nextBeatId: 'op1c_b7_rourke_clash1',
        },
        {
          id: 'op1c_b6_let_walk',
          actionTag: 'DISCIPLINE',
          label: "Hold fire and demand why Helios's coolant pipe is running forty degrees hot.",
          subtext: "Avoids the duel · Sets 1c_let_rourke_walk · Hear Rourke's warning",
          risky: false,
          tactic: 'dialogue',
          setFlags: ['1c_let_rourke_walk'],
          resolutionSpeaker: 'ASHHOUND',
          resolutionLines: {
            CRIT: "Rourke lowers his railgun muzzle two inches without cutting his radar sweep. 'Smartest choice you've made since the viaduct.'",
            SUCCESS:
              "Rourke lowers his railgun muzzle two inches without cutting his radar sweep. 'Smartest choice you've made since the viaduct.'",
            PARTIAL:
              "Rourke lowers his railgun muzzle two inches without cutting his radar sweep. 'Smartest choice you've made since the viaduct.'",
            FAIL: "Rourke lowers his railgun muzzle two inches without cutting his radar sweep. 'Smartest choice you've made since the viaduct.'",
          },
          nonRiskyResolutionLine:
            "Rourke lowers his railgun muzzle two inches without cutting his radar sweep. 'Smartest choice you've made since the viaduct.'",
          nextBeatId: 'op1c_b10_rourke_warning',
        },
      ],
    },

    // B7 — ASHHOUND // OPTICS SHEARED
    {
      id: 'op1c_b7_rourke_clash1',
      index: 7,
      phase: 'COMBAT',
      location: 'SECTOR 06 // SULFUR TRENCH FLOOR',
      title: 'ASHHOUND // OPTICS SHEARED',
      imageSrc: ROURKE_DUEL_IMG,
      fallbackImageSrc: ROURKE_DUEL_FALLBACK,
      imageAlt: 'ASHHOUND firing a sabot tungsten dart that shears across the player rig head-optic mast',
      imageOrientation: 'landscape',
      imageBadge: 'DUEL 1/3',
      headOpticsFlicker: true,
      contacts: ['ASHHOUND'],
      entryLogSource: 'RIG',
      entryLogLine: 'CRITICAL: Head-optic mast clipped by tungsten dart. Switching to grainy backup cams.',
      narration: [
        'Rourke hits the trench floor already balanced. No warning burst, no theater—just a sharp white muzzle flash, nothing in the air after it, and his sabot-launched tungsten dart shears straight across your upper sensor mast.',
        'Inside your sealed torso, the primary forward optic feed erupts into jagged gray snow and dead static. Emergency relays click loud beside your ears, forcing the dark cab onto the grainy, low-contrast backup cameras bolted beside your collar plate. Sweat stings your eyes as the smell of burnt wiring fills the helmet.',
      ],
      dialogue: [
        {
          speaker: 'STATIC',
          name: 'Priya Nair',
          callsign: 'STATIC-4',
          text: "Burner, your main camera's gone—you're blind! Switch to backups and watch for his flash, he's already moving!",
        },
      ],
      choices: [
        {
          id: 'op1c_b7_snap_flash',
          actionTag: 'PRIMARY',
          label: 'Trust the grainy backup cam and snap-fire at his railgun muzzle flash.',
          subtext: 'Gunnery · Hard shot through static · Forces Rourke to respect your lane',
          risky: true,
          stat: 'gunnery',
          baseProfile: 'aggressive',
          tactic: 'small_arms',
          fireKind: 'PRIMARY',
          ammoUses: 2,
          deltas: { heat: 12, enemyProgress: 16 },
          failDeltas: { hull: -14, heat: 16, stability: -12 },
          resolutionSpeaker: 'ASHHOUND',
          resolutionLines: {
            CRIT: "Through snow and black scanlines, your burst walks straight across ASHHOUND's shoulder slab, sparking tungsten-gray paint. 'Better,' Rourke mutters.",
            SUCCESS:
              'Your cannon thumps heavy through the floorboards and forces Rourke back behind a pipe stanchion.',
            PARTIAL:
              'Your rounds clip his knee guard, but his return burst tears into your exposed left arm and the arm goes dead. The damage alarm screams, the left screen cuts to static, and you swing the rig to hide the wound before he fires again.',
            FAIL: 'Static swallows his sidestep—a second tungsten dart punches a smoking groove across your chest armor. The blow slams you back into the seat, alarms shriek, and the backup cams judder as you fight to stay upright.',
          },
          nextBeatId: 'op1c_b8_rourke_clash2',
        },
        {
          id: 'op1c_b7_sidestep',
          actionTag: 'STEALTH',
          label: 'Kill thrusters and sidestep blind behind the nearest iron pipe stanchion.',
          subtext: 'Reflexes · Breaks his clean sightline · Keeps heat down',
          risky: true,
          stat: 'reflexes',
          baseProfile: 'standard',
          tactic: 'dodge',
          deltas: { heat: 8, enemyProgress: 12 },
          failDeltas: { hull: -12, heat: 12, stability: -10 },
          resolutionSpeaker: 'ROSSI',
          resolutionLines: {
            CRIT: "You feel the stanchion's cold steel bump your hip on the grainy backup cam just as a tungsten dart shatters the concrete behind you.",
            SUCCESS:
              'No thruster plume to track—you tuck behind heavy iron before Rourke can line up a knee shot.',
            PARTIAL:
              'You reach cover half a second late; spalling concrete and shrapnel hammer your shoulder armor.',
            FAIL: 'You misjudge the trench wall in the low-contrast feed and slam hard into the pipe cradle. The harness bites into your shoulders, alarms blare, and you freeze, sure the next dart is already coming.',
          },
          nextBeatId: 'op1c_b8_rourke_clash2',
        },
        {
          id: 'op1c_b7_brace_blind',
          actionTag: 'BRACE',
          label: 'Lock your knees and angle your heaviest torso plate into the static.',
          subtext: 'Nerve · Absorbs the follow-up dart on thick armor',
          risky: true,
          stat: 'nerve',
          baseProfile: 'disciplined',
          tactic: 'brace',
          deltas: { hull: -6, heat: 6, stability: 10, setBraced: true, enemyProgress: 10 },
          failDeltas: { hull: -15, heat: 10, stability: -10 },
          resolutionSpeaker: 'ASHHOUND',
          resolutionLines: {
            CRIT: 'Your angled chest slab deflects his sabot dart in a shriek of torn steel without budging your footing.',
            SUCCESS:
              'Braced iron takes the shockwave; your hands stay steady on the sticks despite the snow-filled screens.',
            PARTIAL:
              'You stay upright, but the dart hits like a hammer and drives the seat straps into your ribs. The frame shudders, cracks spread across the outer plate, and warnings flood the backup cams.',
            FAIL: 'Rourke reads your angle and puts the dart straight into your hip actuator instead. The leg folds under you, stability alarms scream, and you catch the rig on one knee with your heart hammering.',
          },
          nextBeatId: 'op1c_b8_rourke_clash2',
        },
      ],
    },

    // B8 — ASHHOUND // READING THE KNEES
    {
      id: 'op1c_b8_rourke_clash2',
      index: 8,
      phase: 'COMBAT',
      location: 'SECTOR 06 // SULFUR TRENCH FLOOR',
      title: 'ASHHOUND // READING THE KNEES',
      imageSrc: ROURKE_DUEL_IMG,
      fallbackImageSrc: ROURKE_DUEL_FALLBACK,
      imageAlt: 'ASHHOUND circling the player rig blind flank in swirling sulfur haze',
      imageOrientation: 'landscape',
      imageBadge: 'DUEL 2/3',
      headOpticsFlicker: true,
      contacts: ['ASHHOUND'],
      entryLogSource: 'RIG',
      entryLogLine: 'Backup collar cams active. Railgun capacitor whine detected forty meters east.',
      narration: [
        'Your backup camera flickers green-gray across wet sulfur silt as ASHHOUND circles your blind left side without burning an ounce of thruster fuel. Between shots, your cooling fan ticks loud in the dead quiet, and you can feel your pulse hammering against the sweat-dried foam of your helmet liner.',
        "Rourke isn't trying to blow your reactor. He's surgically hunting your knee joints and cooling baffles, testing how long it takes a Bay 2 Burner to break.",
      ],
      dialogue: [
        {
          speaker: 'ROSSI',
          name: 'Sgt. John Rossi',
          callsign: 'ROSSI-02',
          text: "Burner—left, your left! He's circling your dead side, give me two seconds to get an angle—",
        },
        {
          speaker: 'ASHHOUND',
          name: 'Kael Rourke',
          callsign: 'ASHHOUND · REDLINE',
          text: 'Too slow, John. Look at that left hip dragging. Tell your rookie to drop the gun before I take the knee off.',
        },
        {
          speaker: 'ROSSI',
          name: 'Sgt. John Rossi',
          callsign: 'ROSSI-02',
          text: "Don't listen to him—keep your chest square, Burner!",
        },
      ],
      choices: [
        {
          id: 'op1c_b8_capacitor_counter',
          actionTag: 'PRIMARY',
          label: 'Read his railgun capacitor whine by ear and counter-fire into the fog.',
          subtext: 'Nerve · High-risk timing shot · Puts real pressure on ASHHOUND',
          risky: true,
          stat: 'nerve',
          baseProfile: 'aggressive',
          tactic: 'big_gun',
          fireKind: 'PRIMARY',
          ammoUses: 2,
          deltas: { heat: 12, enemyProgress: 18 },
          failDeltas: { hull: -14, heat: 16, stability: -12 },
          resolutionSpeaker: 'ASHHOUND',
          resolutionLines: {
            CRIT: 'You pull the trigger half a beat before his railgun discharges. Your cannon thump throws his aim wide and scars his forearm shield.',
            SUCCESS:
              'Your counter-burst forces ASHHOUND into a short defensive dash, buying breathing room.',
            PARTIAL:
              'You trade hits in the yellow fog. His dart tears through your outer arm guard and the shock runs straight up into your shoulder; alarms howl and the arm feed flickers while your own tracers spark off his chest.',
            FAIL: 'You flinch a fraction early. Rourke waits out your burst and puts a tungsten dart straight into your knee baffle—the leg screams with alarms, the rig sags, and panic hits before you can tell if it will hold.',
          },
          nextBeatId: 'op1c_b9_rourke_verdict',
        },
        {
          id: 'op1c_b8_wingman_cross',
          actionTag: 'COMMS',
          label: "Pivot hard right to drag ASHHOUND into your wingmen's crossfire.",
          subtext: 'Reflexes · Uses Rossi/Tig/Droz cover to break his circling',
          risky: true,
          stat: 'reflexes',
          baseProfile: 'standard',
          tactic: 'flank',
          grantsWingmanCover: true,
          deltas: { heat: 10, enemyProgress: 16 },
          failDeltas: { hull: -12, heat: 14, stability: -10 },
          resolutionSpeaker: 'ROSSI',
          resolutionLines: {
            CRIT: "Rossi's rotary tracers slash straight across Rourke's left flank, forcing ASHHOUND to halt his circle and raise his shield arm.",
            SUCCESS:
              "Your wingmen's crossfire breaks Rourke's rhythm before he can finish your knee joint.",
            PARTIAL:
              "Rossi drives him back, though on the way out Rourke clips your cooling louvers and steam hisses off the flank. You flinch at the sound, then check the heat gauge and find it still climbing slowly. A hand's width over and that round would have gone into the torso.",
            FAIL: 'Rourke reads the trap before you finish pivoting and puts a dart into your exposed flank. The frame lurches sideways, alarms shriek, and the side screens go dark while you fight to bring the rig back around.',
          },
          nextBeatId: 'op1c_b9_rourke_verdict',
        },
        {
          id: 'op1c_b8_dump_heat',
          actionTag: 'THERMAL',
          label: 'Dump radiator heat into the sulfur fog and steady your hands.',
          subtext: 'Thermal Discipline · Recovers heat bar before the final exchange',
          risky: true,
          stat: 'thermalDiscipline',
          baseProfile: 'disciplined',
          tactic: 'thermal',
          deltas: { heat: -12, stability: 6, enemyProgress: 10 },
          failDeltas: { hull: -11, heat: -4, stability: -8 },
          resolutionSpeaker: 'STATIC',
          resolutionLines: {
            CRIT: 'White steam masks your backup-cam silhouette while your temperature needle falls cleanly out of redline.',
            SUCCESS:
              'You vent heat safely behind the iron pipe and get your breathing back under control.',
            PARTIAL:
              "Your cab cools, though a probing round from Rourke comes through the steam and glances off your shoulder with a ringing crack. You jump in the seat, then feel the rig still steady under you, and you're grateful he was only testing.",
            FAIL: "Rourke shoots straight through the vent plume and the hit rocks the whole frame as the louvers close. Alarms scream, the backup cams shake, and you realize he can see you even when you can't see him.",
          },
          nextBeatId: 'op1c_b9_rourke_verdict',
        },
      ],
    },

    // B9 — THE MEASURING STICK
    {
      id: 'op1c_b9_rourke_verdict',
      index: 9,
      phase: 'COMBAT',
      location: 'SECTOR 06 // SULFUR TRENCH FLOOR',
      title: 'THE MEASURING STICK',
      imageSrc: ROURKE_DUEL_IMG,
      fallbackImageSrc: ROURKE_DUEL_FALLBACK,
      imageAlt: 'Player mech and ASHHOUND facing off thirty meters apart in swirling yellow haze',
      imageOrientation: 'landscape',
      imageBadge: 'DUEL 3/3',
      headOpticsFlicker: true,
      contacts: ['ASHHOUND'],
      entryLogSource: 'RIG',
      entryLogLine: 'Final exchange. Knee actuator warning amber; backup cams holding.',
      narration: [
        "Both frames stand thirty meters apart in swirling yellow haze, heat shimmering off scarred armor. Rourke's railgun capacitor winds up for one decisive shot aimed squarely at your lower leg joint—the exact hit that ends a sortie without killing the driver.",
        "Every warning lamp on your left panel glows amber. You can stake your hull on holding a draw against a ten-year Pilot, or execute a controlled fighting pull-back behind Rossi's screen before he cripples your frame completely.",
      ],
      dialogue: [
        {
          speaker: 'ASHHOUND',
          name: 'Kael Rourke',
          callsign: 'ASHHOUND · REDLINE',
          text: 'Enough, rookie. Stay on your feet or go home to Doc—your pick.',
        },
        {
          speaker: 'ROSSI',
          name: 'Sgt. John Rossi',
          callsign: 'ROSSI-02',
          text: "Burner, forget pride! If that armor's cracked, get behind me—now!",
        },
      ],
      choices: [
        {
          id: 'op1c_b9_hold_draw',
          actionTag: 'PRIMARY',
          label: 'Stand your ground through the static and trade dead-center for a draw.',
          subtext:
            "Gunnery · Long shot · Holding earns Rourke's respect (1c_held_rourke); failing hurts",
          risky: true,
          stat: 'gunnery',
          baseProfile: 'aggressive',
          tactic: 'big_gun',
          fireKind: 'PRIMARY',
          ammoUses: 2,
          deltas: { heat: 14, enemyProgress: 22 },
          failDeltas: { hull: -18, heat: 18, stability: -16 },
          setFlags: ['1c_held_rourke'],
          respectDelta: { rossi: 2, tig: 2 },
          resolutionSpeaker: 'ASHHOUND',
          resolutionLines: {
            CRIT: "Through static and ringing ears, your cannon lands square on ASHHOUND's chest plate at the exact instant his dart glances off your collar. Rourke steps back a pace and lowers his muzzle. 'Alright. You held.'",
            SUCCESS:
              'Your burst cracks his shoulder baffle and forces him to abort the knee shot—a bloody, hard-earned draw in the sulfur.',
            PARTIAL:
              'You trade steel for steel. Your rig stays upright, but your armor is chewed raw, your ears ring from the concussion, and every alarm in the cab is screaming while you try to see him through the static.',
            FAIL: "Rourke's tungsten dart punches straight through your knee guard and buckles your leg actuator, yet your last burst forces him to step back; you limp behind the pipe having barely held the line.",
          },
          nextBeatId: 'op1c_b10_rourke_warning',
        },
        {
          id: 'op1c_b9_fighting_withdraw',
          actionTag: 'DISCIPLINE',
          label: "Execute a controlled fighting withdrawal behind Rossi's smoke and PDAT screen.",
          subtext: 'Survivable loss (1c_lost_to_rourke) · Limits repair bill · Rossi +respect',
          risky: false,
          tactic: 'dialogue',
          deltas: { hull: -8, heat: -4 },
          setFlags: ['1c_lost_to_rourke'],
          respectDelta: { rossi: 1 },
          resolutionSpeaker: 'ROSSI',
          resolutionLines: {
            CRIT: "You fall back behind Rossi's cover, alarms still howling in your ears.",
            SUCCESS: "You fall back behind Rossi's cover, alarms still howling in your ears.",
            PARTIAL: "You fall back behind Rossi's cover, alarms still howling in your ears.",
            FAIL: "You fall back behind Rossi's cover, alarms still howling in your ears.",
          },
          nonRiskyResolutionLine:
            "Rourke's last dart clips your shin as you clear Rossi's flank. Your helmet cracks back against the headrest hard enough to taste copper, and the leg warnings flash amber, but the torso holds. 'Good call,' Rossi mutters. 'You're still walking.'",
          nextBeatId: 'op1c_b10_rourke_warning',
        },
        {
          id: 'op1c_b9_melee_lunge',
          actionTag: 'MELEE',
          label: 'Lunge inside his railgun arc with a desperate shoulder check.',
          subtext: 'Nerve · Point-blank gamble · Bruises both frames · Tig +2',
          risky: true,
          stat: 'nerve',
          baseProfile: 'aggressive',
          tactic: 'melee',
          fireKind: 'MELEE',
          requiresMovement: true,
          deltas: { hull: -6, heat: 16, enemyProgress: 20 },
          failDeltas: { hull: -20, heat: 20, stability: -18 },
          setFlags: [],
          outcomeFlags: {
            CRIT: ['1c_held_rourke'],
            SUCCESS: ['1c_held_rourke'],
            PARTIAL: ['1c_lost_to_rourke'],
            FAIL: ['1c_lost_to_rourke'],
          },
          respectDelta: { tig: 2 },
          resolutionSpeaker: 'ASHHOUND',
          resolutionLines: {
            CRIT: "You slam your frame straight into ASHHOUND's railgun barrel before it cycles, throwing Rourke skidding back into the shale. He steadies and exhales. 'You've got teeth, kid.'",
            SUCCESS:
              "Your shoulder slam spoils his clean knee shot, though Rourke's armored elbow cracks your collar plate on the break.",
            PARTIAL:
              "He sidesteps half the impact and slams your frame sideways into the ash. You hit hard enough to lose the screens for a second, alarms shriek, and you drag yourself up limping, ears ringing, sure he's about to finish it.",
            FAIL: "Rourke plants his boot and forces your frame onto one knee with a brutal counter-check. The cab fills with smoke and screaming alarms, the screens stutter, and you kneel there waiting to see if he'll fire.",
          },
          nextBeatId: 'op1c_b10_rourke_warning',
        },
      ],
    },

    // B10 — HOT COOLANT WARNING
    {
      id: 'op1c_b10_rourke_warning',
      index: 10,
      phase: 'COMBAT',
      location: 'SECTOR 06 // UPPER SULFUR LIP',
      title: 'HOT COOLANT WARNING',
      imageSrc: ROURKE_DUEL_IMG,
      fallbackImageSrc: ROURKE_DUEL_FALLBACK,
      imageAlt: 'ASHHOUND stepping back along the upper sulfur lip into yellow mist',
      imageOrientation: 'landscape',
      imageBadge: 'WARNING',
      contacts: ['ASHHOUND'],
      entryLogSource: 'ASHHOUND',
      entryLogLine: 'ASHHOUND transponder cutting out on upper rim.',
      narration: [
        'ASHHOUND steps back along the upper sulfur lip, amber optics dimming against the yellow mist. Sulfur condensation beads on your forward screen until the fog takes him.',
        "Before cutting his transponder, Rourke lingers one second on the open band—not taunting, just speaking with the flat weariness of a man who has watched three generations of Gunther's rookies burn out in surplus tin.",
      ],
      dialogue: [
        {
          speaker: 'ASHHOUND',
          name: 'Kael Rourke',
          callsign: 'ASHHOUND · REDLINE',
          text: "Tell John Rossi to read the temperature gauge on the north manifold before he signs Helios's receipt.",
          flagText: [
            {
              flag: '1c_held_rourke',
              text: "You didn't blink when your optics went dark. Keep your knees braced—you're going to need them when Helios pulls the pin on Sector 06.",
            },
            {
              flag: '1c_lost_to_rourke',
              text: "Have Doc check that concussion before you climb back in the seat. And next time, don't fight a railgun in an open trench.",
            },
            {
              flag: '1c_let_rourke_walk',
              text: "You kept your gun down when it counted. Maybe you'll live long enough to earn real paint.",
            },
          ],
        },
        {
          speaker: 'ASHHOUND',
          name: 'Kael Rourke',
          callsign: 'ASHHOUND · REDLINE',
          text: "That's not geothermal runoff in that pipe. Somebody's bleeding an unlicensed reactor line under the Sinks. Helios pays me to guard the lid—not to die under it.",
        },
      ],
      choices: [
        {
          id: 'op1c_b10_press',
          actionTag: 'CHALLENGE',
          label: 'Tell him if he knows what Helios is hiding, say it straight.',
          subtext: 'Push Rourke for more',
          risky: false,
          tactic: 'dialogue',
          resolutionSpeaker: 'ASHHOUND',
          resolutionLines: {
            CRIT: "Rourke steps back two paces into the gray rim mist. 'I don't work for Bay 2, Burner. Read the gauge yourself.' His transponder clicks dead.",
            SUCCESS:
              "Rourke steps back two paces into the gray rim mist. 'I don't work for Bay 2, Burner. Read the gauge yourself.' His transponder clicks dead.",
            PARTIAL:
              "Rourke steps back two paces into the gray rim mist. 'I don't work for Bay 2, Burner. Read the gauge yourself.' His transponder clicks dead.",
            FAIL: "Rourke steps back two paces into the gray rim mist. 'I don't work for Bay 2, Burner. Read the gauge yourself.' His transponder clicks dead.",
          },
          nonRiskyResolutionLine:
            "Rourke steps back two paces into the gray rim mist. 'I don't work for Bay 2, Burner. Read the gauge yourself.' His transponder clicks dead.",
          nextBeatId: 'op1c_b11_pumphouse',
        },
        {
          id: 'op1c_b10_silent',
          actionTag: 'OBSERVE',
          label: 'Hold silence and log his departure vector.',
          subtext: 'Watch ASHHOUND vanish into the fog',
          risky: false,
          tactic: 'dialogue',
          resolutionSpeaker: 'ROSSI',
          resolutionLines: {
            CRIT: "ASHHOUND fades into the yellow haze without another word. For two seconds there's only the rain on your hull. 'Ten years shooting at him,' Rossi says quietly, 'and he's never given me a free tip before.'",
            SUCCESS:
              "ASHHOUND fades into the yellow haze without another word. For two seconds there's only the rain on your hull. 'Ten years shooting at him,' Rossi says quietly, 'and he's never given me a free tip before.'",
            PARTIAL:
              "ASHHOUND fades into the yellow haze without another word. For two seconds there's only the rain on your hull. 'Ten years shooting at him,' Rossi says quietly, 'and he's never given me a free tip before.'",
            FAIL: "ASHHOUND fades into the yellow haze without another word. For two seconds there's only the rain on your hull. 'Ten years shooting at him,' Rossi says quietly, 'and he's never given me a free tip before.'",
          },
          nonRiskyResolutionLine:
            "ASHHOUND fades into the yellow haze without another word. For two seconds there's only the rain on your hull. 'Ten years shooting at him,' Rossi says quietly, 'and he's never given me a free tip before.'",
          nextBeatId: 'op1c_b11_pumphouse',
        },
      ],
    },

    // B11 — PUMP-HOUSE ROOF // CLEANUP
    {
      id: 'op1c_b11_pumphouse',
      index: 11,
      phase: 'COMBAT',
      location: 'SECTOR 06 // NORTH PUMP-HOUSE',
      title: 'PUMP-HOUSE ROOF // CLEANUP',
      imageSrc: SULFUR_IMG,
      fallbackImageSrc: SULFUR_FALLBACK,
      imageAlt: 'Rusted Helios pump-house astride the ash-pipe with an automated roof turret',
      imageOrientation: 'landscape',
      imageBadge: 'CLEANUP',
      contacts: ['ROOF-TURRET', 'FPV-DRONE-4', 'FPV-DRONE-5'],
      incomingDrones: 2,
      entryLogSource: 'STATIC-4',
      entryLogLine: 'North extraction gate ahead: one automated roof turret and two tethered drones.',
      narration: [
        'Fifty meters short of the north extraction gate, the rusted Helios pump-house squats astride the ash-pipe. An automated 20mm roof turret swings down through the steam while two last tethered drones unspool from its ventilation louvers.',
        'Your frame smells of hot oil and scorched sulfur inside the torso. One clean push clears the gate and gets everyone back to Bay 2.',
      ],
      dialogue: [
        {
          speaker: 'STATIC',
          name: 'Priya Nair',
          callsign: 'STATIC-4',
          text: 'Old Helios turret on the pump-house roof, Burner. Drop it and the north gate opens.',
        },
      ],
      choices: [
        {
          id: 'op1c_b11_flush',
          actionTag: 'PRIMARY',
          label: 'Rake the pump-house roof mount with braced ballistic fire.',
          subtext: 'Gunnery · Destroys the turret and breaks the drone spool · Uses 2 ammo',
          risky: true,
          stat: 'gunnery',
          baseProfile: 'standard',
          tactic: 'small_arms',
          fireKind: 'PRIMARY',
          ammoUses: 2,
          deltas: { heat: 10, enemyProgress: 20, enemiesDown: 2 },
          failDeltas: { hull: -8, heat: 14, stability: -6 },
          resolutionSpeaker: 'ROSSI',
          resolutionLines: {
            CRIT: "Heavy cannon thumps shake the floorboards as dashed tracers shear the turret pedestal clean off the corrugated roof. Rossi's PDAT pops both drones overhead.",
            SUCCESS: 'The roof turret sparks and slumps dead; the north gate lock clunks open.',
            PARTIAL: 'You scrap the turret, though 20mm rounds chew paint off your shoulder guard first.',
            FAIL: 'Steam bends your burst wide and a tethered drone clips your calf plating before the turret finally dies.',
          },
          nextBeatId: 'op1c_b12_thermal_anomaly',
        },
        {
          id: 'op1c_b11_scramble',
          actionTag: 'COMMS',
          label: 'Hold low heat under the catwalk while Priya scrambles the roof relay.',
          subtext: 'Thermal Discipline · Saves ammo & cools your rig',
          risky: true,
          stat: 'thermalDiscipline',
          baseProfile: 'disciplined',
          tactic: 'thermal',
          deltas: { heat: 4, enemyProgress: 16, enemiesDown: 1 },
          failDeltas: { hull: -7, heat: 10, stability: -6 },
          resolutionSpeaker: 'STATIC',
          resolutionLines: {
            CRIT: 'Priya floods the old relay loop—the turret slews harmlessly into the concrete wall while Rossi shreds both trailing drones.',
            SUCCESS: 'The turret locks up in fault mode and the gate opens without burning another shell.',
            PARTIAL: 'Priya freezes the turret late; stray 20mm rounds rattle off your torso plate.',
            FAIL: "Sulfur static breaks Priya's spoof—you have to sprint under live 20mm fire to reach the gate.",
          },
          nextBeatId: 'op1c_b12_thermal_anomaly',
        },
        {
          id: 'op1c_b11_dash_under',
          actionTag: 'THRUSTER',
          label: "Dash beneath the turret's dead depression angle and smash the gate box.",
          subtext: 'Reflexes · Fast breach · Spikes heat',
          risky: true,
          stat: 'reflexes',
          baseProfile: 'aggressive',
          tactic: 'flank',
          usesThrusterBurst: true,
          requiresMovement: true,
          deltas: { heat: 14, thrusterConditionPct: -5, enemyProgress: 18 },
          failDeltas: { hull: -9, heat: 18, stability: -10 },
          resolutionSpeaker: 'TIG',
          resolutionLines: {
            CRIT: "You tuck right under the eaves where the turret can't depress and crush the relay junction with one armored boot.",
            SUCCESS: 'Fast dash clears the dead zone; the north gate grinds open.',
            PARTIAL: 'You pop the gate box, taking shrapnel across your back louvers from a trailing drone.',
            FAIL: 'Wet iron under the catwalk spins your heel and leaves you bruised before the lock snaps.',
          },
          nextBeatId: 'op1c_b12_thermal_anomaly',
        },
      ],
    },

    // B12 — NORTH MANIFOLD // 40 DEGREES HOT
    {
      id: 'op1c_b12_thermal_anomaly',
      index: 12,
      phase: 'COMBAT',
      location: 'SECTOR 06 // NORTH MANIFOLD',
      title: 'NORTH MANIFOLD // 40 DEGREES HOT',
      imageSrc: SULFUR_IMG,
      fallbackImageSrc: SULFUR_FALLBACK,
      imageAlt: 'Helios north pressure manifold dial pegged forty-two degrees past municipal limit',
      imageOrientation: 'landscape',
      imageBadge: 'TELEMETRY',
      contacts: [],
      entryLogSource: 'STATIC-4',
      entryLogLine: 'Manifold telemetry logged: 42°C above municipal geothermal spec.',
      narration: [
        "Outside the north extraction gate, the Helios pressure manifold hums with a low vibration you can feel straight through your rig's steel soles. Even with your primary optics streaked with yellow condensation, the analog dial bolted to the pipe face is unmistakable—pegged forty-two degrees past municipal limit.",
        "Rourke wasn't bluffing. Whatever Helios is routing beneath Sector 06 isn't ordinary trench runoff.",
      ],
      dialogue: [
        {
          speaker: 'ROSSI',
          name: 'Sgt. John Rossi',
          callsign: 'ROSSI-02',
          text: "That's it. Log it. Let's get off Helios ground.",
          flagText: [
            {
              flag: '1c_lost_to_rourke',
              text: "You took a beating from Rourke down there and kept your torso intact. Don't hide the headache from Doc when we get back.",
            },
            {
              flag: '1c_held_rourke',
              text: "You held Kael Rourke to a draw on backup cameras. Don't let it go to your head—he wasn't trying to kill you yet.",
            },
          ],
        },
        {
          speaker: 'STATIC',
          name: 'Priya Nair',
          callsign: 'STATIC-4',
          text: 'I logged the spike, Burner. If you can stomach five more seconds out there, pull the brass valve seal off that pipe—nobody believes a chart without metal in their hand.',
        },
      ],
      choices: [
        {
          id: 'op1c_b12_log_priya',
          actionTag: 'COMMS',
          label: 'Upload the full thermal spectrum to Priya and extract clean.',
          subtext: 'Gives Priya clean evidence · Priya +respect',
          risky: false,
          tactic: 'dialogue',
          setFlags: ['1c_logged_manifold'],
          respectDelta: { priya: 1 },
          resolutionSpeaker: 'STATIC',
          resolutionLines: {
            CRIT: "Priya saves the burst onto her local drive. 'Got it. Every degree stamped and timed. Bring your frame home.'",
            SUCCESS:
              "Priya saves the burst onto her local drive. 'Got it. Every degree stamped and timed. Bring your frame home.'",
            PARTIAL:
              "Priya saves the burst onto her local drive. 'Got it. Every degree stamped and timed. Bring your frame home.'",
            FAIL: "Priya saves the burst onto her local drive. 'Got it. Every degree stamped and timed. Bring your frame home.'",
          },
          nonRiskyResolutionLine:
            "Priya saves the burst onto her local drive. 'Got it. Every degree stamped and timed. Bring your frame home.'",
          nextBeatId: 'op1c_b13_medbay_check',
        },
        {
          id: 'op1c_b12_pull_sample',
          actionTag: 'OBSERVE',
          label: 'Pry the serialized Helios pressure-valve seal off the manifold.',
          subtext: '+2,500 CR salvage/evidence bonus · Proves tampering',
          risky: false,
          tactic: 'dialogue',
          bonusCredits: 2500,
          setFlags: ['1c_logged_manifold', '1c_pulled_valve_seal'],
          resolutionSpeaker: 'ROSSI',
          resolutionLines: {
            CRIT: "Your manipulator fingers snap the brass inspection seal clean off the flange. 'Keep that quiet till Gunther sees it,' Rossi says.",
            SUCCESS:
              "Your manipulator fingers snap the brass inspection seal clean off the flange. 'Keep that quiet till Gunther sees it,' Rossi says.",
            PARTIAL:
              "Your manipulator fingers snap the brass inspection seal clean off the flange. 'Keep that quiet till Gunther sees it,' Rossi says.",
            FAIL: "Your manipulator fingers snap the brass inspection seal clean off the flange. 'Keep that quiet till Gunther sees it,' Rossi says.",
          },
          nonRiskyResolutionLine:
            "Your manipulator fingers snap the brass inspection seal clean off the flange. 'Keep that quiet till Gunther sees it,' Rossi says.",
          nextBeatId: 'op1c_b13_medbay_check',
        },
        {
          id: 'op1c_b12_leave_clean',
          actionTag: 'DISCIPLINE',
          label: 'Leave the manifold untouched and march straight back to Bay 2.',
          subtext: 'Zero trace left for Helios Compliance',
          risky: false,
          tactic: 'dialogue',
          resolutionSpeaker: 'ROSSI',
          resolutionLines: {
            CRIT: "Rossi gives one short nod. 'Nothing left behind for them to find. Let's get out of the yellow.'",
            SUCCESS:
              "Rossi gives one short nod. 'Nothing left behind for them to find. Let's get out of the yellow.'",
            PARTIAL:
              "Rossi gives one short nod. 'Nothing left behind for them to find. Let's get out of the yellow.'",
            FAIL: "Rossi gives one short nod. 'Nothing left behind for them to find. Let's get out of the yellow.'",
          },
          nonRiskyResolutionLine:
            "Rossi gives one short nod. 'Nothing left behind for them to find. Let's get out of the yellow.'",
          nextBeatId: 'op1c_b13_medbay_check',
        },
      ],
    },

    // B13 — MED-BAY // COLD HANDS
    {
      id: 'op1c_b13_medbay_check',
      index: 13,
      phase: 'POST_SORTIE',
      location: 'BAY 2 HANGAR // MED-BAY',
      title: 'MED-BAY // COLD HANDS',
      imageSrc: HANGAR_IMG,
      imageAlt: 'Doc waiting beneath the Bay 2 gantry ladder with a penlight and paper cup of water',
      imageOrientation: 'landscape',
      imageBadge: 'RECOVERY',
      narration: [
        'Back inside Bay 2, the smell of sulfur clings to your flight suit even after the armored torso hatch cranks open. Doc is waiting at the bottom of the gantry ladder with a penlight in one hand and a hand-rolled cigarette tucked behind his ear.',
        "Your fingers still have a faint tremor when you unbuckle the helmet chinstrap. Doc doesn't lecture; he just checks your pupils and holds out a dry paper cup of water.",
      ],
      dialogue: [
        {
          speaker: 'DOC',
          name: 'Doc',
          callsign: 'MED-BAY · BAY 2',
          text: "Eyes on my thumb. Don't squint. You bite your tongue in there?",
          flagText: [
            {
              flag: '1c_lost_to_rourke',
              text: "Mild concussion from that headrest slam when Rourke clipped your leg. Sit down for ten minutes before you walk into Gunther's office, or I'll tape you to the cot.",
            },
            {
              flag: '1c_held_rourke',
              text: "Alright. Pupils track. Sit still a minute, {name}—your jaw's still locked and you're gonna puke if you stand up too fast. And next time you trade paint with Rourke blind, try to bring back all the parts I signed out to you.",
            },
          ],
        },
        {
          speaker: 'DOC',
          name: 'Doc',
          callsign: 'MED-BAY · BAY 2',
          text: "Priya's upstairs staring at her screens. You want five minutes by the rain grate before she starts talking, or you good?",
        },
      ],
      choices: [
        {
          id: 'op1c_b13_smoke',
          actionTag: 'DISCIPLINE',
          label: 'Step by the rain grate and share a smoke with Doc.',
          subtext: 'Accept smoke · Quiet downtime · Doc +respect',
          risky: false,
          tactic: 'dialogue',
          viceAction: 'smoke',
          respectDelta: { doc: 1 },
          resolutionSpeaker: 'DOC',
          resolutionLines: {
            CRIT: 'Doc lights two cheap hand-rolls off a battered brass striker. Neither of you talks for a full minute while rain drums the yard. By the third drag your fingers are almost steady.',
            SUCCESS:
              'Doc lights two cheap hand-rolls off a battered brass striker. Neither of you talks for a full minute while rain drums the yard. By the third drag your fingers are almost steady.',
            PARTIAL:
              'Doc lights two cheap hand-rolls off a battered brass striker. Neither of you talks for a full minute while rain drums the yard. By the third drag your fingers are almost steady.',
            FAIL: 'Doc lights two cheap hand-rolls off a battered brass striker. Neither of you talks for a full minute while rain drums the yard. By the third drag your fingers are almost steady.',
          },
          nonRiskyResolutionLine:
            'Doc lights two cheap hand-rolls off a battered brass striker. Neither of you talks for a full minute while rain drums the yard. By the third drag your fingers are almost steady.',
          nextBeatId: 'op1c_b14_priya_desk',
        },
        {
          id: 'op1c_b13_decline',
          actionTag: 'OBSERVE',
          label: "Pass on the smoke and head straight up to Priya's comms alcove.",
          subtext: 'Decline · Keep your lungs clear',
          risky: false,
          tactic: 'dialogue',
          resolutionSpeaker: 'DOC',
          resolutionLines: {
            CRIT: "Doc nods and pockets his lighter. 'Smart lungs. Tell Priya to drink something that isn't cold tea.'",
            SUCCESS:
              "Doc nods and pockets his lighter. 'Smart lungs. Tell Priya to drink something that isn't cold tea.'",
            PARTIAL:
              "Doc nods and pockets his lighter. 'Smart lungs. Tell Priya to drink something that isn't cold tea.'",
            FAIL: "Doc nods and pockets his lighter. 'Smart lungs. Tell Priya to drink something that isn't cold tea.'",
          },
          nonRiskyResolutionLine:
            "Doc nods and pockets his lighter. 'Smart lungs. Tell Priya to drink something that isn't cold tea.'",
          nextBeatId: 'op1c_b14_priya_desk',
        },
      ],
    },

    // B14 — COMMS ALCOVE // UNLICENSED RELAYS
    {
      id: 'op1c_b14_priya_desk',
      index: 14,
      phase: 'POST_SORTIE',
      location: 'BAY 2 // COMMS ALCOVE',
      title: 'COMMS ALCOVE // UNLICENSED RELAYS',
      imageSrc: PRIYA_ALCOVE_IMG,
      fallbackImageSrc: PRIYA_ALCOVE_FALLBACK,
      imageAlt: 'Priya Nair hunched over acoustic waterfall monitors beside taped Rimline patch cables',
      imageOrientation: 'portrait',
      imageBadge: 'SIGNAL',
      narration: [
        "Up in Bay 2's cramped comms alcove, green acoustic waterfall lines scroll slowly across three scavenged monitors. Priya Nair sits hunched on a rolling chair missing a caster, a frayed wool sweater pulled over her knuckles as she cross-checks Sector 06's thermal log against K-Trust freight schedules.",
        "Beside your boot, half-hidden beneath an overturned plastic milk crate, a bundle of spliced Rimline copper patch cables hums faint and warm—unlicensed passive relay taps. If Helios Compliance ever inspects Bay 2, those cables would put Priya in a corporate cell, and she's routed every junction off Gunther's main board so nobody else takes the fall.",
      ],
      dialogue: [
        {
          speaker: 'STATIC',
          name: 'Priya Nair',
          callsign: 'STATIC-4',
          text: "Don't kick that—it's taped. Look at the second graph, {name}. That's not runoff, that's a draw spike—and K-Trust timed the audit so Gunther wouldn't look down the line.",
          flagText: [
            {
              flag: '1b_siphoned_manifest',
              text: 'Match it to what you pulled at the scrapyard. The same unlogged rail cars are hauling shielding plates straight into Sector 06.',
            },
          ],
        },
        {
          speaker: 'STATIC',
          name: 'Priya Nair',
          callsign: 'STATIC-4',
          text: "I pulled it off Rimline's relay. Yeah, I know it's unlicensed, I know what Gunther'd say—if he sends you into Sector 06 next week I'm not listening to static on your channel while you walk into it. ...Just leave the crate where it is.",
        },
      ],
      choices: [
        {
          id: 'op1c_b14_understand_relays',
          actionTag: 'OBSERVE',
          label: "You wired it off Gunther's board so if Compliance raids us, it only lands on you. Stop doing that alone.",
          subtext:
            'Understanding · Priya +3 · Opens Priya Romance Gate 1 (eligible male players) / deep crew trust',
          risky: false,
          tactic: 'dialogue',
          romanceInterest: 'priya',
          romanceGate: { who: 'priya', gate: 1 },
          setFlags: ['rom_priya_interest', '1c_priya_relays_checked'],
          respectDelta: { priya: 3 },
          finishesSortie: true,
          victoryOnFinish: true,
          resolutionSpeaker: 'STATIC',
          resolutionLines: {
            CRIT: "Priya's fingers go still on the keyboard. She looks down at the milk crate, then back up at you, tired and caught out. 'Gunther's got enough on his ledger. I didn't think anyone would bother tracing the wire, {name}. ...Don't make me regret leaving the door open.'",
            SUCCESS:
              "Priya's fingers go still on the keyboard. She looks down at the milk crate, then back up at you, tired and caught out. 'Gunther's got enough on his ledger. I didn't think anyone would bother tracing the wire, {name}. ...Don't make me regret leaving the door open.'",
            PARTIAL:
              "Priya's fingers go still on the keyboard. She looks down at the milk crate, then back up at you, tired and caught out. 'Gunther's got enough on his ledger. I didn't think anyone would bother tracing the wire, {name}. ...Don't make me regret leaving the door open.'",
            FAIL: "Priya's fingers go still on the keyboard. She looks down at the milk crate, then back up at you, tired and caught out. 'Gunther's got enough on his ledger. I didn't think anyone would bother tracing the wire, {name}. ...Don't make me regret leaving the door open.'",
          },
          nonRiskyResolutionLine:
            "Priya's fingers go still on the keyboard. She looks down at the milk crate, then back up at you, tired and caught out. 'Gunther's got enough on his ledger. I didn't think anyone would bother tracing the wire, {name}. ...Don't make me regret leaving the door open.'",
          nextBeatId: null,
        },
        {
          id: 'op1c_b14_flatter',
          actionTag: 'CHALLENGE',
          label: "Smartest eyes in the Sinks—Helios doesn't stand a chance against you.",
          subtext: 'Flattery · Fails romance · Priya -1',
          risky: false,
          tactic: 'dialogue',
          romanceInterest: 'priya',
          flattery: true,
          setFlags: ['1c_priya_relays_checked'],
          respectDelta: { priya: -1 },
          finishesSortie: true,
          victoryOnFinish: true,
          resolutionSpeaker: 'STATIC',
          resolutionLines: {
            CRIT: "Priya doesn't look up from the waterfall screen. 'Save the compliments for the taproom, Burner. This is math, not a pep talk.'",
            SUCCESS:
              "Priya doesn't look up from the waterfall screen. 'Save the compliments for the taproom, Burner. This is math, not a pep talk.'",
            PARTIAL:
              "Priya doesn't look up from the waterfall screen. 'Save the compliments for the taproom, Burner. This is math, not a pep talk.'",
            FAIL: "Priya doesn't look up from the waterfall screen. 'Save the compliments for the taproom, Burner. This is math, not a pep talk.'",
          },
          nonRiskyResolutionLine:
            "Priya doesn't look up from the waterfall screen. 'Save the compliments for the taproom, Burner. This is math, not a pep talk.'",
          nextBeatId: null,
        },
        {
          id: 'op1c_b14_practical',
          actionTag: 'DISCIPLINE',
          label: "Keep pulling everything you can on Helios and K-Trust. We'll need hard numbers.",
          subtext: 'Practical focus · Priya +1',
          risky: false,
          tactic: 'dialogue',
          setFlags: ['1c_priya_relays_checked'],
          respectDelta: { priya: 1 },
          finishesSortie: true,
          victoryOnFinish: true,
          resolutionSpeaker: 'STATIC',
          resolutionLines: {
            CRIT: "Green lines scroll steadily across the monitors as Priya locks the encrypted log onto her local drive. 'Already on it. Get some sleep before Gunther posts the next ticket.'",
            SUCCESS:
              "Green lines scroll steadily across the monitors as Priya locks the encrypted log onto her local drive. 'Already on it. Get some sleep before Gunther posts the next ticket.'",
            PARTIAL:
              "Green lines scroll steadily across the monitors as Priya locks the encrypted log onto her local drive. 'Already on it. Get some sleep before Gunther posts the next ticket.'",
            FAIL: "Green lines scroll steadily across the monitors as Priya locks the encrypted log onto her local drive. 'Already on it. Get some sleep before Gunther posts the next ticket.'",
          },
          nonRiskyResolutionLine:
            "Green lines scroll steadily across the monitors as Priya locks the encrypted log onto her local drive. 'Already on it. Get some sleep before Gunther posts the next ticket.'",
          nextBeatId: null,
        },
      ],
    },
  ],
};
