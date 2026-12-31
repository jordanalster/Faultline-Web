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
  VICTORY: [
    {
      id: 'gv_cf_all_back',
      label: 'ALL BACK',
      playerLine: "Everybody made it back. That's what matters.",
      speaker: 'ROSSI',
      speakerName: "John Ross",
      speakerCallsign: "ROSS-02",
      replyText: "It is. Get some sleep, Burner. We go again soon enough.",
      flag: 'wr_crew_first',
    },
    {
      id: 'gv_cf_tig_ok',
      label: 'CHECK ON TIG',
      playerLine: "Tig, you good?",
      speaker: 'TIG',
      speakerName: "Teague \"Tig\"",
      speakerCallsign: "TIG-09",
      replyText: "I'm fine, rookie. Ask me again when my ears stop ringing.",
      flag: 'wr_crew_first',
    },
    {
      id: 'gv_cf_thanks_ross',
      label: 'THANK ROSS',
      playerLine: "Thanks for getting us home, Ross.",
      speaker: 'ROSSI',
      speakerName: "John Ross",
      speakerCallsign: "ROSS-02",
      replyText: "You did your part. That's all I ask of anybody.",
      flag: 'wr_crew_first',
    },
    {
      id: 'gv_cf_ross_ok',
      label: 'ASK ROSS',
      playerLine: "Ross, you holding up?",
      speaker: 'ROSSI',
      speakerName: "John Ross",
      speakerCallsign: "ROSS-02",
      replyText: "I'm fine. Worry about your own rig.",
      flag: 'wr_crew_first',
    },
    {
      id: 'gv_pr_check_clear',
      label: 'CHECK CLEARED',
      playerLine: "Long as the check cleared, I'm happy.",
      speaker: 'GUNTHER_WEST',
      speakerName: "Gunther West",
      speakerCallsign: "BROKER · BAY 2",
      replyText: "It cleared. Now let's see what the repairs take back.",
      flag: 'wr_pragmatic',
    },
    {
      id: 'gv_pr_repair_bill',
      label: 'REPAIR BILL',
      playerLine: "What's the damage going to cost us?",
      speaker: 'GUNTHER_WEST',
      speakerName: "Gunther West",
      speakerCallsign: "BROKER · BAY 2",
      replyText: "More than I'd like. Still cheaper than training somebody new.",
      flag: 'wr_pragmatic',
    },
    {
      id: 'gv_pr_next_job',
      label: 'NEXT JOB',
      playerLine: "What's next on the board?",
      speaker: 'GUNTHER_WEST',
      speakerName: "Gunther West",
      speakerCallsign: "BROKER · BAY 2",
      replyText: "Tomorrow, {name}. Tonight you eat and sleep.",
      flag: 'wr_pragmatic',
    },
    {
      id: 'gv_pr_parts',
      label: 'COUNT THE PARTS',
      playerLine: "Did we bring back anything worth selling?",
      speaker: 'GUNTHER_WEST',
      speakerName: "Gunther West",
      speakerCallsign: "BROKER · BAY 2",
      replyText: "Some. I'll price it in the morning. Go lie down.",
      flag: 'wr_pragmatic',
    },
    {
      id: 'gv_qu_say_nothing',
      label: 'SAY NOTHING',
      playerLine: "Say nothing and let them talk.",
      speaker: 'GUNTHER_WEST',
      speakerName: "Gunther West",
      speakerCallsign: "BROKER · BAY 2",
      replyText: "Alright. Eat something before you pass out.",
      flag: 'wr_quiet',
    },
    {
      id: 'gv_qu_nod',
      label: 'JUST NOD',
      playerLine: "Nod and keep quiet.",
      speaker: 'ROSSI',
      speakerName: "John Ross",
      speakerCallsign: "ROSS-02",
      replyText: "Yeah. Go get some sleep.",
      flag: 'wr_quiet',
    },
    {
      id: 'gv_qu_one_word',
      label: 'ONE WORD',
      playerLine: "Yeah.",
      speaker: 'TIG',
      speakerName: "Teague \"Tig\"",
      speakerCallsign: "TIG-09",
      replyText: "Yeah. That's about all I've got too.",
      flag: 'wr_quiet',
    },
    {
      id: 'gv_qu_stare',
      label: 'STARE AT TABLE',
      playerLine: "Look down at the table and say nothing.",
      speaker: 'TIG',
      speakerName: "Teague \"Tig\"",
      speakerCallsign: "TIG-09",
      replyText: "You still in there, rookie? ...Okay. I'll leave you be.",
      flag: 'wr_quiet',
    },
  ],
  RETREAT_OR_EJECT: [
    {
      id: 'gr_cf_everyone_back',
      label: 'EVERYONE BACK',
      playerLine: "Is everyone back?",
      speaker: 'ROSSI',
      speakerName: "John Ross",
      speakerCallsign: "ROSS-02",
      replyText: "We're all back. That's the part that counts tonight.",
      flag: 'wr_crew_first',
    },
    {
      id: 'gr_cf_tig_ok',
      label: 'CHECK ON TIG',
      playerLine: "Tig, you okay?",
      speaker: 'TIG',
      speakerName: "Teague \"Tig\"",
      speakerCallsign: "TIG-09",
      replyText: "Still here. Don't look at me like that, rookie.",
      flag: 'wr_crew_first',
    },
    {
      id: 'gr_cf_ross_ok',
      label: 'ASK ROSS',
      playerLine: "Ross, you hurt?",
      speaker: 'ROSSI',
      speakerName: "John Ross",
      speakerCallsign: "ROSS-02",
      replyText: "I'll live. Get that harness off and sit down.",
      flag: 'wr_crew_first',
    },
    {
      id: 'gr_cf_doc',
      label: 'ASK FOR DOC',
      playerLine: "Somebody get Doc.",
      speaker: 'ROSSI',
      speakerName: "John Ross",
      speakerCallsign: "ROSS-02",
      replyText: "He's on his way. Sit down till he gets here.",
      flag: 'wr_crew_first',
    },
    {
      id: 'gr_pr_tow_bill',
      label: 'TOW BILL',
      playerLine: "How bad is the repair bill?",
      speaker: 'GUNTHER_WEST',
      speakerName: "Gunther West",
      speakerCallsign: "BROKER · BAY 2",
      replyText: "Bad. We'll eat it. You're sitting here, so I'm not arguing the call.",
      flag: 'wr_pragmatic',
    },
    {
      id: 'gr_pr_payout',
      label: 'LOST PAYOUT',
      playerLine: "So we don't get paid.",
      speaker: 'GUNTHER_WEST',
      speakerName: "Gunther West",
      speakerCallsign: "BROKER · BAY 2",
      replyText: "No. I'll square it with the client. That's my job, not yours.",
      flag: 'wr_pragmatic',
    },
    {
      id: 'gr_pr_rebuild',
      label: 'REBUILD COST',
      playerLine: "What's it going to cost to fix the rig?",
      speaker: 'GUNTHER_WEST',
      speakerName: "Gunther West",
      speakerCallsign: "BROKER · BAY 2",
      replyText: "More than the job was worth. We'll sort it in the morning.",
      flag: 'wr_pragmatic',
    },
    {
      id: 'gr_qu_say_nothing',
      label: 'SAY NOTHING',
      playerLine: "Say nothing.",
      speaker: 'GUNTHER_WEST',
      speakerName: "Gunther West",
      speakerCallsign: "BROKER · BAY 2",
      replyText: "You came back. That's enough for tonight.",
      flag: 'wr_quiet',
    },
    {
      id: 'gr_qu_sorry',
      label: 'JUST SORRY',
      playerLine: "Sorry.",
      speaker: 'ROSSI',
      speakerName: "John Ross",
      speakerCallsign: "ROSS-02",
      replyText: "Don't. You're alive. We'll talk tomorrow.",
      flag: 'wr_quiet',
    },
    {
      id: 'gr_qu_nod',
      label: 'JUST NOD',
      playerLine: "Nod and look at the floor.",
      speaker: 'TIG',
      speakerName: "Teague \"Tig\"",
      speakerCallsign: "TIG-09",
      replyText: "Hey. Look at me. You're here. That's it.",
      flag: 'wr_quiet',
    },
  ],
  KIA: [],
};

export const CONTRACT_CLOSING_REPLIES: Record<
  string,
  Partial<Record<ReplyOutcomeGroup, ClosingReplyOption[]>>
> = {
  OP_1A: {
    VICTORY: [
      { id: 'a_v_cf_hands', label: 'CHECK ON TIG', playerLine: "Tig, how's the leg?", speaker: 'TIG', speakerName: "Teague \"Tig\"", speakerCallsign: "TIG-09", replyText: "Shin hurts. Could've been worse. Don't fuss, rookie.", flag: 'wr_crew_first' },
      { id: 'a_v_cf_ross', label: 'THANK ROSS', playerLine: "Ross, thanks for keeping us together out there.", speaker: 'ROSSI', speakerName: "John Ross", speakerCallsign: "ROSS-02", replyText: "You listened. That's rarer than you'd think, Burner.", flag: 'wr_crew_first' },
      { id: 'a_v_cf_kid_spared', label: 'ASK ABOUT KID', playerLine: "You think that kid made it off the stairs?", speaker: 'TIG', speakerName: "Teague \"Tig\"", speakerCallsign: "TIG-09", replyText: "He ran. That's all we get to know.", flag: 'wr_crew_first', requiresFlag: '1a_spared_kid' },
      { id: 'a_v_cf_kid_turned', label: 'ASK ABOUT KID', playerLine: "What happens to that kid now?", speaker: 'ROSSI', speakerName: "John Ross", speakerCallsign: "ROSS-02", replyText: "Ironway has him. I don't want to hear you dress it up.", flag: 'wr_crew_first', requiresFlag: '1a_turned_in_kid' },
      { id: 'a_v_cf_kid_gyro', label: 'ASK ABOUT KID', playerLine: "Think that kid got clear before the train?", speaker: 'TIG', speakerName: "Teague \"Tig\"", speakerCallsign: "TIG-09", replyText: "He ran with no gyro and one boot. I hope so. I keep seeing him.", flag: 'wr_crew_first', requiresFlag: '1a_stripped_gyro' },
      { id: 'a_v_pr_paid', label: 'IRONWAY PAID', playerLine: "At least Ironway paid.", speaker: 'GUNTHER_WEST', speakerName: "Gunther West", speakerCallsign: "BROKER · BAY 2", replyText: "They did. Don't get used to clients who pay on time.", flag: 'wr_pragmatic' },
      { id: 'a_v_pr_kid_spared', label: 'LOST BONUS', playerLine: "We lost the bonus on that kid.", speaker: 'GUNTHER_WEST', speakerName: "Gunther West", speakerCallsign: "BROKER · BAY 2", replyText: "We did. I'd still rather lose it than see him dragged onto a railer.", flag: 'wr_pragmatic', requiresFlag: '1a_spared_kid' },
      { id: 'a_v_pr_kid_turned', label: 'BONUS POSTED', playerLine: "Did the handover bonus post?", speaker: 'GUNTHER_WEST', speakerName: "Gunther West", speakerCallsign: "BROKER · BAY 2", replyText: "It posted. I'm logging it. I'm not celebrating it.", flag: 'wr_pragmatic', requiresFlag: '1a_turned_in_kid' },
      { id: 'a_v_pr_kid_gyro', label: 'GYRO CELL', playerLine: "What's the gyro worth?", speaker: 'GUNTHER_WEST', speakerName: "Gunther West", speakerCallsign: "BROKER · BAY 2", replyText: "Good money. I won't pretend it's worth more than that.", flag: 'wr_pragmatic', requiresFlag: '1a_stripped_gyro' },
      { id: 'a_v_qu_nod', label: 'JUST NOD', playerLine: "Nod and rub your hands.", speaker: 'ROSSI', speakerName: "John Ross", speakerCallsign: "ROSS-02", replyText: "Give them a minute. They'll settle.", flag: 'wr_quiet' },
      { id: 'a_v_qu_kid_spared', label: 'ONE WORD', playerLine: "Yeah.", speaker: 'TIG', speakerName: "Teague \"Tig\"", speakerCallsign: "TIG-09", replyText: "Yeah. Glad you let him go.", flag: 'wr_quiet', requiresFlag: '1a_spared_kid' },
      { id: 'a_v_qu_kid_turned', label: 'SAY NOTHING', playerLine: "Say nothing.", speaker: 'TIG', speakerName: "Teague \"Tig\"", speakerCallsign: "TIG-09", replyText: "She doesn't look at you. She looks at the door.", flag: 'wr_quiet', requiresFlag: '1a_turned_in_kid' },
      { id: 'a_v_qu_kid_gyro', label: 'SAY NOTHING', playerLine: "Say nothing.", speaker: 'ROSSI', speakerName: "John Ross", speakerCallsign: "ROSS-02", replyText: "Go wash up, Burner. Get the grease off.", flag: 'wr_quiet', requiresFlag: '1a_stripped_gyro' },
    ],
    RETREAT_OR_EJECT: [
      { id: 'a_r_cf_all_back', label: 'EVERYONE BACK', playerLine: "Everyone get off that span?", speaker: 'ROSSI', speakerName: "John Ross", speakerCallsign: "ROSS-02", replyText: "We did. Next time we leave sooner.", flag: 'wr_crew_first' },
      { id: 'a_r_cf_tig', label: 'CHECK ON TIG', playerLine: "Tig, you okay?", speaker: 'TIG', speakerName: "Teague \"Tig\"", speakerCallsign: "TIG-09", replyText: "I'm here, rookie. That's the whole answer.", flag: 'wr_crew_first' },
      { id: 'a_r_pr_cost', label: 'REPAIR COST', playerLine: "What's this going to cost us?", speaker: 'GUNTHER_WEST', speakerName: "Gunther West", speakerCallsign: "BROKER · BAY 2", replyText: "A lot. I'll deal with Ironway. You deal with sleeping.", flag: 'wr_pragmatic' },
      { id: 'a_r_qu_sorry', label: 'JUST SORRY', playerLine: "Sorry.", speaker: 'ROSSI', speakerName: "John Ross", speakerCallsign: "ROSS-02", replyText: "Don't be. You're breathing.", flag: 'wr_quiet' },
    ],
  },
  act1_side_salvage_01: {
    VICTORY: [
      { id: 's_v_cf_tig', label: 'CHECK ON TIG', playerLine: "Tig, you good? Those turrets were close.", speaker: 'TIG', speakerName: "Teague \"Tig\"", speakerCallsign: "TIG-09", replyText: "They missed, rookie. I'm fine.", flag: 'wr_crew_first' },
      { id: 's_v_cf_priya_kept', label: 'ASK PRIYA', playerLine: "Priya, you get that crate open yet?", speaker: 'STATIC', speakerName: "Priya Nair", speakerCallsign: "STATIC-4", replyText: "Not yet. Thank you for not handing it over.", flag: 'wr_crew_first', requiresFlag: 'side1_kept_helios_crate' },
      { id: 's_v_cf_priya_sold', label: 'ASK ABOUT PRIYA', playerLine: "Is Priya mad about the crate?", speaker: 'TIG', speakerName: "Teague \"Tig\"", speakerCallsign: "TIG-09", replyText: "She hasn't come out of her room. You can guess.", flag: 'wr_crew_first', requiresFlag: 'side1_sold_crate_ktrust' },
      { id: 's_v_pr_paid', label: 'SALVAGE PAID', playerLine: "Fourteen grand for a crate. Not bad.", speaker: 'GUNTHER_WEST', speakerName: "Gunther West", speakerCallsign: "BROKER · BAY 2", replyText: "Not bad. Next time bring back less mud.", flag: 'wr_pragmatic' },
      { id: 's_v_pr_sold', label: 'INTACT BONUS', playerLine: "Did the eight grand post?", speaker: 'GUNTHER_WEST', speakerName: "Gunther West", speakerCallsign: "BROKER · BAY 2", replyText: "It posted. Priya won't look at the slip.", flag: 'wr_pragmatic', requiresFlag: 'side1_sold_crate_ktrust' },
      { id: 's_v_pr_kept', label: 'SKIPPED BONUS', playerLine: "We skipped the eight grand.", speaker: 'GUNTHER_WEST', speakerName: "Gunther West", speakerCallsign: "BROKER · BAY 2", replyText: "We did. Priya asked for it. I didn't fight her.", flag: 'wr_pragmatic', requiresFlag: 'side1_kept_helios_crate' },
      { id: 's_v_qu_nod', label: 'JUST NOD', playerLine: "Nod and wring out your gloves.", speaker: 'ROSSI', speakerName: "John Ross", speakerCallsign: "ROSS-02", replyText: "Get dry, Burner. That's an order.", flag: 'wr_quiet' },
      { id: 's_v_qu_kept', label: 'SAY NOTHING', playerLine: "Say nothing.", speaker: 'STATIC', speakerName: "Priya Nair", speakerCallsign: "STATIC-4", replyText: "Thanks, {name}.", flag: 'wr_quiet', requiresFlag: 'side1_kept_helios_crate' },
      { id: 's_v_qu_sold', label: 'SAY NOTHING', playerLine: "Say nothing.", speaker: 'GUNTHER_WEST', speakerName: "Gunther West", speakerCallsign: "BROKER · BAY 2", replyText: "Business is business, {name}. Go get dry.", flag: 'wr_quiet', requiresFlag: 'side1_sold_crate_ktrust' },
    ],
    RETREAT_OR_EJECT: [
      { id: 's_r_cf_all_back', label: 'EVERYONE BACK', playerLine: "Everyone out of that basin?", speaker: 'ROSSI', speakerName: "John Ross", speakerCallsign: "ROSS-02", replyText: "Everyone. The crate can sit in the mud.", flag: 'wr_crew_first' },
      { id: 's_r_cf_tig', label: 'CHECK ON TIG', playerLine: "Tig, you okay?", speaker: 'TIG', speakerName: "Teague \"Tig\"", speakerCallsign: "TIG-09", replyText: "Wet and mad. Otherwise fine.", flag: 'wr_crew_first' },
      { id: 's_r_pr_cost', label: 'NO PAYOUT', playerLine: "So no payout, and a repair bill.", speaker: 'GUNTHER_WEST', speakerName: "Gunther West", speakerCallsign: "BROKER · BAY 2", replyText: "That's the math. I'd rather pay it than bury you.", flag: 'wr_pragmatic' },
      { id: 's_r_qu_nod', label: 'JUST NOD', playerLine: "Nod and say nothing.", speaker: 'GUNTHER_WEST', speakerName: "Gunther West", speakerCallsign: "BROKER · BAY 2", replyText: "Go get dry, {name}.", flag: 'wr_quiet' },
    ],
  },
  act1_b_scrapyard: {
    VICTORY: [
      { id: 'b_v_cf_tig', label: 'CHECK ON TIG', playerLine: "Tig, you okay? You went blind over that sump.", speaker: 'TIG', speakerName: "Teague \"Tig\"", speakerCallsign: "TIG-09", replyText: "Cameras came back. Took a while. I'm fine, rookie.", flag: 'wr_crew_first' },
      { id: 'b_v_cf_mercer_spared', label: 'ASK ABOUT MERCER', playerLine: "Think Mercer got his own tow?", speaker: 'TIG', speakerName: "Teague \"Tig\"", speakerCallsign: "TIG-09", replyText: "Somebody came for him, I hope. I keep thinking about that hatch.", flag: 'wr_crew_first', requiresFlag: '1b_spared_rivet' },
      { id: 'b_v_cf_mercer_exec', label: 'ASK ROSS', playerLine: "Ross, you okay?", speaker: 'ROSSI', speakerName: "John Ross", speakerCallsign: "ROSS-02", replyText: "No. And don't ask me to be.", flag: 'wr_crew_first', requiresFlag: '1b_executed_rivet' },
      { id: 'b_v_cf_manifest', label: 'ASK PRIYA', playerLine: "Priya, you alright with what you pulled off that terminal?", speaker: 'STATIC', speakerName: "Priya Nair", speakerCallsign: "STATIC-4", replyText: "No. I'm still reading it.", flag: 'wr_crew_first', requiresFlag: '1b_siphoned_manifest' },
      { id: 'b_v_pr_paid', label: 'YARD PAID', playerLine: "K-Trust paid for the yard.", speaker: 'GUNTHER_WEST', speakerName: "Gunther West", speakerCallsign: "BROKER · BAY 2", replyText: "They did. I'd like to know why they wanted it cleared so bad.", flag: 'wr_pragmatic' },
      { id: 'b_v_pr_mercer_exec', label: 'RIDER PAID', playerLine: "Did the four grand post?", speaker: 'GUNTHER_WEST', speakerName: "Gunther West", speakerCallsign: "BROKER · BAY 2", replyText: "K-Trust's rider paid it. I logged it. Don't ask me to be glad.", flag: 'wr_pragmatic', requiresFlag: '1b_executed_rivet' },
      { id: 'b_v_pr_mercer_spared', label: 'LEFT THE MONEY', playerLine: "We left four grand on that turntable.", speaker: 'GUNTHER_WEST', speakerName: "Gunther West", speakerCallsign: "BROKER · BAY 2", replyText: "We did. I'd rather leave it, {name}.", flag: 'wr_pragmatic', requiresFlag: '1b_spared_rivet' },
      { id: 'b_v_qu_nod', label: 'JUST NOD', playerLine: "Nod and say nothing.", speaker: 'ROSSI', speakerName: "John Ross", speakerCallsign: "ROSS-02", replyText: "Go sleep, Burner.", flag: 'wr_quiet' },
      { id: 'b_v_qu_mercer_spared', label: 'ONE WORD', playerLine: "Yeah.", speaker: 'TIG', speakerName: "Teague \"Tig\"", speakerCallsign: "TIG-09", replyText: "Yeah. Good call out there.", flag: 'wr_quiet', requiresFlag: '1b_spared_rivet' },
      { id: 'b_v_qu_mercer_exec', label: 'SAY NOTHING', playerLine: "Say nothing.", speaker: 'TIG', speakerName: "Teague \"Tig\"", speakerCallsign: "TIG-09", replyText: "She looks at you, then down at her hands. She doesn't say anything.", flag: 'wr_quiet', requiresFlag: '1b_executed_rivet' },
    ],
    RETREAT_OR_EJECT: [
      { id: 'b_r_cf_all_back', label: 'EVERYONE BACK', playerLine: "Everyone get out of that yard?", speaker: 'ROSSI', speakerName: "John Ross", speakerCallsign: "ROSS-02", replyText: "Everyone. That gate wasn't worth a driver.", flag: 'wr_crew_first' },
      { id: 'b_r_cf_tig', label: 'CHECK ON TIG', playerLine: "Tig, you okay?", speaker: 'TIG', speakerName: "Teague \"Tig\"", speakerCallsign: "TIG-09", replyText: "Still here. Still mad about it.", flag: 'wr_crew_first' },
      { id: 'b_r_pr_cost', label: 'REPAIR COST', playerLine: "What's the bill?", speaker: 'GUNTHER_WEST', speakerName: "Gunther West", speakerCallsign: "BROKER · BAY 2", replyText: "Ugly. I'll talk to K-Trust. You sit down.", flag: 'wr_pragmatic' },
      { id: 'b_r_qu_sorry', label: 'JUST SORRY', playerLine: "Sorry.", speaker: 'ROSSI', speakerName: "John Ross", speakerCallsign: "ROSS-02", replyText: "Don't. We got out.", flag: 'wr_quiet' },
    ],
  },
  act1_intro_droz: {
    VICTORY: [
      { id: 'd_v_cf_droz', label: 'CHECK ON DROZ', playerLine: "Droz, how's the knee?", speaker: 'DROZ', speakerName: "Piotr Droz", speakerCallsign: "ANVIL-4", replyText: "Needs a seal kit and a torch. I'm here, though. That's more than I had this morning.", flag: 'wr_crew_first', requiresFlag: 'recruited_droz' },
      { id: 'd_v_cf_sled', label: 'ASK ABOUT SLED', playerLine: "Sorry about your sled, Droz.", speaker: 'DROZ', speakerName: "Piotr Droz", speakerCallsign: "ANVIL-4", replyText: "Sled's under the rock. I'm not. I'll take that.", flag: 'wr_crew_first', requiresFlag: 'droz_blew_overhang' },
      { id: 'd_v_cf_tig', label: 'CHECK ON TIG', playerLine: "Tig, you okay? Those mortars were close.", speaker: 'TIG', speakerName: "Teague \"Tig\"", speakerCallsign: "TIG-09", replyText: "Close is fine, rookie. I'm still loud, aren't I?", flag: 'wr_crew_first' },
      { id: 'd_v_pr_sled_saved', label: 'SLED BONUS', playerLine: "Did the sled bonus come in?", speaker: 'GUNTHER_WEST', speakerName: "Gunther West", speakerCallsign: "BROKER · BAY 2", replyText: "It did. Feeding a fifty-four-tonner is going to eat it.", flag: 'wr_pragmatic', requiresFlag: 'droz_pulled_clean' },
      { id: 'd_v_pr_sled_lost', label: 'LOST SLED', playerLine: "We lost the sled.", speaker: 'GUNTHER_WEST', speakerName: "Gunther West", speakerCallsign: "BROKER · BAY 2", replyText: "We did. We didn't lose him. I'll take that trade.", flag: 'wr_pragmatic', requiresFlag: 'droz_blew_overhang' },
      { id: 'd_v_pr_roster', label: 'NEW ROSTER', playerLine: "So we've got a fifty-four-tonner now.", speaker: 'GUNTHER_WEST', speakerName: "Gunther West", speakerCallsign: "BROKER · BAY 2", replyText: "We do. And an ammo bill to match. Welcome to owning one, {name}.", flag: 'wr_pragmatic' },
      { id: 'd_v_qu_nod', label: 'JUST NOD', playerLine: "Nod at Droz.", speaker: 'DROZ', speakerName: "Piotr Droz", speakerCallsign: "ANVIL-4", replyText: "He nods back, slow. Neither of you says anything.", flag: 'wr_quiet', requiresFlag: 'recruited_droz' },
      { id: 'd_v_qu_sled', label: 'SAY NOTHING', playerLine: "Say nothing.", speaker: 'DROZ', speakerName: "Piotr Droz", speakerCallsign: "ANVIL-4", replyText: "Everything I owned was on that sled. ...Doesn't matter. I'm out.", flag: 'wr_quiet', requiresFlag: 'droz_blew_overhang' },
      { id: 'd_v_qu_clean', label: 'SAY NOTHING', playerLine: "Say nothing.", speaker: 'DROZ', speakerName: "Piotr Droz", speakerCallsign: "ANVIL-4", replyText: "You got me out, {name}. I know what that cost you.", flag: 'wr_quiet', requiresFlag: 'droz_pulled_clean' },
    ],
    RETREAT_OR_EJECT: [
      { id: 'd_r_cf_all_back', label: 'EVERYONE BACK', playerLine: "Everyone get out of that pit?", speaker: 'ROSSI', speakerName: "John Ross", speakerCallsign: "ROSS-02", replyText: "We did. Doesn't feel like it.", flag: 'wr_crew_first' },
      { id: 'd_r_cf_tig', label: 'CHECK ON TIG', playerLine: "Tig, you okay?", speaker: 'TIG', speakerName: "Teague \"Tig\"", speakerCallsign: "TIG-09", replyText: "I'm fine. Don't ask me about the pit.", flag: 'wr_crew_first' },
      { id: 'd_r_pr_cost', label: 'REPAIR COST', playerLine: "What's this going to cost?", speaker: 'GUNTHER_WEST', speakerName: "Gunther West", speakerCallsign: "BROKER · BAY 2", replyText: "Plenty. And we came back empty. I'll deal with it.", flag: 'wr_pragmatic' },
      { id: 'd_r_qu_silence', label: 'SAY NOTHING', playerLine: "Say nothing.", speaker: 'ROSSI', speakerName: "John Ross", speakerCallsign: "ROSS-02", replyText: "We'll go back if we can. Not tonight.", flag: 'wr_quiet' },
    ],
  },
  act1_c_ashpipe: {
    VICTORY: [
      { id: 'c_v_cf_tig_bailed', label: 'CHECK ON TIG', playerLine: "Tig, how's the ankle?", speaker: 'TIG', speakerName: "Teague \"Tig\"", speakerCallsign: "TIG-09", replyText: "Burned and sore. You came for me, though. I noticed.", flag: 'wr_crew_first', requiresFlag: '1c_bailed_vex' },
      { id: 'c_v_cf_tig_line', label: 'CHECK ON TIG', playerLine: "Tig, you alright?", speaker: 'TIG', speakerName: "Teague \"Tig\"", speakerCallsign: "TIG-09", replyText: "I climbed out myself. Don't make it a thing.", flag: 'wr_crew_first', requiresFlag: '1c_held_hale_line' },
      { id: 'c_v_cf_ross_lost', label: 'THANK ROSS', playerLine: "Ross. Thanks for staying on him.", speaker: 'ROSSI', speakerName: "John Ross", speakerCallsign: "ROSS-02", replyText: "He'll be back. Get some sleep while he isn't.", flag: 'wr_crew_first', requiresFlag: '1c_lost_to_rourke' },
      { id: 'c_v_pr_held', label: 'REPAIR BILL', playerLine: "How bad is the repair bill after Rourke?", speaker: 'GUNTHER_WEST', speakerName: "Gunther West", speakerCallsign: "BROKER · BAY 2", replyText: "Less than it could've been. Still not cheap, {name}.", flag: 'wr_pragmatic', requiresFlag: '1c_held_rourke' },
      { id: 'c_v_pr_walk', label: 'HELIOS PAID', playerLine: "Helios paid. That's what we came for.", speaker: 'GUNTHER_WEST', speakerName: "Gunther West", speakerCallsign: "BROKER · BAY 2", replyText: "They paid. I'd still like to know what they're running through that pipe.", flag: 'wr_pragmatic', requiresFlag: '1c_let_rourke_walk' },
      { id: 'c_v_pr_seal', label: 'VALVE SEAL', playerLine: "What's the valve seal worth?", speaker: 'GUNTHER_WEST', speakerName: "Gunther West", speakerCallsign: "BROKER · BAY 2", replyText: "Twenty-five hundred. Keep it quiet till I've seen it.", flag: 'wr_pragmatic', requiresFlag: '1c_pulled_valve_seal' },
      { id: 'c_v_pr_paid', label: 'HELIOS PAID', playerLine: "Did Helios pay?", speaker: 'GUNTHER_WEST', speakerName: "Gunther West", speakerCallsign: "BROKER · BAY 2", replyText: "They did. Doesn't mean I trust them.", flag: 'wr_pragmatic' },
      { id: 'c_v_qu_held', label: 'SAY NOTHING', playerLine: "Say nothing.", speaker: 'ROSSI', speakerName: "John Ross", speakerCallsign: "ROSS-02", replyText: "You held. Don't let it go to your head.", flag: 'wr_quiet', requiresFlag: '1c_held_rourke' },
      { id: 'c_v_qu_lost', label: 'JUST NOD', playerLine: "Nod and rub the back of your head.", speaker: 'ROSSI', speakerName: "John Ross", speakerCallsign: "ROSS-02", replyText: "Let Doc look at that. I mean it.", flag: 'wr_quiet', requiresFlag: '1c_lost_to_rourke' },
      { id: 'c_v_qu_walk', label: 'ONE WORD', playerLine: "Yeah.", speaker: 'ROSSI', speakerName: "John Ross", speakerCallsign: "ROSS-02", replyText: "Yeah. You kept your gun down. Good.", flag: 'wr_quiet', requiresFlag: '1c_let_rourke_walk' },
      { id: 'c_v_qu_nod', label: 'JUST NOD', playerLine: "Nod and say nothing.", speaker: 'TIG', speakerName: "Teague \"Tig\"", speakerCallsign: "TIG-09", replyText: "Long night, rookie.", flag: 'wr_quiet' },
    ],
    RETREAT_OR_EJECT: [
      { id: 'c_r_cf_all_back', label: 'EVERYONE BACK', playerLine: "Everyone get out of that trench?", speaker: 'ROSSI', speakerName: "John Ross", speakerCallsign: "ROSS-02", replyText: "Everyone. That's more than I expected down there.", flag: 'wr_crew_first' },
      { id: 'c_r_cf_tig', label: 'CHECK ON TIG', playerLine: "Tig, you okay?", speaker: 'TIG', speakerName: "Teague \"Tig\"", speakerCallsign: "TIG-09", replyText: "I'm here. Ask me tomorrow.", flag: 'wr_crew_first' },
      { id: 'c_r_pr_cost', label: 'REPAIR COST', playerLine: "What's the bill?", speaker: 'GUNTHER_WEST', speakerName: "Gunther West", speakerCallsign: "BROKER · BAY 2", replyText: "Heavy. I'll deal with Helios. You sit.", flag: 'wr_pragmatic' },
      { id: 'c_r_qu_sorry', label: 'JUST SORRY', playerLine: "Sorry.", speaker: 'ROSSI', speakerName: "John Ross", speakerCallsign: "ROSS-02", replyText: "Don't. You're out.", flag: 'wr_quiet' },
    ],
  },
};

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
