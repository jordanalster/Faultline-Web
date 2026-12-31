import type { SortieScript } from '../../types/story';

const WAR_ROOM_IMG = '/assets/aistudio/scene-war-room_26370edc.webp';
const CAUSEWAY_IMG = '/assets/aistudio/scene-drowned-switchyard_3c179c30.webp';
const CAUSEWAY_FALLBACK = '/assets/aistudio/scene-viaduct-approach_d6dbd0a2.webp';
const BLOCKHOUSE_IMG = '/assets/aistudio/scene-crew-quarters-rain_cd3f2afe.webp';
const BLOCKHOUSE_FALLBACK = '/assets/aistudio/hangar-bay_b7e123bf.webp';
const BAY_IMG = '/assets/aistudio/hangar-bay_b7e123bf.webp';

export const INTRO_SATO: SortieScript = {
  contractId: 'act1_intro_sato',
  code: 'OP-SAT',
  title: 'FROZEN ROSTER',
  location: 'SECTOR 05 // FLOODED SIGNAL BLOCKHOUSE',
  kind: 'MAIN_OP',
  requiresCompleted: ['act1_c_ashpipe'],
  order: 9,
  lockedWingmen: ['rossi'],
  payoutCredits: 18000,
  enemyMix: [
    '2 Automated K-Trust Perimeter Walkers',
    'Cross-Wired Automated Turret Lanes',
    '2 Human K-Trust Bailiffs (Inside Blockhouse)',
  ],
  briefingSummary:
    "Recover a trapped Scout (NEEDLE-3) and a dead broker's biometric roster key from a flooded Sector 05 signal blockhouse before K-Trust liquidators strip the vault.",
  completionText: {
    victory:
      "The biometric key is logged and NEEDLE-3's rig is parked in Bay 2's far berth. Kenji Sato is on the roster.",
    defeat:
      "Armor failed on the Sector 05 causeway. Bay 2's tow sled pulled you out empty-handed.",
  },
  beats: [
    {
      id: 'sato_b0_briefing',
      index: 0,
      phase: 'PRE_SORTIE_BRIEFING',
      location: 'BAY 2 // BRIEFING BOARD',
      title: "Dead Broker's Key",
      imageSrc: WAR_ROOM_IMG,
      imageAlt: "Dead Broker's Key at Bay 2 briefing board",
      imageOrientation: 'portrait',
      imageBadge: 'OP-SAT // B0',
      entryLogSource: 'WEST',
      entryLogLine:
        'Sector 05 liquidation contract: recover NEEDLE-3 and frozen biometric roster key before K-Trust strips the signal blockhouse.',
      narration: [
        "Bay 2 is cold enough to fog your breath under the sodium lamps. Gunther taps a frozen green terminal—a dead brokerage's roster file locked behind a physical biometric key.",
        'Ross stands beside the map board with a grease pencil, circling a flooded concrete pillbox set on pilings over the Sector 05 sump. Only one escort bay is fueled—tight causeway, no room to send the whole squad.',
      ],
      dialogue: [
        {
          speaker: 'GUNTHER_WEST',
          name: 'Gunther West',
          callsign: 'BAY 2 BROKER',
          text: "Old broker down in Sector 05 died Tuesday without an heir. K-Trust's liquidation crew already cordoned his signal blockhouse to seize the stable's rigs and contracts.",
        },
        {
          speaker: 'GUNTHER_WEST',
          name: 'Gunther West',
          callsign: 'BAY 2 BROKER',
          text: "One Scout from that stable—callsign NEEDLE-3—is holed up inside with the physical roster key. Pull him and that key out before K-Trust's bailiffs crack the vault, and the salvage fee's eighteen thousand CR. Plus a rifle we can use.",
        },
        {
          speaker: 'ROSSI',
          name: 'John Ross',
          callsign: 'ROSS-02',
          text: "Blockhouse doors are two-meter concrete. No rig fits inside. I'll hold the causeway lip with my cannon while you creep past the turret lanes, climb out on foot, and get him clear. Carry a sidearm, Burner—out of the cab, a nine-millimeter feels awfully small.",
        },
        {
          speaker: 'STATIC',
          name: 'Priya Nair',
          callsign: 'STATIC-4',
          text: "K-Trust's perimeter net is automated—two patrol walkers linked to fixed turret boxes along the causeway. Kill your thrusters on the approach and their thermal gates won't trip as fast.",
        },
      ],
      choices: [
        {
          id: 'sato_b0_check_sidearm',
          actionTag: 'BRIEFING',
          label: 'CHECK YOUR SIDEARM & ASK ABOUT NEEDLE-3',
          subtext:
            'Briefing · Non-risky · Checks what Gunther knows about the trapped Scout',
          risky: false,
          resolutionSpeaker: 'SYSTEM',
          resolutionLines: { CRIT: '', SUCCESS: '', PARTIAL: '', FAIL: '' },
          nonRiskyResolutionLine:
            "You rack the slide on the issue 9mm, check the brass in the chamber, and seat the mag. Gunther shakes his head. 'Never met the man. Ledger just says NEEDLE-3—long-range Scout, low repair bills, doesn't talk on open channels. Don't spook him in the dark.'",
          nextBeatId: 'sato_b1_turret_causeway',
        },
        {
          id: 'sato_b0_move_out',
          actionTag: 'BRIEFING',
          label: 'MOUNT UP & HEAD FOR SECTOR 05',
          subtext: 'Briefing · Non-risky · Roll out with Ross on the causeway',
          risky: false,
          resolutionSpeaker: 'SYSTEM',
          resolutionLines: { CRIT: '', SUCCESS: '', PARTIAL: '', FAIL: '' },
          nonRiskyResolutionLine:
            "Ross caps his grease pencil. 'Stay cold on the concrete, Burner. If those automated turrets lock onto you together, even my screen won't buy you five seconds.'",
          nextBeatId: 'sato_b1_turret_causeway',
        },
      ],
    },
    {
      id: 'sato_b1_turret_causeway',
      index: 1,
      phase: 'COMBAT',
      location: 'SECTOR 05 // FLOODED SIGNAL BLOCKHOUSE',
      title: 'Cold Concrete',
      imageSrc: CAUSEWAY_IMG,
      fallbackImageSrc: CAUSEWAY_FALLBACK,
      imageAlt: 'Cold Concrete along the Sector 05 flooded signal blockhouse causeway',
      imageOrientation: 'landscape',
      imageBadge: 'OP-SAT // B1',
      entryLogSource: 'STATIC-4',
      entryLogLine:
        'Sector 05 flooded causeway. Two K-Trust automated walkers sweeping; three fixed turret boxes linked on the same thermal grid.',
      narration: [
        'Black sump water laps half a meter up the concrete causeway pilings. Two hundred meters out, the signal blockhouse squats in the drizzle like a drowned bunker, its steel loading door cracked ten centimeters above the waterline.',
        "Between you and the door, K-Trust's security net hums in clean mechanical rhythm: two boxy automated walkers pacing opposite beats while three concrete-mounted turret boxes sweep overlapping arcs across the flooded deck. Trip one sensor and all five barrels slew to the same grid.",
      ],
      dialogue: [
        {
          speaker: 'STATIC',
          name: 'Priya Nair',
          callsign: 'STATIC-4',
          text: 'Thermal gates are cycling every nine seconds. Kill your thrusters and walk cold between the pilings—if you spike heat, both walkers and all three turrets lock on at once.',
        },
        {
          speaker: 'ROSSI',
          name: 'John Ross',
          callsign: 'ROSS-02',
          text: "I've got the far walker lined up from the dike. Don't pick a duel on that bridge, Burner. Slip the net or kill the relay box.",
        },
      ],
      choices: [
        {
          id: 'sato_b1_creep_cold',
          actionTag: 'STEALTH',
          label: 'KILL THRUSTERS & CREEP THE PILING SHADOW',
          subtext:
            'Thermal Discipline · Zero thruster burst · Slips the interlocking turret and walker sensors',
          risky: true,
          stat: 'thermalDiscipline',
          baseProfile: 'disciplined',
          tactic: 'dodge',
          damageProfile: 'standard',
          deltas: { heat: -4, stability: 3, enemyProgress: 6 },
          failDeltas: { hull: -10, heat: 6, stability: -8 },
          setFlags: ['sato_clean_approach'],
          flagsOnSuccessOnly: true,
          resolutionSpeaker: 'SYSTEM',
          resolutionLines: {
            CRIT: 'You bleed your radiator shutters flat and step slow through the black runoff. The turret lenses sweep right over your cold hull; you reach the blockhouse lee wall without tripping a single alarm.',
            SUCCESS:
              'Your heat stays tucked under the concrete spray. One automated walker pauses, sensor head twitching, then resumes its beat as you slide behind the blockhouse ramp.',
            PARTIAL:
              'A cooling valve ticks loud in the damp. One turret snaps a short burst that sparks across your leg armor before you roll behind the blockhouse concrete—no breach, but the perimeter knows something moved.',
            FAIL: "Water hisses off your warm manifold in a white plume. The relay chirps—two turrets and the near walker open up together, chewing deep gouges across your torso plate until Ross's counter-fire drags them off your back.",
          },
          nextBeatId: 'sato_b2_dismount_hatch',
        },
        {
          id: 'sato_b1_shoot_relay',
          actionTag: 'PRIMARY',
          label: 'SNIPE THE TURRET RELAY BOX & RUSH THE LEE WALL',
          subtext:
            'Gunnery · Breaks the linked sensor grid · Loud, draws the walkers toward Ross',
          risky: true,
          stat: 'gunnery',
          baseProfile: 'aggressive',
          tactic: 'big_gun',
          fireKind: 'PRIMARY',
          ammoUses: 1,
          damageProfile: 'standard',
          deltas: { heat: 12, enemyProgress: 10 },
          failDeltas: { hull: -12, heat: 12, stability: -6 },
          resolutionSpeaker: 'SYSTEM',
          resolutionLines: {
            CRIT: 'One clean round punches the gray junction box off its concrete post. All three turret barrels droop dead in unison; Ross pins the near walker on the dike while you sprint cleanly into the blockhouse shadow.',
            SUCCESS:
              'Your burst shatters the junction box. Two turrets die immediately; the third sprays wild into the water as you clear the causeway.',
            PARTIAL:
              'The box sparks and blinds the east turrets, but the west walker tracks your muzzle flash and rakes your shoulder armor hard before you reach the concrete lee.',
            FAIL: 'Your shot skips off the armored conduit. Both walkers and the turret grid converge on your lane—sustained fire hammers your frame and shakes the harness loose before you limp behind the blockhouse.',
          },
          nextBeatId: 'sato_b2_dismount_hatch',
        },
      ],
    },
    {
      id: 'sato_b2_dismount_hatch',
      index: 2,
      phase: 'COMBAT',
      dismounted: true,
      location: 'SECTOR 05 // FLOODED SIGNAL BLOCKHOUSE',
      title: 'Out of the Iron',
      imageSrc: BLOCKHOUSE_IMG,
      fallbackImageSrc: BLOCKHOUSE_FALLBACK,
      imageAlt: 'Out of the Iron at the Sector 05 signal blockhouse hatch',
      imageOrientation: 'landscape',
      imageBadge: 'OP-SAT // B2',
      entryLogSource: 'RIG',
      entryLogLine:
        'Core dropped to cold idle. Torso hatch unlatched. Dismounted on foot—no armor, no gyro, no HUD.',
      narration: [
        "Tucked behind the blockhouse's concrete lee wall, you throttle the core down to a low idle and throw the manual hatch bar. Rain blows straight into the cab—cold, metallic, smelling of diesel and drowned rust.",
        'The moment your boots hit the flooded concrete apron, everything shrinks. Your rig looms ten meters overhead, suddenly just a deaf, blind iron tower. You have a wet wool jacket, a belt flashlight, and nine rounds in a dull steel pistol. Every sound—water dripping off rebar, distant hydraulic hum on the causeway—feels close enough to touch.',
      ],
      dialogue: [
        {
          speaker: 'ROSSI',
          name: 'John Ross',
          callsign: 'ROSS-02',
          text: "Comms switch to earpiece, Burner. Short bursts only—Priya's signal dies past that concrete wall. Stay low and don't die in a basement.",
        },
        {
          speaker: 'STATIC',
          name: 'Priya Nair',
          callsign: 'STATIC-4',
          text: "Your rig's beacon is holding cold. Once you cross the bulkhead, I lose your telemetry completely. Come back out on the same frequency.",
          originText: {
            CASHIERED_REGULAR:
              'Old infantry habits kick in before you think—left hand under the light, muzzle off the doorframe, breath flat against the cold.',
            LEASE_BOUND:
              "You've spent every bad day of your life behind three inches of torso plate. Standing ankle-deep in black water with a piece of stamped steel in your hand makes your knees want to lock.",
            RIM_SCAVENGER:
              "You've crawled wetter culverts than this for half a crate of copper wire. Still—copper wire never carried a carbine.",
          },
        },
      ],
      choices: [
        {
          id: 'sato_b2_slow_entry',
          actionTag: 'STEALTH',
          label: 'SLIP THROUGH THE BULKHEAD WITH LIGHT OFF',
          subtext:
            'Thermal Discipline · On-foot stealth check · Enters the flooded relay room in the dark',
          risky: true,
          stat: 'thermalDiscipline',
          baseProfile: 'disciplined',
          tactic: 'dodge',
          damageProfile: 'standard',
          resolutionSpeaker: 'SYSTEM',
          resolutionLines: {
            CRIT: 'You ease through the cracked steel door without rippling the standing water. Your eyes adjust to the dim green rack LEDs before anyone inside knows the latch moved.',
            SUCCESS:
              'You clear the doorway quietly, keeping your boots along the dry cable tray above the water.',
            PARTIAL:
              'Your boot scrapes a loose conduit cap. Somewhere deeper in the dark, a safety clicks off—sharp and unmistakably close.',
            FAIL: 'Wet concrete gives way under your heel and you splash hard into knee-deep water. The noise echoes off every metal cabinet in the hall; a flashlight beam snaps straight into your eyes from behind the relay racks.',
          },
          nextBeatId: 'sato_b3_blockhouse_catwalk',
        },
        {
          id: 'sato_b2_clear_corners',
          actionTag: 'PRIMARY',
          label: 'FLASHLIGHT LOW & CLEAR THE DOORWAY FAST',
          subtext:
            'Reflexes · On-foot movement check · Takes the threshold with pistol ready',
          risky: true,
          stat: 'reflexes',
          baseProfile: 'standard',
          tactic: 'small_arms',
          damageProfile: 'standard',
          resolutionSpeaker: 'SYSTEM',
          resolutionLines: {
            CRIT: 'You pivot inside low and tight, sweeping the blind corners in two clean beats. The doorway is clear; a dark silhouette behind the far cabinet lowers his barrel half an inch instead of pulling the trigger.',
            SUCCESS:
              'You take the corner cleanly and tuck behind a dead transformer rack before your light gives away more than a shadow.',
            PARTIAL:
              'Your beam catches the wet steel cabinets and bounces glare back in your face. A quiet voice from the dark tells you to kill the light before he puts a hole through the bulb.',
            FAIL: 'You step too wide into the doorway; your wet sole slips on oil sheen and you bang hard against the steel jamb. A suppressed barrel clicks against the cabinet two meters ahead.',
          },
          nextBeatId: 'sato_b3_blockhouse_catwalk',
        },
      ],
    },
    {
      id: 'sato_b3_blockhouse_catwalk',
      index: 3,
      phase: 'COMBAT',
      dismounted: true,
      location: 'SECTOR 05 // FLOODED SIGNAL BLOCKHOUSE',
      title: 'NEEDLE-3',
      imageSrc: BLOCKHOUSE_IMG,
      fallbackImageSrc: BLOCKHOUSE_FALLBACK,
      imageAlt: 'NEEDLE-3 inside the Sector 05 flooded signal blockhouse',
      imageOrientation: 'landscape',
      imageBadge: 'OP-SAT // B3',
      entryLogSource: 'SYSTEM',
      entryLogLine:
        'Signal blockhouse interior. Radio dead. Contact established with NEEDLE-3.',
      narration: [
        'Knee-deep black water reflects pale green lights from dead switchboard cabinets. Behind the second relay rack stands a lean man in a dry-sealed flight liner, a suppressed pistol held steady at chest height—not shaking, not rushing.',
        'A brass biometric key hangs from a braided cord around his neck. Overhead, through the slatted steel catwalk, two heavy flashlight beams suddenly sweep across the ceiling rafters—followed by the sharp clack of boots on wet grating.',
      ],
      dialogue: [
        {
          speaker: 'NEEDLE_3',
          name: 'NEEDLE-3',
          text: "Kill the light. ...Not K-Trust—your boots are too cheap. West Brokerage?",
        },
        {
          speaker: 'NEEDLE_3',
          name: 'NEEDLE-3',
          text: "Sato. Kenji Sato. My Scout's sitting cold in the back loading bay, and that's two K-Trust bailiffs on the upper catwalk between us and the roll-up door. Compact carbines, chest plates. They think this room's empty.",
          originText: {
            CASHIERED_REGULAR:
              "Sato glances once at how you hold the 9mm—two hands, finger indexed along the frame—and gives the smallest nod. 'Good. You've held one of those before.'",
            LEASE_BOUND:
              "Sato sees your knuckles white on the pistol grip and lowers his voice half a notch. 'Breathe slow. Don't pull until I move, or we both bleed out in dirty water.'",
          },
        },
        {
          speaker: 'BAILIFF',
          name: 'K-Trust Bailiff',
          text: "Vault door's still sealed! Check the lower racks—liquidator says the Scout driver never crossed the causeway!",
        },
      ],
      choices: [
        {
          id: 'sato_b3_read_catwalk',
          actionTag: 'DISCIPLINE',
          label: 'HOLD STILL & COUNT THEIR ANGLES WITH SATO',
          subtext:
            "Nerve · On-foot calm check · Maps the bailiffs' blind spots before the standoff",
          risky: true,
          stat: 'nerve',
          baseProfile: 'standard',
          tactic: 'hold',
          damageProfile: 'standard',
          setFlags: ['sato_read_bailiffs'],
          flagsOnSuccessOnly: true,
          resolutionSpeaker: 'SYSTEM',
          resolutionLines: {
            CRIT: 'You flatten against the cold steel cabinet and stop breathing while the flashlight beam crawls across the water inches from your boot. You mark both men—one on the stairs, one covering the roll-up latch.',
            SUCCESS:
              'You hold steady in the cabinet shadow long enough to read their spacing. Sato taps two fingers against his thigh: two men, narrow stair, bad cover.',
            PARTIAL:
              'Water drips off your sleeve with a loud plink. The stair bailiff pauses, shining his beam down through the grating before grumbling and stepping down two treads.',
            FAIL: 'Cold water seeps over your boot cuff and your heel shifts against the rack. Both flashlight beams snap down onto the lower aisle at once, pinning you and Sato in harsh white light.',
          },
          nextBeatId: 'sato_b4_bailiff_standoff',
        },
        {
          id: 'sato_b3_flank_bay',
          actionTag: 'DISCIPLINE',
          label: 'WADE TO THE LOADING BAY SWITCH',
          subtext:
            "Reflexes · On-foot movement check · Gets you closer to NEEDLE-3's bay door",
          risky: true,
          stat: 'reflexes',
          baseProfile: 'standard',
          tactic: 'flank',
          damageProfile: 'standard',
          resolutionSpeaker: 'SYSTEM',
          resolutionLines: {
            CRIT: 'You slip along the flooded wall behind the transformer row and reach the manual chain hoist for the loading bay without a ripple.',
            SUCCESS:
              "You make the far pillar beside the loading bay door, splitting the bailiffs' field of fire.",
            PARTIAL:
              'A floating plank bumps your shin and knocks against the wall. Both carbines swing toward the sound as the bailiffs drop onto the lower concrete.',
            FAIL: 'Your boot catches a sunken cable tray. The splash rings out like a gunshot; both bailiffs vault the bottom rail with carbines leveled straight at your chest.',
          },
          nextBeatId: 'sato_b4_bailiff_standoff',
        },
      ],
    },
    {
      id: 'sato_b4_bailiff_standoff',
      index: 4,
      phase: 'COMBAT',
      dismounted: true,
      location: 'SECTOR 05 // FLOODED SIGNAL BLOCKHOUSE',
      title: 'Wet Concrete',
      imageSrc: BLOCKHOUSE_IMG,
      fallbackImageSrc: BLOCKHOUSE_FALLBACK,
      imageAlt: 'Wet Concrete standoff inside the Sector 05 signal blockhouse',
      imageOrientation: 'landscape',
      imageBadge: 'OP-SAT // B4',
      entryLogSource: 'SYSTEM',
      entryLogLine:
        'Two K-Trust bailiffs blocking the loading bay exit. Close quarters, live weapons.',
      narration: [
        'The two K-Trust bailiffs step off the steel stair into the water—rain-slick utility jackets over plate carriers, compact carbines tucked tight to their shoulders. The older one has a faded K-Trust Liquidation patch on his sleeve and tired eyes above his flashlight beam.',
        "There is twenty feet of dark water between you and two rifle barrels. No torso armor. No eject handle. Beside the rack, Sato's suppressed pistol is already lined on the younger man's chest, finger resting dead still outside the guard.",
      ],
      dialogue: [
        {
          speaker: 'BAILIFF',
          name: 'K-Trust Bailiff',
          text: 'Drop the sidearms! K-Trust owns every bolt in this building as of midnight. Nobody leaves with that roster key!',
        },
        {
          speaker: 'NEEDLE_3',
          name: 'Kenji Sato',
          callsign: 'NEEDLE-3',
          text: "Your call. They're salaried hands, not zealots—but if they pull, concrete bounces everything.",
        },
      ],
      choices: [
        {
          id: 'sato_b4_talk_down',
          actionTag: 'DISCIPLINE',
          label:
            "TALK THEM DOWN — K-TRUST DOESN'T PAY HAZARD COMP FOR A BASEMENT GUNFIGHT",
          subtext:
            'Nerve · On-foot persuasion check · Avoids a point-blank firefight (sato_talked_bailiffs)',
          risky: true,
          stat: 'nerve',
          baseProfile: 'standard',
          tactic: 'dialogue',
          damageProfile: 'standard',
          setFlags: ['sato_talked_bailiffs'],
          resolutionSpeaker: 'SYSTEM',
          resolutionLines: {
            CRIT: "Your voice stays flat in the echoing room. 'Liquidation clerks get standard medical, not combat payout. You shoot in here, two of us drop and at least one of you bleeds out in sump water for a dead broker's paperwork.' The older bailiff stares down his sights for three endless seconds—then clicks his safety on and steps back up the stair.",
            SUCCESS:
              "You remind them that K-Trust's liquidation rider doesn't cover a dead bailiff in a flooded basement. The younger man looks at his partner; the older one curses under his breath and waves his carbine toward the loading door. 'Take the key and get out before the supervisor checks in.'",
            PARTIAL:
              "The older bailiff hesitates, sweating under his cap. 'Keep your hands where I see 'em—walk to that door slow.' They don't lower their barrels until the steel shutter rolls up, and your heart doesn't drop out of your throat until you're back in the rain.",
            FAIL: 'The younger bailiff panics and fires a wild burst into the relay cabinet beside your head. Sparks rain into the black water and your ears ring blind—Sato puts one suppressed round into the wall an inch above their caps, and both bailiffs scramble backward up the stair cursing while you bolt for the bay door.',
          },
          nextBeatId: 'sato_b5_causeway_exfil',
        },
        {
          id: 'sato_b4_shoot_first',
          actionTag: 'PRIMARY',
          label: 'DRAW & FIRE FIRST BEFORE THEY SPREAD OUT',
          subtext:
            'Gunnery · On-foot sidearm check · Terrifying close-quarters shootout in concrete (sato_shot_bailiffs)',
          risky: true,
          stat: 'gunnery',
          baseProfile: 'standard',
          tactic: 'small_arms',
          damageProfile: 'standard',
          setFlags: ['sato_shot_bailiffs'],
          resolutionSpeaker: 'SYSTEM',
          resolutionLines: {
            CRIT: "Your 9mm barks deafening inside the concrete box—muzzle flash bleaching the dark cabinets white. Two rounds punch the older bailiff's chest plate and knock him flat into the water; Sato's suppressed snap clips the second man's carbine sling. Both bailiffs scramble back behind the stair bleeding and shouting while you haul the loading chain.",
            SUCCESS:
              "Gunfire slams off the concrete walls like hammer blows, leaving your ears ringing shrill. You drive the lead bailiff behind a cabinet with three fast shots while Sato drops the second man's flashlight. You splash through the smoke to the loading bay door.",
            PARTIAL:
              'The concussion blinds you for half a heartbeat; return carbine fire shreds the steel rack inches from your face and hot brass stings your cheek. Sato drags the second bailiff off balance with a low shot so you can dive through the loading shutter.',
            FAIL: 'The carbine opens up a fraction faster than your trigger finger—a stray round tears through your wet jacket sleeve and burns a raw furrow across your upper arm. Sato drops two rapid suppressed shots into the stair rail to pin them down, grabs your collar, and hauls you out into the rain.',
          },
          nextBeatId: 'sato_b5_causeway_exfil',
        },
      ],
    },
    {
      id: 'sato_b5_causeway_exfil',
      index: 5,
      phase: 'COMBAT',
      location: 'SECTOR 05 // FLOODED SIGNAL BLOCKHOUSE',
      title: 'Needle on the Causeway',
      imageSrc: CAUSEWAY_IMG,
      fallbackImageSrc: CAUSEWAY_FALLBACK,
      imageAlt: 'Needle on the Causeway outside the Sector 05 blockhouse',
      imageOrientation: 'landscape',
      imageBadge: 'OP-SAT // B5',
      entryLogSource: 'STATIC-4',
      entryLogLine:
        'Telemetry restored. NEEDLE-3 Scout powering up from cold bay. Two K-Trust automated walkers converging on the causeway.',
      narration: [
        'Climbing back into your cab and pulling the hatch shut feels like stepping out of an ice bath into iron skin. The board blooms amber; the gyro hums steady beneath your seat.',
        'Beside you, the blockhouse loading shutter groans up and a lean, olive-drab Scout steps out into the rain—long-barreled precision carbine already leveled, zero wasted motion. Out on the flooded causeway, both K-Trust automated walkers pivot together to seal the exit dike, their twin autocannons cycling up in unison.',
      ],
      dialogue: [
        {
          speaker: 'NEEDLE_3',
          name: 'Kenji Sato',
          callsign: 'NEEDLE-3',
          text: "NEEDLE-3 up. Core's cold, optic's clean. Those two walkers are cross-linked—push left and the right one covers it. Give me two seconds of clean line and I'll blind the lead sensor head.",
        },
        {
          speaker: 'ROSSI',
          name: 'John Ross',
          callsign: 'ROSS-02',
          text: "Glad you're still breathing, Burner. I'm holding the far dike. Work with him—break their overlap and get off this bridge.",
        },
        {
          speaker: 'STATIC',
          name: 'Priya Nair',
          callsign: 'STATIC-4',
          text: 'Watch the east turret box if it\'s still hot—the walkers are feeding it target locks.',
          flagText: [
            {
              flag: 'sato_clean_approach',
              text: "Turret grid's still half-asleep from your cold approach. Break the lead walker and you've got a clean lane to Ross.",
            },
          ],
        },
      ],
      choices: [
        {
          id: 'sato_b5_draw_walkers',
          actionTag: 'STEALTH',
          label: "DRAW THE LEAD WALKER'S ARC FOR SATO'S SHOT",
          subtext:
            "Reflexes · Bait the automated tracker so NEEDLE-3 takes the sensor head · Breaks their overlap",
          risky: true,
          stat: 'reflexes',
          baseProfile: 'disciplined',
          tactic: 'dodge',
          damageProfile: 'standard',
          deltas: { heat: -4, stability: 3, enemyProgress: 6 },
          failDeltas: { hull: -10, heat: 6, stability: -8 },
          resolutionSpeaker: 'SYSTEM',
          resolutionLines: {
            CRIT: "You step half a stride into the causeway lane and snap back behind a concrete piling as both walkers swing left. A single sharp crack echoes from the loading ramp—Sato's sabot punches straight through the lead walker's optic block. The machine stumbles blind into the sump, and the lane opens wide.",
            SUCCESS:
              "You pull the lead walker's barrels off the ramp long enough for Sato to put two surgical rounds into its leg joint. It drops onto one knee, blocking its partner's fire as you and Sato clear the dike.",
            PARTIAL:
              "You buy Sato his window and he blinds the lead walker, though the second machine catches your shoulder with a hard burst as you cut behind Ross's screen.",
            FAIL: "Both walkers track faster than expected—crossfire drums across your torso and knocks your stability into the red before Sato's shot finally cracks the lead optic and Ross drags you off the concrete.",
          },
          nextBeatId: 'sato_b6_bay2_roster',
        },
        {
          id: 'sato_b5_crush_dike',
          actionTag: 'PRIMARY',
          label: 'CONCENTRATE FIRE WITH ROSS ON THE NEAR WALKER',
          subtext:
            'Gunnery · Overwhelm one machine fast · Clears the bridge by force',
          risky: true,
          stat: 'gunnery',
          baseProfile: 'aggressive',
          tactic: 'big_gun',
          fireKind: 'PRIMARY',
          ammoUses: 1,
          damageProfile: 'standard',
          deltas: { heat: 12, enemyProgress: 10 },
          failDeltas: { hull: -12, heat: 12, stability: -6 },
          resolutionSpeaker: 'SYSTEM',
          resolutionLines: {
            CRIT: "Your burst and Ross's heavy rounds land in the same heartbeat. The near walker's torso splits open in a shower of blue sparks; Sato clips the second machine's turret ring from the ramp, and all three rigs clear the dike clean.",
            SUCCESS:
              'Combined fire hammers the near walker backward off the concrete edge. You follow Ross across the dike while Sato covers the rear.',
            PARTIAL:
              'The near walker goes down smoking, but the far machine walks a steady string of shells across your legs before you reach the dry levee.',
            FAIL: "Your rounds glance off the sloped glacis while both automated walkers and a live turret pin you in. You make it off the causeway trailing coolant and alarms, Sato's covering shots the only thing keeping your back intact.",
          },
          nextBeatId: 'sato_b6_bay2_roster',
        },
      ],
    },
    {
      id: 'sato_b6_bay2_roster',
      index: 6,
      phase: 'POST_SORTIE',
      location: 'SECTOR 05 // FLOODED SIGNAL BLOCKHOUSE',
      title: 'Berth Four',
      imageSrc: BAY_IMG,
      imageAlt: 'Berth Four inside Bay 2',
      imageOrientation: 'portrait',
      imageBadge: 'OP-SAT // B6',
      entryLogSource: 'WEST',
      entryLogLine:
        'Frozen roster unlocked. Eighteen thousand CR salvage fee logged. Kenji Sato assigned to Berth Four.',
      narration: [
        "Back inside Bay 2, the rain sounds far away against the tin roof. Gunther turns the brass biometric key in the reader until the dead brokerage's manifest unlocks with a flat green chime.",
        "Across the deck, Kenji Sato isn't unpacking. He's walking the perimeter of Berth Four—checking the fire door, the catwalk sightline, the drain grate under his Scout's feet—like a man measuring how long it takes to leave a room.",
      ],
      dialogue: [
        {
          speaker: 'GUNTHER_WEST',
          name: 'Gunther West',
          callsign: 'BAY 2 BROKER',
          text: "That key let us file on the dead stable's open contracts before K-Trust's liquidation closed. Eighteen thousand, and his contract transfers clean to Bay 2. No K-Trust lien on the frame. That's a good night's work, {name}.",
        },
        {
          speaker: 'NEEDLE_3',
          name: 'Kenji Sato',
          callsign: 'NEEDLE-3',
          text: 'Your broker keeps a clean bay. Better than my last one.',
          flagText: [
            {
              flag: 'sato_talked_bailiffs',
              text: 'You kept your head in that water, {name}. Most people start pulling triggers the second a light hits their eyes. Talking salaried men off a ledge is cheaper than bleeding.',
            },
            {
              flag: 'sato_shot_bailiffs',
              text: "You didn't freeze when the carbines came up. Loud, messy, and my ears are still buzzing—but we walked out of that concrete box. I can work with someone who doesn't lock up.",
            },
          ],
        },
        {
          speaker: 'ROSSI',
          name: 'John Ross',
          callsign: 'ROSS-02',
          text: "Berth Four's yours, Sato. Morning check's at six. Burner—get dry before Doc starts lecturing.",
        },
      ],
      choices: [
        {
          id: 'sato_b6_welcome_quiet',
          actionTag: 'COMMS',
          label:
            "GIVE HIM SPACE — 'DOOR BY BERTH FOUR STICKS IF IT FREEZES. KICK THE BOTTOM.'",
          subtext: 'Quiet respect · Non-risky · Recruits Kenji Sato (recruited_sato)',
          risky: false,
          setFlags: ['recruited_sato'],
          resolutionSpeaker: 'SYSTEM',
          resolutionLines: { CRIT: '', SUCCESS: '', PARTIAL: '', FAIL: '' },
          nonRiskyResolutionLine:
            "Sato stops by the fire door, tests the latch once with his thumb, and looks back at you—just a flicker of real surprise behind the careful eyes. 'Noted. Thanks, {name}.'",
          nextBeatId: null,
          finishesSortie: true,
          victoryOnFinish: true,
        },
        {
          id: 'sato_b6_welcome_direct',
          actionTag: 'COMMS',
          label: 'TELL HIM GLAD TO HAVE A RIFLE ON THE ROSTER',
          subtext: 'Direct · Non-risky · Recruits Kenji Sato (recruited_sato)',
          risky: false,
          setFlags: ['recruited_sato'],
          resolutionSpeaker: 'SYSTEM',
          resolutionLines: { CRIT: '', SUCCESS: '', PARTIAL: '', FAIL: '' },
          nonRiskyResolutionLine:
            "Sato gives one measured nod, resting a palm on NEEDLE-3's cool ankle armor. 'Long as the math holds, I'm here. Try not to walk in front of my barrel.'",
          nextBeatId: null,
          finishesSortie: true,
          victoryOnFinish: true,
        },
      ],
    },
  ],
};
