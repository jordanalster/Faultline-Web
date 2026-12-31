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
    'Dug-In 120mm Mortar APCs',
    'Manned Range Bunker (Spotter)',
    'Quarry Light Tank (40mm)',
    'East-Ridge Drone Crew (Wired FPV)',
    'Ridge Rocket Teams (AT)',
  ],
  briefingSummary:
    'Pull an abandoned 54-ton QS-51 Anvil Heavy-class rig (beacon ANVIL-4) out of a collapsed Sector 05 basalt quarry after the brokerage holding its K-Trust contract cut its transponder and left it under mortar fire for nine hours.',
  completionText: {
    victory: 'ANVIL-4 is off the quarry floor and inside Bay 2. Logbook is ready for debrief.',
    defeat: 'Torso armor failed in the Sector 05 quarry cut. Sortie ended in recovery; return to Bay 2.',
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
        "Gunther West spreads a rain-warped survey chart of Sector 05's flooded basalt terraces across the steel table. At 04:00, a Rimline rail-union rep named Ruth Okafor slipped the coordinates under Bay 2's side door along with a torn K-Trust abandonment slip.",
        "Down in the flooded north crusher pit, a fifty-four-ton QS-51 Anvil Heavy-class rig sits half-buried in wet scree. Its beacon has been pinging ANVIL-4 for nine hours since the brokerage holding its K-Trust contract cut its transponder and walked. John Ross sets three brass markers on the rim around the pit without asking for votes: the concrete bunker spotter, the east-bench mortar APCs, and the ridge hands above them.",
      ],
      dialogue: [
        {
          speaker: 'GUNTHER_WEST',
          name: 'Gunther West',
          callsign: 'BROKER · BAY 2',
          text: "The brokerage K-Trust hired walked off the contract when the upper bench slid. Nine hours ago. Now K-Trust's contract crews are shelling the pit to bury the rig and the slide report. Pull ANVIL-4 out and offer him a bay slot—we need fifty-four tons on the roster.",
        },
        {
          speaker: 'ROSSI',
          name: 'John Ross',
          callsign: 'ROSS-02',
          text: "Worked a rail cut alongside ANVIL-4 two winters back. Slow rig, doesn't panic. We don't trade with a quarry full of guns—we break their fire net piece by piece. Burner, take the drainage cut on point and blind that bunker spotter. Tig, hold the west lip and watch the ridge. I'll trail the ramp with both PDATs.",
        },
        {
          speaker: 'TIG',
          name: "Teague 'Tig'",
          callsign: 'TIG-09',
          text: "Fifty-four tons buried in wet shale, 120mm mortars walking shells onto it, and ridge hands with rocket tubes. Don't freeze on the ramp, Burner—Ross isn't dragging two of you out.",
        },
      ],
      choices: [
        {
          id: 'droz_b0_study',
          actionTag: 'OBSERVE',
          label: "HOLD ROSS'S PLAN — MARK THE DRAINAGE CUT",
          subtext: "Trace the basalt overhangs and dead ground under the bunker's rangefinder.",
          risky: false,
          tactic: 'dialogue',
          setFlags: ['droz_checked_contour'],
          resolutionSpeaker: 'ROSSI',
          resolutionLines: {
            CRIT: "Ross taps the lower basalt shelf with a blunt fingernail. “Good. Blind the spotter and the mortars go wide. Move when I say.”",
            SUCCESS:
              "Ross taps the lower basalt shelf with a blunt fingernail. “Good. Blind the spotter and the mortars go wide. Move when I say.”",
            PARTIAL:
              "Ross taps the lower basalt shelf with a blunt fingernail. “Good. Blind the spotter and the mortars go wide. Move when I say.”",
            FAIL: "Ross taps the lower basalt shelf with a blunt fingernail. “Good. Blind the spotter and the mortars go wide. Move when I say.”",
          },
          nonRiskyResolutionLine:
            "Ross taps the lower basalt shelf with a blunt fingernail. “Good. Blind the spotter and the mortars go wide. Move when I say.”",
          nextBeatId: 'droz_b1_approach',
        },
        {
          id: 'droz_b0_ask_okafor',
          actionTag: 'COMMS',
          label: "PUSH BACK — QUESTION OKAFOR'S ANGLE",
          subtext: 'Ask Gunther why a Rimline union rep cares about an independent Heavy-class rig.',
          risky: false,
          tactic: 'dialogue',
          setFlags: ['droz_asked_okafor'],
          resolutionSpeaker: 'GUNTHER_WEST',
          resolutionLines: {
            CRIT: "Gunther folds the abandonment slip. “ANVIL-4 kept Okafor's rail crews from getting buried when the north wall cracked last winter. She pays her debts. You'll meet her at the gate if you bring him back.”",
            SUCCESS:
              "Gunther folds the abandonment slip. “ANVIL-4 kept Okafor's rail crews from getting buried when the north wall cracked last winter. She pays her debts. You'll meet her at the gate if you bring him back.”",
            PARTIAL:
              "Gunther folds the abandonment slip. “ANVIL-4 kept Okafor's rail crews from getting buried when the north wall cracked last winter. She pays her debts. You'll meet her at the gate if you bring him back.”",
            FAIL: "Gunther folds the abandonment slip. “ANVIL-4 kept Okafor's rail crews from getting buried when the north wall cracked last winter. She pays her debts. You'll meet her at the gate if you bring him back.”",
          },
          nonRiskyResolutionLine:
            "Gunther folds the abandonment slip. “ANVIL-4 kept Okafor's rail crews from getting buried when the north wall cracked last winter. She pays her debts. You'll meet her at the gate if you bring him back.”",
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
        'Telemetry sweep: range bunker on the rim, two 120mm mortar APCs on the east bench, ridge scavs with AT tubes and reels.',
      narration: [
        'Inside your sealed armored torso, rain pelts the exterior plating and streaks across the forward camera feeds as your rig steps down the wet quarry ramp. Two hundred meters below in the flooded crusher pit, a ten-meter Heavy-class hull sits tilted into a mound of broken basalt, dwarfing the crusher footings around it, three dim green optics still powered through the mud.',
        "Above the rim, a concrete range bunker's steel shutter grinds open, its rangefinder sweeping the ramp. Up on the east ridge above the dug-in 120mm mortar APCs, K-Trust's day-rate scavs in soaked rain ponchos crouch behind wooden reels and shoulder ballistic AT rocket tubes.",
      ],
      dialogue: [
        {
          speaker: 'STATIC',
          name: 'Priya Nair',
          callsign: 'STATIC-4',
          text: "Burner, thermal and video show the whole rim's working together—bunker spotter on the shutter, two 120mm mortar APCs on the east bench, and scavs with AT tubes on the ridge above them. I've got the spotter's radio net on my waterfall. Light your thrusters out there and everything on the rim fires at once.",
        },
        {
          speaker: 'ROSSI',
          name: 'John Ross',
          callsign: 'ROSS-02',
          text: "Stay off the loose shale, Burner. Blind that spotter or stay under his rangefinder—don't give the whole rim a target.",
        },
      ],
      choices: [
        {
          id: 'droz_b1_creep',
          actionTag: 'STEALTH',
          label: "FOLLOW ROSS'S CUT — STARVE THE SPOTTER",
          subtext: 'Thermal Discipline · Stay below bunker sightlines · Keeps the fire net blind',
          risky: true,
          stat: 'thermalDiscipline',
          baseProfile: 'disciplined',
          tactic: 'hold',
          deltas: { heat: -4, enemyProgress: 12 },
          failDeltas: { hull: -7, heat: 8, stability: -8 },
          setFlags: ['droz_quiet_descent'],
          resolutionSpeaker: 'STATIC',
          resolutionLines: {
            CRIT: "Your heat signature flattens into the cold runoff. The bunker's rangefinder sweeps right past your head unit; the mortar tubes stay quiet and the ridge rocket teams never get a bearing.",
            SUCCESS:
              'Cold water swallows your footfalls as you ease behind the lower crusher wall before the spotter paints the ramp.',
            PARTIAL:
              'Wet shale slips under your left ankle—the spotter catches the splash and a 120mm round bursts thirty meters short, rattling jagged basalt off your torso plate. Nothing punches through, and you let out a shaky breath.',
            FAIL: "A loose boulder cracks under your heel. The bunker spotter calls your grid—a 120mm airburst detonates overhead as a ridge AT rocket streaks past your shoulder. Your frame shudders hard, screens wash white, and every alarm on the board screams.",
          },
          nextBeatId: 'droz_b2_howitzer',
        },
        {
          id: 'droz_b1_brace_fire',
          actionTag: 'PRIMARY',
          label: 'WEDGE BEHIND BASALT & BLIND THE SPOTTER',
          subtext: 'Gunnery · Covered primary burst · Breaks the bunker node so mortars go wide',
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
            CRIT: 'You tuck tight behind a basalt outcrop and open up. Your cannon thuds heavy inside the sealed torso as tracers chew the concrete lip and slam the steel shutter shut—the spotter goes blind and the next mortar salvo lands wide on empty rock.',
            SUCCESS:
              'Clean bursts from cover walk across the embrasure, driving the spotter back from his rangefinder long enough for Ross to close.',
            PARTIAL:
              'Your tracers spark off the steel lintel; the spotter ducks late, and a ranging 120mm shell hammers the basalt beside your flank.',
            FAIL: 'Wet shale shifts under your heels mid-burst and your rounds go high; a ridge AT rocket and mortar shrapnel gouge your shoulder armor while warning lamps flare.',
          },
          nextBeatId: 'droz_b2_howitzer',
        },
        {
          id: 'droz_b1_flank',
          actionTag: 'THRUSTER',
          label: 'PUSH BACK — DASH UNDER THE RIDGE DEAD GROUND',
          subtext: "Reflexes · Ground-locked flank · Beats the spotter's lock · Spikes heat",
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
            CRIT: 'Orange thruster soot rips across the rain as you slam into dead ground under the bench before the spotter finishes ranging and the scared ridge hands can settle their AT tubes.',
            SUCCESS:
              'You skid across wet gravel and tuck under the quarry lip just as a 120mm shell hammers the empty rock behind you.',
            PARTIAL:
              'You make the terrace, though hot exhaust lights your flank and a close blast wave slams your rig sideways until the gyros fight it upright.',
            FAIL: 'Thrusters sputter in wet grit halfway across the shelf—a 120mm shell and a ridge rocket bracket your lane, hurling your frame into a concrete pier while the board floods red.',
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
      incomingRockets: 2,
      entryLogSource: 'RIG',
      entryLogLine: 'INCOMING: 120mm mortar salvo + ridge AT rockets on current grid.',
      narration: [
        'Two seconds of rain pelting the hull—then the high, wet whistle of 120mm mortar shells tearing down from the east bench. Mortar flight time gives you seconds you can count. Up on the ridge, twin white smoke trails snap off as day-rate scavs loose shoulder-fired AT rockets straight down into the terrace.',
        'The warning board screams. Everything on the rim is firing together—shells landing all around, rockets streaking through the fog, wet shale under your heels. Your hands tighten on the twin sticks. Move wrong and the barrage rolls your rig straight into the pit.',
      ],
      dialogue: [
        {
          speaker: 'DROZ',
          name: 'ANVIL-4',
          callsign: 'ANVIL-4',
          text: "Hey—whoever just came down that ramp, get off the fill! That gravel's hollow! Get under the north lip or behind the crusher concrete—now!",
        },
        {
          speaker: 'TIG',
          name: "Teague 'Tig'",
          callsign: 'TIG-09',
          text: "Rockets off the ridge too—ground's gone soft, moving!",
        },
      ],
      choices: [
        {
          id: 'droz_b2_scout_skip',
          actionTag: 'THRUSTER',
          onlyChassis: ['SCOUT'],
          label: '[SCOUT] TIME THE SALVO & SKIP-HOP CLEAR',
          subtext: 'Reflexes · Scout ground-locked skip-hop · Beats the 120mm impact & rockets',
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
            CRIT: 'You count the whistle down and clear twelve meters of wet shale in one flat horizontal burst. The shells tear up the empty rock behind your heels. “Clean timing,” ANVIL-4 grunts.',
            SUCCESS:
              'You skate low over the drainage trench between impacts and tuck behind the rock lip as black mud rains over the spot you left.',
            PARTIAL:
              'You clear the crater rim, though flying slate and rocket splinters rattle across your calf plates and spike your cab heat.',
            FAIL: 'A wet boulder clips your toe actuator on landing—the shockwave slams your frame hard and lights every stability alarm on the board.',
          },
          nextBeatId: 'droz_b3_contact',
        },
        {
          id: 'droz_b2_quad_roll',
          actionTag: 'PRIMARY',
          onlyChassis: ['HEAVY_QUAD'],
          label: '[HEAVY QUAD] WALK THE SALVO & HIT AN APC',
          subtext: 'Gunnery · Quad chassis advantage · Breaks a mortar node on the move',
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
            CRIT: 'Four hydraulic legs claw straight through the shale while your big cannon thumps twice on the roll. One east-bench mortar APC erupts in dirty orange smoke, and the barrage thins by half.',
            SUCCESS:
              'The quad stance absorbs recoil without stopping; you clear the blast zone and put heavy rounds over the east berm, forcing the mortar crew down.',
            PARTIAL:
              "Moving fire drifts wide by two meters, and the shell bursts just outside the kill ring. Shrapnel rattles across the hull and you flinch hard in the harness, then let out a breath you didn't know you were holding. Two meters closer and you'd be scrap.",
            FAIL: 'Recoil on wet rock drags your aim off the berm while a 120mm shockwave hammers your flank plating and washes the cameras in mud.',
          },
          nextBeatId: 'droz_b3_contact',
        },
        {
          id: 'droz_b2_dash_lip',
          actionTag: 'THRUSTER',
          label: 'COUNT FLIGHT TIME & DASH UNDER THE LIP',
          subtext: 'Reflexes · Ground-locked dash · Uses the pause between salvos',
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
            CRIT: 'You read the mortar flight time and burn a hard lateral burst beneath the basalt overhang a full second before the 120mm shells crack the terrace.',
            SUCCESS:
              'You slide under the stone shelf as mud, crushed gravel, and rocket exhaust cascade past your forward camera feed.',
            PARTIAL:
              'You reach the overhang late—blast pressure slams your shoulder into the cliff face and drives the breath out of you against the harness.',
            FAIL: 'Your dash stalls in ankle-deep sludge; a 120mm shell detonates ten meters off your hip, slamming you in the harness and lighting every warning lamp on the board.',
          },
          nextBeatId: 'droz_b3_contact',
        },
        {
          id: 'droz_b2_brace_ride',
          actionTag: 'BRACE',
          label: 'DROP BEHIND CRUSHER CONCRETE & COUNTER-FIRE',
          subtext: 'Nerve · Hard cover between salvos · Punches back at the bunker & east APC',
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
            CRIT: "You wedge tight behind the concrete footing as the salvo hits thirty meters wide, then pop out in the pause—your counter-burst chews straight into the east APC's mortar tube and forces the ridge hands flat.",
            SUCCESS:
              'The concrete lip soaks the concussion; you walk short, clean bursts into the bunker embrasure while dust pours across your cameras.',
            PARTIAL:
              'Your cover holds, though hot splinters and a glancing AT rocket score your left arm plating and push your heat bar up.',
            FAIL: 'The blast wave catches your torso off-angle—your frame stays upright behind the concrete, but the shock rattles your helmet hard and fills the board with amber.',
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
      entryLogLine: 'Wired FPV drones launching off the east ridge.',
      narration: [
        'Up close, the fifty-four-ton QS-51 Anvil is monstrous—towering over your frame even half-buried on one knee, wet basalt groaning against its pinned left hip. Hydraulic fluid rainbows across the rainwater pooling around its shin, and three green head-optics track you slow and steady through the mist.',
        "Up on the east ridge above the APCs, K-Trust's scared day-rate scavs crouch behind wooden spools and sandbags—half reloading AT rocket tubes, half flying drones. Two drones lift off and dive toward the pit, trailing hair-thin fiber-optic wire back to the operators. No jammer can touch a wired line. Another 120mm whistle falls through the fog as Ross's roof turrets swing up.",
      ],
      dialogue: [
        {
          speaker: 'DROZ',
          name: 'Piotr Droz',
          callsign: 'ANVIL-4',
          text: "Droz—ANVIL-4. I see your lights on the ramp, don't stop there! Left leg's pinned under the slide nine hours now, roof racks are dry. Break that east bench or blind their spotter—give me ninety seconds!",
        },
        {
          speaker: 'ROSSI',
          name: 'John Ross',
          callsign: 'ROSS-02',
          text: "Wired drones off the east ridge! Burner, break a node—kill that east APC or scatter the ridge crew! I've got the lead drones on my PDATs!",
        },
        {
          speaker: 'DROZ',
          name: 'Piotr Droz',
          callsign: 'ANVIL-4',
          text: 'Winch clutch is live, Burner—just give me ninety seconds without shells and rockets coming through my hatch!',
        },
      ],
      choices: [
        {
          id: 'droz_b3_pin_apc',
          actionTag: 'PRIMARY',
          label: 'KILL THE EAST MORTAR APC & RIDGE LINE',
          subtext: 'Gunnery · Breaks the mortar node & scatters the rocket scavs · Uses 2 ammo',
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
            CRIT: "Your cannon hammers through the APC's thin roof plate. Secondary 120mm charges cook off in a dull wet thump, and the day-rate scavs on the ridge above drop their rocket tubes and run. Half the fire net goes dead at once.",
            SUCCESS:
              "Tracers punch through the carrier's wheel wells; the mortar crew bails into the shale and the ridge rocket hands scatter for cover.",
            PARTIAL:
              "You drive the APC behind the gravel bank and pin the rocket scavs flat, though a drone clips your shoulder guard before Ross's PDAT shreds the second.",
            FAIL: "Rain blurs the berm line and your burst kicks dirt. The APC answers with a 120mm shrapnel round against your legs—your rig lurches, leg warnings flash red, and for a beat the legs don't answer.",
          },
          nextBeatId: 'droz_b4_bunker',
        },
        {
          id: 'droz_b3_screen_cab',
          actionTag: 'BRACE',
          label: 'HOLD COVER & SCATTER THE DRONE OPERATORS',
          subtext: "Nerve · Screen Droz while Ross's PDATs clear the drones & you break the ridge post · Droz +respect",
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
            CRIT: "You plant behind the pit lip while Ross's twin PDATs chew both drones into sparks overhead and your bursts rip the ridge sandbags. The drone operators bolt into the mist, leaving their spools dead while Droz locks his tow rings undisturbed.",
            SUCCESS:
              'Shrapnel and a glancing rocket splinter clatter off your chest plate—nothing through, one shaky breath—as the ridge operators duck and Droz gets his clean minute.',
            PARTIAL:
              "You keep splinters off ANVIL-4's optics, though a mortar fragment chews deep into your outer arm armor.",
            FAIL: 'One drone slips past the screen and detonates against your knee actuator; the frame buckles sideways and red leg alarms flood the board.',
          },
          nextBeatId: 'droz_b4_bunker',
        },
        {
          id: 'droz_b3_jam_wire',
          actionTag: 'COMMS',
          label: "HOLD COOL & FLOOD THE SPOTTER'S RADIO NET",
          subtext: 'Thermal Discipline · Priya blinds the bunker spotter on her waterfall · Mortars go wide',
          risky: true,
          stat: 'thermalDiscipline',
          baseProfile: 'standard',
          tactic: 'thermal',
          deltas: { heat: 6, enemyProgress: 16 },
          failDeltas: { hull: -8, heat: 14, stability: -8 },
          resolutionSpeaker: 'STATIC',
          resolutionLines: {
            CRIT: "You sit dead cool in the runoff while Priya locks onto the bunker spotter's radio net on her waterfall and floods it with static—the east-bench mortars lose their eyes and drop the next salvo sixty meters wide on empty rock.",
            SUCCESS:
              "Priya's static burst breaks the spotter's radio callouts on her waterfall; Ross's PDATs clear both drones cleanly.",
            PARTIAL:
              'Priya breaks their second salvo, though the first 120mm shell still showers your torso with wet basalt.',
            FAIL: 'Your radiator fan spikes right as you transmit—the bunker spotter tracks the thermal plume and walks a shell straight across your lane.',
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
        "The rim fire thins for one shaky breath—then a tracked K-Trust light tank grinds onto the upper bench beside the range bunker, hull down behind a berm, its 40mm turret swinging down to lock the pit back in. Your first burst sparks off its sloped front plate and does nothing. Behind you, ANVIL-4's massive right arm shrieks as Droz clears the jammed breech of his heavy cannon.",
        "Even half-buried, ANVIL-4 is a fifty-four-ton weapon. Droz slams his free right leg into bedrock—bracing until the basalt cracks under his heel and the shockwave vibrates up through your pedals. Ross calls it from the ramp: “Tank's just one piece of their net, front's too thick for us. Turret's slow. Droz cracks the nose, we take the bunker or its back deck. Go.”",
      ],
      dialogue: [
        {
          speaker: 'DROZ',
          name: 'Piotr Droz',
          callsign: 'ANVIL-4',
          text: "Right leg's braced in bedrock. My cannon's the only gun here that'll crack that tank—you blind the bunker or get behind its turret, Burner!",
        },
        {
          speaker: 'TIG',
          name: "Teague 'Tig'",
          callsign: 'TIG-09',
          text: "West switchback. Keep that 40mm looking at you and I'll get behind its deck.",
        },
      ],
      choices: [
        {
          id: 'droz_b4_trade_bunker',
          actionTag: 'BRACE',
          label: 'HOLD COVER BESIDE DROZ & BREAK THE BUNKER',
          subtext: 'Gunnery · Droz cracks the tank while you blind the spotter bunker for good',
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
            CRIT: "ANVIL-4's heavy cannon goes off and the blast shakes your seat. The shell splits the tank's track while your volley caves in the bunker's steel shutter—the spotter's done, and the tank can't move, though its turret is still turning.",
            SUCCESS:
              "Concrete dust swallows the bunker slit and silences the spotter. Droz's shell glances off the tank's nose, and it backs down behind the berm, still in the fight.",
            PARTIAL:
              "The bunker crew ducks for cover, though the tank's 40mm skips a round off your chest plate before Droz drives it back.",
            FAIL: 'Wet moss steals your footing behind cover and your shot goes low; 40mm tracers hammer your torso, alarms scream, and heat climbs red across the board.',
          },
          nextBeatId: 'droz_b5_pull',
        },
        {
          id: 'droz_b4_flank_tank',
          actionTag: 'THRUSTER',
          label: "DASH THE EAST RAMP INTO THE TANK'S BLIND ARC",
          subtext: 'Reflexes · High-heat flank with Tig · Outruns the slow 40mm turret',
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
            CRIT: 'You and Tig come over the bench from opposite sides. The turret can only chase one of you. It picks Tig, and your burst goes into the thin engine deck behind it. Black smoke, then the gun stops turning.',
            SUCCESS:
              "The tank slews sideways trying to track both rigs and shows Droz its flank. His shell cracks the drive sprocket. It's stuck, but the 40mm keeps firing.",
            PARTIAL:
              "You get behind it long enough to jam the turret ring. The climb has your heat in the red, and the tank's still crawling for cover with its gun stuck facing the pit.",
            FAIL: 'Loose gravel stalls your dash halfway up the ramp; the 40mm catches your left shoulder square, spinning your rig half-around while stability alarms howl.',
          },
          nextBeatId: 'droz_b5_pull',
        },
        {
          id: 'droz_b4_suppress',
          actionTag: 'DISCIPLINE',
          label: 'METER COOL BURSTS ACROSS THE RIM FOR TIG',
          subtext: 'Thermal Discipline · Pins the rim & holds the 40mm so Tig hits the back deck',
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
            CRIT: "Measured two-second bursts keep the tank's gun on you while Tig slips in behind it and puts a burst into its back deck. Your heat bar barely moves.",
            SUCCESS:
              "Steady fire keeps the tank's commander buttoned up and half-blind. Droz's shell cracks its sights, and it starts firing at where you were, not where you are.",
            PARTIAL:
              'You hold the lane cool while bunker rounds and a wild ridge rocket crack off the rock around you and splinters skip off your outer plating. Each one makes you flinch, but nothing gets through, and you let out a shaky breath.',
            FAIL: 'A jammed feed cycle forces a pause—the tank snaps a 40mm shell into the rock beside your feet and rocks your rig hard.',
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
        "Tow cables draw bar-tight between your rear hitch and ANVIL-4's shoulder rings, groaning under fifty-four tons of dead Heavy iron. Rainwater hisses off your radiator louvers while the trapped rig's left knee grinds against the fractured basalt slab. Up on the rim, the fire net is ragged—one stray AT rocket skips wide across the mud—but not dead yet.",
        'On her thermal and road feeds, Priya flags a fresh K-Trust relief convoy grinding down the north rim road. Droz has a demolitions satchel clamped to his belt rack—enough to drop the upper overhang across the switchback, though the rockfall will bury his strapped ammo sled for good.',
      ],
      dialogue: [
        {
          speaker: 'DROZ',
          name: 'Piotr Droz',
          callsign: 'ANVIL-4',
          text: "Forty more seconds on your winch and my ammo sled comes out with me—that's everything I own. Tell me to blow the overhang right now and I'll seal the rim road, leave the sled under it. You're holding the cable, Burner. Call it.",
        },
        {
          speaker: 'STATIC',
          name: 'Priya Nair',
          callsign: 'STATIC-4',
          text: "Burner, thermal feed shows the second mortar crew on the east bench is back on their 120mm tube—and I've got a K-Trust relief convoy five minutes out on the north rim road. Move!",
        },
      ],
      choices: [
        {
          id: 'droz_b5_hold_clean',
          actionTag: 'BRACE',
          label: 'HOLD COVER & WINCH DROZ WITH HIS SLED',
          subtext: 'Nerve · Count the mortar salvos behind rock · +3,500 CR salvage · Droz & Ross +respect',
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
            CRIT: 'Your heels dig deep ruts into wet gravel behind the lip as the winch screams between 120mm impacts. With a wet crack of shearing basalt, fifty-four tons of ANVIL-4 pop free—ammo sled intact. “Clean pull,” Droz says quietly.',
            SUCCESS:
              'Shrapnel rattles off your back plating while the cable hauls fifty-four tons up onto solid rock. Droz latches his ammo sled and racks his cannon.',
            PARTIAL:
              'A close mortar burst dents your rear radiator baffle and spikes your heat, but the cable holds and ANVIL-4 staggers free with the sled still chained on.',
            FAIL: 'A shell clips the rim above you and slams your frame hard against the winch pin—you drag Droz and the sled clear, alarms howling and coolant bleeding all the way.',
          },
          nextBeatId: 'droz_b6_extract',
        },
        {
          id: 'droz_b5_blow_overhang',
          actionTag: 'DISCIPLINE',
          label: 'TELL DROZ TO BLOW THE OVERHANG',
          subtext: "Thermal Discipline · Seals the rim road · Buries Droz's ammo sled (no salvage bonus)",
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
            CRIT: "Droz counts three seconds and thumbs his detonator. The north overhang shears clean across the rim road in a thunderous curtain of wet slate, burying the convoy's lane.",
            SUCCESS:
              'The blast seals the switchback behind a wall of black rock. Your winch hauls ANVIL-4 free as the ammo sled vanishes under the slide.',
            PARTIAL:
              'The overhang slides slower than planned—dust blinds your backup cameras for five long seconds while you haul Droz clear without his sled.',
            FAIL: 'Concussion from the charge rocks your footing and coats your cameras in mud, though the rim road behind you is still sealed.',
          },
          nextBeatId: 'droz_b6_extract',
        },
        {
          id: 'droz_b5_counter_ramp',
          actionTag: 'PRIMARY',
          label: 'CHARGE THE RAMP & BREAK THE LAST MORTAR CREW',
          subtext: 'Gunnery · Reckless push to kill the final node · Ross winches the sled (+3,500 CR) · Tig +respect',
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
            CRIT: "You storm the wet ramp with tracers chewing straight across the east berm. The second mortar APC panics and rolls into a ditch, the last ridge scavs run, and Ross's winch drags ANVIL-4 and the sled clear.",
            SUCCESS:
              "Your push breaks the mortar crew's nerve long enough for Ross's winch to haul ANVIL-4 and his sled out of the pit.",
            PARTIAL:
              'You drive the mortar crew off the lip, taking a rocket and a spray of shrapnel across your torso before Droz links up.',
            FAIL: 'The ramp turns into a kill box—return fire and a ridge rocket chew through your arm plating and flood the board red before Ross drags you and Droz back under cover.',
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
        'ANVIL-4 climbs the service ramp at a grinding, rhythmic limp—fifty-four tons of scarred steel shaking the gravel under every step on a weeping left actuator. Ahead sits the rusted drainage culvert, stamped fifty tons dry and soaked to the footings.',
        'Two last drones lift out of the low mist behind the column—one stubborn ridge operator still trying to earn his K-Trust day rate—while a picket truck pulls across the south quarry gate to stall ANVIL-4 right on the culvert.',
      ],
      dialogue: [
        {
          speaker: 'DROZ',
          name: 'Piotr Droz',
          callsign: 'ANVIL-4',
          text: "My single PDAT's loaded and hot. Keep that gate clear—don't make me stop on this culvert. It's rated for fifty tons dry, and it's soaked.",
        },
        {
          speaker: 'ROSSI',
          name: 'John Ross',
          callsign: 'ROSS-02',
          text: 'Copy. Both my PDATs on the trailing drones. Burner, open that gate.',
        },
      ],
      choices: [
        {
          id: 'droz_b6_clear_gate',
          actionTag: 'PRIMARY',
          label: 'PUT A BURST THROUGH THE PICKET TRUCK',
          subtext: 'Gunnery · Opens the gate so ANVIL-4 never stops on the culvert',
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
            CRIT: "One short burst rips the picket truck's engine block apart and sends its crew scrambling into the ditch. ANVIL-4 crosses the culvert without pausing.",
            SUCCESS:
              'Tracers scatter the picket off the gravel spur; fifty-four tons of ANVIL-4 lumber through the rusted gate intact.',
            PARTIAL:
              'The picket backs off, though stray autocannon rounds ping across your leg guards—glancing, nothing through.',
            FAIL: 'Your burst clips the gate post instead—Droz has to halt for two agonizing seconds while wet concrete cracks under his heels.',
          },
          nextBeatId: 'droz_b7_gate_okafor',
        },
        {
          id: 'droz_b6_pace_culvert',
          actionTag: 'DISCIPLINE',
          label: "MATCH DROZ'S PACE & LET PDATS CLEAR DRONES",
          subtext: 'Thermal Discipline · Cools your rig · Relies on Ross (2 PDAT) & Droz (1 PDAT)',
          risky: true,
          stat: 'thermalDiscipline',
          baseProfile: 'disciplined',
          tactic: 'hold',
          deltas: { heat: -6, enemyProgress: 14 },
          failDeltas: { hull: -6, heat: 8, stability: -6 },
          resolutionSpeaker: 'ROSSI',
          resolutionLines: {
            CRIT: "Ross's twin turrets and Droz's single roof mount shred both drones into wet sparks before they reach twenty meters. Clean extraction.",
            SUCCESS:
              'The PDAT screen holds steady while you bleed heat and guide the limping ANVIL-4 out onto the Rimline gravel.',
            PARTIAL:
              'One drone bursts close enough to wash your cameras in static, but the whole column clears the quarry lip.',
            FAIL: "One drone slips past the screen before Droz's PDAT pops it close—shrapnel chews across your side plate and warning lamps flare red.",
          },
          nextBeatId: 'droz_b7_gate_okafor',
        },
        {
          id: 'droz_b6_burn_exit',
          actionTag: 'THRUSTER',
          label: 'DASH AHEAD & FOLD THE GATE FRAME FLAT',
          subtext: 'Reflexes · Fast clearance for ANVIL-4 · Spikes heat',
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
            CRIT: 'You hit the iron gate at a low dash and fold the hinge post flat into the mud. ANVIL-4 walks straight out without losing a stride.',
            SUCCESS:
              'The gate gives way under your shoulder plate, opening a wide lane onto the rail bed.',
            PARTIAL:
              'You clear the gate, though twisted steel scrapes loud across your arm armor and pushes your heat bar up.',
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
        "Outside Bay 2's perimeter fence, a woman in a soaked wool coat stands beside a dead Rimline boxcar with a tin clipboard tucked under her arm. Rain runs off her hood as ANVIL-4's heavy footsteps rattle the boxcar behind her.",
        "Ruth Okafor doesn't take a step back as ten meters of wet, steaming Heavy-class iron powers down right over her. She watches ANVIL-4's three green optics go dark, then looks straight up at your torso hatch.",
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
          text: "Ruth Okafor, Rimline. Didn't think Gunther'd actually send rigs down there. Good to know his door still opens.",
        },
      ],
      choices: [
        {
          id: 'droz_b7_thank',
          actionTag: 'COMMS',
          label: 'THANK HER FOR THE COORDINATES',
          subtext: 'Meets Ruth Okafor (unlocks Codex) · Warm start',
          risky: false,
          tactic: 'dialogue',
          setFlags: ['okafor_met', 'okafor_cordial'],
          resolutionSpeaker: 'OKAFOR',
          resolutionLines: {
            CRIT: "Okafor gives one tired, sharp nod. “Keep your radio open on the lower rail band, Burner. K-Trust isn't done squeezing this sector.”",
            SUCCESS:
              "Okafor gives one tired, sharp nod. “Keep your radio open on the lower rail band, Burner. K-Trust isn't done squeezing this sector.”",
            PARTIAL:
              "Okafor gives one tired, sharp nod. “Keep your radio open on the lower rail band, Burner. K-Trust isn't done squeezing this sector.”",
            FAIL: "Okafor gives one tired, sharp nod. “Keep your radio open on the lower rail band, Burner. K-Trust isn't done squeezing this sector.”",
          },
          nonRiskyResolutionLine:
            "Okafor gives one tired, sharp nod. “Keep your radio open on the lower rail band, Burner. K-Trust isn't done squeezing this sector.”",
          nextBeatId: 'droz_b8_bay2_recruit',
        },
        {
          id: 'droz_b7_business',
          actionTag: 'DISCIPLINE',
          label: 'REMIND HER BAY 2 IS A BROKERAGE',
          subtext: 'Meets Ruth Okafor (unlocks Codex) · Strictly business',
          risky: false,
          tactic: 'dialogue',
          setFlags: ['okafor_met'],
          resolutionSpeaker: 'OKAFOR',
          resolutionLines: {
            CRIT: "Okafor's mouth twitches without smiling. “I know what a brokerage is. Most of them still would've taken the K-Trust buyout and left him in the mud.”",
            SUCCESS:
              "Okafor's mouth twitches without smiling. “I know what a brokerage is. Most of them still would've taken the K-Trust buyout and left him in the mud.”",
            PARTIAL:
              "Okafor's mouth twitches without smiling. “I know what a brokerage is. Most of them still would've taken the K-Trust buyout and left him in the mud.”",
            FAIL: "Okafor's mouth twitches without smiling. “I know what a brokerage is. Most of them still would've taken the K-Trust buyout and left him in the mud.”",
          },
          nonRiskyResolutionLine:
            "Okafor's mouth twitches without smiling. “I know what a brokerage is. Most of them still would've taken the K-Trust buyout and left him in the mud.”",
          nextBeatId: 'droz_b8_bay2_recruit',
        },
        {
          id: 'droz_b7_ask_survey',
          actionTag: 'OBSERVE',
          label: 'ASK WHAT K-TRUST & HELIOS ARE MOVING',
          subtext: 'Meets Ruth Okafor (unlocks Codex) · Early intel on Sector 06',
          risky: false,
          tactic: 'dialogue',
          setFlags: ['okafor_met', 'okafor_warned_sector06'],
          resolutionSpeaker: 'OKAFOR',
          resolutionLines: {
            CRIT: "Okafor steps closer out of the wind. “My switchmen in Sector 06 are melting boot soles off the rail ties. Helios is pushing something way too hot through an unlicensed ash-pipe down there. Tell Gunther to think twice before he bids it.”",
            SUCCESS:
              "Okafor steps closer out of the wind. “My switchmen in Sector 06 are melting boot soles off the rail ties. Helios is pushing something way too hot through an unlicensed ash-pipe down there. Tell Gunther to think twice before he bids it.”",
            PARTIAL:
              "Okafor steps closer out of the wind. “My switchmen in Sector 06 are melting boot soles off the rail ties. Helios is pushing something way too hot through an unlicensed ash-pipe down there. Tell Gunther to think twice before he bids it.”",
            FAIL: "Okafor steps closer out of the wind. “My switchmen in Sector 06 are melting boot soles off the rail ties. Helios is pushing something way too hot through an unlicensed ash-pipe down there. Tell Gunther to think twice before he bids it.”",
          },
          nonRiskyResolutionLine:
            "Okafor steps closer out of the wind. “My switchmen in Sector 06 are melting boot soles off the rail ties. Helios is pushing something way too hot through an unlicensed ash-pipe down there. Tell Gunther to think twice before he bids it.”",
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
      imageAlt: 'ANVIL-4 standing beneath sodium lamps inside Bay 2',
      imageOrientation: 'landscape',
      imageBadge: 'RECRUIT',
      narration: [
        "Inside Bay 2, sodium lamps buzz over wet concrete as ANVIL-4 towers in the shadows beside the smaller rigs. Droz climbs down the boarding ladder with a greasy wrench in one hand, and before shaking anyone's hand he taps the bay's steel deck plate twice with his boot heel to test the weld seam beneath it.",
        'Gunther slides a fresh roster line across the counter. For the first time since you signed on, Bay 2 has fifty-four tons of Heavy iron standing on the floor.',
      ],
      dialogue: [
        {
          speaker: 'DROZ',
          name: 'Piotr Droz',
          callsign: 'ANVIL-4',
          text: "Floor holds. Left knee needs a seal kit and two hours with a torch, then ANVIL-4 walks. My own broker cut my comms and left me nine hours in that hole. You didn't, {name}.",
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
          label: 'WELCOME DROZ TO BAY 2',
          subtext: 'Recruits Piotr Droz (ANVIL-4) · Unlocks Roster, Codex, Squad Pair & Bay Talk',
          risky: false,
          tactic: 'dialogue',
          setFlags: ['recruited_droz'],
          finishesSortie: true,
          victoryOnFinish: true,
          resolutionSpeaker: 'DROZ',
          resolutionLines: {
            CRIT: "Droz chalks his frame's gross weight beside Bay 2's winch hook. “Fifty-four tons biped, fifty-five-four on quads. Don't let anyone stack crates over my drain line.”",
            SUCCESS:
              "Droz chalks his frame's gross weight beside Bay 2's winch hook. “Fifty-four tons biped, fifty-five-four on quads. Don't let anyone stack crates over my drain line.”",
            PARTIAL:
              "Droz chalks his frame's gross weight beside Bay 2's winch hook. “Fifty-four tons biped, fifty-five-four on quads. Don't let anyone stack crates over my drain line.”",
            FAIL: "Droz chalks his frame's gross weight beside Bay 2's winch hook. “Fifty-four tons biped, fifty-five-four on quads. Don't let anyone stack crates over my drain line.”",
          },
          nonRiskyResolutionLine:
            "Droz chalks his frame's gross weight beside Bay 2's winch hook. “Fifty-four tons biped, fifty-five-four on quads. Don't let anyone stack crates over my drain line.”",
          nextBeatId: null,
        },
      ],
    },
  ],
};
