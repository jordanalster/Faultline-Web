import type { CrewId, CrewMemberDef, CrewTalk, LockedCrewDef } from '../types/crew';

export const ROMANCEABLE_CREW_IDS: (CrewId | 'sato' | 'droz' | 'okafor' | 'rourke')[] = [
  'tig',
  'priya',
  'sato',
  'droz',
  'okafor',
  'rourke',
];

export const ACTIVE_CREW_ORDER: CrewId[] = ['west', 'rossi', 'tig', 'priya', 'doc'];

export const CREW_DEFS: Record<CrewId, CrewMemberDef> = {
  west: {
    id: 'west',
    name: 'Gunther West',
    callsign: 'BAY 2 BROKER',
    role: 'Contracts & Ledger',
    bio: 'Runs Bay 2 out of the lower yards. Loyal to the pilots on his sheet and blunt about what Ironway ink really costs.',
    portraitSrc: '/assets/aistudio/portrait-gunther_89cfddad.webp',
    accent: 'amber',
    originAttitudeBase: {
      LEASE_BOUND: 50,
      RIM_SCAVENGER: 52,
      CASHIERED_REGULAR: 46,
    },
    originAttitudeLine: {
      LEASE_BOUND: "Your debt came with interest. Pay it down and we'll get along.",
      RIM_SCAVENGER: 'Salvors read a wreck fast. Just log what you pull.',
      CASHIERED_REGULAR: 'Whatever the army wrote in your file, I read the sortie sheet.',
    },
  },
  rossi: {
    id: 'rossi',
    name: 'John Ross',
    callsign: 'ROSS-02',
    role: 'Field Lead · Assault',
    bio: 'Former regular NCO holding a weathered Assault frame with dual PDAT turrets. Keeps spacing tight and rarely talks about Kestrel Ridge.',
    portraitSrc: '/assets/aistudio/portrait-rossi_d46d7265.webp',
    accent: 'green',
    originAttitudeBase: {
      LEASE_BOUND: 46,
      RIM_SCAVENGER: 50,
      CASHIERED_REGULAR: 54,
    },
    originAttitudeLine: {
      LEASE_BOUND: "Debt makes people rush. Don't rush on my line.",
      RIM_SCAVENGER: 'You hear things in a hull most people miss. Keep doing that.',
      CASHIERED_REGULAR: "You stand like a regular. I'll decide what that means after the viaduct.",
    },
  },
  tig: {
    id: 'tig',
    name: 'Teague "Tig"',
    callsign: 'TIG-09',
    role: 'Flank Escort · Scout',
    bio: 'Fast Scout driver with a sharp mouth and a bad habit of burning thrusters hot. Measures newcomers by whether they hold their lane.',
    portraitSrc: '/assets/aistudio/portrait-teague_4bd384b9.webp',
    accent: 'amber',
    originAttitudeBase: {
      LEASE_BOUND: 40,
      RIM_SCAVENGER: 44,
      CASHIERED_REGULAR: 42,
    },
    originAttitudeLine: {
      LEASE_BOUND: "Cute bank seal on your hatch, Leash. Don't scratch it.",
      RIM_SCAVENGER: "Scrapper, huh? Let's see if you can actually hold a lane.",
      CASHIERED_REGULAR: "Textbook. The Sinks don't grade posture.",
    },
  },
  priya: {
    id: 'priya',
    name: 'Priya Nair',
    callsign: 'STATIC-4',
    role: 'EW Comms · Base',
    bio: 'Strictly non-combat listening-rack specialist. Tracks acoustic reflections, sleet-band traffic, and tethered drone launches from Bay 2.',
    portraitSrc: '/assets/aistudio/portrait-priya_2a745ad0.webp',
    nonCombat: true,
    accent: 'green',
    originAttitudeBase: {
      LEASE_BOUND: 50,
      RIM_SCAVENGER: 50,
      CASHIERED_REGULAR: 48,
    },
    originAttitudeLine: {
      LEASE_BOUND: "You don't talk much on the radio. I appreciate that.",
      RIM_SCAVENGER: 'You know the dead channels. Tell me if one wakes up.',
      CASHIERED_REGULAR: 'Army radio habits. Clean, at least.',
    },
  },
  doc: {
    id: 'doc',
    name: 'Doc',
    callsign: 'BAY MEDIC',
    role: 'Medical & Salvage Triage',
    bio: 'Strictly non-combat former army medic. Rolled leaf by the grate and dry patience for bruised ribs.',
    portraitSrc: '/assets/aistudio/portrait-doc_9cbd4581.webp',
    nonCombat: true,
    accent: 'rust',
    originAttitudeBase: {
      LEASE_BOUND: 50,
      RIM_SCAVENGER: 48,
      CASHIERED_REGULAR: 56,
    },
    originAttitudeLine: {
      LEASE_BOUND: 'Everybody down here owes somebody. Sit, let me look at your hands.',
      RIM_SCAVENGER: "Scrap hands. I'll check the cuts later.",
      CASHIERED_REGULAR: 'I know that garrison stamp. Kestrel Ridge had a few like you.',
    },
  },
  droz: {
    id: 'droz',
    name: 'Piotr Droz',
    callsign: 'ANVIL-4',
    role: 'Heavy Support · QS-51 Anvil',
    bio: 'Former quarry demolitions engineer driving a 54-ton QS-51 Anvil. Counts shells, checks floor load ratings with his boot, and never trusts wet stone.',
    portraitSrc: '/assets/aistudio/portrait-droz.webp',
    accent: 'green',
    originAttitudeBase: {
      LEASE_BOUND: 50,
      RIM_SCAVENGER: 54,
      CASHIERED_REGULAR: 52,
    },
    originAttitudeLine: {
      LEASE_BOUND: 'Bad contract put me in that quarry too. Keep your knees braced and watch the ink.',
      RIM_SCAVENGER: "You read failing concrete before you step on it. That's rare down here.",
      CASHIERED_REGULAR: 'You hold a firing lane without twitching. Good enough for me.',
    },
  },
  sato: {
    id: 'sato',
    name: 'Kenji Sato',
    callsign: 'NEEDLE-3',
    role: 'Scout · Marksman',
    bio: 'Long-range Scout marksman, careful with his own skin. Quiet, surgical, and private; keeps a notebook of fuel burn, ammo weight and repair hours.',
    portraitSrc: '',
    accent: 'green',
    originAttitudeBase: {
      LEASE_BOUND: 48,
      RIM_SCAVENGER: 50,
      CASHIERED_REGULAR: 52,
    },
    originAttitudeLine: {
      LEASE_BOUND: "Another name on somebody's ledger. Keep your exits clear and we'll get along.",
      RIM_SCAVENGER: 'You count what things cost. So do I.',
      CASHIERED_REGULAR: 'You hold a weapon like you were taught. Good.',
    },
  },
};

export const LOCKED_CREW_DEFS: LockedCrewDef[] = [
  {
    id: 'droz',
    name: 'Piotr Droz',
    callsign: 'ANVIL-4',
    role: 'Heavy · Demolitions',
    unlockFlag: 'recruited_droz',
  },
  {
    id: 'sato',
    name: 'Sato',
    callsign: 'NEEDLE-3',
    role: 'Scout · Marksman',
    unlockFlag: 'recruited_sato',
  },
  {
    id: 'bram',
    name: 'Bram',
    callsign: 'IRON-6',
    role: 'Assault · Heavy Escort',
    unlockFlag: 'recruited_bram',
  },
];

export const CREW_TALKS: CrewTalk[] = [
  // GUNTHER WEST (2 talks)
  {
    id: 'talk_west_ledger',
    crewId: 'west',
    title: 'THE DEBT LINE',
    openingLines: [
      {
        speaker: 'Gunther West',
        text: "Pull up a stool. Might as well look at what you owe while the coffee's still hot.",
      },
      {
        speaker: 'Gunther West',
        text: "Ironway pays when the track's open. Repairs and ammo come off the top before a dime touches your debt.",
      },
    ],
    choices: [
      {
        id: 'west_ledger_refuse',
        label: 'Ask what Bay 2 turns down.',
        playerLine: 'Which jobs do you push back across the desk?',
        replySpeaker: 'Gunther West',
        replyText:
          "Evictions. Hush-jobs with unmarked crates. We take dirty rail work, not murder. Keeps the lights on and lets Ross sleep.",
        respectDelta: 2,
      },
      {
        id: 'west_ledger_burners',
        label: 'Ask how long Burners usually last.',
        playerLine: 'How long do new Burners usually last?',
        replySpeaker: 'Gunther West',
        replyText:
          "Three fights before they panic and cook themselves in the torso, or two months before the interest buries them. Don't think about the odds. Just survive the next job.",
        respectDelta: 1,
      },
      {
        id: 'west_ledger_quiet',
        label: 'Say nothing and read the sheet.',
        playerLine: 'You trace the totals silently and slide the page back.',
        replySpeaker: 'Gunther West',
        replyText:
          'Good. Most newcomers try to argue the font size. You actually counted the shells.',
        respectDelta: 2,
      },
    ],
  },
  {
    id: 'talk_west_after',
    crewId: 'west',
    title: 'READING THE SHEET',
    requiresOp1aSettled: true,
    openingLines: [
      {
        speaker: 'Gunther West',
        text: "Ironway paid up. Repairs took a bigger bite than I hoped, but the lights stay on another week.",
      },
    ],
    choices: [
      {
        id: 'west_after_repairs',
        label: 'Ask why repair steel costs so much.',
        playerLine: 'Why does patch steel cost so damn much down here?',
        replySpeaker: 'Gunther West',
        replyText:
          "Because K-Trust owns the lift that brings the gas down. You pay what they ask or you don't weld.",
        respectDelta: 1,
      },
      {
        id: 'west_after_next',
        label: 'Tell him to line up the next job.',
        playerLine: "Line up the next job. I didn't come here to sit around.",
        replySpeaker: 'Gunther West',
        replyText:
          "Relax. Let the welds cool first. Soon as another job comes in, you'll know.",
        respectDelta: 2,
      },
    ],
  },

  // JOHN ROSS (2 talks)
  {
    id: 'talk_rossi_spacing',
    crewId: 'rossi',
    title: 'SPACING AND FOOTING',
    openingLines: [
      {
        speaker: 'John Ross',
        text: "Check your leg pins before we roll out. One loose bolt on wet rail and you're flat on your face.",
      },
    ],
    choices: [
      {
        id: 'rossi_spacing_point',
        label: 'Ask what he expects on point.',
        playerLine: 'What do you want from me on point?',
        replySpeaker: 'John Ross',
        replyText:
          "Forty meters between rigs. Call your heat before you cook, don't stop on a joint, and let the point-defense handle the wired drones.",
        respectDelta: 2,
      },
      {
        id: 'rossi_spacing_kestrel',
        label: 'Ask about Kestrel Ridge.',
        playerLine: 'Doc mentioned Kestrel Ridge once. What happened up there?',
        replySpeaker: 'John Ross',
        replyText: 'Not in the bay.',
        respectDelta: -1,
      },
      {
        id: 'rossi_spacing_origin',
        label: 'Answer out of your own habits.',
        playerLine: 'You tell him how you kept rigs standing before Bay 2.',
        replySpeaker: 'John Ross',
        replyText: "Fair enough. Let's see how it holds up in sleet.",
        originReplyText: {
          LEASE_BOUND:
            "Alright. Just don't rush a shot because you're worried about what you owe Gunther.",
          RIM_SCAVENGER:
            "You've got good eyes for bad footing. Keep calling it out before I step in a hole.",
          CASHIERED_REGULAR:
            "Army drills are fine till the bridge starts falling apart. Stay loose.",
        },
        respectDelta: 2,
      },
    ],
  },
  {
    id: 'talk_rossi_doc',
    crewId: 'rossi',
    title: 'MED-BAY FRICTION',
    requiresOp1aSettled: true,
    openingLines: [
      {
        speaker: 'John Ross',
        text: "Doc tried to bench me for two days over a bad knee. Told him the bills don't wait for ice packs.",
      },
    ],
    choices: [
      {
        id: 'rossi_doc_listen',
        label: 'Side with Doc.',
        playerLine: "He's just trying to keep you from locking up mid-fight.",
        replySpeaker: 'John Ross',
        replyText:
          "He's a pain. He's also why I'm walking. Don't tell him I said that.",
        respectDelta: 2,
      },
      {
        id: 'rossi_doc_laugh',
        label: 'Keep out of it.',
        playerLine: "Sounds like a fight you've both had ten times already.",
        replySpeaker: 'John Ross',
        replyText:
          "Closer to thirty. He's a pain. He's also why I'm walking.",
        respectDelta: 1,
      },
    ],
  },

  // TEAGUE "TIG" (2 talks)
  {
    id: 'talk_teague_bet',
    crewId: 'tig',
    title: 'FIFTY-CREDIT BET',
    openingLines: [
      {
        speaker: 'Teague "Tig"',
        text: "Hey, rookie—just so you know, I put fifty credits on you lasting past three jobs. Gunther called me heartless.",
      },
    ],
    choices: [
      {
        id: 'teague_bet_take',
        label: 'Take the bet.',
        playerLine: "Put another fifty on me paying off my debt before you do.",
        replySpeaker: 'Teague "Tig"',
        replyText:
          "Big talk for a rookie. Deal. Don't get yourself killed out there or I'm out a hundred credits.",
        respectDelta: 2,
      },
      {
        id: 'teague_bet_pass',
        label: 'Tell her to keep her credits.',
        playerLine: 'Save the coin. Repairs are going to eat it anyway.',
        replySpeaker: 'Teague "Tig"',
        replyText: 'Boring. Practical, sure, but painfully boring.',
        respectDelta: 0,
      },
      {
        id: 'teague_bet_why',
        label: 'Ask why she bets on new Burners.',
        playerLine: "You don't actually care about the fifty credits, do you?",
        replySpeaker: 'Teague "Tig"',
        replyText:
          "If I've got money on you, I've got an excuse to pull you out of the fire. Beats cleaning out another empty bunk.",
        respectDelta: 3,
        romanceInterest: 'teague',
        setFlags: ['rom_teague_interest'],
      },
    ],
  },
  {
    id: 'talk_teague_after',
    crewId: 'tig',
    title: 'AFTER THE SPAN',
    requiresOp1aSettled: true,
    openingLines: [
      {
        speaker: 'Teague "Tig"',
        text: "My legs are still buzzing from that viaduct. Redline always shows up right when you're already beat to hell.",
        flagText: [
          {
            flag: '1a_spared_kid',
            text: "Letting that kid walk off the span took guts—or a soft head. Either way, word gets around.",
          },
          {
            flag: '1a_turned_in_kid',
            text: "Still can't believe you handed that kid to the rail guards. Don't care what Gunther says, it felt slimy.",
          },
          {
            flag: '1a_stripped_gyro',
            text: "Stripping a kid's gyro while he's still shaking in the dirt? Cold, rookie. You might actually last down here.",
          },
          {
            flag: 'op1a_fired_at_rourke',
            text: "You actually shot back at Rourke through all that dust. You're crazy, rookie—and thanks, it kept him off me.",
          },
        ],
      },
    ],
    choices: [
      {
        id: 'teague_after_thrusters',
        label: 'Ask how her thrusters held up.',
        playerLine: 'You ran that flank pack past the yellow mark.',
        replySpeaker: 'Teague "Tig"',
        replyText:
          "Smelled like burnt wire, not fire, thank God. Give me an hour with a wrench and she'll be fine.",
        respectDelta: 2,
      },
      {
        id: 'teague_after_rourke',
        label: 'Bring up Ashhound.',
        playerLine: 'Rourke waited to see if we broke formation first.',
        replySpeaker: 'Teague "Tig"',
        replyText:
          "Guy's a vulture. Next time we run into him, draw his fire so I can actually put a spike in his side.",
        originReplyText: {
          CASHIERED_REGULAR:
            "Yeah. And you didn't salute him either, Textbook. That counts for something.",
        },
        respectDelta: 2,
      },
    ],
  },

  // PRIYA NAIR (2 talks)
  {
    id: 'talk_priya_band',
    crewId: 'priya',
    title: 'THREE GREEN CRTS',
    openingLines: [
      {
        speaker: 'Priya Nair',
        text: "Don't lean on that rack—the solder's loose and I lose half my audio when it rattles.",
      },
    ],
    choices: [
      {
        id: 'priya_band_listen',
        label: 'Ask what she listens for.',
        playerLine: 'How do you even hear drones through all that rain?',
        replySpeaker: 'Priya Nair',
        replyText:
          "Cheap rotors whine differently off brick. Nobody's jammer touches a wired drone, so I have to catch them by ear before they dive.",
        respectDelta: 2,
      },
      {
        id: 'priya_band_flatter',
        label: 'Compliment her voice on comms.',
        playerLine: 'At least you sound calm when everything else starts screaming.',
        replySpeaker: 'Priya Nair',
        replyText:
          "Practice and bad coffee. Just keep your own radio clear when things get loud, alright?",
        flattery: true,
        respectDelta: 0,
      },
      {
        id: 'priya_band_buoy',
        label: 'Ask about the dead weather buoy.',
        playerLine: 'Why does the far rail buoy still ping once an hour?',
        replySpeaker: 'Priya Nair',
        replyText:
          "Nobody else noticed that ping. The housing shifted two weeks ago right over the Fracture. I'm logging it in case the ground down there is actually moving.",
        respectDelta: 3,
        romanceInterest: 'priya',
        setFlags: ['rom_priya_interest'],
      },
    ],
  },
  {
    id: 'talk_priya_after',
    crewId: 'priya',
    title: 'ARCHIVED WATERFALL',
    requiresOp1aSettled: true,
    openingLines: [
      {
        speaker: 'Priya Nair',
        text: "I kept the tape from the viaduct. Thought I lost you behind that brick wall for a second.",
        flagText: [
          {
            flag: '1a_logged_rourke_baffle',
            text: "I pulled Rourke's heat signature off the tape. That's military gear, not salvage—Bay 9 has somebody backing them.",
          },
          {
            flag: 'op1a_stealth_approach',
            text: "I kept the tape from the viaduct. Cutting your thrusters by the culvert gave me four extra seconds to catch those drones. Good thinking.",
          },
          {
            flag: '1a_shielded_kid',
            text: "I kept the tape. Putting your mech between Rourke and that kid wasn't in the contract—I was sure he was going to shoot through you.",
          },
        ],
      },
    ],
    choices: [
      {
        id: 'priya_after_thanks',
        label: 'Thank her for the early call.',
        playerLine: 'Without your warning we would have caught the first two blind.',
        replySpeaker: 'Priya Nair',
        replyText:
          "I'm sitting behind concrete while you're getting shot at. Calling them out is the least I can do.",
        respectDelta: 2,
      },
      {
        id: 'priya_after_redline',
        label: 'Ask if Redline stayed on the band.',
        playerLine: 'Did Rourke say anything else once he backed off?',
        replySpeaker: 'Priya Nair',
        replyText:
          "Nothing. Just clicked off and headed north toward Bay 9. He's careful on the radio.",
        respectDelta: 1,
      },
    ],
  },

  // DOC (2 talks — smoking & drinking choices)
  {
    id: 'talk_doc_grate',
    crewId: 'doc',
    title: 'BY THE DRAINAGE GRATE',
    openingLines: [
      {
        speaker: 'Doc',
        text: "Wind turns west, you can almost breathe out here. Five minutes without smelling burnt oil.",
      },
      {
        speaker: 'Doc',
        text: 'He holds out a creased tin with two rolled cigarettes inside.',
      },
    ],
    choices: [
      {
        id: 'doc_grate_smoke',
        label: 'Take it.',
        playerLine: 'You take one and lean against the damp iron rail beside him.',
        replySpeaker: 'Doc',
        replyText:
          "Tastes like wet rope. Still beats breathing whatever Helios dumps down the vents.",
        respectDelta: 2,
        setFlags: ['vice_smoked'],
        viceAction: 'smoke',
      },
      {
        id: 'doc_grate_decline',
        label: 'Not tonight.',
        playerLine: 'Pass on the smoke and keep your hands warm in your pockets.',
        replySpeaker: 'Doc',
        replyText: "Smart. Air down here's already killing you without my help.",
        respectDelta: 0,
        setFlags: ['vice_declined_smoke'],
        viceAction: 'decline_smoke',
      },
    ],
  },
  {
    id: 'talk_doc_mug',
    crewId: 'doc',
    title: 'THE TIN MUG',
    requiresOp1aSettled: true,
    openingLines: [
      {
        speaker: 'Doc',
        text: "Bruises fade in a couple days. The shakes take longer. He tips a dented tin mug your way—smells like cheap rye.",
      },
    ],
    choices: [
      {
        id: 'doc_mug_drink',
        label: 'Take a swallow.',
        playerLine: 'You take a slow pull and hand the mug back.',
        replySpeaker: 'Doc',
        replyText:
          "Don't drink before you climb in the seat. Steadies your hands tonight, makes the cameras hurt your eyes tomorrow.",
        respectDelta: 2,
        setFlags: ['vice_drank'],
        viceAction: 'drink',
      },
      {
        id: 'doc_mug_pass',
        label: 'Pass.',
        playerLine: "Wave it off. You'd rather keep a clear head for the next sheet.",
        replySpeaker: 'Doc',
        replyText: 'Suit yourself. More antiseptic for the rest of us.',
        respectDelta: 0,
        setFlags: ['vice_declined_drink'],
        viceAction: 'decline_drink',
      },
    ],
  },

  // PIOTR DROZ (post-recruit talk + Romance Gate 1)
  {
    id: 'droz_talk_1_load_math',
    crewId: 'droz',
    requiresFlag: 'recruited_droz',
    title: 'LOAD LIMITS & WET BASALT',
    openingLines: [
      {
        speaker: 'Piotr Droz',
        text: "Don't park on the east plate, {name}. Stamped for sixty, and Gunther's loader crew stacked three ammo pallets right on the seam. I dragged 'em to the wall.",
      },
      {
        speaker: 'Piotr Droz',
        text: "Don't give me that look. Weld's hairline-cracked under the grease. Nine hours listening to wet rock tick over my cab while my broker left the line dead—if a floor says sixty, I'm checking the bolts myself.",
      },
    ],
    choices: [
      {
        id: 'droz_t1_understand',
        label: "You're not fussy. Nobody answered when the rock started moving, so you don't trust anyone else's math.",
        replySpeaker: 'Piotr Droz',
        replyText: "Pretty much. I don't like owing people, {name}, and I owe you for that pit. Just... keep watching where you put your feet.",
        respectDelta: 3,
        romanceInterest: 'droz',
        romanceGate: { who: 'droz', gate: 1 },
        setFlags: ['rom_droz_interest', 'droz_talk1_understood'],
      },
      {
        id: 'droz_t1_flatter',
        label: 'Best Heavy driver in the Sinks deserves a better floor than Bay 2.',
        replySpeaker: 'Piotr Droz',
        replyText: "Knock it off. Save the sweet talk for somebody who hasn't been left in a hole.",
        respectDelta: -1,
        romanceInterest: 'droz',
        flattery: true,
      },
      {
        id: 'droz_t1_practical',
        label: "Mark the weak seams in chalk. I'll keep my rig off the east weld.",
        replySpeaker: 'Piotr Droz',
        replyText: 'Already marked. Yellow grease pencil by the drain grate. Good habit.',
        respectDelta: 1,
      },
    ],
  },

  // KENJI SATO (post-recruit talk + Romance Gate 1)
  {
    id: 'sato_talk_1_exit_count',
    crewId: 'sato',
    requiresFlag: 'recruited_sato',
    title: 'EXITS AND MARGINS',
    openingLines: [
      { speaker: 'Kenji Sato', text: "Berth Four has two ways out, {name}. Fire door, and the gap behind the parts crib if the fire door sticks. I checked both before I unpacked." },
      { speaker: 'Kenji Sato', text: "People call that paranoia. It's why I'm still on a roster. The last stable trusted its broker's locks, and K-Trust walked in with a liquidation order.", flagText: [{ flag: 'sato_talked_bailiffs', text: "People call that paranoia. You talked those bailiffs down instead of rushing them. That's the first time in a while somebody else in a room was careful." }] },
    ],
    choices: [
      { id: 'sato_t1_understand', label: "You're not cold. You just don't spend yourself on a room you can't leave.", replySpeaker: 'Kenji Sato', replyText: "Most people hear cold. ...Yes. Careful is how I stay alive, {name}. I'd like it if you stayed careful too.", respectDelta: 3, romanceInterest: 'sato', romanceGate: { who: 'sato', gate: 1 }, setFlags: ['rom_sato_interest', 'sato_talk1_understood'] },
      { id: 'sato_t1_flatter', label: "Best marksman in the Sinks. You don't need to worry about exits with me around.", replySpeaker: 'Kenji Sato', replyText: "That's how people get killed, {name}. Nobody covers every angle. I'll keep checking my own.", respectDelta: -1, romanceInterest: 'sato', flattery: true },
      { id: 'sato_t1_practical', label: "Mark the crib gap on the bay map so the night crew doesn't block it.", replySpeaker: 'Kenji Sato', replyText: "Already marked. Pencil, low on the doorframe. Good habit.", respectDelta: 1 },
    ],
  },
];
