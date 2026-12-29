import type { ClosingReplyOption, CombatPilotId, DebriefOutcome } from '../types/debrief';

export const CLOSING_REPLIES: ClosingReplyOption[] = [
  {
    id: 'CREW_FIRST',
    label: 'CREW FIRST',
    playerLine: "The crew came back. That's the only count I trust.",
    speaker: 'ROSSI',
    speakerName: 'Sgt. John Rossi',
    speakerCallsign: 'ROSSI-02',
    replyText: 'Noted. Get some sleep.',
    flag: 'wr_crew_first',
  },
  {
    id: 'PRAGMATIC',
    label: 'PRAGMATIC',
    playerLine: "Keep Ironway paying. The ledger doesn't care how it looked.",
    speaker: 'GUNTHER_WEST',
    speakerName: 'Gunther West',
    speakerCallsign: 'BROKER · BAY 2',
    replyText: "That's the first sensible thing said at this table tonight.",
    flag: 'wr_pragmatic',
  },
  {
    id: 'QUIET',
    label: 'QUIET',
    playerLine: 'Say nothing and let the others finish.',
    speaker: 'GUNTHER_WEST',
    speakerName: 'Gunther West',
    speakerCallsign: 'BROKER · BAY 2',
    replyText: "Fine. We'll talk when you've eaten.",
    flag: 'wr_quiet',
  },
];

export const GUNTHER_SUMMARY_LINES = [
  'Ammo and plate. Both cost more than they used to.',
  'Ironway pays on weight cleared, not paint left intact.',
  'Put the brass down and sign the sheet. Bay 2 opens at six.',
];

interface VariantSet {
  victory: string[];
  retreatOrEject: string[];
  kia: string[];
  byFlag?: Record<string, string>;
}

export const WEST_DEBRIEF_LINES: VariantSet = {
  victory: [
    "Ironway's clerk signed before the sleet stopped. Sit down. Let's see what it cost.",
    'Span is clear and the ore consist has its window. That buys us a quiet week if the invoice behaves.',
    'You brought the frame back upright and the ticket closed. Pour coffee before we read the red ink.',
  ],
  retreatOrEject: [
    "You're back. That's the part that matters. The invoice is the part that hurts.",
    'Ironway marked the span incomplete and left the bill with me. Sit down anyway.',
    'Walking out in one piece beats dying on a girder. We will eat the cost tonight and re-rig tomorrow.',
  ],
  kia: [
    'Frame stayed on the deck. Ironway sealed the span and pulled the ledger under Bay 2 bond.',
    'No pulse on the shear pod. We close the logbook and square the yard crew what we can.',
  ],
};

export const PILOT_DEBRIEF_LINES: Record<CombatPilotId, VariantSet> = {
  rossi: {
    victory: [
      "Spacing held. Next time we don't let the switchhouse see us first.",
      'Deck is open and nobody lost a limb. Tighter discipline on the approach and we burn less brass.',
      'Good work holding point in that wind. Rest your wrists before the morning check.',
    ],
    retreatOrEject: [
      "We called the pullout clean enough to walk away. Next run we pick the angle before moving.",
      'Bad deck, worse sightlines. Taking the hit and getting back beats stalling on the ties.',
      'Keep your chin up. Every pilot takes a tow home before their joints learn the Sinks.',
    ],
    kia: [
      'Signal cut before I could pull his frame off the rail. Nothing else to add.',
    ],
    byFlag: {
      op1a_held_line:
        "You didn't flinch when Redline tested the deck. That buys us breathing room next time.",
      op1a_fired_at_rourke:
        'You answered Rourke straight on. Expect him to push harder when the fog lifts.',
    },
  },
  teague: {
    victory: [
      'Burners ran sloppy and still got rolled. Could have taken them faster without the sleet.',
      'We kept the span. My thrusters smell like burnt copper, though.',
      'Clean enough for Ironway money. Next job I want point on the flank.',
    ],
    retreatOrEject: [
      'Hate leaving scrap on the track. At least West still has all three rigs to bitch about.',
      'Tough break out there. Those fiber drones were packed tighter than Priya called.',
    ],
    kia: [
      'Empty bay rack looks worse than the sleet. Pass the bottle.',
    ],
    byFlag: {
      op1a_fired_at_rourke:
        "You shot at him. He'll remember the angle you used.",
      op1a_held_cover:
        'Smart cutting the transponder. Made Rourke stare at fog like an idiot.',
    },
  },
  droz: {
    victory: [
      'Footing held and the charges stayed dry. Solid shift for bad concrete.',
      'Load count worked out within two shells. That keeps the hull off the crane.',
    ],
    retreatOrEject: [
      'Structure gave before the fight did. Better to lose a ticket than eat a girder.',
      'Tow crew earns their pay tonight. Next span we brace earlier.',
    ],
    kia: [
      'We lost a good driver on bad footing. Leave the harness on the rack.',
    ],
  },
  sato: {
    victory: [
      'Clean angles, low heat, minimal waste. He kept the lane clear.',
      'Sightlines worked out. I would rather not repeat that crosswind.',
    ],
    retreatOrEject: [
      'Bad firing box from the start. Pulling back saved the barrel and the crew.',
      'No sense trading steel in blind sleet. We try again with better glass.',
    ],
    kia: [
      'Wind never lies about a bad angle. He deserved a quieter span.',
    ],
  },
  bram: {
    victory: [
      'Shield held and nobody stayed pinned. That is a good night in the Sinks.',
      'Everyone walked past the blast curtain on their own legs. I will take that.',
    ],
    retreatOrEject: [
      'Pullback was orderly. Plate dents hammer out easier than ribs.',
      'Got the slow frames off the rail. We regroup and answer Ironway tomorrow.',
    ],
    kia: [
      'Should have stepped wider on the pier. Nothing more to say.',
    ],
  },
};

export const DOC_DEBRIEF_LINES: string[] = [
  'Harness left a mark on your neck. Look at my finger. Good. Now sit still.',
  'Smell of cordite and ozone stays in your collar for days. Drink the water before you stand up.',
  'Two bruised ribs and a stiff knee from the shear shock. Stay off the gantry ladder tonight.',
];

export const PRIYA_DEBRIEF_LINES: string[] = [
  'Band went quiet four minutes after you cleared the pier. Nothing else on it.',
  'Logged three spool spikes from the brick switchhouse before the signal thinned. No jamming would have touched them.',
  'Traffic across the west yard fell flat once Redline backed off. Bay 2 audio log is archived.',
];
