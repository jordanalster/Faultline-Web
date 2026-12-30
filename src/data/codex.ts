export type CodexCategory =
  | 'RIGS & PARTS'
  | 'COMBAT'
  | 'PILOTS & CREW'
  | 'FACTIONS & WORLD'
  | 'FACTIONS & RIVALS'
  | 'ENEMIES'
  | 'OPERATIONS';

export const CODEX_CATEGORIES: CodexCategory[] = [
  'RIGS & PARTS',
  'COMBAT',
  'PILOTS & CREW',
  'FACTIONS & WORLD',
  'FACTIONS & RIVALS',
  'ENEMIES',
  'OPERATIONS',
];

export interface FullCodexEntry {
  id: string;
  title: string;
  category: CodexCategory;
  keywords: string[];
  summary: string;
  sections: { heading: string; body: string }[];
  defaultUnlocked: boolean;
  unlockFlags?: string[];
  unlockContracts?: string[];
}

export const FIELD_CODEX_ENTRIES: FullCodexEntry[] = [
  // RIGS & PARTS
  {
    id: 'torso_and_parts',
    title: 'TORSO & FRAME SLOTS',
    category: 'RIGS & PARTS',
    keywords: ['torso', 'cockpit', 'head', 'arms', 'legs', 'generator', 'thrusters', 'shoulders', 'weapons', 'pdat', 'parts'],
    summary: 'The TORSO is the main body of the rig, with the sealed cockpit inside it. Every other part bolts to it, and it decides how much punishment you can take before you have to get out.',
    defaultUnlocked: true,
    sections: [
      {
        heading: 'TORSO (Main Body & Sealed Cockpit)',
        body: 'BAY 2 TECH SHEET 1 — The TORSO is the one main body slot. The sealed cockpit sits inside it. You see outside only through the head optics, on the camera screens in front of you. The TORSO mounts the head, arms, legs and generator. It sets your base armor, your weight, how well the harness protects you, and whether the eject pod works when you need it. If the TORSO is breached, the sortie is over: the pod throws you clear, or on Ironman terms it does not. It is the only body slot on the rig.',
      },
      {
        heading: 'Other Loadout Slots',
        body: 'BAY 2 TECH SHEET 1 — HEAD: optics and tracking cameras. Lose it and you are on the backup camera. ARMS: gun stabilizers and loaders. Keep them intact or your shots wander. LEGS: stance, footing, and the load limit for the whole rig. GENERATOR: how much heat you can hold and how fast it bleeds off. THRUSTERS: ground-locked packs for a skid or a short hop. They do not fly. RIGHT_ARM and LEFT_ARM: rifles, cannons or pile spikes. SHOULDER L/R: mortars, rocket pods or heavy siege mounts. PDAT: 12.7mm point-defense turrets, fitted only on Assault-class and Heavy-class frames. Swap any of these. Just weigh the rig again after every swap.',
      },
    ],
  },
  {
    id: 'weight_and_load_limits',
    title: 'WEIGHT & LOAD LIMITS',
    category: 'RIGS & PARTS',
    keywords: ['weight', 'mass', 'limit', 'tons', 'overweight', 'scout', 'assault', 'heavy', 'speed', 'racks'],
    summary: 'The class tonnage is only a label. The legs you have fitted set how much iron the rig can carry before it slows down and runs hot.',
    defaultUnlocked: true,
    sections: [
      {
        heading: 'Frame Tonnage vs Load Limit',
        body: 'BAY 2 TECH SHEET 2 — Gross weight is the bare frame plus everything bolted to it, ammo included, so it changes with every part you swap. Starter rigs weigh about 26T (Scout-class), 38T (Assault-class), 54T (braced Heavy-class) and 55T (quad Heavy-class). Those numbers name the class. They are not your limit. The load limit comes from the fitted legs. The MASS figure on the bay loadout sheet is the weight of your fitted parts, counted against that leg limit.',
      },
      {
        heading: 'Scout Lightweight Parts & Overweight Penalty',
        body: 'BAY 2 TECH SHEET 2 — A starter Scout-class rig comes with light parts, about 17.0T against the RJ-22 legs\' 21.0T limit, so there is room to swap parts or add ammo racks. Every extra rack adds tonnage, and so do the rounds in it. Each ton over the fitted leg limit cuts your speed by 4% and adds heat on every hard move, and it makes dodging and flanking harder. Weigh the rig before you roll out. A bigger gun is no help if the legs cannot carry it.',
      },
    ],
  },
  {
    id: 'leg_configurations',
    title: 'LEG CONFIGURATIONS',
    category: 'RIGS & PARTS',
    keywords: ['legs', 'reverse-joint', 'biped', 'quad', 'heavy', 'brace', 'stability'],
    summary: 'Your legs decide how the rig moves on ice-slick rail beds, how it takes recoil, and how much weight it can carry.',
    defaultUnlocked: true,
    sections: [
      {
        heading: 'Scout & Assault',
        body: 'ROSSI-02 RANGE CARD, BACK — Scout-class rigs run reverse-joint legs. They balance fast and can make a short skip-hop to clear a gap. Keep them light and keep them moving. Assault-class rigs run welded biped legs, with even armor and a steady firing stance. They are the middle road: slower than a Scout-class rig, tougher than one, and easier to keep on its feet than a Heavy-class rig.',
      },
      {
        heading: 'Heavy Biped vs Quad',
        body: 'BAY 2 TECH SHEET 3 — A Heavy-class rig takes braced biped legs or a quad siege carriage. On braced biped legs, plant and brace before you fire a heavy cannon, or the shot goes wide. The quad is slower, carries heavier armor and holds stability better, and it can fire big guns on the move with only mild recoil. The quad legs also carry a higher load limit (43.5T against 40T for the braced striders). Pick legs for the ground and the gun you mean to fire.',
      },
    ],
  },
  {
    id: 'thrusters_ground_locked',
    title: 'GROUND-LOCKED THRUSTERS',
    category: 'RIGS & PARTS',
    keywords: ['thrusters', 'skip-hop', 'short dash', 'heat', 'soot', 'noise', 'wear', 'ground-locked'],
    summary: 'Walkers never fly or hover. Thrusters push a rig along the ground, and every burn costs heat, noise, aim and seal life.',
    defaultUnlocked: true,
    sections: [
      {
        heading: 'Costs & Wear',
        body: 'HELIOS SAFETY PLACARD, BAY 2 GANTRY — Ground travel only. No lift. Every burn spikes radiator heat, throws loud soot and orange exhaust, shakes your aim, and wears the thruster seals. Below half seal condition the thrusters sputter and your dodges get worse. Heat is the main limit on any sortie. A burn you do not need is heat you will want later.',
      },
      {
        heading: 'By Frame & Stealth',
        body: 'ROSSI-02 RANGE CARD, BACK — Scout-class rigs alone get a short horizontal skip-hop, about two seconds, to clear a rail gap, vault a wall or reach a ledge. Assault-class rigs skid and dash along the ground. Heavy-class rigs get at most one short ground dash to clear a firing line or change cover. Cutting the thrusters lets any rig creep quietly, past radar and heat checks. If something is listening for your exhaust, walk.',
      },
    ],
  },
  {
    id: 'pdat_turrets',
    title: 'PDAT AUTO TURRETS',
    category: 'RIGS & PARTS',
    keywords: ['pdat', 'point defense', 'turret', '12.7mm', 'drone', 'rossi', 'intercept'],
    summary: 'Roof-mounted 12.7mm turrets that shoot down diving drones on their own. How many you get depends on your frame.',
    defaultUnlocked: true,
    sections: [
      {
        heading: 'Mounts by Frame',
        body: 'BAY 2 TECH SHEET 5 — Assault-class frames carry up to 2 PDAT mounts. Heavy-class frames carry 1. Scout-class frames carry 0; the turrets are too heavy for the legs. If you drive a Scout-class rig, your drone cover is a wingman with turrets, or staying out of the dive lane.',
      },
      {
        heading: 'Ballistic Cover',
        body: 'BAY 2 TECH SHEET 5 — Each intercept burns 30 rounds and adds 3 heat, so a long drone fight eats ammo and heat together. Rossi (ROSSI-02) flies an Assault-class rig with 2 turrets, and his turrets can knock down drones diving on you. Keep him where his turrets can see the approach. Drones come in low and fast and blow up on contact. They do not shoot, so do not waste a burst trading fire with one.',
      },
    ],
  },
  {
    id: 'ammo_and_racks',
    title: 'AMMO, RACKS & REFILLS',
    category: 'RIGS & PARTS',
    keywords: ['ammo', 'racks', 'autoloader', 'belt', 'refill', 'price', 'dry', 'round', 'shell', 'rocket'],
    summary: 'Every gun is belt-fed or autoloaded. Nobody reloads in the field and nobody brings you rounds mid-sortie, so what you leave the bay with is what you have.',
    defaultUnlocked: true,
    sections: [
      {
        heading: 'Round Counts & Extra Racks',
        body: 'BAY 2 ARMORER STENCIL — Count your rounds before you roll out and count them again after every fight. Heavy cannons and howitzers need one beat for the autoloader to cycle after each shot, so do not plan a follow-up shot on the next beat. Extra racks add belts or shells, and they add weight. Past the leg limit that weight costs you speed and dodge. Pack extra only if the job will burn it. If a gun runs dry, switch to melee, jettison it to shed weight, or let a wingman cover you.',
      },
      {
        heading: 'Hangar Refill Rates',
        body: 'WEST BROKERAGE LEDGER, AMMO PAGE — Rounds left unfired carry over, and rounds fired stay gone until the rig is back in Bay 2. Refill is billed at 3 CR per round, 60 CR per shell and 90 CR per rocket. If the cash is not there, the bill goes on your debt line, where it draws interest. Short bursts save rounds and heat both.',
      },
    ],
  },

  // COMBAT
  {
    id: 'combat_telemetry_odds',
    title: 'COMBAT TELEMETRY & ODDS',
    category: 'COMBAT',
    keywords: ['stats', 'xp', 'leveling', 'odds', 'likely', 'risky', 'long shot', 'heat', 'redline', 'stability', 'stagger', 'armor', 'backup cam'],
    summary: 'How your ratings, heat, leg stability and armor sections decide whether a call in the field goes your way.',
    defaultUnlocked: true,
    sections: [
      {
        heading: '1–20 Burner Ratings',
        body: 'BAY 2 DOSSIER CARD, RATING NOTES — Four ratings, each from 1 to 20. Gunnery: how well you shoot. Reflexes: stealth, evasion and skip-hop timing. Thermal Discipline: how well you keep heat down. Nerve: how steady you stay under pressure and in a standoff. Ratings climb slowly. Raising one costs more the higher it is: 1 point at rating 3, 2 points from 4 to 7, 3 from 8 to 11, 4 from 12 to 15, and 5 from 16 to 19. One sortie earns 5 points at most.',
      },
      {
        heading: 'Word-Tier Odds Only',
        body: 'ROSSI-02 RANGE CARD — Nobody gets a clean percentage in sleet. A risky call is marked LIKELY, RISKY or LONG SHOT, with a short reason such as "hot rig" or "bad angle". Read the reason. It usually tells you what to fix first: cool off, find cover, or wait for a wingman.',
      },
      {
        heading: 'Heat Redline (75% / 90%)',
        body: 'BAY 2 TECH SHEET 6 — Heat is the main limit. Above 75%, tracking degrades and every shot strains the radiators. Above 90%, firing or bursting costs you badly until the rig cools. Hold fire, stop burning thrusters, and let the radiators catch up before you push again.',
      },
      {
        heading: 'Stability, Stagger & Armor Sections',
        body: 'BAY 2 TECH SHEET 6 — Low stability ruins your balance. At zero the rig is STAGGERED for a beat; brace or hold to get stability back. Hits land on the Head, TORSO, Left Arm, Right Arm and Legs. An arm at zero takes its gun offline. Head at zero leaves you on the backup monochrome camera. TORSO at zero ends the sortie.',
      },
      {
        heading: 'Ballistic Weapons Only',
        body: 'BAY 2 ARMORER STENCIL — Every gun fires solid metal: machine guns, autocannons, sabot carbines, cannons, howitzers, mortars and rockets. Tracers show as dashed streaks of rounds. Railguns fire tungsten darts. Nothing in the Sinks fires a beam, so cover that stops steel stops everything.',
      },
    ],
  },
  {
    id: 'war_room_debrief',
    title: 'WAR ROOM & SETTLEMENT',
    category: 'COMBAT',
    keywords: ['war room', 'debrief', 'settlement', 'repairs', 'tow', 'debt', 'payout', 'xp'],
    summary: 'Every finished sortie ends at the steel table in Bay 2, where the payout, repairs, ammo and debt are settled.',
    defaultUnlocked: true,
    sections: [
      {
        heading: 'Settlement Ledger',
        body: 'WEST BROKERAGE LEDGER, SETTLEMENT PAGE — Victory pays the contract. Retreat, eject or loss pays 0 CR. Repairs cost up to 9,500 CR, in proportion to the hull you lost, plus 12,000 CR for Emergency Tow & Hull Rebuild if you ejected. Ammo refill is charged for every missing round, shell or rocket. Anything you cannot pay rolls into debt, and debt draws 2% of what you still owe on each settled sortie. Walking away from a bad fight can be cheaper than an eject, but a lost contract pays nothing either way.',
      },
      {
        heading: 'Rating Points Earned',
        body: 'BAY 2 DOSSIER CARD, RATING NOTES — After each sortie the War Room lists what you earned toward your ratings: 2 for a victory, 1 if you survived a defeat or an eject, 0 if you were killed. Add 1 if enough contacts went down, 1 if the crew came back intact, and 1 for a clean hit or for grit. No more than 5 per sortie, counted once.',
      },
    ],
  },
  {
    id: 'saves_and_stakes',
    title: 'SAVES & STAKES MODES',
    category: 'COMBAT',
    keywords: ['save', 'checkpoint', 'contractor', 'manual-eject', 'ironman', 'permadied', 'resume'],
    summary: 'Your contract terms decide how often Bay 2 logs your progress, and what happens if your rig goes down.',
    defaultUnlocked: true,
    sections: [
      {
        heading: 'Three Stakes Modes',
        body: 'WEST BROKERAGE, CONTRACT TERMS SHEET — Contractor: the log is written at sortie start, after every beat, when the War Room opens and on return to the hangar. If the rig goes down, the pod ejects you and you live. Manual-Eject: the log is written at sortie start, once in the middle of the sortie, when the War Room opens and at the finish. Lose ground between those points and you go back to the last entry. A downed rig still ejects you. Ironman: one live record, overwritten after every beat, when the War Room opens and right after your closing reply there. If the hull is lost, you are dead, and there is no earlier entry to go back to. Nobody writes the log by hand. Know your terms before you sign.',
      },
    ],
  },

  // ENEMIES
  {
    id: 'enemy_tiers',
    title: 'ENEMY THREAT TIERS',
    category: 'ENEMIES',
    keywords: ['enemies', 'drones', 'fiber-optic', 'tethered', 'crawler', 'turret', 'bunker', 'corp mech', 'rival'],
    summary: 'What you will meet on the spans, from cheap tethered drones to rival Pilots out of Bay 9, and how to deal with each.',
    defaultUnlocked: true,
    sections: [
      {
        heading: 'Tethered Fiber-Optic Drones',
        body: 'STATIC-4 SIGNAL LOG — Cheap kamikaze drones pay out a hair-thin fiber tether back to whoever flies them. They dive and explode. They never shoot. Jamming does not cut a fiber tether, so do not count on me to stop one. I can warn you of a launch while my signal holds; if the ground blocks it, my read goes WEAK. Beat them with PDAT turrets, by killing or suppressing the launcher, or by staying behind cover and out of the dive lane.',
      },
      {
        heading: 'Conventional Armor, Turrets & Bunkers',
        body: 'ROSSI-02 RANGE CARD — Stalled ore crawlers plated with scrap, fixed gun nests and manned concrete bunkers hold the bridge lanes and chew up anyone who walks them. Do not take the open lane. Use cover, flank, or pin the nest while someone moves. Manned bunkers shift their fire and call for help, so finish them or leave them behind you.',
      },
      {
        heading: 'Automated Corp Mechs & Rival Pilots',
        body: 'ROSSI-02 RANGE CARD — Corporate security rigs follow a fixed patrol pattern and do not panic. Watch the pattern, then hit the knee actuators or the rear vents. Piloted rigs from rival stables, like the Bay 9 contractors, read your spacing, test your angles and remember how you fought them last time. Change your approach, and do not expect them to stay once the fight stops being worth their repair bill.',
      },
    ],
  },

  // PILOTS & CREW
  {
    id: 'crew_standing',
    title: 'CREW & STANDING',
    category: 'PILOTS & CREW',
    keywords: ['crew', 'standing', 'attitude', 'cold', 'wary', 'steady', 'warm', 'trusted', 'talks', 'smoking', 'drinking', 'bay 2'],
    summary: 'How the Bay 2 crew judges a new Burner over time, why talks in the bay matter, and how the broker note eats your pay.',
    defaultUnlocked: true,
    sections: [
      {
        heading: 'Attitude & Word Labels',
        body: 'BAY 2 CREW BOARD, PENCIL NOTE — Trust here is written in plain words: COLD, WARY, STEADY, WARM, TRUSTED. Where you came from shapes the first read. After that, what you do on a sortie and what you say in the bay moves it, one person at a time. A crew that trusts you covers you.',
      },
      {
        heading: 'Off-Duty Choices',
        body: 'DOC, MED-BAY NOTES — Somebody offers you a smoke by the grate or a drink in the doorway, take it or turn it down. Either answer says something to the person offering. Some of it carries into your next sortie, for better or worse. It does not change who you are on paper.',
      },
      {
        heading: 'Broker Note (2%)',
        body: 'WEST BROKERAGE LEDGER, MARGIN NOTE — Bay 2 carries your note. I take two percent of what you still owe, rounded up to the nearest 10 CR, on each settled sortie or side contract. Crew scenes and abandoned contracts are not charged. It is the friendliest rate in the Sinks, and it still bleeds you if you let the debt sit. Pay it down when you can.',
      },
    ],
  },
  {
    id: 'crew_west',
    title: 'GUNTHER WEST',
    category: 'PILOTS & CREW',
    keywords: ['gunther', 'west', 'broker', 'bay 2', 'shop', 'ledger'],
    summary: 'Broker and quartermaster who runs Bay 2 out of the Sinks. He counts every bolt, and he stays with his crew when the ink turns red.',
    defaultUnlocked: true,
    sections: [
      {
        heading: 'Role',
        body: 'WEST BROKERAGE LEDGER, INSIDE COVER — West finds the Ironway work, stocks salvaged parts at the Bay 2 counter, and keeps the credit and debt lines for every sortie. Before you sign, ask what the job pays, what the refill will cost, and what you still owe. He will tell you straight.',
      },
    ],
  },
  {
    id: 'crew_rossi',
    title: 'SGT. JOHN ROSSI (ROSSI-02)',
    category: 'PILOTS & CREW',
    keywords: ['rossi', 'rossi-02', 'assault', 'pdat', 'squad lead', 'nco'],
    summary: 'Former regular-army NCO in a weathered Assault-class rig with two PDAT turrets. Steady, dry, and careful about spacing.',
    defaultUnlocked: true,
    sections: [
      {
        heading: 'Combat Doctrine',
        body: 'ROSSI-02 RANGE CARD — Short ground dashes save heat better than long burns. My two PDAT turrets screen drones diving on the squad. Stay in my spacing and keep my turrets\' view of the approach clear. If I tell you to hold, the ground is telling me something.',
      },
    ],
  },
  {
    id: 'crew_teague',
    title: 'TEAGUE "TIG" (TIG-09)',
    category: 'PILOTS & CREW',
    keywords: ['teague', 'tig', 'tig-09', 'scout', 'reverse-joint', 'flank'],
    summary: 'Fast, sharp-tongued Scout-class driver who burns thrusters hard to open angles and skip-hops rusted gaps in the track.',
    defaultUnlocked: true,
    sections: [
      {
        heading: 'Combat Doctrine',
        body: 'BAY 2 CREW BOARD, PENCIL NOTE — Tig is a close-range flanker. She is fast, and she takes risks. Do not ask her to sit on a firing line; give her a flank and cover her way out. Once she sees you hold your footing in live fire, she will cover yours.',
      },
    ],
  },
  {
    id: 'crew_priya',
    title: 'PRIYA NAIR (STATIC-4)',
    category: 'PILOTS & CREW',
    keywords: ['priya', 'nair', 'static-4', 'ew', 'comms', 'non-combat', 'signal'],
    summary: 'Bay 2 EW and comms specialist. Strictly non-combat. She hears drone launches before you see them, as long as her signal holds.',
    defaultUnlocked: true,
    sections: [
      {
        heading: 'Support Role',
        body: 'STATIC-4 SIGNAL LOG — I stay at Bay 2 and read the acoustic and control-signal waterfalls over the viaduct band. I cannot jam a fiber tether. I can call a drone launch early while the signal holds strong. If I tell you the signal is WEAK, do not wait for my warning. Watch the windows and culverts yourself.',
      },
    ],
  },
  {
    id: 'crew_doc',
    title: 'DOC (BAY MEDIC)',
    category: 'PILOTS & CREW',
    keywords: ['doc', 'medic', 'bay 2', 'non-combat', 'fame', 'army'],
    summary: 'Former army medic, never far from a rolled cigarette. Strictly non-combat.',
    defaultUnlocked: true,
    sections: [
      {
        heading: 'Bay 2 Role',
        body: "DOC, MED-BAY NOTES — I check you over after heavy hits and after a shear-pod eject. Come see me even if you feel fine. The harness puts more shock through bone than the rig shows on its gauges. Steel patches faster than a spine, and it doesn't complain about the smoke.",
      },
    ],
  },
  {
    id: 'crew_droz',
    title: 'PIOTR DROZ (ANVIL-4)',
    category: 'PILOTS & CREW',
    keywords: ['droz', 'piotr', 'anvil-4', 'heavy', 'demolitions'],
    summary: 'Heavy-class driver and former demolitions engineer. He counts shells and reads bridge load limits before he steps.',
    defaultUnlocked: false,
    unlockFlags: ['recruited_droz'],
    sections: [
      {
        heading: 'Combat Doctrine',
        body: 'BAY 2 CREW BOARD, PENCIL NOTE — Droz takes at most one short dash per exchange. He braces hard, reads failing concrete, and holds the heaviest footing. Let him pick where he stands, and do not rush a Heavy-class rig onto a cracked span.',
      },
    ],
  },
  {
    id: 'crew_sato',
    title: 'SATO (NEEDLE-3)',
    category: 'PILOTS & CREW',
    keywords: ['sato', 'needle-3', 'scout', 'marksman', 'he', 'him'],
    summary: 'Scout-class marksman who cuts his thrusters to stay quiet and waits for a muzzle flash before he shoots.',
    defaultUnlocked: false,
    unlockFlags: ['recruited_sato'],
    sections: [
      {
        heading: 'Combat Doctrine',
        body: 'BAY 2 CREW BOARD, PENCIL NOTE — Sato works long range and is careful with his own skin. He skip-hops only to reach a clean firing angle, and he meters every sabot dart. Do not call him out of cover for a noisy rush. Give him a quiet lane and let him wait for the flash.',
      },
    ],
  },
  {
    id: 'crew_bram',
    title: 'BRAM (IRON-6)',
    category: 'PILOTS & CREW',
    keywords: ['bram', 'iron-6', 'assault', 'escort', 'shield'],
    summary: 'Assault-class escort carrying slab plating. He steps into incoming fire to screen squadmates and cover a retreat.',
    defaultUnlocked: false,
    unlockFlags: ['recruited_bram'],
    sections: [
      {
        heading: 'Combat Doctrine',
        body: 'BAY 2 CREW BOARD, PENCIL NOTE — Bram uses short dashes to put his shield between live rounds and a damaged teammate. If your rig is hurt, get behind him. His dashes are for covering you, not for chasing.',
      },
    ],
  },
  {
    id: 'crew_okafor',
    title: 'RUTH OKAFOR',
    category: 'PILOTS & CREW',
    keywords: ['ruth', 'okafor', 'rimline', 'union', 'organizer', 'sinks', 'rail'],
    summary: 'Rimline rail-union organizer who still believes the Sinks can be saved.',
    defaultUnlocked: false,
    unlockFlags: ['okafor_met'],
    sections: [
      {
        heading: 'Profile',
        body: 'RIMLINE UNION NOTICE BOARD — Okafor runs the Rimline freight-line bargaining committees off-base. She knows rail contracts, she is stubborn about keeping union crews alive, and corporate debt paper does not impress her. If a job touches Rimline crews, hear her out before you sign.',
      },
    ],
  },
  {
    id: 'rival_rourke',
    title: 'KAEL ROURKE (ASHHOUND)',
    category: 'PILOTS & CREW',
    keywords: ['rourke', 'kael', 'ashhound', 'bay 9', 'redline', 'railgun', 'tungsten', 'rival'],
    summary: 'Redline Brokerage contractor in ASHHOUND, a tuned medium Assault-class rig out of Bay 9. A Pilot for ten years.',
    defaultUnlocked: false,
    unlockFlags: ['op1a_fired_at_rourke', 'op1a_held_line', 'op1a_held_cover'],
    unlockContracts: ['OP_1A'],
    sections: [
      {
        heading: 'Weapon & Brokerage',
        body: "ROSSI-02, THREAT CARD (BAY 2 WAR ROOM WALL) — Kael Rourke, ASHHOUND. Carries a railgun that fires sabot-launched tungsten darts. From the receiving end you see a muzzle flash, then the impact. It is not a beam. He answers to Redline Brokerage (Bay 9). He aims for head optics and knee joints, so keep both out of his line and use hard cover. He cuts his transponder and leaves when the fight stops being worth his repair bill, or when the job isn't in his contract. Do not chase him into a shot he has already lined up.",
      },
    ],
  },

  // FACTIONS & WORLD
  {
    id: 'factions_sinks',
    title: 'FACTIONS, BROKERAGES & THE SINKS',
    category: 'FACTIONS & WORLD',
    keywords: ['helios', 'k-trust', 'ironway', 'west brokerage', 'redline', 'bay 2', 'bay 9', 'burners', 'pilot', 'sinks', 'fracture'],
    summary: 'Who owns what in the Sinks, who pays the brokerages, and what the words Burner and Pilot mean down here.',
    defaultUnlocked: true,
    sections: [
      {
        heading: 'Major Corporations',
        body: 'K-TRUST LEASE NOTICE, REVERSE — Helios Geothermal controls power cores, optics and PDAT contracts. K-Trust holds repo lots, chassis leases and rail permits, and it collects. Ironway Freight runs the ore spans and pays brokerage crews to keep them clear. Know who is paying for a job before you take it.',
      },
      {
        heading: 'West (Bay 2) vs Redline (Bay 9)',
        body: 'WEST BROKERAGE LEDGER, MARGIN NOTE — West Brokerage keeps a tight, loyal bay in the lower yards and turns down the dirtiest cleanup work. Redline Brokerage runs harder contracts and rival rigs out of Bay 9, and it sizes up weaker crews on the spans you share. Expect them to test you.',
      },
      {
        heading: 'Burners vs Pilot',
        body: 'BAY 2 CREW BOARD, PENCIL NOTE — Every new or unlicensed driver is a Burner: cheap, replaceable, and expected to cook out before the debt clears. Pilot is an earned title. You get it by surviving sorties, paying down debts and bringing the rig home.',
      },
      {
        heading: 'The Sinks & The Fracture',
        body: 'HELIOS SAFETY PLACARD, SECTOR 06 GATE — The Sinks are soot-soaked industrial canyons and raised rail spans under freezing sleet. Spans over the flooded cuts are posted for load: check the stencil before you step out, and if your rig weighs more than the number, go around. Standing water hides sinkholes and live rail; test it with a foot, never a full stride. Sulfur fog corrodes optics and intake seals within the hour, so wipe and vent on the way out. Past the Sinks lies The Fracture, where the ground itself moves. Heavy-class rigs tread slow there or not at all. Helios accepts no liability for rigs, pilots or crews beyond this marker.',
      },
    ],
  },

  // FACTIONS & RIVALS
  {
    id: 'rivet8_independents',
    title: 'RIVET-8 & INDEPENDENT STABLES',
    category: 'FACTIONS & RIVALS',
    keywords: ['rivet-8', 'jules mercer', 'mercer', 'independent', 'stables', 'scrapyard', 'op-1b', 'subcontract'],
    summary: 'Single-rig operators who work corporate freight subcontracts outside Bay 2 and Bay 9.',
    defaultUnlocked: false,
    unlockFlags: ['1b_spared_rivet', '1b_executed_rivet'],
    unlockContracts: ['act1_b_scrapyard'],
    sections: [
      {
        heading: 'Independent Stables',
        body: 'SALVAGE AUCTION LISTING, SINKS YARD — Not every rig in the Sinks wears West or Redline ink. Independent stables run lean one-rig garages, patch salvaged plate, and take cheap freight pickets to keep the rent paid on a dry gantry. They fight for the contract, not for a flag.',
      },
      {
        heading: 'Jules Mercer (RIVET-8)',
        body: 'SALVAGE AUCTION LISTING, SINKS YARD — Mercer drives RIVET-8, a scratched medium frame with an older belt-fed autocannon and heavy welded hip guards. He works K-Trust freight subcontracts to survive. The hip guards soak up rounds, so do not waste ammo on them. Work an angle on the joints or make him turn.',
      },
    ],
  },

  // OPERATIONS
  {
    id: 'op_1a_codex',
    title: 'OP-1A // VIADUCT CLEARANCE',
    category: 'OPERATIONS',
    keywords: ['op-1a', 'viaduct', 'ironway', 'switchhouse', 'ore crawler'],
    summary: 'Ironway contract to clear the west viaduct ore span before the 18:00 ore railer.',
    defaultUnlocked: true,
    sections: [
      {
        heading: 'Scope',
        body: 'IRONWAY WORK ORDER, POSTED BAY 2 — Payout: 18,000 CR on completion. Reported threats: tethered fiber-optic drones launched from the brick switchhouse, and an armed Burner crew dug in on a stalled ore crawler. The drones dive and explode; they do not shoot. Watch your heat on the span, and keep the clock on the railer in mind.',
      },
    ],
  },
];

export function isCodexEntryUnlocked(
  entry: FullCodexEntry,
  storyFlags: Record<string, boolean>,
  completedContractIds: string[]
): boolean {
  if (entry.defaultUnlocked) return true;
  if (entry.unlockFlags?.some((flag) => Boolean(storyFlags[flag]))) return true;
  if (entry.unlockContracts?.some((cid) => completedContractIds.includes(cid))) return true;
  return false;
}
