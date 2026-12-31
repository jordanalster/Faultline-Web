import type { ClosingReplyOption, CombatPilotId, DebriefOutcome } from '../types/debrief';

export const CLOSING_REPLIES: ClosingReplyOption[] = [
  {
    id: 'CREW_FIRST',
    label: 'CREW FIRST',
    playerLine: "Everybody walked back in. That's all I care about.",
    speaker: 'ROSSI',
    speakerName: 'John Ross',
    speakerCallsign: 'ROSS-02',
    replyText: 'Good. Go lie down.',
    flag: 'wr_crew_first',
  },
  {
    id: 'PRAGMATIC',
    label: 'PRAGMATIC',
    playerLine: "Long as the check clears, I don't care how ugly it got.",
    speaker: 'GUNTHER_WEST',
    speakerName: 'Gunther West',
    speakerCallsign: 'BROKER · BAY 2',
    replyText: 'Finally somebody at this table who can read a bill.',
    flag: 'wr_pragmatic',
  },
  {
    id: 'QUIET',
    label: 'QUIET',
    playerLine: 'Say nothing and let them talk.',
    speaker: 'GUNTHER_WEST',
    speakerName: 'Gunther West',
    speakerCallsign: 'BROKER · BAY 2',
    replyText: 'Alright. Eat something before you pass out.',
    flag: 'wr_quiet',
  },
];

export type ReplyOutcomeGroup = 'VICTORY' | 'RETREAT_OR_EJECT' | 'KIA';

export const GENERIC_CLOSING_REPLIES: Record<ReplyOutcomeGroup, ClosingReplyOption[]> = {
  VICTORY: [],
  RETREAT_OR_EJECT: [],
  KIA: [],
};

export const CONTRACT_CLOSING_REPLIES: Record<
  string,
  Partial<Record<ReplyOutcomeGroup, ClosingReplyOption[]>>
> = {};

export const GUNTHER_SUMMARY_LINES = [
  'Ammo and steel. Both went up again this month.',
  "Nobody pays extra for a pretty paint job. Sign it.",
  "Grab some food and get to bed. We're back on the floor at six.",
];

export interface VariantSet {
  victory: (string | null)[];
  retreatOrEject: (string | null)[];
  kia: (string | null)[];
  byFlag?: Record<string, string | null>;
  byContract?: Record<string, Partial<Record<DebriefOutcome, string | null>>>;
}

export const WEST_DEBRIEF_LINES: VariantSet = {
  victory: [
    'Check cleared before you even got your boots off. Good work, all of you.',
    "Job's done and the client paid. Sit down—let's see how much of it we get to keep.",
    'You brought the rigs home. Pour some coffee before we look at what we owe.',
  ],
  retreatOrEject: [
    "You're breathing. That's the part I care about. I'll deal with the client.",
    "We're eating the tow bill tonight, and it's going to hurt. Sit down anyway. Glad you made it out of that seat.",
    "Leave the wreck talk for tomorrow. I've lost drivers to worse calls than pulling back.",
  ],
  kia: [
    "Didn't make it out of the torso. I'll close the book and tell the yard crew.",
    'Seat never popped. Goddamn it. Lock the bay door and leave the sheet on my desk.',
  ],
  byContract: {
    OP_1A: {
      VICTORY:
        "Ironway paid in full. We can't ask for much more than that. Keep up the good work.",
    },
  },
  byFlag: {
    '1b_executed_rivet':
      "Four grand on the salvage slip and a dead man in the yard. I'll cash it, but don't expect me to feel good about it.",
    '1b_spared_rivet':
      "You let Mercer walk out of that wreck. Costs us salvage, sure, but I'd rather owe money than answer for a murder.",
    '1b_siphoned_manifest':
      "Priya pulled something ugly off K-Trust's terminal. Keep it shut until the check clears.",
    '1a_turned_in_kid':
      'They stamped the handover and paid the bonus. Easy money. Makes my stomach turn.',
    '1a_spared_kid':
      "You let that kid walk. Bad math for my ledger, Burner, but I won't tell you you were wrong.",
  },
};

export const PILOT_DEBRIEF_LINES: Record<CombatPilotId, VariantSet> = {
  rossi: {
    victory: [
      'You held your spacing when it got loud. Do it again next time.',
      "Everybody's still got their fingers. Not bad, Burner.",
      'Good work out there. Get some ice on your wrists before morning.',
    ],
    retreatOrEject: [
      "We got out before the torso caved in. Don't apologize for staying alive, Burner.",
      'Thought that hit was going to cook you in the seat. Glad you pulled the handle.',
      "Ugly fight. Take a tow home and learn from it—dead drivers don't get a second run.",
    ],
    kia: [
      'Comms cut while the torso was still burning. Nothing I could do.',
    ],
    byContract: {
      OP_1A: {
        VICTORY:
          "Rourke put one right at your feet and you didn't flinch. If you did, he would have smelled blood in the water. You're not as stupid as you look, Burner.",
      },
    },
    byFlag: {
      '1b_executed_rivet':
        "Mercer's hatch was already blown, Burner. Shooting a man stuck in his harness isn't soldiering.",
      '1b_spared_rivet':
        'Mercer gave it up clean and you let him crawl out. Right call.',
      '1b_siphoned_manifest':
        "Let Priya deal with whatever she stole off that terminal. We've got enough people shooting at us.",
      '1a_turned_in_kid':
        "You handed a scared kid over for a bonus. Don't ask me to pat you on the back for it.",
      '1a_spared_kid':
        "That kid had no business in a mech. Glad you didn't feed him to Ironway.",
      op1a_held_line:
        'You held your ground when Rourke tried to push you. He noticed.',
      op1a_fired_at_rourke:
        "You took a shot at Rourke. He's not going to forget that, Burner.",
    },
  },
  teague: {
    victory: [
      "Told you we'd roll them. Somebody owes me a drink.",
      "That one shot just grazed my shoulder—thought I was cooked for a second. Ross, you're helping me pull panels tomorrow.",
      'Not bad, rookie. Next time let me take point so we finish before midnight.',
    ],
    retreatOrEject: [
      "Hey—you're shaking. Sit down before you hit the floor. I thought you were done when that round hit your chest.",
      "Screw the ticket. I saw your left side go dark and my stomach dropped. Glad you're here, rookie.",
    ],
    kia: [
      "Pass the bottle, Ross. I can't look at that empty rack.",
    ],
    byContract: {
      OP_1A: {
        VICTORY:
          "I would have had Rourke if you two had done anything to draw his fire. Ross, you never wanna play rough! Rourke wouldn't be so big and bad with a pile spike to the face.",
      },
    },
    byFlag: {
      '1b_executed_rivet':
        "Mercer was already beaten, rookie. I didn't sign up to watch you execute a guy in his seat.",
      '1b_spared_rivet':
        'Good call letting Mercer crawl out. Word gets around, you know—maybe somebody returns the favor one day.',
      '1b_siphoned_manifest':
        "You should've seen Priya's face when that file came through. Whatever K-Trust is hiding, she won't let it go.",
      '1a_turned_in_kid':
        "You really sold that kid to the guards? Don't sit next to me tonight.",
      '1a_spared_kid':
        "Didn't think you'd actually let that kid walk and eat the bonus. Respect, rookie.",
      op1a_fired_at_rourke:
        "You actually shot at Ashhound. You're either brave or completely nuts.",
      op1a_held_cover:
        'Killing your transponder was slick. Left Rourke staring into the fog.',
    },
  },
  droz: {
    victory: [
      'Concrete held, charges went off where they were supposed to. Good shift.',
      "Still got both legs under the rig. I'll drink to that.",
    ],
    retreatOrEject: [
      "When the deck starts giving way, you leave. Nobody gets paid enough to get buried in a mech.",
      'Rough one, kid. Your hands stop shaking in about an hour.',
    ],
    kia: [
      'Bad way to go. Nobody deserves to die trapped in hot iron.',
    ],
  },
  sato: {
    victory: [
      'Clean shots. You kept them off my lane—thanks.',
      "Wind was awful, still worked out. I'm going to sleep.",
    ],
    retreatOrEject: [
      'Bad angle from the start. Pulling out kept us out of body bags.',
      "Couldn't see a damn thing through the sleet. Leaving was the only smart move.",
    ],
    kia: [
      "Should've called the pullout sooner. Damn it.",
    ],
  },
  bram: {
    victory: [
      "Nobody got pinned, nobody got cooked. That's a good night down here.",
      "Everyone walked through the door on their own two feet. I'll take it.",
    ],
    retreatOrEject: [
      "Armor hammers back out. Ribs don't. You made the right call.",
      'Got ugly fast out there. Sit down and catch your breath.',
    ],
    kia: [
      "I should've stepped in front of that shot. I'm sorry.",
    ],
  },
};

export const DOC_DEBRIEF_LINES: (string | null)[] = [
  'Stop talking and look at my finger. Your hands are still shaking from that hit—sit down before you pass out on my floor.',
  "Harness bruised the hell out of your ribs, and you smell like burnt hydraulic oil. Drink the water. You're lucky that plate held.",
  'Thought we were going to be cutting you out of that torso with a torch. Stay off the ladder tonight, Burner. I mean it.',
];

export const PRIYA_DEBRIEF_LINES: VariantSet = {
  victory: [null],
  retreatOrEject: [null],
  kia: [null],
  byContract: {
    OP_1A: {
      VICTORY: null,
      RETREAT: null,
      EJECTED: null,
      KIA: null,
    },
  },
  byFlag: {
    '1b_siphoned_manifest':
      "I shouldn't have pulled that file. Now I can't stop reading it.",
  },
};
