import type { SortieScript } from '../../types/story';

export const GANTRY_SCENE_01: SortieScript = {
  contractId: 'act1_scene_gantry_01',
  code: 'BAY 2',
  title: 'COLD GREASE & FIRST BET',
  location: 'BAY 2 GANTRY · NIGHT SHIFT',
  kind: 'CREW_SCENE',
  requiresCompleted: ['OP_1A'],
  skipWarRoomDebrief: true,
  payoutCredits: 0,
  order: 2,
  enemyMix: [],
  briefingSummary:
    'Downtime under the sodium lamps after the viaduct clearance. Tig settles an old wager, and Doc brings a tin mug out to the gantry.',
  beats: [
    // Beat 1 — Tig's 50-CR Bet
    {
      id: 'gantry01_b0_bet',
      index: 0,
      phase: 'POST_SORTIE',
      location: 'BAY 2 GANTRY',
      title: 'Fifty on the Radiator',
      imageSrc: '/assets/aistudio/scene-gantry-downtime_a0e1d1e2.webp',
      fallbackImageSrc: '/assets/aistudio/hangar-bay_b7e123bf.webp',
      imageAlt: 'Quiet night shift under amber gantry lamps in Bay 2 hangar',
      imageOrientation: 'landscape',
      imageBadge: 'BAY 2 SCENE',
      narration: [
        "Welding arcs die out one by one along the catwalk until Bay 2 settles into flat sodium amber. Cold rain ticks steadily across the corrugated iron roof, and the smell of hot axle grease and wet concrete lingers around your cooling chassis.",
        "Tig swings off your rig's maintenance ladder, boots ringing once on the steel grate as she wipes black oil onto her coveralls. Between two scarred fingers, she holds out a crumpled fifty-credit chit.",
      ],
      dialogue: [
        {
          speaker: 'TIG',
          name: 'Teague "Tig"',
          callsign: 'TIG-09',
          text: "Bet Rossi fifty you'd cook your radiator before the switchhouse. Your cut.",
        },
      ],
      choices: [
        {
          id: 'g01_pocket_bet',
          actionTag: 'BRIEFING',
          label: 'Pocket 50 CR',
          subtext: 'Take the crumpled chit—every credit counts against the ledger.',
          risky: false,
          tactic: 'dialogue',
          bonusCredits: 50,
          setFlags: ['scene_teague_bet_collected'],
          resolutionSpeaker: 'TIG',
          resolutionLines: {
            CRIT: 'Paid.',
            SUCCESS: 'Paid.',
            PARTIAL: 'Paid.',
            FAIL: 'Paid.',
          },
          nonRiskyResolutionLine:
            "Tig flicks the damp chit into your palm and wipes her thumb on her seam. “Smart. Buy yourself real soap before Gunther taxes it.”",
          nextBeatId: 'gantry01_b1_doc_mug',
        },
        {
          id: 'g01_waive_bet',
          actionTag: 'DISCIPLINE',
          label: 'Wave it off—"Spend it on thruster seals."',
          subtext: 'Leave the chit with Tig for Bay 2 upkeep.',
          risky: false,
          tactic: 'dialogue',
          setFlags: ['scene_teague_bet_waived'],
          respectDelta: { tig: 1 },
          resolutionSpeaker: 'TIG',
          resolutionLines: {
            CRIT: 'Waived.',
            SUCCESS: 'Waived.',
            PARTIAL: 'Waived.',
            FAIL: 'Waived.',
          },
          nonRiskyResolutionLine:
            "Tig holds still for a beat, then tucks the chit into her breast pocket with a crooked nod. “Alright. Keep it in mind next time you need a flank.”",
          nextBeatId: 'gantry01_b1_doc_mug',
        },
        {
          id: 'g01_next_bet',
          actionTag: 'CHALLENGE',
          label: '"Tell Rossi I want in on the next bet."',
          subtext: 'Pure banter before heading over to the crate.',
          risky: false,
          tactic: 'dialogue',
          resolutionSpeaker: 'TIG',
          resolutionLines: {
            CRIT: 'Banter.',
            SUCCESS: 'Banter.',
            PARTIAL: 'Banter.',
            FAIL: 'Banter.',
          },
          nonRiskyResolutionLine:
            "Tig laughs once into her sleeve, short and dry. “He'll take your money faster than Ironway will. Bring better odds next time.”",
          nextBeatId: 'gantry01_b1_doc_mug',
        },
      ],
    },

    // Beat 2 — Doc & Motivation
    {
      id: 'gantry01_b1_doc_mug',
      index: 1,
      phase: 'POST_SORTIE',
      location: 'BAY 2 GANTRY · CRATE LINE',
      title: 'Why You Signed',
      imageSrc: '/assets/aistudio/scene-gantry-downtime_a0e1d1e2.webp',
      fallbackImageSrc: '/assets/aistudio/hangar-bay_b7e123bf.webp',
      imageAlt: 'Doc standing near oil drums with a dented tin mug in Bay 2',
      imageOrientation: 'landscape',
      imageBadge: 'BAY 2 SCENE',
      narration: [
        "Doc ambles down the oil-stained walkway with a dented tin mug hooked in his fingers, trailing a faint smell of antiseptic and harsh rolled tobacco. Up on the high catwalk, Rossi mutters something dry about open liquor near live hydraulics and keeps walking into the dark.",
        "Doc lowers himself onto the ammo crate beside you with a soft grunt in his knees. Under the sodium lamp, the gray shadows under his eyes look older than the bay.",
      ],
      dialogue: [
        {
          speaker: 'DOC',
          name: 'Doc',
          callsign: 'BAY MEDIC',
          text: 'Quiet night. What actually put your name on West’s ledger?',
          motivationText: {
            mot_sinks_ledger:
              "Quiet night. Heard you came to zero out someone's ledger down here. That kind of paper cuts deep—what made you sign West's line?",
            mot_missing_survey:
              "Quiet night. Looking for a survey crew nobody wants to talk about anymore, huh? What put your name on West's ledger?",
            mot_rim_permit:
              "Quiet night. Chasing a clean Rim permit out of the Sinks? Tell me what made you sign West's ledger instead of walking off.",
            mot_name_to_clear:
              "Quiet night. Everybody brings a stained file down here sooner or later. What made you sign West's line to clear yours?",
            mot_payback:
              "Quiet night. Saw that look on the ramp—you're waiting on somebody specific. What put your name on West's ledger?",
            mot_nothing_left:
              "Quiet night. Most honest people down here just ran out of dry floor upstairs. What made you sign West's ledger?",
          },
        },
      ],
      choices: [
        {
          id: 'g01_honest_motivation',
          actionTag: 'COMMS',
          label: 'Give him the honest answer',
          subtext: 'Say plainly what brought you into Bay 2.',
          risky: false,
          tactic: 'dialogue',
          setFlags: ['gantry01_voiced_motivation'],
          resolutionSpeaker: 'DOC',
          resolutionLines: {
            CRIT: 'Heard.',
            SUCCESS: 'Heard.',
            PARTIAL: 'Heard.',
            FAIL: 'Heard.',
          },
          nonRiskyResolutionLine:
            "Doc listens without cutting in, eyes fixed on the dark seam between two concrete slabs. “Fair reason. Better than pretending you like the noise.”",
          nextBeatId: 'gantry01_b2_drink_choice',
        },
        {
          id: 'g01_plain_frame',
          actionTag: 'DISCIPLINE',
          label: '"Needed a frame. West had one."',
          subtext: 'Keep your history folded up for now.',
          risky: false,
          tactic: 'dialogue',
          resolutionSpeaker: 'DOC',
          resolutionLines: {
            CRIT: 'Kept quiet.',
            SUCCESS: 'Kept quiet.',
            PARTIAL: 'Kept quiet.',
            FAIL: 'Kept quiet.',
          },
          nonRiskyResolutionLine:
            "Doc gives a single tired shrug, completely unfazed. “Short story works too. Half this bay sleeps better keeping the long version locked up.”",
          nextBeatId: 'gantry01_b2_drink_choice',
        },
      ],
    },

    // Beat 3 — Doc's Tin Mug & F.A.M.E.
    {
      id: 'gantry01_b2_drink_choice',
      index: 2,
      phase: 'POST_SORTIE',
      location: 'BAY 2 GANTRY · DRAIN GRATE',
      title: 'Two Fingers of Rye',
      imageSrc: '/assets/aistudio/scene-gantry-downtime_a0e1d1e2.webp',
      fallbackImageSrc: '/assets/aistudio/hangar-bay_b7e123bf.webp',
      imageAlt: 'Dim amber lights reflecting off wet concrete by the Bay 2 drainage grate',
      imageOrientation: 'landscape',
      imageBadge: 'BAY 2 SCENE',
      narration: [
        "Doc slides the dented tin mug along the crate lid toward your hand. Even over the cold grease and wet iron, it gives off a sharp bite of rim-line rye and bitter orange peel.",
        "He doesn't push. He just waits, the cigarette burning down between two fingers.",
      ],
      dialogue: [
        {
          speaker: 'DOC',
          name: 'Doc',
          callsign: 'BAY MEDIC',
          text: 'Two fingers of rim-line rye. Takes the iron taste out.',
        },
      ],
      choices: [
        {
          id: 'g01_take_pull',
          actionTag: 'COMMS',
          label: 'Take a pull',
          subtext: 'Warm burn tonight; optics may feel sharper than usual next sortie.',
          risky: false,
          tactic: 'dialogue',
          viceAction: 'drink',
          setFlags: ['gantry01_drank_with_doc'],
          resolutionSpeaker: 'DOC',
          resolutionLines: {
            CRIT: 'Drink.',
            SUCCESS: 'Drink.',
            PARTIAL: 'Drink.',
            FAIL: 'Drink.',
          },
          nonRiskyResolutionLine:
            "It goes down hot and rough, scraping the oil smoke out of your throat while your ribs loosen a fraction. Doc takes the mug back with a slow nod. “Take it easy on the ramp tomorrow.”",
          nextBeatId: 'gantry01_b3_lights_down',
        },
        {
          id: 'g01_pass_drink',
          actionTag: 'DISCIPLINE',
          label: 'Pass—"Not before a shift."',
          subtext: 'Keep your head clear for the next board.',
          risky: false,
          tactic: 'dialogue',
          setFlags: ['gantry01_passed_drink'],
          resolutionSpeaker: 'DOC',
          resolutionLines: {
            CRIT: 'Passed.',
            SUCCESS: 'Passed.',
            PARTIAL: 'Passed.',
            FAIL: 'Passed.',
          },
          nonRiskyResolutionLine:
            "Doc tips the mug back himself and wipes his mouth on his cuff. “Rossi's rubbing off on you. Probably keeps you alive longer.”",
          nextBeatId: 'gantry01_b3_lights_down',
        },
        {
          id: 'g01_ask_fame',
          actionTag: 'OBSERVE',
          label: 'Ask about the F.A.M.E. neck tattoo',
          subtext: 'Pass on the rye and ask about the faded ink on his neck.',
          risky: false,
          tactic: 'dialogue',
          resolutionSpeaker: 'DOC',
          resolutionLines: {
            CRIT: 'Asked.',
            SUCCESS: 'Asked.',
            PARTIAL: 'Asked.',
            FAIL: 'Asked.',
          },
          nonRiskyResolutionLine:
            "Doc touches two fingers to the side of his neck. “Fuck All My Enemies. Kept me upright in two bad winters.”",
          nextBeatId: 'gantry01_b3_lights_down',
        },
      ],
    },

    // Beat 4 — Lights Down
    {
      id: 'gantry01_b3_lights_down',
      index: 3,
      phase: 'POST_SORTIE',
      location: 'BAY 2 HANGAR · NIGHT AMBER',
      title: 'Lights Down',
      imageSrc: '/assets/aistudio/scene-gantry-downtime_a0e1d1e2.webp',
      fallbackImageSrc: '/assets/aistudio/hangar-bay_b7e123bf.webp',
      imageAlt: 'Night amber lights settling across the sleeping Bay 2 gantry',
      imageOrientation: 'landscape',
      imageBadge: 'BAY 2 SCENE',
      narration: [
        "One by one, the overhead gantry lamps click down to dim night amber, stretching your rig's shadow across the pitted floor. Rain keeps its steady, patient drum on the sheet iron overhead.",
        "Doc stands, tucks the empty mug under his arm, and disappears behind the stained med-bay curtain without another word. Bay 2 settles into cooling manifold ticks, damp air, and quiet until morning.",
      ],
      dialogue: [],
      choices: [
        {
          id: 'g01_turn_in',
          actionTag: 'DISCIPLINE',
          label: 'Head back to the rack',
          subtext: 'Return to Bay 2 Hangar.',
          risky: false,
          tactic: 'dialogue',
          resolutionSpeaker: 'SYSTEM',
          resolutionLines: {
            CRIT: 'Night.',
            SUCCESS: 'Night.',
            PARTIAL: 'Night.',
            FAIL: 'Night.',
          },
          nonRiskyResolutionLine:
            "The night-amber tubes hum low over cold grease, wet concrete, and sleeping iron.",
          nextBeatId: null,
          finishesSortie: true,
          victoryOnFinish: true,
        },
      ],
    },
  ],
};
