import type { SortieScript } from '../../types/story';

const WAR_ROOM_IMG = '/assets/aistudio/scene-war-room_26370edc.webp';
const CUT_IMG = '/assets/aistudio/scene-scrapyard-lanes_4cb24a19.webp';
const CUT_FALLBACK = '/assets/aistudio/scene-viaduct-combat_2bbc5513.webp';
const DEPOT_IMG = '/assets/aistudio/scene-gantry-downtime_a0e1d1e2.webp';
const DEPOT_FALLBACK = '/assets/aistudio/hangar-bay_b7e123bf.webp';

export const SIDE_ESCORT_02: SortieScript = {
  contractId: 'act1_side_escort_02',
  code: 'SIDE-02',
  title: 'RIMLINE WATER & MED CONVOY',
  location: 'SECTOR 04 // LOWER RAIL CUT',
  kind: 'SIDE_CONTRACT',
  requiresCompleted: ['act1_c_ashpipe'],
  order: 8,
  payoutCredits: 16000,
  enemyMix: [
    '2 Dug-In Scav Technicals (Berm)',
    'Patched Light APC (Grade Crossing)',
    'Culvert Wired-Drone Operators',
  ],
  briefingSummary:
    'Escort a Rimline union water and clinic-supply crawler through the Sector 04 lower rail cut after K-Trust pulled line security.',
  completionText: {
    victory:
      "The water crawler made the Sector 04 depot intact. Rimline's union paid in full, and Eddie Delgado left a booth open by the yard.",
    defeat:
      'Torso armor failed in the Sector 04 cut. The rigs are back in Bay 2 on tow hooks; the crawler had to turn back.',
  },
  beats: [
    {
      id: 'side2_b0_briefing',
      index: 0,
      phase: 'PRE_SORTIE_BRIEFING',
      location: 'BAY 2 // BRIEFING BOARD',
      title: 'Union Dues & Empty Track',
      imageSrc: WAR_ROOM_IMG,
      imageAlt: 'Union Dues & Empty Track at Bay 2 briefing board',
      imageOrientation: 'portrait',
      imageBadge: 'SIDE-02 // B0',
      entryLogSource: 'WEST',
      entryLogLine:
        'Rimline union ticket posted: escort water and clinic crawler through Sector 04 cut. K-Trust pulled line patrols last Tuesday.',
      narration: [
        "Rain streaks the concrete apron outside Bay 2's east shutter. Gunther slides a hand-inked waybill across the steel desk instead of a corporate voucher—union stamp in faded blue ink, three clinic manifests paper-clipped to the back.",
        'Two rigs are fueled on the washdown pad. Ross leans against the tool rack with his cap pulled low, reading the rail-grade chart while Tig tightens her bootlaces.',
      ],
      dialogue: [
        {
          speaker: 'GUNTHER_WEST',
          name: 'Gunther West',
          callsign: 'BAY 2 BROKER',
          text: "Ruth Okafor's union passed the hat for this one. Sixteen thousand CR to walk a water-and-med crawler three kilometers down the Sector 04 rail cut.",
          flagText: [
            {
              flag: 'okafor_met',
              text: 'Okafor put her own name on the voucher after the quarry pull. Sixteen thousand CR, paid out of Rimline union dues, to walk a water-and-med crawler down the Sector 04 cut.',
            },
          ],
        },
        {
          speaker: 'GUNTHER_WEST',
          name: 'Gunther West',
          callsign: 'BAY 2 BROKER',
          text: "K-Trust cut Rimline's line security off the books last week. Now independent scav crews are squatting on the berms waiting for soft freight. They're hungry, not dumb—expect them dug in.",
          motivationText: {
            mot_sinks_ledger:
              "It's clean money, {name}, and it keeps the Sector 04 clinic open another month. Won't erase your ledger, but it won't stain it either.",
          },
        },
        {
          speaker: 'ROSSI',
          name: 'John Ross',
          callsign: 'ROSS-02',
          text: "Crawler moves at twelve clicks and can't leave the gravel bed. I'll take point on the grade. Burner, you and Tig work the high shoulders—break whatever's sitting on the berm before they box the trucks in.",
        },
        {
          speaker: 'TIG',
          name: 'Teague "Tig"',
          callsign: 'TIG-09',
          text: "Hungry scavs with bolt-on guns. Half of 'em probably worked that rail line before K-Trust stopped paying.",
        },
        {
          speaker: 'STATIC',
          name: 'Priya Nair',
          callsign: 'STATIC-4',
          text: "I've got the Sector 04 relay feeds patched onto my board. Keep your mast clear of the concrete walls so my waterfall stays clean.",
        },
      ],
      choices: [
        {
          id: 'side2_b0_ask_okafor',
          actionTag: 'BRIEFING',
          label: 'ASK WHY K-TRUST PULLED SECURITY',
          subtext: 'Briefing · Non-risky · Checks the political stakes before rolling out',
          risky: false,
          setFlags: ['side2_asked_k_trust'],
          resolutionSpeaker: 'SYSTEM',
          resolutionLines: { CRIT: '', SUCCESS: '', PARTIAL: '', FAIL: '' },
          nonRiskyResolutionLine:
            "Gunther taps the blue union stamp with two fingers. 'Same reason they always cut a line, {name}. Starve a district long enough and the union signs whatever lease K-Trust slides under the door.'",
          nextBeatId: 'side2_b1_cut_approach',
        },
        {
          id: 'side2_b0_roll_out',
          actionTag: 'BRIEFING',
          label: 'MOUNT UP & WALK THE GRADE',
          subtext: 'Briefing · Non-risky · Roll out with the crawler on schedule',
          risky: false,
          resolutionSpeaker: 'SYSTEM',
          resolutionLines: { CRIT: '', SUCCESS: '', PARTIAL: '', FAIL: '' },
          nonRiskyResolutionLine:
            "Ross pushes off the tool rack and nods toward the bay doors. 'Good. Mount up, Burner. Crawler's already idling at the switch.'",
          nextBeatId: 'side2_b1_cut_approach',
        },
      ],
    },
    {
      id: 'side2_b1_cut_approach',
      index: 1,
      phase: 'COMBAT',
      location: 'SECTOR 04 // LOWER RAIL CUT',
      title: 'The Lower Cut',
      imageSrc: CUT_IMG,
      fallbackImageSrc: CUT_FALLBACK,
      imageAlt: 'The Lower Cut in Sector 04 lower rail cut',
      imageOrientation: 'landscape',
      imageBadge: 'SIDE-02 // B1',
      incomingDrones: 3,
      entryLogSource: 'STATIC-4',
      entryLogLine:
        'Sector 04 rail cut. Thermal spikes on north berm, armored hull at the grade crossing, and culvert power-line noise on the waterfall.',
      narration: [
        'The Rimline crawler grinds along the ballast behind you—a welded twelve-wheel tanker hauling clean water and bolted crates of clinic antibiotics. Steep slag walls rise on both sides of the cut, channeling the rain into muddy culverts under the tracks.',
        'Two hundred meters ahead, a patched-up scav light APC sits angled across the concrete grade crossing, its 20mm pintle already traversed down the rails. Above it, two dug-in flatbed technicals peek over the north berm behind sandbags—heavy recoilless tubes and twin machine guns wired to overlap the crossing.',
        "Before the first shot cracks, Priya's signal graph spikes jagged amber on your board.",
      ],
      dialogue: [
        {
          speaker: 'STATIC',
          name: 'Priya Nair',
          callsign: 'STATIC-4',
          text: 'Hold up—telemetry spike out of the drainage culverts on your right. Clean line-draw, zero RF scatter. Those are wired drones spooling up inside the pipes.',
        },
        {
          speaker: 'ROSSI',
          name: 'John Ross',
          callsign: 'ROSS-02',
          text: "Whole cut's a crossfire net. APC pins the crawler, berm trucks rake the gravel, and the culvert crews hit whatever stops moving. Burner, pick a node and crack it—don't try to trade with all three at once.",
        },
        {
          speaker: 'TIG',
          name: 'Teague "Tig"',
          callsign: 'TIG-09',
          text: 'I see two men crouched by the culvert mouth with cable reels. Rain ponchos and wool caps—barely look old enough to shave.',
        },
      ],
      choices: [
        {
          id: 'side2_b1_flush_culverts',
          actionTag: 'PRIMARY',
          label: 'FLUSH THE CULVERT OPERATORS FIRST',
          subtext:
            'Gunnery · Airburst/primary fire into the drainage ditch · Silences the wired drones early',
          risky: true,
          stat: 'gunnery',
          baseProfile: 'aggressive',
          tactic: 'big_gun',
          fireKind: 'PRIMARY',
          ammoUses: 1,
          damageProfile: 'standard',
          deltas: { heat: 12, enemyProgress: 10 },
          failDeltas: { hull: -12, heat: 12, stability: -6 },
          setFlags: ['side2_culverts_cleared'],
          flagsOnSuccessOnly: true,
          resolutionSpeaker: 'SYSTEM',
          resolutionLines: {
            CRIT: 'Your burst walks right across the culvert apron. Dirt and concrete chips fountain into the ditch; the two operators drop their reels and bolt up the muddy embankment before a single drone clears the pipe.',
            SUCCESS:
              'Rounds hammer the culvert lip and collapse the mud bank over the mouth. One wired drone tumbles out dead; the operators scramble backward out of sight.',
            PARTIAL:
              'Your shots scatter one operator, but a drone still buzzes out of the far pipe and detonates against your shoulder armor. Alarms bark and drop out as you roll past.',
            FAIL: 'Your rounds chew high into the slag wall. Three wired drones dart out of the culvert while the berm technicals open up together—20mm tracers and recoilless blast rock your torso plate and leave your cab stinking of ozone.',
          },
          nextBeatId: 'side2_b2_break_net',
        },
        {
          id: 'side2_b1_suppress_berm',
          actionTag: 'PRIMARY',
          label: 'HAMMER THE NORTH BERM TECHNICALS',
          subtext:
            'Gunnery · Heavy suppressive pass · Forces the recoilless crews off the sandbags',
          risky: true,
          stat: 'gunnery',
          baseProfile: 'aggressive',
          tactic: 'big_gun',
          fireKind: 'PRIMARY',
          ammoUses: 1,
          damageProfile: 'standard',
          deltas: { heat: 12, enemyProgress: 10 },
          failDeltas: { hull: -12, heat: 12, stability: -6 },
          setFlags: ['side2_berm_suppressed'],
          flagsOnSuccessOnly: true,
          resolutionSpeaker: 'SYSTEM',
          resolutionLines: {
            CRIT: 'Your fire shreds the sandbag parapet and cooks off a stacked ammo box on the lead flatbed. Both technical crews bail into the mud behind the berm; the high crossfire goes dead.',
            SUCCESS:
              'Heavy impacts chew through the timber bracing on the north berm. The technicals back down behind the lip, their recoilless fire going wild into the rain.',
            PARTIAL:
              'One flatbed pulls back smoking, but the second fires a recoilless round that skips off the rails and sprays hot ballast across your legs. Stability dips hard before your gyros catch it.',
            FAIL: 'The berm trucks catch you mid-stride while the crossing APC joins in. Slugs drum across your chest plate and a recoilless blast slams you sideways into the gravel bank.',
          },
          nextBeatId: 'side2_b2_break_net',
        },
        {
          id: 'side2_b1_crawl_shadow',
          actionTag: 'STEALTH',
          label: 'KILL THRUSTERS & FLANK UNDER THE CULVERT WALL',
          subtext:
            'Thermal Discipline · Low-heat creep along the blind retaining wall · Sets up a clean cross-angle',
          risky: true,
          stat: 'thermalDiscipline',
          baseProfile: 'disciplined',
          tactic: 'dodge',
          damageProfile: 'standard',
          deltas: { heat: -4, stability: 3, enemyProgress: 6 },
          failDeltas: { hull: -10, heat: 6, stability: -8 },
          resolutionSpeaker: 'SYSTEM',
          resolutionLines: {
            CRIT: "With thrusters cold, your rig blends into the wet concrete retaining wall. You slip fifty meters inside the berm's depression angle; the APC's pintle sweeps right past your dead-silent silhouette.",
            SUCCESS:
              "You hug the dripping concrete wall below the berm gunners' sightlines and reach the concrete abutment intact.",
            PARTIAL:
              'A loose culvert grate clangs under your foot. The crossing APC snaps a short 20mm burst that sparks off your left forearm before you duck behind the abutment.',
            FAIL: 'Steam vents off your wet manifold as you cross the open ballast. Both berm trucks and the APC converge on the plume—crossfire hammers your armor from two angles until you scramble into cover.',
          },
          nextBeatId: 'side2_b2_break_net',
        },
      ],
    },
    {
      id: 'side2_b2_break_net',
      index: 2,
      phase: 'COMBAT',
      location: 'SECTOR 04 // LOWER RAIL CUT',
      title: 'Breaking the Crossfire',
      imageSrc: CUT_IMG,
      fallbackImageSrc: CUT_FALLBACK,
      imageAlt: 'Breaking the Crossfire in Sector 04 lower rail cut',
      imageOrientation: 'landscape',
      imageBadge: 'SIDE-02 // B2',
      incomingDrones: 2,
      entryLogSource: 'ROSSI-02',
      entryLogLine:
        'Crawler stalled 140m short of the crossing. Remaining scav positions shifting fire.',
      narration: [
        "The water crawler's air brakes hiss loud enough to carry through the hull pickups. Its driver—a Rimline union hand in a soaked canvas jacket—hugs the steering column as tracers stitch the gravel twenty meters in front of his bumper.",
        "Even with one position rattled, the remaining scavs aren't folding. They fight like people who don't eat if they go home empty-handed—shifting fast between the berm, the crossing APC, and the ditch.",
      ],
      dialogue: [
        {
          speaker: 'ROSSI',
          name: 'John Ross',
          callsign: 'ROSS-02',
          text: "Crawler's pinned at the switch. Tig's swinging south to keep them off the tanker's flanks. Burner, finish breaking their net so we can shove through the crossing.",
        },
        {
          speaker: 'TIG',
          name: 'Teague "Tig"',
          callsign: 'TIG-09',
          text: "These crews are firing mismatched brass—half surplus, half hand-loads. They're burning everything they own on one haul.",
          flagText: [
            {
              flag: 'side2_culverts_cleared',
              text: 'Culverts are quiet, Burner. Drone boys ran for the hills. Now crack that APC before the berm trucks regroup.',
            },
            {
              flag: 'side2_berm_suppressed',
              text: "Berm's smoked, Burner. Watch the drainage pipes—their drone crew's still peeking out of the mud.",
            },
          ],
        },
      ],
      choices: [
        {
          id: 'side2_b2_screen_crawler',
          actionTag: 'DISCIPLINE',
          label: 'STEP INTO THE LANE & SCREEN THE TANKER',
          subtext:
            "Nerve · Use your hull to draw the APC's 20mm while Tig flanks · Protects the water tanks",
          risky: true,
          stat: 'nerve',
          baseProfile: 'standard',
          tactic: 'hold',
          damageProfile: 'standard',
          deltas: { stability: 4, enemyProgress: 6 },
          failDeltas: { hull: -10, heat: 8, stability: -6 },
          resolutionSpeaker: 'SYSTEM',
          resolutionLines: {
            CRIT: "You plant yourself squarely between the crossing APC and the tanker's thin aluminum drums. The 20mm rounds spark harmlessly off your angled torso plate while Tig tears into the APC's rear engine deck from the south slope.",
            SUCCESS:
              "You soak two choppy bursts on your heavy shoulder plates and keep the crawler's tanks dry while Ross walks fire onto the crossing.",
            PARTIAL:
              'A long 20mm rake chews paint and armor off your torso, jolting the harness tight against your chest, though not a single round touches the water drums behind you.',
            FAIL: 'The APC and a rallied berm truck bracket you at once. Armor plates buckle with a dull hydraulic groan; warning strobes paint the cab red before Tig finally forces them off you.',
          },
          nextBeatId: 'side2_b3_slag_ditch',
        },
        {
          id: 'side2_b2_flank_apc',
          actionTag: 'DISCIPLINE',
          label: 'PUSH THE SOUTH BALLAST & CRACK THE APC',
          subtext: 'Reflexes · Fast flanking run along the wet ties · Forces the crossing open',
          risky: true,
          stat: 'reflexes',
          baseProfile: 'standard',
          tactic: 'flank',
          damageProfile: 'standard',
          deltas: { heat: -4, stability: 3, enemyProgress: 6 },
          failDeltas: { hull: -10, heat: 6, stability: -8 },
          setFlags: ['side2_apc_disabled'],
          flagsOnSuccessOnly: true,
          resolutionSpeaker: 'SYSTEM',
          resolutionLines: {
            CRIT: "Your stride eats the wet rail ties before the APC's hand-cranked pintle can swing. One clean burst punches through its thin side louver; black diesel smoke pours out and the crew pops the rear doors running.",
            SUCCESS:
              "You beat the pintle's traverse and hammer the APC's front axle. The vehicle lurches sideways off the rails, opening a narrow lane for the crawler.",
            PARTIAL:
              "You clip the APC's engine bay and kill its drive, but the gunner gets off a parting burst that gouges your hip actuator and sends a sharp shudder through the seat.",
            FAIL: 'Wet ballast slides out under your heel mid-turn. The APC tracks you cleanly and rakes your legs while a berm recoilless round bursts overhead, flooding the board with fault tones.',
          },
          nextBeatId: 'side2_b3_slag_ditch',
        },
        {
          id: 'side2_b2_heavy_brace_volley',
          actionTag: 'BRACE',
          label: 'ANCHOR & POUR COUNTER-FIRE INTO THE CUT',
          subtext:
            'Gunnery · Heavy Biped braced volley only · Shatters the berm and crossing together',
          onlyChassis: ['HEAVY_BIPED'],
          risky: true,
          stat: 'gunnery',
          baseProfile: 'disciplined',
          tactic: 'brace',
          damageProfile: 'standard',
          deltas: { heat: 4, stability: 6, enemyProgress: 8, setBraced: true },
          failDeltas: { hull: -10, heat: 8, stability: -6 },
          resolutionSpeaker: 'SYSTEM',
          resolutionLines: {
            CRIT: "Your frame locks into the rail ballast with a deep metallic thud. Your steady counter-volley chews straight through the APC's hood and drives the last berm gunners flat into the mud.",
            SUCCESS:
              'Braced hard against the grade, you walk steady rounds across the crossing until the scav fire breaks and scatters.',
            PARTIAL:
              'Your volley drives the APC back, though a desperate recoilless shot glances off your braced shoulder and rocks the whole chassis on its locks.',
            FAIL: 'The recoil and an incoming recoilless blast hit in the same heartbeat—your anchors slip on wet gravel and your heat gauge climbs past the yellow mark.',
          },
          nextBeatId: 'side2_b3_slag_ditch',
        },
      ],
    },
    {
      id: 'side2_b3_slag_ditch',
      index: 3,
      phase: 'COMBAT',
      location: 'SECTOR 04 // LOWER RAIL CUT',
      title: 'The Slag Ditch',
      imageSrc: CUT_IMG,
      fallbackImageSrc: CUT_FALLBACK,
      imageAlt: 'The Slag Ditch in Sector 04 lower rail cut',
      imageOrientation: 'landscape',
      imageBadge: 'SIDE-02 // B3',
      entryLogSource: 'STATIC-4',
      entryLogLine:
        'Secondary civilian signature off the south spur: stalled flatbed in the slag ditch, three heat blooms inside the cab.',
      narration: [
        "As the crawler inches past the crippled crossing, a mud-spattered civilian pickup slides into view fifty meters down the south drainage spur. Its front axle is buried to the hub in wet slag, hazard lights blinking weak amber in the rain.",
        "Two scav runners on foot are already scrambling down the muddy bank toward the truck's canvas bed—after the jerrycans and clinic boxes strapped inside. On the north ridge, a regrouped technical is swinging its barrel back toward the spur.",
      ],
      dialogue: [
        {
          speaker: 'STATIC',
          name: 'Priya Nair',
          callsign: 'STATIC-4',
          text: "Three human thermal signatures inside that truck cab—two adults, one smaller. And Ironway's freight-gate clock at Sector 04 closes in four minutes. If the main crawler misses the switch, we sit in the open until dusk.",
        },
        {
          speaker: 'ROSSI',
          name: 'John Ross',
          callsign: 'ROSS-02',
          text: "Your call, Burner. We divert for that truck, the main crawler runs the last click with half its escort and we eat whatever that ridge technical has left. We stay on Ironway's clock, we clear the gate clean.",
        },
        {
          speaker: 'TIG',
          name: 'Teague "Tig"',
          callsign: 'TIG-09',
          text: "Those scavs aren't shooting the cab—they're tearing at the water cans. Still, one twitchy finger on a rifle and that family's done.",
        },
      ],
      choices: [
        {
          id: 'side2_b3_save_civilians',
          actionTag: 'DISCIPLINE',
          label: 'DIVERT TO THE DITCH & PULL THE FAMILY TRUCK',
          subtext:
            "Reflexes · Break formation to shield the truck and tow it clear · Earns Rimline's loyalty (side2_saved_civilians)",
          risky: true,
          stat: 'reflexes',
          baseProfile: 'standard',
          tactic: 'flank',
          damageProfile: 'standard',
          deltas: { heat: -4, stability: 3, enemyProgress: 6 },
          failDeltas: { hull: -10, heat: 6, stability: -8 },
          setFlags: ['side2_saved_civilians'],
          resolutionSpeaker: 'SYSTEM',
          resolutionLines: {
            CRIT: 'You cut down the spur fast enough to put your hull between the ridge truck and the ditch. The two scav runners freeze in the glare of your work lamps, drop the jerrycans, and bolt into the weeds. One clean winch-tug drags the pickup onto solid gravel.',
            SUCCESS:
              "You step over the ditch lip and warn the scavs off with a short burst into the mud bank. They scatter empty-handed; you hook the pickup's bumper and haul it clear while taking light fire from the ridge.",
            PARTIAL:
              'You get the family truck onto the road and wave them behind the main crawler, though the ridge technical lands two ugly hits across your backplate while your arms are busy with the tow hook.',
            FAIL: 'The ridge technical catches you bent over the winch cable. Shrapnel shreds your rear louver and alarms howl across the board—you still drag the pickup free, coughing smoke, as the family driver mouths thanks through a cracked windshield.',
          },
          nextBeatId: 'side2_b4_crossing_push',
        },
        {
          id: 'side2_b3_keep_schedule',
          actionTag: 'DISCIPLINE',
          label: "HOLD IRONWAY'S SCHEDULE & ESCORT THE CRAWLER",
          subtext:
            'Discipline · Non-risky · Keep the main water-and-med convoy on the freight clock (side2_kept_schedule)',
          risky: false,
          setFlags: ['side2_kept_schedule'],
          resolutionSpeaker: 'SYSTEM',
          resolutionLines: { CRIT: '', SUCCESS: '', PARTIAL: '', FAIL: '' },
          nonRiskyResolutionLine:
            "You swing your torso back toward the main tracks and match pace with the crawler. In your rear camera, the scavs pry two water drums off the pickup's tailgate and vanish into the rain; the hazard lights keep blinking alone in the ditch.",
          nextBeatId: 'side2_b4_crossing_push',
        },
      ],
    },
    {
      id: 'side2_b4_crossing_push',
      index: 4,
      phase: 'COMBAT',
      location: 'SECTOR 04 // LOWER RAIL CUT',
      title: 'Empty Brass',
      imageSrc: CUT_IMG,
      fallbackImageSrc: CUT_FALLBACK,
      imageAlt: 'Empty Brass in Sector 04 lower rail cut',
      imageOrientation: 'landscape',
      imageBadge: 'SIDE-02 // B4',
      entryLogSource: 'ROSSI-02',
      entryLogLine:
        'Sector 04 depot gate in sight. Remaining scav technical breaking contact.',
      narration: [
        "Half a kilometer short of the Sector 04 yard gate, the last scav technical pauses on the lip of the slag ridge. Through your optical zoom, the gunner isn't aiming—he's banging a jammed feed tray with the heel of his boot while the driver yells at him from the cab.",
        'Then the engine revs, black exhaust belches into the rain, and the truck bounces backward off the ridge. Nobody chases them.',
      ],
      dialogue: [
        {
          speaker: 'ROSSI',
          name: 'John Ross',
          callsign: 'ROSS-02',
          text: "Let 'em go. They're out of nerve and out of ammo, and we've got a depot to reach.",
        },
        {
          speaker: 'TIG',
          name: 'Teague "Tig"',
          callsign: 'TIG-09',
          text: "Didn't even take our paint off the good side. ...Man, they looked thin.",
          flagText: [
            {
              flag: 'side2_saved_civilians',
              text: "Family pickup's tucked right behind the crawler's bumper, Burner. Kid in the back window's been staring up at your rig the whole last click.",
            },
            {
              flag: 'side2_kept_schedule',
              text: "Crawler made the switch with ninety seconds to spare. Gunther's ledger stays green. ...Just don't look at the rear cam.",
            },
          ],
        },
        {
          speaker: 'STATIC',
          name: 'Priya Nair',
          callsign: 'STATIC-4',
          text: "Depot shutters are rolling up. Union switchmen are waving us in—no K-Trust tags on the board. You're clear to stand down.",
        },
      ],
      choices: [
        {
          id: 'side2_b4_finish_escort',
          actionTag: 'DISCIPLINE',
          label: 'WALK THE CRAWLER INTO SECTOR 04 DEPOT',
          subtext:
            "Proceed · Non-risky · Hand off the cargo and step into Eddie's Taproom",
          risky: false,
          resolutionSpeaker: 'SYSTEM',
          resolutionLines: { CRIT: '', SUCCESS: '', PARTIAL: '', FAIL: '' },
          nonRiskyResolutionLine:
            "Your boots thump onto the depot concrete as the union crew breaks the seals on the clinic crates. Down the wet alley behind the rail siding, a single amber bulb burns over Eddie Delgado's taproom door.",
          nextBeatId: 'side2_b5_taproom_pour',
        },
      ],
    },
    {
      id: 'side2_b5_taproom_pour',
      index: 5,
      phase: 'POST_SORTIE',
      location: 'SECTOR 04 // LOWER RAIL CUT',
      title: "Eddie's Taproom",
      imageSrc: DEPOT_IMG,
      fallbackImageSrc: DEPOT_FALLBACK,
      imageAlt: "Eddie's Taproom behind Sector 04 yard",
      imageOrientation: 'portrait',
      imageBadge: 'SIDE-02 // B5',
      entryLogSource: 'BAY 2',
      entryLogLine:
        "Off-shift stop at Eddie Delgado's taproom behind Sector 04 yard. Union hands coming off the unloading dock.",
      narration: [
        "Eddie's taproom is a converted switchman's shack wedged between two rusting water towers. Steam curls off wool coats, a tin stove clicks in the corner, and rain hammers the awning outside.",
        'Eddie Delgado—grey bristle at his jaw, one forearm inked with an old Ironway line map—slides two chipped tumblers onto the plank bar without asking. Half the room is Rimline union men thawing their hands around tin mugs.',
      ],
      dialogue: [
        {
          speaker: 'DELGADO',
          name: 'Eddie Delgado',
          text: "Water truck made it in one piece. Clinic's got penicillin through Friday. First pour's on the house—grain spirit, burns like solvent, keeps the damp out.",
          flagText: [
            {
              flag: 'side2_saved_civilians',
              text: "Heard you pulled the Mendez truck out of the slag ditch too. That's my cousin's kid in the back seat. Don't put a coin on this bar tonight, Burner.",
            },
            {
              flag: 'side2_kept_schedule',
              text: "Crawler made the clock. Clinic stays open. Nobody in here's going to complain about that.",
            },
          ],
        },
        {
          speaker: 'TIG',
          name: 'Teague "Tig"',
          callsign: 'TIG-09',
          text: "Don't threaten me with free solvent, Eddie. Pour it before Ross tells us we're on morning watch.",
        },
        {
          speaker: 'ROSSI',
          name: 'John Ross',
          callsign: 'ROSS-02',
          text: 'We are on morning watch. One pour, Tig—not the bottle.',
        },
        {
          speaker: 'OKAFOR',
          name: 'Ruth Okafor',
          callsign: 'RIMLINE UNION',
          text: "I'll take two minutes with {name} under the awning when you're done at the bar. Not inside—too many ears that still owe K-Trust rent.",
        },
      ],
      choices: [
        {
          id: 'side2_b5_take_drink',
          actionTag: 'COMMS',
          label: 'TAKE THE POUR WITH THE CREW',
          subtext:
            "Drink · Mood choice (no meter push) · Shares a burning pour at Eddie's bar",
          risky: false,
          viceAction: 'drink',
          setFlags: ['side2_drank_at_eddies'],
          resolutionSpeaker: 'SYSTEM',
          resolutionLines: { CRIT: '', SUCCESS: '', PARTIAL: '', FAIL: '' },
          nonRiskyResolutionLine:
            'You knock back the grain spirit. It hits like hot kerosene and settles warm in your chest. Eddie grunts approval and wipes the plank; Tig raises her chipped tumbler an inch in your direction before Ross taps his watch.',
          nextBeatId: 'side2_b6_okafor_gate1',
        },
        {
          id: 'side2_b5_pass_drink',
          actionTag: 'COMMS',
          label: 'PASS ON THE SPIRIT & TAKE HOT WATER',
          subtext:
            'Decline drink · Mood choice (no meter push) · Keeps a clear head before talking to Okafor',
          risky: false,
          resolutionSpeaker: 'SYSTEM',
          resolutionLines: { CRIT: '', SUCCESS: '', PARTIAL: '', FAIL: '' },
          nonRiskyResolutionLine:
            "You slide the tumbler back and nod at the kettle on the stove. Eddie doesn't blink—just pours boiling water over a pinch of bitter root into a tin cup. 'Smart,' he mutters. 'Night's not over yet.'",
          nextBeatId: 'side2_b6_okafor_gate1',
        },
      ],
    },
    {
      id: 'side2_b6_okafor_gate1',
      index: 6,
      phase: 'POST_SORTIE',
      location: 'SECTOR 04 // LOWER RAIL CUT',
      title: 'Under the Awning',
      imageSrc: DEPOT_IMG,
      fallbackImageSrc: DEPOT_FALLBACK,
      imageAlt: "Under the Awning outside Eddie's taproom in Sector 04",
      imageOrientation: 'portrait',
      imageBadge: 'SIDE-02 // B6',
      entryLogSource: 'OKAFOR',
      entryLogLine:
        "Private talk with Ruth Okafor outside Eddie's taproom. Off-base union contact.",
      narration: [
        "Ruth Okafor stands just inside the drip-line of the awning, hands shoved deep into her canvas coat pockets. Across the wet rail yard, K-Trust's floodlights bleach the concrete levee pale blue.",
        "She doesn't soften her posture when you step out. She watches the floodlights for a long second before looking at you.",
      ],
      dialogue: [
        {
          speaker: 'OKAFOR',
          name: 'Ruth Okafor',
          callsign: 'RIMLINE UNION',
          text: "K-Trust cut our line security to break the union before next quarter's lease vote. They didn't hire those scavs in the cut—they just turned off the lights and let hunger do the work.",
          flagText: [
            {
              flag: 'side2_saved_civilians',
              text: "You didn't have to step into that ditch for a family truck, {name}. Gunther's contract didn't pay a single CR for it. Rimline remembers things like that—when the rail men hear something moving toward Bay 2, your broker's phone will ring first.",
            },
            {
              flag: 'side2_kept_schedule',
              text: "You kept the crawler on Ironway's clock. I won't pretend I didn't need those crates at the clinic, {name}. Just remember whose clock you're marching to.",
            },
          ],
        },
        {
          speaker: 'OKAFOR',
          name: 'Ruth Okafor',
          callsign: 'RIMLINE UNION',
          text: "Gunther's a decent man for a broker, which means he'll still be signing K-Trust invoices while they starve this district out. Being seen talking to me out here costs your bay standing with K-Trust and Helios. If you'd rather walk back to your rig, nobody's stopping you.",
          sexText: {
            female:
              "Gunther's a decent man for a broker, which means he'll still be signing K-Trust invoices while they starve this district out. Being seen under this awning with me costs your bay standing with K-Trust—and with me, nothing stays tidy. Still want to stand in the rain, {name}?",
          },
        },
      ],
      choices: [
        {
          id: 'side2_b6_okafor_understand',
          actionTag: 'COMMS',
          label:
            "K-TRUST'S LEDGER WON'T KEEP THIS YARD ALIVE. CALL ME NEXT TIME—NOT JUST GUNTHER.",
          subtext:
            'Understanding · Opens Okafor Romance Gate 1 (eligible female players) / union alliance · Political cost with K-Trust',
          risky: false,
          romanceInterest: 'okafor',
          romanceGate: { who: 'okafor', gate: 1 },
          setFlags: ['rom_okafor_interest', 'okafor_gate1_seen', 'okafor_union_tied'],
          resolutionSpeaker: 'SYSTEM',
          resolutionLines: { CRIT: '', SUCCESS: '', PARTIAL: '', FAIL: '' },
          nonRiskyResolutionLine:
            "Okafor studies your face in the spill of the amber door bulb, the hard line around her mouth easing half a fraction. 'Careful what you offer, {name}. K-Trust keeps long books, and I don't have much left to give back except trouble.' She touches your sleeve once—brief, deliberate—before stepping out into the rain.",
          nextBeatId: null,
          finishesSortie: true,
          victoryOnFinish: true,
        },
        {
          id: 'side2_b6_okafor_flatter',
          actionTag: 'COMMS',
          label: "YOU'RE THE ONLY ONE IN THE SINKS WORTH LISTENING TO, RUTH.",
          subtext: 'Flattery · Fails romance gate · Okafor shuts it down',
          risky: false,
          romanceInterest: 'okafor',
          flattery: true,
          setFlags: ['okafor_gate1_seen'],
          resolutionSpeaker: 'SYSTEM',
          resolutionLines: { CRIT: '', SUCCESS: '', PARTIAL: '', FAIL: '' },
          nonRiskyResolutionLine:
            "Okafor's jaw sets. 'Don't put me on a poster, {name}. I'm a union organizer with three leaking water mains and half a clinic, not a speech. Tell Gunther the voucher clears in the morning.'",
          nextBeatId: null,
          finishesSortie: true,
          victoryOnFinish: true,
        },
        {
          id: 'side2_b6_okafor_practical',
          actionTag: 'COMMS',
          label:
            "WE'LL KEEP TAKING YOUR TICKETS WHEN THE NUMBERS WORK. STAY SAFE.",
          subtext:
            "Practical · Clean working boundary · Keeps Bay 2's exposure low",
          risky: false,
          setFlags: ['okafor_gate1_seen'],
          resolutionSpeaker: 'SYSTEM',
          resolutionLines: { CRIT: '', SUCCESS: '', PARTIAL: '', FAIL: '' },
          nonRiskyResolutionLine:
            "She gives one crisp nod. 'Fair enough. Honest terms are rarer than clean water down here. Tell Gunther I'll send word if K-Trust moves the switches again.'",
          nextBeatId: null,
          finishesSortie: true,
          victoryOnFinish: true,
        },
      ],
    },
  ],
};
