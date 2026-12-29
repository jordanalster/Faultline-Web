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
    summary: 'Every walker is built around one sealed TORSO unit that houses the pilot cockpit and mounts the rest of the frame.',
    defaultUnlocked: true,
    sections: [
      {
        heading: 'TORSO (Main Body & Sealed Cockpit)',
        body: 'TORSO is the single main body slot and contains the sealed chest cockpit. It mounts head, arms, legs, and generator, and sets base armor, weight, eject capability, and pilot protection. There is no separate cockpit slot and no core slot.',
      },
      {
        heading: 'Other Loadout Slots',
        body: 'HEAD handles periscope and tracking optics. ARMS hold gun stabilizers and loaders. LEGS define stance and mobility. GENERATOR manages heat cap and cooling. THRUSTERS are ground-locked skid and hop packs. RIGHT_ARM and LEFT_ARM mount rifles, cannons, or pile spikes. SHOULDER L/R carry mortars, rocket pods, or heavy siege mounts. PDAT mounts fit 12.7mm point-defense turrets on Assault and Heavy frames.',
      },
    ],
  },
  {
    id: 'weight_and_load_limits',
    title: 'WEIGHT & LOAD LIMITS',
    category: 'RIGS & PARTS',
    keywords: ['weight', 'mass', 'limit', 'tons', 'overweight', 'scout', 'assault', 'heavy', 'speed', 'racks'],
    summary: 'Chassis tonnage names the frame class; load limit caps what iron you can bolt onto it cleanly.',
    defaultUnlocked: true,
    sections: [
      {
        heading: 'Frame Tonnage vs Load Limit',
        body: 'Gross weight is the bare frame plus everything bolted to it, so it changes with every part. Starter rigs run about 26T (Scout), 38T (Assault), 54T (braced Heavy) and 55T (quad Heavy). The load limit comes from the fitted legs; MASS counts the parts against it.',
      },
      {
        heading: 'Scout Lightweight Parts & Overweight Penalty',
        body: 'Scout rigs issue lightweight starter parts (17.0T total against the RJ-22 21.0T leg limit) to leave room for swaps and ammo racks. Extra ammo racks add tonnage. Each ton over the fitted leg load limit cuts movement speed by 4% and hurts dodge and flank rolls.',
      },
    ],
  },
  {
    id: 'leg_configurations',
    title: 'LEG CONFIGURATIONS',
    category: 'RIGS & PARTS',
    keywords: ['legs', 'reverse-joint', 'biped', 'quad', 'heavy', 'brace', 'stability'],
    summary: 'Stance determines how a thirty-to-fifty-ton walker moves across ice-slick rail beds and absorbs heavy recoil.',
    defaultUnlocked: true,
    sections: [
      {
        heading: 'Scout & Assault',
        body: 'Scouts run reverse-joint legs built for quick balance and short ground-clearing skip-hops. Assault frames run welded bipedal legs with balanced protection and firing steadiness.',
      },
      {
        heading: 'Heavy Biped vs Quad',
        body: 'Heavy frames can swap between braced biped striders (must plant and brace before firing heavy cannons cleanly) and a quad siege carriage (slower, heavier armor, higher stability, and fires big guns on the move with mild recoil).',
      },
    ],
  },
  {
    id: 'thrusters_ground_locked',
    title: 'GROUND-LOCKED THRUSTERS',
    category: 'RIGS & PARTS',
    keywords: ['thrusters', 'skip-hop', 'short dash', 'heat', 'soot', 'noise', 'wear', 'ground-locked'],
    summary: 'Walkers never fly or hover. Thrusters push thirty-to-fifty-ton rigs across horizontal ground only.',
    defaultUnlocked: true,
    sections: [
      {
        heading: 'Costs & Wear',
        body: 'Every thruster burn spikes radiator heat, kicks loud soot and exhaust across the deck, vibrates aim, and wears thruster seals. Below half seal condition, maneuver margins fall sharply.',
      },
      {
        heading: 'By Frame & Stealth',
        body: 'Scouts perform horizontal skip-hops over rail gaps and cover. Heavies manage at most one short ground dash to clear a line or shift cover. Killing thrusters lets a rig creep quietly beneath radar and heat checks.',
      },
    ],
  },
  {
    id: 'pdat_turrets',
    title: 'PDAT AUTO TURRETS',
    category: 'RIGS & PARTS',
    keywords: ['pdat', 'point defense', 'turret', '12.7mm', 'drone', 'rossi', 'intercept'],
    summary: 'Roof-mounted 12.7mm ballistic turrets engage diving drones automatically before impact.',
    defaultUnlocked: true,
    sections: [
      {
        heading: 'Mounts by Frame',
        body: 'Assault frames carry up to 2 PDAT mounts. Heavy frames carry 1. Scouts carry 0 mounts because of weight.',
      },
      {
        heading: 'Ballistic Cover',
        body: 'Each intercept burns 30 rounds and adds +3 heat. Rossi (ROSSI-02) carries 2 turrets on his Assault frame and may intercept incoming drones aimed at you with normal rolls on every beat.',
      },
    ],
  },
  {
    id: 'ammo_and_racks',
    title: 'AMMO, RACKS & REFILLS',
    category: 'RIGS & PARTS',
    keywords: ['ammo', 'racks', 'autoloader', 'belt', 'refill', 'price', 'dry', 'round', 'shell', 'rocket'],
    summary: 'All guns are belt-fed or autoloaded ballistic hardware. There are no mid-fight reloads and no field resupply.',
    defaultUnlocked: true,
    sections: [
      {
        heading: 'Round Counts & Extra Racks',
        body: 'Heavy cannons and howitzers cycle their autoloader for one beat after firing. Use - RACKS + in the Bay 2 Loadout tab to pack extra belts or shells at the cost of tonnage and dodge agility.',
      },
      {
        heading: 'Hangar Refill Rates',
        body: 'Remaining rounds persist through every sortie. Back in Bay 2, Gunther bills 3 CR per round, 60 CR per shell, and 90 CR per rocket. Unpaid balances roll onto your debt line.',
      },
    ],
  },

  // COMBAT
  {
    id: 'combat_telemetry_odds',
    title: 'COMBAT TELEMETRY & ODDS',
    category: 'COMBAT',
    keywords: ['stats', 'xp', 'leveling', 'odds', 'likely', 'risky', 'long shot', 'heat', 'redline', 'stability', 'stagger', 'armor', 'backup cam'],
    summary: 'How pilot ratings, cockpit heat, leg stability, and armor sections govern every sortie call.',
    defaultUnlocked: true,
    sections: [
      {
        heading: '1–20 Pilot Ratings & XP',
        body: 'Gunnery sharpens weapon fire. Reflexes governs stealth, evasion, and skip-hop timing. Thermal Discipline protects heat margins. Nerve steadies pressure and standoffs. XP costs escalate every four levels: 1 XP at level 3, 2 XP (4–7), 3 XP (8–11), 4 XP (12–15), and 5 XP (16–19). Sorties award at most 5 XP.',
      },
      {
        heading: 'Word-Tier Odds Only',
        body: 'Optics never print fake percentages in sleet. Risky calls display LIKELY, RISKY, or LONG SHOT paired with one short cause line.',
      },
      {
        heading: 'Heat Redline (75% / 90%)',
        body: 'Above 75% load, tracking degrades and shots strain radiators. Above 90%, firing or bursting brings heavy penalties until you cool off.',
      },
      {
        heading: 'Stability, Stagger & Armor Sections',
        body: 'Low stability ruins balance and triggers STAGGERED turns. Hits route across Head, Core, Left Arm, Right Arm, and Legs. Losing an arm knocks its gun offline. Head at zero forces backup monochrome optics. Core at zero ends the sortie.',
      },
      {
        heading: 'Ballistic Weapons Only',
        body: 'Every weapon fires solid metal: machine guns, autocannons, sabot carbines, cannons, howitzers, mortars, and rockets. Railguns launch sabot tungsten darts—never glowing bolts or energy beams.',
      },
    ],
  },
  {
    id: 'war_room_debrief',
    title: 'WAR ROOM & SETTLEMENT',
    category: 'COMBAT',
    keywords: ['war room', 'debrief', 'settlement', 'repairs', 'tow', 'debt', 'payout', 'xp'],
    summary: 'Every finished sortie ends around the steel drafting table in Bay 2 to count steel, brass, and blood.',
    defaultUnlocked: true,
    sections: [
      {
        heading: 'Settlement Ledger',
        body: 'Victory pays the contract total; retreat, eject, or loss pays 0 CR. Bay 2 repairs cost round(hullLostFraction * 9,500 CR), plus 12,000 CR Emergency Tow & Hull Rebuild if ejected. Hangar ammo refill charges per missing round, shell, or rocket. Unpaid balances roll into debt.',
      },
      {
        heading: 'Performance XP',
        body: 'Earned lines are shown plainly before returning to Bay 2: +2 Victory (+1 Survived, 0 KIA), +1 Contacts down, +1 Crew intact, +1 Clean hit or grit. Total is capped at 5 XP per sortie and awarded once.',
      },
    ],
  },
  {
    id: 'saves_and_stakes',
    title: 'SAVES & STAKES MODES',
    category: 'COMBAT',
    keywords: ['save', 'checkpoint', 'contractor', 'manual-eject', 'ironman', 'permadied', 'resume'],
    summary: 'Campaign rules define when Bay 2 writes a checkpoint to your log.',
    defaultUnlocked: true,
    sections: [
      {
        heading: 'Three Stakes Modes',
        body: 'Contractor saves at sortie start, every beat, War Room open, and hangar return. Manual-Eject saves at sortie start, one mid-sortie checkpoint, War Room open, and finish. Ironman saves every beat, War Room open, and immediately after your War Room closing reply—catastrophic hull loss is permanent.',
      },
    ],
  },

  // ENEMIES
  {
    id: 'enemy_tiers',
    title: 'ENEMY THREAT TIERS',
    category: 'ENEMIES',
    keywords: ['enemies', 'drones', 'fiber-optic', 'tethered', 'crawler', 'turret', 'bunker', 'corp mech', 'rival'],
    summary: 'From cheap glass-spooled FPV drones to rival pilots flying tuned steel out of Bay 9.',
    defaultUnlocked: true,
    sections: [
      {
        heading: 'Tethered Fiber-Optic Drones',
        body: 'Unlicensed crews fly kamikaze FPV drones trailing hair-thin glass spools. They dive and explode—they never shoot. Jamming cannot sever a fiber tether, so EW support reads WEAK when terrain blocks their waterfall signature.',
      },
      {
        heading: 'Conventional Armor, Turrets & Bunkers',
        body: 'Stalled ore crawlers welded with scrap plate, fixed gun nests, and manned concrete bunkers lock down bridge lanes and chew up careless walkers.',
      },
      {
        heading: 'Automated Corp Mechs & Rival Pilots',
        body: 'Corporate security rigs follow rigid scripts without panic. Piloted rival-stable mechs—like Bay 9 contractors—read spacing, test angles, and remember how you fought them.',
      },
    ],
  },

  // PILOTS & CREW
  {
    id: 'crew_standing',
    title: 'CREW & STANDING',
    category: 'PILOTS & CREW',
    keywords: ['crew', 'standing', 'attitude', 'cold', 'wary', 'steady', 'warm', 'trusted', 'talks', 'smoking', 'drinking', 'bay 2'],
    summary: 'How the Bay 2 crew reads you over time and why conversations in the bay matter.',
    defaultUnlocked: true,
    sections: [
      {
        heading: 'Attitude & Word Labels',
        body: 'Bay 2 grades trust in plain words: COLD, WARY, STEADY, WARM, and TRUSTED. Where you came from shapes first impressions, and your calls in the field and in bay conversations move how each person treats you.',
      },
      {
        heading: 'Off-Duty Choices',
        body: 'Small habits around the grate or the med-bay doorway—including smoking or drinking—are choices you can take or turn down. Some carry minor effects into your next sortie, without rewriting who you are on paper.',
      },
      {
        heading: 'Broker Note (2%)',
        body: "Bay 2 carries your note. Gunther takes two percent of what you still owe, each settled sortie. It's the friendliest rate in the Sinks, and it still bleeds you.",
      },
    ],
  },
  {
    id: 'crew_west',
    title: 'GUNTHER WEST',
    category: 'PILOTS & CREW',
    keywords: ['gunther', 'west', 'broker', 'bay 2', 'shop', 'ledger'],
    summary: 'Broker and quartermaster running Bay 2 out of the Sinks. Counts every bolt and stays loyal when ink turns red.',
    defaultUnlocked: true,
    sections: [
      {
        heading: 'Role',
        body: 'West secures Ironway contracts, stocks salvaged hardware at the Bay 2 counter, and tracks credit and debt lines across every sortie.',
      },
    ],
  },
  {
    id: 'crew_rossi',
    title: 'SGT. JOHN ROSSI (ROSSI-02)',
    category: 'PILOTS & CREW',
    keywords: ['rossi', 'rossi-02', 'assault', 'pdat', 'squad lead', 'nco'],
    summary: 'Former regular NCO flying a weathered Assault frame with dual PDAT turrets. Steady, dry, protective of spacing.',
    defaultUnlocked: true,
    sections: [
      {
        heading: 'Combat Doctrine',
        body: 'Uses short ground dashes to save heat rather than long burns. Uses ballistic PDAT bursts to screen diving drones aimed at the squad.',
      },
    ],
  },
  {
    id: 'crew_teague',
    title: 'TEAGUE "TIG" (TIG-09)',
    category: 'PILOTS & CREW',
    keywords: ['teague', 'tig', 'tig-09', 'scout', 'reverse-joint', 'flank'],
    summary: 'Fast, sharp-tongued Scout pilot who burns thrusters hard to open angles and skip-hops rusted track gaps.',
    defaultUnlocked: true,
    sections: [
      {
        heading: 'Combat Doctrine',
        body: 'Reckless close-range flanker, fiercely loyal to the crew once you prove you hold your footing in live fire.',
      },
    ],
  },
  {
    id: 'crew_priya',
    title: 'PRIYA NAIR (STATIC-4)',
    category: 'PILOTS & CREW',
    keywords: ['priya', 'nair', 'static-4', 'ew', 'comms', 'non-combat', 'signal'],
    summary: 'Base EW and acoustic comms specialist stationed at Bay 2. Strictly non-combat.',
    defaultUnlocked: true,
    sections: [
      {
        heading: 'Support Role',
        body: 'Reads acoustic and control-signal waterfalls over the viaduct band. Cannot jam fiber-optic tethers, but spots drone launches early when signal holds strong.',
      },
    ],
  },
  {
    id: 'crew_doc',
    title: 'DOC (BAY MEDIC)',
    category: 'PILOTS & CREW',
    keywords: ['doc', 'medic', 'bay 2', 'non-combat', 'fame', 'army'],
    summary: 'Former army medic with a faded F.A.M.E. neck tattoo and rolled tobacco smoke. Strictly non-combat.',
    defaultUnlocked: true,
    sections: [
      {
        heading: 'Bay 2 Role',
        body: 'Checks pilots after heavy hull hits or shear-pod ejections. Keeps the War Room honest about how much shock a frame harness puts through bone.',
      },
    ],
  },
  {
    id: 'crew_droz',
    title: 'PIOTR DROZ (ANVIL-4)',
    category: 'PILOTS & CREW',
    keywords: ['droz', 'piotr', 'anvil-4', 'heavy', 'demolitions'],
    summary: 'Heavy pilot and former demolitions engineer. Counts shells carefully and reads bridge load limits before stepping.',
    defaultUnlocked: false,
    unlockFlags: ['recruited_droz'],
    sections: [
      {
        heading: 'Combat Doctrine',
        body: 'Takes at most one short dash per exchange. Braces hard, reads failing concrete, and guards the heaviest footing.',
      },
    ],
  },
  {
    id: 'crew_sato',
    title: 'SATO (NEEDLE-3)',
    category: 'PILOTS & CREW',
    keywords: ['sato', 'needle-3', 'scout', 'marksman', 'he', 'him'],
    summary: 'Male Scout marksman (he/him) who kills his thrusters to stay quiet and waits for muzzle flashes before taking a shot.',
    defaultUnlocked: false,
    unlockFlags: ['recruited_sato'],
    sections: [
      {
        heading: 'Combat Doctrine',
        body: 'Long-range specialist careful with his own skin. He skip-hops only to reach a clean firing angle and meters every sabot dart.',
      },
    ],
  },
  {
    id: 'crew_bram',
    title: 'BRAM (IRON-6)',
    category: 'PILOTS & CREW',
    keywords: ['bram', 'iron-6', 'assault', 'escort', 'shield'],
    summary: 'Assault pilot and heavy escort carrying slab plating. Steps into incoming fire to screen squadmates and cover retreats.',
    defaultUnlocked: false,
    unlockFlags: ['recruited_bram'],
    sections: [
      {
        heading: 'Combat Doctrine',
        body: 'Uses short dashes to wedge his shield between live rounds and damaged teammates.',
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
        body: 'Runs Rimline freight-line bargaining committees off-base. Sharp on rail contracts, stubborn about keeping union crews alive, and unimpressed by corporate debt paper.',
      },
    ],
  },
  {
    id: 'rival_rourke',
    title: 'KAEL ROURKE (ASHHOUND)',
    category: 'PILOTS & CREW',
    keywords: ['rourke', 'kael', 'ashhound', 'bay 9', 'redline', 'railgun', 'tungsten', 'rival'],
    summary: 'Redline Brokerage contractor flying ASHHOUND, a tuned medium Assault chassis out of Bay 9.',
    defaultUnlocked: false,
    unlockFlags: ['op1a_fired_at_rourke', 'op1a_held_line', 'op1a_held_cover'],
    unlockContracts: ['OP_1A'],
    sections: [
      {
        heading: 'Weapon & Brokerage',
        body: 'Carries a sabot-launched tungsten-dart railgun that cracks deck plates with a sharp muzzle flash and thin hot streak—never an energy beam. Answers to Redline Brokerage (Bay 9).',
      },
    ],
  },

  // FACTIONS & WORLD
  {
    id: 'factions_sinks',
    title: 'FACTIONS, BROKERAGES & THE SINKS',
    category: 'FACTIONS & WORLD',
    keywords: ['helios', 'k-trust', 'ironway', 'west brokerage', 'redline', 'bay 2', 'bay 9', 'burners', 'pilot', 'sinks', 'fracture'],
    summary: 'Corporate owners, scrap brokerages, and the industrial gorge where ground walkers earn their keep.',
    defaultUnlocked: true,
    sections: [
      {
        heading: 'Major Corporations',
        body: 'Helios Geothermal controls power cores, optics, and PDAT contracts. K-Trust holds repo lots, chassis leases, and rail permits. Ironway Freight runs the ore spans and pays brokerage crews to keep spans clear.',
      },
      {
        heading: 'West (Bay 2) vs Redline (Bay 9)',
        body: 'West Brokerage keeps a tight, loyal bay in the lower yards. Redline Brokerage runs harder contracts and rival rigs out of Bay 9, sizing up weaker crews along shared spans.',
      },
      {
        heading: 'Burners vs Pilot',
        body: 'Freshly leased or unlicensed drivers are called Burners. Earning the plain title Pilot takes surviving sorties, paying debts, and bringing steel home.',
      },
      {
        heading: 'The Sinks & The Fracture',
        body: 'The Sinks are the soot-soaked industrial canyons and elevated rail spans beneath freezing sleet. Beyond them lies The Fracture—unstable ground where heavy rigs tread carefully.',
      },
    ],
  },

  // FACTIONS & RIVALS
  {
    id: 'rivet8_independents',
    title: 'RIVET-8 & INDEPENDENT STABLES',
    category: 'FACTIONS & RIVALS',
    keywords: ['rivet-8', 'jules mercer', 'mercer', 'independent', 'stables', 'scrapyard', 'op-1b', 'subcontract'],
    summary: 'Unaligned single-rig operators working corporate freight subcontracts outside Bay 2 and Bay 9.',
    defaultUnlocked: false,
    unlockFlags: ['1b_spared_rivet', '1b_executed_rivet'],
    unlockContracts: ['act1_b_scrapyard'],
    sections: [
      {
        heading: 'Independent Stables',
        body: 'Not every walker in the Sinks wears West or Redline ink. Independent stables run lean single-rig garages, patching salvaged plate and taking cheap freight pickets just to keep rent paid on a dry gantry.',
      },
      {
        heading: 'Jules Mercer (RIVET-8)',
        body: 'Mercer drives RIVET-8, a scratched medium frame armed with an older belt-fed autocannon and heavy welded hip guards. He works K-Trust freight subcontracts for survival, not ideology.',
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
        body: 'Payout: 18,000 CR on victory. Known threats include tethered fiber-optic drones launched from the brick switchhouse and burner salvagers welded onto a stalled ore crawler.',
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
