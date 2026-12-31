import type { SortieScript } from '../../types/story';

const QUARRY_APPROACH_IMG = '/assets/aistudio/scene-dead-quarry-approach.webp';
const QUARRY_APPROACH_FALLBACK = '/assets/aistudio/scene-viaduct-approach_d6dbd0a2.webp';
const QUARRY_BARRAGE_IMG = '/assets/aistudio/scene-quarry-barrage.webp';
const QUARRY_BARRAGE_FALLBACK = '/assets/aistudio/scene-viaduct-combat_2bbc5513.webp';
const WAR_ROOM_IMG = '/assets/aistudio/scene-war-room_26370edc.webp';
const HANGAR_IMG = '/assets/aistudio/hangar-bay_b7e123bf.webp';

export const INTRO_DROZ: SortieScript = {
  contractId: 'act1_intro_droz',
  code: 'OP-DRZ',
  title: 'DEAD QUARRY PULL',
  location: 'SECTOR 05 // NORTH BASALT QUARRY',
  kind: 'MAIN_OP',
  requiresCompleted: ['act1_b_scrapyard'],
  order: 5,
  payoutCredits: 19500,
  enemyMix: [
    'Dug-In Mortar APCs',
    'Quarry Light Tank',
    'Manned Range Bunker',
    'Tethered FPV Kamikaze Drones',
  ],
  briefingSummary:
    'Pull Piotr Droz (ANVIL-4) and his 54-ton QS-51 Anvil out of a collapsed Sector 05 basalt quarry after the brokerage K-Trust hired him through cut his comms and abandoned him under mortar fire.',
  completionText: {
    victory:
      'Piotr Droz and ANVIL-4 are inside Bay 2 and off the quarry floor. Bay 2 logbook is ready for debrief.',
    defeat: 'Torso armor failed in the Sector 05 quarry cut. Return to Bay 2 for recovery.',
  },
  beats: [
    // B0 — UNION TIP // SECTOR 05
    {
      id: 'droz_b0_briefing',
      index: 0,
      phase: 'PRE_SORTIE_BRIEFING',
      location: 'BAY 2 WAR ROOM // 04:00',
      title: 'UNION TIP // SECTOR 05',
      imageSrc: WAR_ROOM_IMG,
      imageAlt: 'Rain-warped survey map of Sector 05 spread across the steel table in Bay 2 War Room',
      imageOrientation: 'portrait',
      imageBadge: 'BRIEFING',
      narration: [
        "Gunther West spreads a rain-warped survey map of Sector 05's flooded basalt terraces across the steel table. A Rimline rail-union organizer named Ruth Okafor slipped the coordinates under Bay 2's side door at 04:00, along with a torn K-Trust abandonment notice.",
        "Down at the bottom of the north pit, a fifty-four-ton QS-51 Anvil Heavy sits half-buried in wet scree. Its driver—Piotr Droz, callsign ANVIL-4—used to run demolitions for the quarry authority before the brokerage that held his K-Trust contract cut his transponder and left him to the mortar crews.",
      ],
      dialogue: [
        {
          speaker: 'GUNTHER_WEST',
          name: 'Gunther West',
          callsign: 'BROKER · BAY 2',
          text: "The outfit K-Trust hired walked off Droz's contract when the upper bench slid. Now they're shelling the pit to bury what's left of him. Get him out, and he signs with us.",
        },
        {
          speaker: 'ROSSI',
          name: 'John Ross',
          callsign: 'ROSS-02',
          text: "I worked a rail cut with Droz two winters back. Slow rig, doesn't panic. Leaving him in that pit would be a waste.",
        },
        {
          speaker: 'TIG',
          name: "Teague 'Tig'",
          callsign: 'TIG-09',
          text: "Fifty-four tons buried in wet shale, and a bunker dropping 105s on it. Don't freeze on the ramp, Burner—Ross's not dragging two of you out.",
        },
      ],
      choices: [
        {
          id: 'droz_b0_study',
          actionTag: 'OBSERVE',
          label: 'Mark the drainage culvert and rock lips on the contour map.',
          subtext: 'Plan cover lanes against mortar fire',
          risky: false,
          tactic: 'dialogue',
          setFlags: ['droz_checked_contour'],
          resolutionSpeaker: 'ROSSI',
          resolutionLines: {
            CRIT: "Ross taps the lower basalt shelf with a blunt fingernail. 'Good eye. Keep the rock overhang between your head optics and the bunker's rangefinder.'",
            SUCCESS:
              "Ross taps the lower basalt shelf with a blunt fingernail. 'Good eye. Keep the rock overhang between your head optics and the bunker's rangefinder.'",
            PARTIAL:
              "Ross taps the lower basalt shelf with a blunt fingernail. 'Good eye. Keep the rock overhang between your head optics and the bunker's rangefinder.'",
            FAIL: "Ross taps the lower basalt shelf with a blunt fingernail. 'Good eye. Keep the rock overhang between your head optics and the bunker's rangefinder.'",
          },
          nonRiskyResolutionLine:
            "Ross taps the lower basalt shelf with a blunt fingernail. 'Good eye. Keep the rock overhang between your head optics and the bunker's rangefinder.'",
          nextBeatId: 'droz_b1_approach',
        },
        {
          id: 'droz_b0_ask_okafor',
          actionTag: 'COMMS',
          label: 'Ask why a Rimline union rep cares about an independent Heavy.',
          subtext: "Question Okafor's angle",
          risky: false,
          tactic: 'dialogue',
          setFlags: ['droz_asked_okafor'],
          resolutionSpeaker: 'GUNTHER_WEST',
          resolutionLines: {
            CRIT: "Gunther folds the abandonment slip. 'Droz kept Okafor's rail crews from getting buried when the north wall cracked last winter. Okafor pays her debts. You'll meet her at the gate.'",
            SUCCESS:
              "Gunther folds the abandonment slip. 'Droz kept Okafor's rail crews from getting buried when the north wall cracked last winter. Okafor pays her debts. You'll meet her at the gate.'",
            PARTIAL:
              "Gunther folds the abandonment slip. 'Droz kept Okafor's rail crews from getting buried when the north wall cracked last winter. Okafor pays her debts. You'll meet her at the gate.'",
            FAIL: "Gunther folds the abandonment slip. 'Droz kept Okafor's rail crews from getting buried when the north wall cracked last winter. Okafor pays her debts. You'll meet her at the gate.'",
          },
          nonRiskyResolutionLine:
            "Gunther folds the abandonment slip. 'Droz kept Okafor's rail crews from getting buried when the north wall cracked last winter. Okafor pays her debts. You'll meet her at the gate.'",
          nextBeatId: 'droz_b1_approach',
        },
      ],
    },

    // B1 — WET BASALT DESCENT
    {
      id: 'droz_b1_approach',
      index: 1,
      phase: 'COMBAT',
      location: 'SECTOR 05 // NORTH BASALT QUARRY',
      title: 'WET BASALT DESCENT',
      imageSrc: QUARRY_APPROACH_IMG,
      fallbackImageSrc: QUARRY_APPROACH_FALLBACK,
      imageAlt: 'Flooded black basalt terraces descending toward a buried Heavy mech under rain',
      imageOrientation: 'landscape',
      imageBadge: 'DESCENT',
      contacts: ['MORTAR-APC-1', 'RANGE-BUNKER'],
      entryLogSource: 'STATIC-4',
      entryLogLine:
        'Acoustic sweep: two mortar carriers on the east bench and one manned bunker at the lip.',
      narration: [
        'Inside your sealed armored torso, the helmet foam smells of stale sweat and cold hydraulic fluid as your rig steps down the slick quarry ramp. Rain streaks diagonally across the forward optic camera feed, turning black basalt terraces into wet slate stairs.',
        "Two hundred meters below in the flooded crusher pit, three dim green optics blink steadily out of a mound of broken rock—ANVIL-4's head unit, still powered, refusing to go dark. Above the rim, a concrete range bunker's steel shutter grinds open.",
      ],
      dialogue: [
        {
          speaker: 'STATIC',
          name: 'Priya Nair',
          callsign: 'STATIC-4',
          text: "Burner, the bunker's watching the ramp. Two mortar carriers are dug in on the east bench. Light your thrusters out there and they'll have you bracketed in seconds.",
        },
        {
          speaker: 'ROSSI',
          name: 'John Ross',
          callsign: 'ROSS-02',
          text: "Stay off the loose shale, Burner. You slip on that ramp, we're both stuck down there with him.",
        },
      ],
      choices: [
        {
          id: 'droz_b1_creep',
          actionTag: 'STEALTH',
          label: 'Kill thrusters and creep down the flooded drainage cut.',
          subtext: 'Thermal Discipline · Stay below bunker sightlines · Cool approach',
          risky: true,
          stat: 'thermalDiscipline',
          baseProfile: 'disciplined',
          tactic: 'hold',
          deltas: { heat: -4, enemyProgress: 12 },
          failDeltas: { hull: -7, heat: 8, stability: -8 },
          setFlags: ['droz_quiet_descent'],
          resolutionSpeaker: 'STATIC',
          resolutionLines: {
            CRIT: "Your heat signature flattens into the cold runoff. The bunker's spotting shutter sweeps right past your helmet line without pausing.",
            SUCCESS:
              'Cold water swallows your footfalls as you ease behind the lower crusher wall before the spotter paints the ramp.',
            PARTIAL:
              'Wet shale slips under your left ankle—a mortar round splashes thirty meters short and peppers your torso plate with jagged basalt.',
            FAIL: "A loose boulder cracks loud under your heel. The bunker flashes once and a 105mm airburst bursts right over you—the frame shudders like it's been hit by a wall, the screens wash white, and every alarm in the cab screams while you hang in the harness.",
          },
          nextBeatId: 'droz_b2_howitzer',
        },
        {
          id: 'droz_b1_brace_fire',
          actionTag: 'PRIMARY',
          label: "Plant legs on solid basalt and rake the bunker's spotting slit.",
          subtext: 'Gunnery · Braced primary burst · Forces spotters down',
          risky: true,
          stat: 'gunnery',
          baseProfile: 'standard',
          tactic: 'small_arms',
          fireKind: 'PRIMARY',
          ammoUses: 2,
          deltas: { heat: 10, enemyProgress: 16, setBraced: true },
          failDeltas: { hull: -9, heat: 14, stability: -10 },
          resolutionSpeaker: 'ROSSI',
          resolutionLines: {
            CRIT: "Inside the sealed torso, your cannon thumps like a sledgehammer against an oil drum. Dashed tracers chew straight through the bunker's concrete lip and the shutter slams shut.",
            SUCCESS:
              'Clean braced bursts walk across the embrasure, driving the spotter back from his optics long enough for Ross to close.',
            PARTIAL:
              'Your tracers spark off the steel lintel, but the east mortar APC still lobs a ranging round across your flank.',
            FAIL: 'Shale shifts mid-burst and your rounds go high; return machine-gun fire and shrapnel scar your shoulder armor.',
          },
          nextBeatId: 'droz_b2_howitzer',
        },
        {
          id: 'droz_b1_flank',
          actionTag: 'THRUSTER',
          label: 'Burn a ground-locked dash across the shale terrace to cut distance.',
          subtext: 'Reflexes · Fast flank · Spikes heat & throws orange soot',
          risky: true,
          stat: 'reflexes',
          baseProfile: 'aggressive',
          tactic: 'flank',
          usesThrusterBurst: true,
          requiresMovement: true,
          deltas: { heat: 16, thrusterConditionPct: -6, enemyProgress: 18 },
          failDeltas: { hull: -10, heat: 20, stability: -12, thrusterConditionPct: -10 },
          resolutionSpeaker: 'TIG',
          resolutionLines: {
            CRIT: "Orange thruster soot rips across the rain as you slam into dead ground under the bench before the bunker's mortar crew finishes dialing.",
            SUCCESS:
              'You skid across wet gravel and tuck under the quarry lip just as the first shell hammers empty stone behind you.',
            PARTIAL:
              'You make the terrace, but hot exhaust lights up your flank and concussive blast waves rock your stability gauge.',
            FAIL: 'Thrusters sputter in wet grit halfway across the shelf—a close mortar impact slams your frame sideways into a concrete pier.',
          },
          nextBeatId: 'droz_b2_howitzer',
        },
      ],
    },

    // B2 — HOWITZER BRACKET // FOOTING CHECK
    {
      id: 'droz_b2_howitzer',
      index: 2,
      phase: 'COMBAT',
      location: 'SECTOR 05 // NORTH BASALT QUARRY',
      title: 'HOWITZER BRACKET // FOOTING CHECK',
      imageSrc: QUARRY_BARRAGE_IMG,
      fallbackImageSrc: QUARRY_BARRAGE_FALLBACK,
      imageAlt: 'High-angle 105mm mortar barrage erupting across wet basalt quarry terraces',
      imageOrientation: 'landscape',
      imageBadge: 'BARRAGE',
      contacts: ['MORTAR-APC-1', 'MORTAR-APC-2', 'RANGE-BUNKER'],
      entryLogSource: 'RIG',
      entryLogLine: 'INCOMING: 105mm high-angle barrage on current grid.',
      narration: [
        'For two seconds the rain goes quiet except for the rhythmic ticking of your cooling fan—then the high, wet whistle of a 105mm mortar shell tears straight down through the fog. Your threat receiver screams as the bunker walks its bracket onto the crusher terrace.',
        'You have maybe two seconds before the shell lands. Your hands tighten on the sticks—move wrong on wet shale and the blast will roll thirty tons of steel straight into the pit.',
      ],
      dialogue: [
        {
          speaker: 'DROZ',
          name: 'Piotr Droz',
          callsign: 'ANVIL-4',
          text: "Hey—whoever just came down that ramp, get off the fill! That gravel's hollow! Get under the north lip or lock into the crusher concrete—now!",
        },
        {
          speaker: 'TIG',
          name: "Teague 'Tig'",
          callsign: 'TIG-09',
          text: "He's right, the ground's gone soft—moving!",
        },
      ],
      choices: [
        {
          id: 'droz_b2_scout_skip',
          actionTag: 'THRUSTER',
          onlyChassis: ['SCOUT'],
          label: '[SCOUT] Two-second horizontal skip-hop clear of the basalt lip.',
          subtext: 'Reflexes · Scout ground-locked skip-hop · Beats the 105mm impact',
          risky: true,
          stat: 'reflexes',
          baseProfile: 'disciplined',
          tactic: 'skip_hop',
          usesThrusterBurst: true,
          requiresMovement: true,
          deltas: { heat: 12, enemyProgress: 18, thrusterConditionPct: -4 },
          failDeltas: { hull: -6, heat: 16, stability: -8 },
          setFlags: ['droz_howitzer_skipped'],
          resolutionSpeaker: 'DROZ',
          resolutionLines: {
            CRIT: "Your rig clears twelve meters of wet shale in one flat horizontal burst. The 105mm shell erupts harmlessly behind your heels. 'Clean timing,' Droz grunts.",
            SUCCESS:
              'You skate low over the drainage trench and plant behind the rock lip as black mud rains over the empty spot you left.',
            PARTIAL:
              'You clear the crater rim, though flying slate rattles across your calf plates and spikes your cockpit heat.',
            FAIL: 'A wet boulder clips your toe actuator on landing—the shockwave knocks your stability needle red.',
          },
          nextBeatId: 'droz_b3_contact',
        },
        {
          id: 'droz_b2_quad_roll',
          actionTag: 'PRIMARY',
          onlyChassis: ['HEAVY_QUAD'],
          label: '[HEAVY QUAD] Keep walking on four legs and return heavy fire on the move.',
          subtext: 'Gunnery · Quad chassis advantage (fires big guns moving, slight penalty)',
          risky: true,
          stat: 'gunnery',
          baseProfile: 'standard',
          tactic: 'big_gun',
          fireKind: 'BIG_GUN',
          requiresMovement: true,
          ammoUses: 2,
          deltas: { heat: 14, enemyProgress: 22 },
          failDeltas: { hull: -8, heat: 18, stability: -6 },
          setFlags: ['droz_quad_showcase'],
          resolutionSpeaker: 'DROZ',
          resolutionLines: {
            CRIT: 'Four hydraulic legs claw straight through the shale while your big cannon thumps twice on the roll. One mortar APC erupts in dirty orange smoke.',
            SUCCESS:
              'The quad stance absorbs recoil without stopping to brace; you clear the blast zone and put rounds right over the east berm.',
            PARTIAL:
              "Moving fire drifts wide by two meters, and the shell bursts just outside the kill ring. Shrapnel rattles across the hull and you flinch hard in the harness, then let out a breath you didn't know you were holding. Two meters closer and you'd be scrap.",
            FAIL: 'Recoil on wet rock throws your aim off the berm while the mortar shockwave hammers your flank plating.',
          },
          nextBeatId: 'droz_b3_contact',
        },
        {
          id: 'droz_b2_dash_lip',
          actionTag: 'THRUSTER',
          label: 'Burn a single thruster dash to get under the quarry rock lip.',
          subtext: 'Reflexes · Ground-locked dash · Leaves open ground fast',
          risky: true,
          stat: 'reflexes',
          baseProfile: 'standard',
          tactic: 'dodge',
          usesThrusterBurst: true,
          requiresMovement: true,
          deltas: { heat: 15, enemyProgress: 14, thrusterConditionPct: -6 },
          failDeltas: { hull: -9, heat: 18, stability: -10, thrusterConditionPct: -8 },
          resolutionSpeaker: 'ROSSI',
          resolutionLines: {
            CRIT: 'One hard lateral burst shoves your frame beneath the basalt overhang a full second before the 105mm cracks the terrace.',
            SUCCESS:
              'You slide under the stone shelf as mud and crushed gravel cascade past your forward optic feed.',
            PARTIAL:
              'You reach the overhang late—blast pressure slams your shoulder into the cliff face and bruises your ribs against the harness.',
            FAIL: 'Your dash stalls in ankle-deep sludge; the mortar detonates ten meters off your hip and shakes every warning lamp lit.',
          },
          nextBeatId: 'droz_b3_contact',
        },
        {
          id: 'droz_b2_brace_ride',
          actionTag: 'BRACE',
          label: 'Lock knees into the concrete crusher footing and return steady fire.',
          subtext: 'Nerve · Braced biped discipline · High stability & clean small-arms aim',
          risky: true,
          stat: 'nerve',
          baseProfile: 'disciplined',
          tactic: 'brace',
          fireKind: 'PRIMARY',
          ammoUses: 1,
          deltas: { heat: 8, stability: 12, setBraced: true, enemyProgress: 15 },
          failDeltas: { hull: -8, heat: 10, stability: -8 },
          resolutionSpeaker: 'DROZ',
          resolutionLines: {
            CRIT: "Your heels bite concrete and hold. When the shell blows thirty meters wide, your crosshairs barely quiver and your counter-burst chews up the APC's mortar tube.",
            SUCCESS:
              'Braced joints soak the concussion; you walk short, accurate bursts into the bunker wall while dust pours across your cameras.',
            PARTIAL:
              'Your stance holds, though hot splinters score your left arm plating and force your heat gauge up.',
            FAIL: 'The blast wave catches your torso off-angle—your frame stays upright, but the shock leaves your jaw locked and your ears ringing.',
          },
          nextBeatId: 'droz_b3_contact',
        },
      ],
    },

    // B3 — ANVIL-4 IN THE SCREE
    {
      id: 'droz_b3_contact',
      index: 3,
      phase: 'COMBAT',
      location: 'SECTOR 05 // CRUSHER PIT',
      title: 'ANVIL-4 IN THE SCREE',
      imageSrc: QUARRY_APPROACH_IMG,
      fallbackImageSrc: QUARRY_APPROACH_FALLBACK,
      imageAlt: 'ANVIL-4 half-buried in wet basalt scree while tethered drones dive from the east ridge',
      imageOrientation: 'landscape',
      imageBadge: 'CONTACT',
      contacts: ['MORTAR-APC-1', 'MORTAR-APC-2', 'FPV-DRONE-1'],
      incomingDrones: 2,
      entryLogSource: 'PDAT',
      entryLogLine: 'Tethered FPV drones launching off the east quarry lip.',
      narration: [
        'Up close, the fifty-four-ton QS-51 Anvil sounds like a dying ship. Wet basalt groans against its tilted left hip, hydraulic fluid rainbows across the rainwater pooling around its buried shin, and three green head-optics blink slow and steady through the mud.',
        "Two tethered FPV drones unspool off the east ridge, fiber-optic filaments glinting in the mist as they dive toward the pit. Inside your cab, the smell of burnt copper sharpens as Ross's roof turrets swing up.",
      ],
      dialogue: [
        {
          speaker: 'DROZ',
          name: 'Piotr Droz',
          callsign: 'ANVIL-4',
          text: "Say again—who's on this net? Wait, I see your lights on the ramp, don't stop there! Left leg's pinned under the slide, roof racks are dry, if you can just keep those tubes off my back for ninety—",
        },
        {
          speaker: 'ROSSI',
          name: 'John Ross',
          callsign: 'ROSS-02',
          text: "Wire drones off the east lip! Burner, east APC—shut that mortar up before it walks into the hole! I've got the lead pair—",
        },
        {
          speaker: 'DROZ',
          name: 'Piotr Droz',
          callsign: 'ANVIL-4',
          text: 'Winch clutch is live, Burner, just—give me ninety seconds without dirt coming through the hatch!',
        },
      ],
      choices: [
        {
          id: 'droz_b3_pin_apc',
          actionTag: 'PRIMARY',
          label: 'Walk sustained ballistic bursts straight into the east mortar APC.',
          subtext: 'Gunnery · Suppress & kill the mortar carrier · Uses 2 ammo',
          risky: true,
          stat: 'gunnery',
          baseProfile: 'standard',
          tactic: 'small_arms',
          fireKind: 'PRIMARY',
          ammoUses: 2,
          deltas: { heat: 10, enemyProgress: 18, enemiesDown: 1 },
          failDeltas: { hull: -9, heat: 14, stability: -8 },
          resolutionSpeaker: 'ROSSI',
          resolutionLines: {
            CRIT: "Your cannon hammers through the APC's thin roof plate. Secondary mortar charges cook off in a dull wet thump that clears the berm.",
            SUCCESS:
              "Dashed tracers punch through the carrier's wheel wells; the crew bails into the shale and the mortar tube goes cold.",
            PARTIAL:
              "You force the APC behind the gravel bank, though a tethered drone clips your shoulder guard before Ross's PDAT shreds it.",
            FAIL: "Rain blurs the berm line and your burst kicks dirt. The APC answers with a shrapnel round that bursts against your legs—the rig lurches, leg warnings flash red, and for a moment you can't feel your feet on the pedals.",
          },
          nextBeatId: 'droz_b4_bunker',
        },
        {
          id: 'droz_b3_screen_cab',
          actionTag: 'BRACE',
          label: "Step between the pit and the ridge to screen ANVIL-4's cab.",
          subtext: "Nerve · Shield Droz while Ross's PDAT shreds the drones · Droz +respect",
          risky: true,
          stat: 'nerve',
          baseProfile: 'disciplined',
          tactic: 'brace',
          grantsWingmanCover: true,
          deltas: { hull: -4, heat: 6, stability: 8, setBraced: true, enemyProgress: 14 },
          failDeltas: { hull: -11, heat: 10, stability: -10 },
          respectDelta: { droz: 1 },
          resolutionSpeaker: 'DROZ',
          resolutionLines: {
            CRIT: "You plant your shoulder slab across the firing lane. Ross's twin PDAT turrets chew both tethered drones into sparks overhead while Droz locks his tow hooks undisturbed.",
            SUCCESS:
              'Shrapnel rings off your chest plate like hail on sheet tin, buying Droz the clean minute he needs.',
            PARTIAL:
              "You keep splinters off ANVIL-4's optics, though a heavy burst chews deep into your outer arm armor.",
            FAIL: 'A tethered drone slips past the screen and detonates against your knee plate, rattling every bone in your legs.',
          },
          nextBeatId: 'droz_b4_bunker',
        },
        {
          id: 'droz_b3_jam_wire',
          actionTag: 'COMMS',
          label: "Hold low heat and feed Priya acoustic bearings on the bunker's relay.",
          subtext: 'Thermal Discipline · Lets STATIC-4 scramble the mortar spotter',
          risky: true,
          stat: 'thermalDiscipline',
          baseProfile: 'standard',
          tactic: 'thermal',
          deltas: { heat: 6, enemyProgress: 16 },
          failDeltas: { hull: -8, heat: 14, stability: -8 },
          resolutionSpeaker: 'STATIC',
          resolutionLines: {
            CRIT: "You sit dead cool in the runoff while Priya floods the bunker's acoustic net—the next mortar salvo lands sixty meters wide on empty rock.",
            SUCCESS:
              "Priya's static burst scrambles their spotting callouts; Ross's PDAT clears both drones cleanly.",
            PARTIAL:
              'Priya breaks their second salvo, but the first shell still showers your torso with wet stone.',
            FAIL: 'Your radiator fan spikes right as you transmit—the bunker reads the plume and lands a shell across your lane.',
          },
          nextBeatId: 'droz_b4_bunker',
        },
      ],
    },

    // B4 — BRACED IRON // UPPER BENCH
    {
      id: 'droz_b4_bunker',
      index: 4,
      phase: 'COMBAT',
      location: 'SECTOR 05 // UPPER BENCH',
      title: 'BRACED IRON // UPPER BENCH',
      imageSrc: QUARRY_BARRAGE_IMG,
      fallbackImageSrc: QUARRY_BARRAGE_FALLBACK,
      imageAlt: 'K-Trust light tank cresting the upper basalt bench beside the concrete range bunker',
      imageOrientation: 'landscape',
      imageBadge: 'ASSAULT',
      contacts: ['QUARRY-LIGHT-TANK', 'RANGE-BUNKER'],
      entryLogSource: 'RIG',
      entryLogLine: 'Tracked contact cresting upper bench: K-Trust light tank with 40mm gun.',
      narration: [
        'A tracked K-Trust light tank grinds onto the upper rim beside the range bunker, its 40mm turret swinging down toward the crusher pit. Behind you, ANVIL-4\'s right hydraulic arm shrieks as Droz clears the jammed breech of his heavy cannon.',
        "Even half-buried, Droz jams his good foot into bedrock until the hydraulics whine. On the crew net his breathing barely rises—the flat, stubborn focus of a man who refuses to die in someone else's ditch.",
      ],
      dialogue: [
        {
          speaker: 'DROZ',
          name: 'Piotr Droz',
          callsign: 'ANVIL-4',
          text: "My good foot's anchored. I'll put one through that tank's nose—you shut up the bunker or get behind its turret, Burner!",
        },
        {
          speaker: 'TIG',
          name: "Teague 'Tig'",
          callsign: 'TIG-09',
          text: "I've got the west switchback if someone keeps that 40mm busy!",
        },
      ],
      choices: [
        {
          id: 'droz_b4_trade_bunker',
          actionTag: 'BRACE',
          label: "Brace alongside Droz's volley and hammer the range bunker.",
          subtext: 'Gunnery · Braced cannon exchange · Silences the bunker',
          risky: true,
          stat: 'gunnery',
          baseProfile: 'disciplined',
          tactic: 'big_gun',
          fireKind: 'BIG_GUN',
          ammoUses: 2,
          deltas: { heat: 12, setBraced: true, enemyProgress: 20, enemiesDown: 1 },
          failDeltas: { hull: -10, heat: 16, stability: -8 },
          resolutionSpeaker: 'DROZ',
          resolutionLines: {
            CRIT: "ANVIL-4's heavy shell splits the tank's track while your braced burst collapses the bunker's steel shutter inward. The upper bench goes silent.",
            SUCCESS:
              'Both volleys land together—concrete dust swallows the bunker slit and the light tank backs off the rim.',
            PARTIAL:
              "The bunker crew ducks for cover, but the tank's 40mm skips a round off your chest plate before Droz drives it back.",
            FAIL: 'Your brace slips on wet moss and the shot goes low; 40mm tracers rake across your torso and spike cockpit heat.',
          },
          nextBeatId: 'droz_b5_pull',
        },
        {
          id: 'droz_b4_flank_tank',
          actionTag: 'THRUSTER',
          label: "Dash up the east ramp with Tig to hit the tank's thin side skirt.",
          subtext: 'Reflexes · High-heat flank · Breaks the tank fast',
          risky: true,
          stat: 'reflexes',
          baseProfile: 'aggressive',
          tactic: 'flank',
          usesThrusterBurst: true,
          requiresMovement: true,
          fireKind: 'PRIMARY',
          ammoUses: 2,
          deltas: { heat: 16, thrusterConditionPct: -6, enemyProgress: 22, enemiesDown: 1 },
          failDeltas: { hull: -12, heat: 20, stability: -12, thrusterConditionPct: -10 },
          resolutionSpeaker: 'TIG',
          resolutionLines: {
            CRIT: "You and Tig hit the bench from opposite angles. Your 25mm tracers punch straight into the tank's engine deck before its turret completes half a turn.",
            SUCCESS:
              "The tank slews sideways trying to track both frames; Droz finishes its drive sprocket from the pit.",
            PARTIAL:
              'You disable the tank\'s turret ring, but the climb leaves your radiator fins glowing orange and your thruster seals scorched.',
            FAIL: 'Loose gravel stalls your dash halfway up the ramp; the 40mm catches your left shoulder square and throws your stability red.',
          },
          nextBeatId: 'droz_b5_pull',
        },
        {
          id: 'droz_b4_suppress',
          actionTag: 'DISCIPLINE',
          label: 'Meter cool, steady bursts across the rim so Tig can clear the mortar crew.',
          subtext: 'Thermal Discipline · Controlled heat · Keeps your frame intact',
          risky: true,
          stat: 'thermalDiscipline',
          baseProfile: 'standard',
          tactic: 'small_arms',
          fireKind: 'PRIMARY',
          ammoUses: 2,
          deltas: { heat: 6, enemyProgress: 16 },
          failDeltas: { hull: -8, heat: 12, stability: -8 },
          resolutionSpeaker: 'ROSSI',
          resolutionLines: {
            CRIT: "Measured two-second bursts keep every head down on the rim while Tig's rig sweeps the mortar pit clean. Your heat bar barely twitches.",
            SUCCESS:
              "Steady fire pins the tank's commander hatch shut until Droz's follow-up round cracks its optics.",
            PARTIAL:
              "You hold the lane cool while bunker rounds crack off the rock around you and a few splinters skip off your outer plating. Each one makes you flinch, but nothing gets through, and you're quietly grateful for the armor.",
            FAIL: 'A jammed feed cycle forces a pause—the tank snaps a 40mm shell into the rock beside your feet.',
          },
          nextBeatId: 'droz_b5_pull',
        },
      ],
    },

    // B5 — FOURTEEN TONS OF BASALT
    {
      id: 'droz_b5_pull',
      index: 5,
      phase: 'COMBAT',
      location: 'SECTOR 05 // CRUSHER PIT',
      title: 'FOURTEEN TONS OF BASALT',
      imageSrc: QUARRY_BARRAGE_IMG,
      fallbackImageSrc: QUARRY_BARRAGE_FALLBACK,
      imageAlt: 'Tow cables taut between the player mech and ANVIL-4 under incoming mortar fire',
      imageOrientation: 'landscape',
      imageBadge: 'EXTRACTION',
      contacts: ['RELIEF-COLUMN-INBOUND', 'MORTAR-APC-2'],
      entryLogSource: 'STATIC-4',
      entryLogLine: 'WARNING: K-Trust relief convoy five minutes out on the north rim road.',
      narration: [
        "Tow cables draw bar-tight between your frame's rear hitch and ANVIL-4's shoulder rings, humming like tuned piano wire under fifty-four tons of dead weight. Rainwater hisses off your radiator louvers while the trapped mech's left knee groans against the fractured basalt slab.",
        'On the acoustic waterfall, Priya flags a fresh K-Trust relief column grinding down the north rim road. Droz has a demolitions satchel clamped to his belt rack—enough to bring the upper overhang down across the road, though the rockfall will bury his strapped ammo sled for good.',
      ],
      dialogue: [
        {
          speaker: 'DROZ',
          name: 'Piotr Droz',
          callsign: 'ANVIL-4',
          text: "Give me forty seconds on the winch and I keep my ammo sled—that's everything I own. Say the word and I'll drop the overhang right now instead, seal the road and leave the sled under it. Your hull, Burner. Call it.",
        },
        {
          speaker: 'STATIC',
          name: 'Priya Nair',
          callsign: 'STATIC-4',
          text: "Burner, that second mortar just dialed back in on your pit! Whatever you're doing, do it now!",
        },
      ],
      choices: [
        {
          id: 'droz_b5_hold_clean',
          actionTag: 'BRACE',
          label: 'Hold under mortar fire while Droz rigs the tow and saves his ammo sled.',
          subtext: 'Nerve · High strain · +3,500 CR salvage bonus · Droz & Ross +respect',
          risky: true,
          stat: 'nerve',
          baseProfile: 'standard',
          tactic: 'brace',
          deltas: { hull: -5, heat: 12, setBraced: true, enemyProgress: 18 },
          failDeltas: { hull: -13, heat: 16, stability: -12 },
          setFlags: ['droz_pulled_clean'],
          bonusCredits: 3500,
          respectDelta: { droz: 2, rossi: 1 },
          resolutionSpeaker: 'DROZ',
          resolutionLines: {
            CRIT: "Your heels dig ruts into wet gravel as the winch groans. With a wet crack of shearing stone, ANVIL-4's left leg pops free—ammo sled intact. 'Clean pull,' Droz says quietly.",
            SUCCESS:
              'Shrapnel rattles off your back plating while the cable hauls fifty-four tons up onto solid rock. Droz latches his ammo sled and racks his cannon.',
            PARTIAL:
              'A close mortar burst dents your rear radiator baffle, but the cable holds and ANVIL-4 staggers free with the sled still chained on.',
            FAIL: 'A shell clips the rim above you and slams your frame hard against the winch pin—you drag Droz and the sled clear, bleeding coolant all the way.',
          },
          nextBeatId: 'droz_b6_extract',
        },
        {
          id: 'droz_b5_blow_overhang',
          actionTag: 'DISCIPLINE',
          label: 'Tell Droz to blow the basalt overhang and seal the rim road.',
          subtext: "Thermal Discipline · Safer hull · Buries Droz's ammo sled (no salvage bonus)",
          risky: true,
          stat: 'thermalDiscipline',
          baseProfile: 'disciplined',
          tactic: 'hold',
          deltas: { heat: 6, enemyProgress: 16 },
          failDeltas: { hull: -6, heat: 10, stability: -6 },
          setFlags: ['droz_blew_overhang'],
          respectDelta: { droz: 1, west: -1 },
          resolutionSpeaker: 'DROZ',
          resolutionLines: {
            CRIT: "Droz counts three seconds and thumbs his detonator. The north overhang shears clean across the rim road in a thunderous curtain of wet slate, burying the pursuers' lane.",
            SUCCESS:
              'The blast seals the switchback behind a wall of black rock. Your winch hauls ANVIL-4 free as the ammo sled vanishes under the slide.',
            PARTIAL:
              'The overhang slides slower than planned—dust blinds your backup cams for five seconds while you haul Droz clear without his sled.',
            FAIL: 'Concussion from the charge rocks your footing and showers your optics with mud, though the road behind you is still blocked.',
          },
          nextBeatId: 'droz_b6_extract',
        },
        {
          id: 'droz_b5_counter_ramp',
          actionTag: 'PRIMARY',
          label: 'Charge the quarry ramp to scatter the mortar spotters yourself.',
          subtext: 'Gunnery · Reckless counter-battery · Saves the sled (+3,500 CR) · Tig +respect',
          risky: true,
          stat: 'gunnery',
          baseProfile: 'aggressive',
          tactic: 'big_gun',
          fireKind: 'PRIMARY',
          ammoUses: 2,
          deltas: { heat: 16, enemyProgress: 20, enemiesDown: 1 },
          failDeltas: { hull: -12, heat: 20, stability: -12 },
          setFlags: ['droz_pulled_clean'],
          flagsOnSuccessOnly: true,
          bonusCredits: 3500,
          respectDelta: { tig: 2, droz: 1 },
          resolutionSpeaker: 'TIG',
          resolutionLines: {
            CRIT: "You storm the wet ramp with tracers chewing straight across the east berm. The second mortar APC panics and rolls into a ditch while Ross's winch drags ANVIL-4 and the sled clear.",
            SUCCESS:
              "Your sudden push breaks the spotters' nerve long enough for Ross to winch ANVIL-4 and his sled out of the pit.",
            PARTIAL:
              'You drive the mortar crew off the lip, taking heavy 25mm hits across your torso before Droz links up.',
            FAIL: 'The ramp turns into a kill box—return fire shreds your arm plating before Ross drags you and Droz back under cover.',
          },
          nextBeatId: 'droz_b6_extract',
        },
      ],
    },

    // B6 — EXITING THE CUT
    {
      id: 'droz_b6_extract',
      index: 6,
      phase: 'COMBAT',
      location: 'SECTOR 05 // SOUTH QUARRY GATE',
      title: 'EXITING THE CUT',
      imageSrc: QUARRY_APPROACH_IMG,
      fallbackImageSrc: QUARRY_APPROACH_FALLBACK,
      imageAlt: 'ANVIL-4 climbing the wet quarry service ramp toward the rusted south gate',
      imageOrientation: 'landscape',
      imageBadge: 'EXFIL',
      contacts: ['TRAILING-DRONES', 'RIM-PICKET'],
      incomingDrones: 2,
      entryLogSource: 'RIG',
      entryLogLine: 'ANVIL-4 upright on damaged left actuator. Maximum column pace: slow.',
      narration: [
        "ANVIL-4 climbs the service ramp with a heavy, rhythmic limp—fifty-four tons of scarred steel groaning at every step. On the crew net, you can hear Droz's breathing steady and slow inside his cab, watching the rusted drainage culvert's stamped weight limit before putting a boot down.",
        'Two last tethered drones spill out of the low mist behind the column while a K-Trust picket truck tries to block the south quarry gate.',
      ],
      dialogue: [
        {
          speaker: 'DROZ',
          name: 'Piotr Droz',
          callsign: 'ANVIL-4',
          text: "My single PDAT mount's loaded and hot. Keep the gate clear—don't make me stop on that culvert. It's rated for fifty tons dry, and it's soaked.",
        },
        {
          speaker: 'ROSSI',
          name: 'John Ross',
          callsign: 'ROSS-02',
          text: 'Copy. Both my PDATs on the trailing wire. Burner, open that gate.',
        },
      ],
      choices: [
        {
          id: 'droz_b6_clear_gate',
          actionTag: 'PRIMARY',
          label: "Put a clean burst through the picket truck's engine block and open the gate.",
          subtext: 'Gunnery · Keeps Droz moving across the weak culvert',
          risky: true,
          stat: 'gunnery',
          baseProfile: 'standard',
          tactic: 'small_arms',
          fireKind: 'PRIMARY',
          ammoUses: 1,
          deltas: { heat: 8, enemyProgress: 18, enemiesDown: 1 },
          failDeltas: { hull: -7, heat: 12, stability: -6 },
          resolutionSpeaker: 'DROZ',
          resolutionLines: {
            CRIT: "One short burst rips the picket's radiator apart and sends its crew scrambling into the ditch. ANVIL-4 crosses the culvert without pausing.",
            SUCCESS:
              'Tracers scatter the picket off the gravel spur; ANVIL-4 lumbers through the rusted gate intact.',
            PARTIAL:
              'The picket backs off, though stray rifle and autocannon rounds ping across your leg guards.',
            FAIL: 'Your burst clips the gate post instead—Droz has to halt for two agonizing seconds while concrete cracks under his heels.',
          },
          nextBeatId: 'droz_b7_gate_okafor',
        },
        {
          id: 'droz_b6_pace_culvert',
          actionTag: 'DISCIPLINE',
          label: "Match Droz's slow braced pace and let the PDAT turrets sweep the drones.",
          subtext: 'Thermal Discipline · Cools your rig · Relies on Ross (2 PDAT) & Droz (1 PDAT)',
          risky: true,
          stat: 'thermalDiscipline',
          baseProfile: 'disciplined',
          tactic: 'hold',
          deltas: { heat: -6, enemyProgress: 14 },
          failDeltas: { hull: -6, heat: 8, stability: -6 },
          resolutionSpeaker: 'ROSSI',
          resolutionLines: {
            CRIT: "Ross's twin turrets and Droz's single roof mount shred both tethered drones into wet sparks before they reach twenty meters. Clean extraction.",
            SUCCESS:
              'The PDAT screen holds steady while you bleed heat and guide the limping ANVIL-4 out onto the Rimline gravel.',
            PARTIAL:
              'One drone bursts close enough to shower your optics in static, but the whole column clears the quarry lip.',
            FAIL: "A tethered spool tangles near your flank before Droz's PDAT pops it—shrapnel dents your side plate.",
          },
          nextBeatId: 'droz_b7_gate_okafor',
        },
        {
          id: 'droz_b6_burn_exit',
          actionTag: 'THRUSTER',
          label: 'Burst ahead to shove the rusted gate frame flat for ANVIL-4.',
          subtext: 'Reflexes · Fast clearance · Spikes heat',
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
            CRIT: 'You hit the iron gate at a low dash and fold the hinge post flat into the mud. Droz walks straight out without losing a stride.',
            SUCCESS:
              'The gate gives way under your shoulder plate, opening a wide lane onto the rail bed.',
            PARTIAL:
              'You clear the gate, though twisted steel scrapes loud across your arm armor and runs your heat gauge up.',
            FAIL: 'Your dash hits a slick tie-plate and wrenches your ankle joint hard before the gate finally folds.',
          },
          nextBeatId: 'droz_b7_gate_okafor',
        },
      ],
    },

    // B7 — RIMLINE SPUR // RUTH OKAFOR
    {
      id: 'droz_b7_gate_okafor',
      index: 7,
      phase: 'POST_SORTIE',
      location: 'BAY 2 // PERIMETER GATE',
      title: 'RIMLINE SPUR // RUTH OKAFOR',
      imageSrc: HANGAR_IMG,
      imageAlt: 'Rimline perimeter spur outside Bay 2 in the rain',
      imageOrientation: 'landscape',
      imageBadge: 'CONTACT',
      narration: [
        "Outside Bay 2's perimeter fence, a woman in a soaked wool coat stands beside a dead Rimline boxcar with a tin clipboard tucked under her arm. Rain runs off her hood as ANVIL-4's heavy footsteps shake the gravel apron behind her.",
        "Ruth Okafor doesn't flinch at fifty-four tons of wet iron. She watches Droz's three green optics power down through the steam, then looks straight up at your torso hatch.",
      ],
      dialogue: [
        {
          speaker: 'OKAFOR',
          name: 'Ruth Okafor',
          callsign: 'RIMLINE UNION',
          text: "Left actuator's weeping. Still—he's on two feet. K-Trust priced a mortar crew cheaper than Piotr's severance.",
        },
        {
          speaker: 'OKAFOR',
          name: 'Ruth Okafor',
          callsign: 'RIMLINE UNION',
          text: "Ruth Okafor, Rimline. Gunther swore you'd actually go down there. Didn't think he was telling the truth.",
        },
      ],
      choices: [
        {
          id: 'droz_b7_thank',
          actionTag: 'COMMS',
          label: 'Thank her for the coordinates and tell her Bay 2 owes her one.',
          subtext: 'Meets Ruth Okafor (unlocks Codex) · Warm start',
          risky: false,
          tactic: 'dialogue',
          setFlags: ['okafor_met', 'okafor_cordial'],
          resolutionSpeaker: 'OKAFOR',
          resolutionLines: {
            CRIT: "Okafor offers one tired, sharp nod. 'Keep your radio open on the lower rail band, Burner. K-Trust isn't done squeezing this sector.'",
            SUCCESS:
              "Okafor offers one tired, sharp nod. 'Keep your radio open on the lower rail band, Burner. K-Trust isn't done squeezing this sector.'",
            PARTIAL:
              "Okafor offers one tired, sharp nod. 'Keep your radio open on the lower rail band, Burner. K-Trust isn't done squeezing this sector.'",
            FAIL: "Okafor offers one tired, sharp nod. 'Keep your radio open on the lower rail band, Burner. K-Trust isn't done squeezing this sector.'",
          },
          nonRiskyResolutionLine:
            "Okafor offers one tired, sharp nod. 'Keep your radio open on the lower rail band, Burner. K-Trust isn't done squeezing this sector.'",
          nextBeatId: 'droz_b8_bay2_recruit',
        },
        {
          id: 'droz_b7_business',
          actionTag: 'DISCIPLINE',
          label: 'Remind her Bay 2 is a brokerage, not a charity.',
          subtext: 'Meets Ruth Okafor (unlocks Codex) · Strictly business',
          risky: false,
          tactic: 'dialogue',
          setFlags: ['okafor_met'],
          resolutionSpeaker: 'OKAFOR',
          resolutionLines: {
            CRIT: "Okafor's mouth twitches without smiling. 'I know what a brokerage is. Most of them still would've taken the K-Trust buyout and left him in the mud.'",
            SUCCESS:
              "Okafor's mouth twitches without smiling. 'I know what a brokerage is. Most of them still would've taken the K-Trust buyout and left him in the mud.'",
            PARTIAL:
              "Okafor's mouth twitches without smiling. 'I know what a brokerage is. Most of them still would've taken the K-Trust buyout and left him in the mud.'",
            FAIL: "Okafor's mouth twitches without smiling. 'I know what a brokerage is. Most of them still would've taken the K-Trust buyout and left him in the mud.'",
          },
          nonRiskyResolutionLine:
            "Okafor's mouth twitches without smiling. 'I know what a brokerage is. Most of them still would've taken the K-Trust buyout and left him in the mud.'",
          nextBeatId: 'droz_b8_bay2_recruit',
        },
        {
          id: 'droz_b7_ask_survey',
          actionTag: 'OBSERVE',
          label: 'Ask what K-Trust and Helios are really moving under Sector 05 and 06.',
          subtext: 'Meets Ruth Okafor (unlocks Codex) · Early intel on OP-1C',
          risky: false,
          tactic: 'dialogue',
          setFlags: ['okafor_met', 'okafor_warned_sector06'],
          resolutionSpeaker: 'OKAFOR',
          resolutionLines: {
            CRIT: "Okafor steps closer out of the wind. 'My switchmen in Sector 06 are melting boot soles off the rail ties. Helios is pushing something way too hot through an unlicensed ash-pipe down there. Tell Gunther to think twice before he bids it.'",
            SUCCESS:
              "Okafor steps closer out of the wind. 'My switchmen in Sector 06 are melting boot soles off the rail ties. Helios is pushing something way too hot through an unlicensed ash-pipe down there. Tell Gunther to think twice before he bids it.'",
            PARTIAL:
              "Okafor steps closer out of the wind. 'My switchmen in Sector 06 are melting boot soles off the rail ties. Helios is pushing something way too hot through an unlicensed ash-pipe down there. Tell Gunther to think twice before he bids it.'",
            FAIL: "Okafor steps closer out of the wind. 'My switchmen in Sector 06 are melting boot soles off the rail ties. Helios is pushing something way too hot through an unlicensed ash-pipe down there. Tell Gunther to think twice before he bids it.'",
          },
          nonRiskyResolutionLine:
            "Okafor steps closer out of the wind. 'My switchmen in Sector 06 are melting boot soles off the rail ties. Helios is pushing something way too hot through an unlicensed ash-pipe down there. Tell Gunther to think twice before he bids it.'",
          nextBeatId: 'droz_b8_bay2_recruit',
        },
      ],
    },

    // B8 — ANVIL-4 ON THE SHEET
    {
      id: 'droz_b8_bay2_recruit',
      index: 8,
      phase: 'POST_SORTIE',
      location: 'BAY 2 // MORNING',
      title: 'ANVIL-4 ON THE SHEET',
      imageSrc: HANGAR_IMG,
      imageAlt: 'ANVIL-4 standing beneath sodium lamps inside Bay 2 hangar',
      imageOrientation: 'landscape',
      imageBadge: 'RECRUIT',
      narration: [
        "Inside Bay 2, sodium lamps buzz over wet concrete as Droz climbs down ANVIL-4's boarding ladder with a greasy wrench in one hand. Before shaking anyone's hand, he taps the bay's steel deck plate twice with his boot heel to test the weld seam beneath it.",
        'Gunther slides a fresh roster line across the counter. For the first time since you signed on, Bay 2 has real Heavy tonnage standing in the shadows.',
      ],
      dialogue: [
        {
          speaker: 'DROZ',
          name: 'Piotr Droz',
          callsign: 'ANVIL-4',
          text: "Floor holds. Left knee needs a seal kit and two hours with a torch, then she walks. You didn't leave me in that hole, {name}.",
        },
        {
          speaker: 'GUNTHER_WEST',
          name: 'Gunther West',
          callsign: 'BROKER · BAY 2',
          text: "Sign the sheet, Piotr. Just don't ask me where I'm finding the ammo budget for a fifty-four-tonner.",
        },
      ],
      choices: [
        {
          id: 'droz_b8_finish',
          actionTag: 'BRIEFING',
          label: 'Welcome Droz to Bay 2 and head for War Room debrief.',
          subtext: 'Recruits Piotr Droz (ANVIL-4) · Unlocks Roster, Codex, Squad Pair & Bay Talk',
          risky: false,
          tactic: 'dialogue',
          setFlags: ['recruited_droz'],
          finishesSortie: true,
          victoryOnFinish: true,
          resolutionSpeaker: 'DROZ',
          resolutionLines: {
            CRIT: "Droz chalks his frame's gross weight beside Bay 2's winch hook. 'Fifty-four tons biped, fifty-five-four on quads. Don't let anyone stack crates over my drain line.'",
            SUCCESS:
              "Droz chalks his frame's gross weight beside Bay 2's winch hook. 'Fifty-four tons biped, fifty-five-four on quads. Don't let anyone stack crates over my drain line.'",
            PARTIAL:
              "Droz chalks his frame's gross weight beside Bay 2's winch hook. 'Fifty-four tons biped, fifty-five-four on quads. Don't let anyone stack crates over my drain line.'",
            FAIL: "Droz chalks his frame's gross weight beside Bay 2's winch hook. 'Fifty-four tons biped, fifty-five-four on quads. Don't let anyone stack crates over my drain line.'",
          },
          nonRiskyResolutionLine:
            "Droz chalks his frame's gross weight beside Bay 2's winch hook. 'Fifty-four tons biped, fifty-five-four on quads. Don't let anyone stack crates over my drain line.'",
          nextBeatId: null,
        },
      ],
    },
  ],
};
