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
      LEASE_BOUND: "Your paper came with interest. Pay it down and we'll get along fine.",
      RIM_SCAVENGER: 'Salvors read a wreck fast. Just log what you pull.',
      CASHIERED_REGULAR: 'Whatever the army wrote in your file, I read the sortie sheet.',
    },
  },
  rossi: {
    id: 'rossi',
    name: 'Sgt. John Rossi',
    callsign: 'ROSSI-02',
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
      LEASE_BOUND: 'Leash. Cute seal on your hatch.',
      RIM_SCAVENGER: "Copper-pryer. Let's see you hold a lane.",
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
      LEASE_BOUND: "Your contract's loud on paper. You're quiet on the band. Good.",
      RIM_SCAVENGER: 'You know the dead channels. Tell me if one wakes up.',
      CASHIERED_REGULAR: 'Army radio habits. Clean, at least.',
    },
  },
  doc: {
    id: 'doc',
    name: 'Doc',
    callsign: 'BAY MEDIC',
    role: 'Medical & Salvage Triage',
    bio: 'Strictly non-combat former army medic. Faded F.A.M.E. ink on his neck, rolled leaf by the grate, and dry patience for bruised ribs.',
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
        text: "Pull up a stool. Better you read the red column while the coffee's still hot.",
      },
      {
        speaker: 'Gunther West',
        text: "Ironway pays on cleared spans. Repair bills and brass come straight out of Bay 2's book before anything touches your principal.",
      },
    ],
    choices: [
      {
        id: 'west_ledger_refuse',
        label: 'Ask what Bay 2 turns down.',
        playerLine: 'Which jobs do you push back across the desk?',
        replySpeaker: 'Gunther West',
        replyText:
          "Clearance sweeps inside occupied tenements. Corporate hush-jobs with unmarked crates. We take dirty rail work, not slaughter. Keeps the lights on and lets Rossi sleep.",
        respectDelta: 2,
      },
      {
        id: 'west_ledger_burners',
        label: 'Ask how long Burners usually last.',
        playerLine: 'Give me the honest average on a fresh sheet.',
        replySpeaker: 'Gunther West',
        replyText:
          "Three sorties before they panic and cook their core, or two months before the interest swallows them. Don't look at the average. Read the span ahead of you.",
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
        text: 'Viaduct ticket is stamped and filed. Repairs ate more margin than I wanted, but the bay stays open another week.',
      },
    ],
    choices: [
      {
        id: 'west_after_repairs',
        label: 'Ask why repair steel costs so much.',
        playerLine: 'Why are we paying Rim prices for welded yard plate?',
        replySpeaker: 'Gunther West',
        replyText:
          'Because K-Trust owns the freight lift that brings the torch gas down. You pay the tariff or you weld with rain.',
        respectDelta: 1,
      },
      {
        id: 'west_after_next',
        label: 'Tell him to line up the next job.',
        playerLine: "Keep the contracts coming. I didn't sit down to stare at red ink.",
        replySpeaker: 'Gunther West',
        replyText:
          "Easy. Let the paint dry on the frame first. When Ironway clears the next span, you'll be the first to know.",
        respectDelta: 2,
      },
    ],
  },

  // SGT. JOHN ROSSI (2 talks)
  {
    id: 'talk_rossi_spacing',
    crewId: 'rossi',
    title: 'SPACING AND FOOTING',
    openingLines: [
      {
        speaker: 'Sgt. John Rossi',
        text: 'Check your tie-rod pins before the gantry lowers. On wet rail, a loose bolt turns a sidestep into a yard sale.',
      },
    ],
    choices: [
      {
        id: 'rossi_spacing_point',
        label: 'Ask what he expects on point.',
        playerLine: 'How do you want the line run once we leave the deck?',
        replySpeaker: 'Sgt. John Rossi',
        replyText:
          'Forty meters between hulls. Call heat before it hits red, never stop on an expansion joint, and trust the PDAT turrets to catch the cheap spools.',
        respectDelta: 2,
      },
      {
        id: 'rossi_spacing_kestrel',
        label: 'Ask about Kestrel Ridge.',
        playerLine: 'Doc mentioned Kestrel Ridge once. What happened up there?',
        replySpeaker: 'Sgt. John Rossi',
        replyText: 'Not in the bay.',
        respectDelta: -1,
      },
      {
        id: 'rossi_spacing_origin',
        label: 'Answer out of your own habits.',
        playerLine: 'You tell him how you kept rigs standing before Bay 2.',
        replySpeaker: 'Sgt. John Rossi',
        replyText: "Fair enough. Let's see how it holds up in sleet.",
        originReplyText: {
          LEASE_BOUND:
            "Fair enough. Just remember a debt doesn't care how fast you burn your seals.",
          RIM_SCAVENGER:
            'Salvor eyes help on dark spans. Keep calling out cracked sleepers before I step on them.',
          CASHIERED_REGULAR:
            "Regular drill works until the bridge isn't built to spec. Stay flexible.",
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
        speaker: 'Sgt. John Rossi',
        text: "Doc tried to ground my knee for forty-eight hours over a bruise from the damper. Told him the viaduct doesn't pause for ice packs.",
      },
    ],
    choices: [
      {
        id: 'rossi_doc_listen',
        label: 'Side with Doc.',
        playerLine: 'He keeps the joints working so nobody stalls mid-span.',
        replySpeaker: 'Sgt. John Rossi',
        replyText:
          "He's a pain. He's also why I'm walking. Don't tell him I said that.",
        respectDelta: 2,
      },
      {
        id: 'rossi_doc_laugh',
        label: 'Keep out of it.',
        playerLine: "Sounds like a fight you've both had ten times already.",
        replySpeaker: 'Sgt. John Rossi',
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
        text: 'Before you unpack your kit: I have fifty on you making it past three jobs. West thinks I have a cruel streak.',
      },
    ],
    choices: [
      {
        id: 'teague_bet_take',
        label: 'Take the bet.',
        playerLine: 'Put another fifty down that I clear the ledger first.',
        replySpeaker: 'Teague "Tig"',
        replyText:
          "Hah. Expensive mouth for a fresh hatch. Fine. Don't die on my flank or I have to collect off West.",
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
        label: 'Ask why she bets on new pilots.',
        playerLine: "You don't actually care about the fifty credits, do you?",
        replySpeaker: 'Teague "Tig"',
        replyText:
          "If I bet on you to last, it makes me look out when things turn ugly. Easier than admitting nobody here likes sweeping out an empty rack.",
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
        text: 'My calves still hum from those rail gaps. Redline always shows up right when the sleet turns sideways.',
        flagText: [
          {
            flag: '1a_spared_kid',
            text: 'My calves still hum from those rail gaps. Letting that kid walk off the span took guts—or soft wiring. Either way, Redline noticed.',
          },
          {
            flag: '1a_turned_in_kid',
            text: "My calves still hum from those rail gaps. Handing a half-cooked kid to Ironway's rail guards leaves a sour taste, even if it pads Gunther's ledger.",
          },
          {
            flag: '1a_stripped_gyro',
            text: "My calves still hum from those rail gaps. Pulling his gyro before cutting him loose—cold math, rookie. You'll last down here.",
          },
          {
            flag: 'op1a_fired_at_rourke',
            text: 'My calves still hum from those rail gaps. Shooting back at Ashhound through concrete dust? Crazy, yeah—but it kept him off my tail.',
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
          "Seals smelled like fried copper, not fire. Give me an hour with a wrench and she'll skip cleaner tomorrow.",
        respectDelta: 2,
      },
      {
        id: 'teague_after_rourke',
        label: 'Bring up Ashhound.',
        playerLine: 'Rourke waited to see if we broke formation first.',
        replySpeaker: 'Teague "Tig"',
        replyText:
          "Yeah. He's a vulture in a clean coat. Next time we meet him, I want the side angle earlier.",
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
        text: "Don't lean on the middle cabinet. The solder joints rattle and I lose three kilohertz of clean rain floor.",
      },
    ],
    choices: [
      {
        id: 'priya_band_listen',
        label: 'Ask what she listens for.',
        playerLine: 'How do you pick a drone out of all that sleet hiss?',
        replySpeaker: 'Priya Nair',
        replyText:
          "Cheap rotors whistle differently off brick than iron. Fiber-optic spools can't be jammed, so ears and waterfall spikes are all we get before they dive.",
        respectDelta: 2,
      },
      {
        id: 'priya_band_flatter',
        label: 'Compliment her voice on comms.',
        playerLine: 'At least you sound calm when everything else starts screaming.',
        replySpeaker: 'Priya Nair',
        replyText:
          'Practice and bad coffee. Try keeping your own channel clear when you talk, please.',
        flattery: true,
        respectDelta: 0,
      },
      {
        id: 'priya_band_buoy',
        label: 'Ask about the dead weather buoy.',
        playerLine: 'Why does the far rail buoy still ping once an hour?',
        replySpeaker: 'Priya Nair',
        replyText:
          "Nobody else asked about that tone. It isn't wind—the housing shifted two weeks ago right over the Fracture vent. I keep a quiet log in case the deep sensors start agreeing with it.",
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
        text: "I saved the viaduct strip before the tape looped. Three spool spikes before the brick wall swallowed your return.",
        flagText: [
          {
            flag: '1a_logged_rourke_baffle',
            text: "I pulled Rourke's thermal baffle profile off the viaduct strip before the tape looped. Clean military harmonics—Bay 9 isn't buying surplus.",
          },
          {
            flag: 'op1a_stealth_approach',
            text: 'Saved the viaduct strip before it looped. Killing your thrusters past the culvert gave me four extra seconds on those fiber spools.',
          },
          {
            flag: '1a_shielded_kid',
            text: "Saved the viaduct strip before it looped. Putting your torso in front of Rourke's dart for a Burner kid wasn't on the contract sheet.",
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
          "I sit behind concrete while you catch shrapnel. Calling the dive is the least the rack can do.",
        respectDelta: 2,
      },
      {
        id: 'priya_after_redline',
        label: 'Ask if Redline stayed on the band.',
        playerLine: 'Did Rourke say anything else once he backed off?',
        replySpeaker: 'Priya Nair',
        replyText:
          'Nothing clear. Just a carrier click north toward Bay 9. He likes people guessing.',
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
        text: 'Air is almost breathable by the grate when the wind turns west. Stops smelling like burnt gear oil for five minutes.',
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
          'Tastes like wet rope and pine resin. Better than what Helios pumps down the vent shaft, anyway.',
        respectDelta: 2,
        setFlags: ['vice_smoked'],
        viceAction: 'smoke',
      },
      {
        id: 'doc_grate_decline',
        label: 'Not tonight.',
        playerLine: 'Pass on the smoke and keep your hands warm in your pockets.',
        replySpeaker: 'Doc',
        replyText: 'Smart. Lungs are already paying rent down here without my help.',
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
        text: 'Harness marks fade in two days. Stiff knees take longer. He tips a dented tin mug toward you—smells sharply of rye and orange peel.',
      },
    ],
    choices: [
      {
        id: 'doc_mug_drink',
        label: 'Take a swallow.',
        playerLine: 'You take a slow pull and hand the mug back.',
        replySpeaker: 'Doc',
        replyText:
          "Careful with that before you climb back into the torso hatch. Keeps the hands steady tonight; makes tomorrow's optics feel brighter than they should.",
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
];
