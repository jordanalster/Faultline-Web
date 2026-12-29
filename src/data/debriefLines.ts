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
  byFlag: {
    '1b_executed_rivet':
      'Four grand on the salvage slip and a dead independent in the yard. Bay 2 takes the coin, nobody frames it.',
    '1b_spared_rivet':
      'Letting an independent pilot crawl out of his hull costs us salvage steel. Keeps our name quieter on the freight bands, though.',
    '1b_siphoned_manifest':
      "Priya pulled something off K-Trust's manifest before we left. I don't want to read it until the freight check clears.",
    '1a_turned_in_kid':
      "Rail guards stamped the kid's receipt and credited the yard. Easy paper. Doesn't make the bay warmer.",
    '1a_spared_kid':
      'You let that kid walk off the viaduct. Soft math on a short ledger—just hope he remembers who held the trigger.',
  },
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
      '1b_executed_rivet':
        'Jules Mercer was done fighting once his hatch blew. Putting rounds into a dead seat is not how I run a line.',
      '1b_spared_rivet':
        'Mercer gave us clean surrender. Walking away without burning extra brass was the right call.',
      '1b_siphoned_manifest':
        "Let Priya sit on whatever came off that freight terminal. Don't haul extra trouble across our span.",
      '1a_turned_in_kid':
        'Handing a panicked Burner to rail security closed the ticket. Just keep your eye on the line ahead.',
      '1a_spared_kid':
        'That kid had no business near live ordnance. Leaving him breathing beats dragging his hull back to Bay 2.',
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
      '1b_executed_rivet':
        "Mercer was already out of the fight. I didn't sign on to finish downed pilots in their harnesses.",
      '1b_spared_rivet':
        'Good call leaving Mercer his ribs. Word travels fast through the independent bays—maybe too fast, or maybe it saves us a shot someday.',
      '1b_siphoned_manifest':
        'Priya practically hummed when that manifest hit the rack. Whatever K-Trust moved through Sector 04B, we have receipts now.',
      '1a_turned_in_kid':
        'Handing that kid to Ironway security? Cold play. Keep your distance if you want to brag about it.',
      '1a_spared_kid':
        "Leaving that kid his rig took nerve when Redline was watching. Didn't think you had the stomach for mercy.",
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
