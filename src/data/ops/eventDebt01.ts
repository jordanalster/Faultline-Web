import type { SortieScript } from '../../types/story';

const WAR_ROOM_IMG = '/assets/aistudio/scene-war-room_26370edc.webp';
const HANGAR_IMG = '/assets/aistudio/hangar-bay_b7e123bf.webp';

export const EVENT_DEBT_01: SortieScript = {
  contractId: 'act1_event_debt_01',
  code: 'LEDGER',
  title: 'THE RED-INK AUDIT',
  location: 'BAY 2 WAR ROOM // 06:00 AUDIT',
  kind: 'CREW_SCENE',
  requiresCompleted: ['act1_intro_droz'],
  skipWarRoomDebrief: true,
  payoutCredits: 0,
  order: 6,
  enemyMix: [],
  briefingSummary:
    'K-Trust sends a repo clerk to Bay 2 before dawn with a fuel-and-parts freeze order. Decide who absorbs the squeeze before the sulfur-trench contract opens.',
  beats: [
    // B0 — 06:00 FREEZE ORDER
    {
      id: 'debt1_b0_notice',
      index: 0,
      phase: 'POST_SORTIE',
      location: 'BAY 2 WAR ROOM // 06:00',
      title: '06:00 FREEZE ORDER',
      imageSrc: WAR_ROOM_IMG,
      imageAlt: 'K-Trust audit notice spread across the steel drafting table in Bay 2 War Room',
      imageOrientation: 'portrait',
      imageBadge: 'AUDIT',
      narration: [
        "Rain hammers the corrugated roof above the War Room while a K-Trust audit clerk in a dry gray slicker sets a brass-cornered briefcase onto Gunther West's drafting table. Nobody offered him coffee. His boots are clean enough to look insulting against Bay 2's oil-stained concrete.",
        "A red-bordered fuel and parts freeze notice lies centered under the sodium desk lamp. Every line item carries the same two-percent broker interest stamp that bleeds your ledger every time a job settles.",
      ],
      dialogue: [
        {
          speaker: 'CLERK',
          name: 'K-Trust Audit Clerk',
          callsign: 'K-TRUST · AUDIT CLERK',
          text: "Mister West. Bay 2's credit is frozen as of 06:00. Your account is past what K-Trust will carry, and the interest isn't coming down fast enough to cover spare parts.",
          originText: {
            LEASE_BOUND:
              "One hundred eighty thousand on your original lease, Debtor, plus two percent of what you still owe every time a job settles. K-Trust doesn't keep the lights on for people who can't pay.",
            RIM_SCAVENGER:
              'Ninety-five thousand looked tidy when you signed, Salvor. Then your bay started paying two percent on what you still owe, on top of every shell you buy.',
            CASHIERED_REGULAR:
              "One hundred thirty-five thousand to buy out your contract, and an army discharge with half of it blacked out. K-Trust looks hard at a combination like that.",
          },
        },
        {
          speaker: 'GUNTHER_WEST',
          name: 'Gunther West',
          callsign: 'BROKER · BAY 2',
          text: "We're current through the quarry pull and you know it. You picked two days before the Sector 06 bid on purpose.",
        },
      ],
      choices: [
        {
          id: 'debt1_b0_read',
          actionTag: 'OBSERVE',
          label: 'Read the fine print on the freeze order.',
          subtext: 'Check what K-Trust is actually demanding',
          risky: false,
          tactic: 'dialogue',
          resolutionSpeaker: 'STATIC',
          resolutionLines: {
            CRIT: "Priya leans over your shoulder and taps a smudged footnote with a chewed pencil. 'Look at the stamp date. They printed this before we even pulled Droz out of the basalt. And the viaduct job? Somebody wanted that span blocked.'",
            SUCCESS:
              "Priya leans over your shoulder and taps a smudged footnote with a chewed pencil. 'Look at the stamp date. They printed this before we even pulled Droz out of the basalt. And the viaduct job? Somebody wanted that span blocked.'",
            PARTIAL:
              "Priya leans over your shoulder and taps a smudged footnote with a chewed pencil. 'Look at the stamp date. They printed this before we even pulled Droz out of the basalt. And the viaduct job? Somebody wanted that span blocked.'",
            FAIL: "Priya leans over your shoulder and taps a smudged footnote with a chewed pencil. 'Look at the stamp date. They printed this before we even pulled Droz out of the basalt. And the viaduct job? Somebody wanted that span blocked.'",
          },
          nonRiskyResolutionLine:
            "Priya leans over your shoulder and taps a smudged footnote with a chewed pencil. 'Look at the stamp date. They printed this before we even pulled Droz out of the basalt. And the viaduct job? Somebody wanted that span blocked.'",
          flagText: [
            {
              flag: '1a_spared_kid',
              text: "Priya lowers her voice. 'And that kid you let walk off the viaduct? Somebody at K-Trust noticed. This freeze reads like a message.'",
            },
            {
              flag: '1a_turned_in_kid',
              text: "Priya taps the margin. 'You handed that kid over to the men in yellow slickers. They eased off us. Not by much.'",
            },
            {
              flag: '1a_stripped_gyro',
              text: "Priya taps the margin. 'They got the gyro cell logged and the kid gone. Somebody upstairs is satisfied enough to leave the screws loose. For now.'",
            },
          ],
          nextBeatId: 'debt1_b1_numbers',
        },
        {
          id: 'debt1_b0_press',
          actionTag: 'CHALLENGE',
          label: "Ask why Helios contracts aren't getting audited this week.",
          subtext: 'Call out the timing',
          risky: false,
          tactic: 'dialogue',
          resolutionSpeaker: 'CLERK',
          resolutionLines: {
            CRIT: "The clerk doesn't blink. 'Helios posts collateral in advance. Bay 2 posts rusted steel and promises.'",
            SUCCESS:
              "The clerk doesn't blink. 'Helios posts collateral in advance. Bay 2 posts rusted steel and promises.'",
            PARTIAL:
              "The clerk doesn't blink. 'Helios posts collateral in advance. Bay 2 posts rusted steel and promises.'",
            FAIL: "The clerk doesn't blink. 'Helios posts collateral in advance. Bay 2 posts rusted steel and promises.'",
          },
          nonRiskyResolutionLine:
            "The clerk doesn't blink. 'Helios posts collateral in advance. Bay 2 posts rusted steel and promises.'",
          nextBeatId: 'debt1_b1_numbers',
        },
      ],
    },

    // B1 — THREE SHEETS OF PAPER
    {
      id: 'debt1_b1_numbers',
      index: 1,
      phase: 'POST_SORTIE',
      location: 'BAY 2 WAR ROOM // 06:00',
      title: 'THREE SHEETS OF PAPER',
      imageSrc: WAR_ROOM_IMG,
      imageAlt: 'Three sheets of red-ink debt terms laid beside Priya Nair acoustic tablet',
      imageOrientation: 'portrait',
      imageBadge: 'TERMS',
      narration: [
        "Priya pulls her acoustic tablet against her chest and flips it toward Gunther. Three neat lines of red ink sit across the clerk's clip-board, each one designed to strip Bay 2 of cash, parts, or leverage before OP-1C launches.",
        'Outside the wired-shut office door, the rhythmic tick of a cooling fan echoes off empty steel gantries. Even the bay feels smaller when the fuel pumps lock out.',
      ],
      dialogue: [
        {
          speaker: 'STATIC',
          name: 'Priya Nair',
          callsign: 'STATIC-4',
          text: "Gunther, don't look at the balance—look at the Helios sheet under it. He wants us broke enough to sign that.",
        },
        {
          speaker: 'CLERK',
          name: 'K-Trust Audit Clerk',
          callsign: 'K-TRUST · AUDIT CLERK',
          text: "Six thousand out of your shop stock unlocks the spur. If you don't have it, Helios will advance twelve against eighteen on the note. Or Mister West can eat eight thousand himself and tack it onto yours, Burner.",
        },
        {
          speaker: 'GUNTHER_WEST',
          name: 'Gunther West',
          callsign: 'BROKER · BAY 2',
          text: "Your name's on the sheet, {name}. Tell me which one we're eating.",
        },
      ],
      choices: [
        {
          id: 'debt1_b1_next',
          actionTag: 'BRIEFING',
          label: 'Weigh the three terms before signing.',
          subtext: 'Review the real cost to cash and debt',
          risky: false,
          tactic: 'dialogue',
          resolutionSpeaker: 'GUNTHER_WEST',
          resolutionLines: {
            CRIT: "Gunther slides a cheap ballpoint pen across the scarred steel table. 'No good paper on this desk. Pick the one you can survive.'",
            SUCCESS:
              "Gunther slides a cheap ballpoint pen across the scarred steel table. 'No good paper on this desk. Pick the one you can survive.'",
            PARTIAL:
              "Gunther slides a cheap ballpoint pen across the scarred steel table. 'No good paper on this desk. Pick the one you can survive.'",
            FAIL: "Gunther slides a cheap ballpoint pen across the scarred steel table. 'No good paper on this desk. Pick the one you can survive.'",
          },
          nonRiskyResolutionLine:
            "Gunther slides a cheap ballpoint pen across the scarred steel table. 'No good paper on this desk. Pick the one you can survive.'",
          nextBeatId: 'debt1_b2_choice',
        },
      ],
    },

    // B2 — SIGN THE AUDIT
    {
      id: 'debt1_b2_choice',
      index: 2,
      phase: 'POST_SORTIE',
      location: 'BAY 2 WAR ROOM // 06:00',
      title: 'SIGN THE AUDIT',
      imageSrc: WAR_ROOM_IMG,
      imageAlt: 'Red-ink stamp poised over the fuel-spur lock order',
      imageOrientation: 'portrait',
      imageBadge: 'DECISION',
      narration: [
        "The clerk uncaps a red-ink stamp and holds it an inch above the fuel-spur lock order. Every number on the page translates straight into extra sorties under mortar fire—two percent of what's still owed every time you come back alive, compounding until the debt hits zero.",
        "Gunther keeps his hands flat on the table, waiting. Priya watches the Helios sheet like it's a live mine.",
      ],
      dialogue: [
        {
          speaker: 'GUNTHER_WEST',
          name: 'Gunther West',
          callsign: 'BROKER · BAY 2',
          text: "Don't rush it, {name}. He can wait in the rain.",
          motivationText: {
            mot_rim_permit:
              "Twelve thousand cash in hand buys you closer to a Rim permit—if the eighteen-thousand debt spike doesn't bury you first.",
          },
        },
      ],
      choices: [
        {
          id: 'debt1_c_lost_part',
          actionTag: 'DISCIPLINE',
          label: 'Surrender spare bay stock and pay the 6,000 CR clearance.',
          subtext: '-6,000 CR cash (shortfall rolls to debt) · No new loan · Gunther +respect',
          risky: false,
          tactic: 'dialogue',
          creditDelta: -6000,
          setFlags: ['debt1_lost_part'],
          respectDelta: { west: 1 },
          resolutionSpeaker: 'CLERK',
          resolutionLines: {
            CRIT: "The clerk stamps the release and signs off two crates of spare actuator seals from Bay 2's back cage. 'Fuel spur unlocks in twenty minutes. Keep your balance moving.'",
            SUCCESS:
              "The clerk stamps the release and signs off two crates of spare actuator seals from Bay 2's back cage. 'Fuel spur unlocks in twenty minutes. Keep your balance moving.'",
            PARTIAL:
              "The clerk stamps the release and signs off two crates of spare actuator seals from Bay 2's back cage. 'Fuel spur unlocks in twenty minutes. Keep your balance moving.'",
            FAIL: "The clerk stamps the release and signs off two crates of spare actuator seals from Bay 2's back cage. 'Fuel spur unlocks in twenty minutes. Keep your balance moving.'",
          },
          nonRiskyResolutionLine:
            "The clerk stamps the release and signs off two crates of spare actuator seals from Bay 2's back cage. 'Fuel spur unlocks in twenty minutes. Keep your balance moving.'",
          nextBeatId: 'debt1_b3_aftermath',
        },
        {
          id: 'debt1_c_helios_loan',
          actionTag: 'CHALLENGE',
          label: 'Take the predatory Helios bridge advance (+12,000 CR cash / +18,000 CR debt).',
          subtext:
            '+12,000 CR now · +18,000 CR debt (raises the 2% interest charged each settled sortie) · Priya & Gunther disapprove',
          risky: false,
          tactic: 'dialogue',
          creditDelta: 12000,
          debtDelta: 18000,
          setFlags: ['debt1_took_helios_loan'],
          respectDelta: { priya: -2, west: -1 },
          resolutionSpeaker: 'STATIC',
          resolutionLines: {
            CRIT: "The clerk slides a fresh Helios credit chip across the desk with a polite nod. Priya doesn't move until the door latches. 'Now they get to walk in here whenever they want, {name}.'",
            SUCCESS:
              "The clerk slides a fresh Helios credit chip across the desk with a polite nod. Priya doesn't move until the door latches. 'Now they get to walk in here whenever they want, {name}.'",
            PARTIAL:
              "The clerk slides a fresh Helios credit chip across the desk with a polite nod. Priya doesn't move until the door latches. 'Now they get to walk in here whenever they want, {name}.'",
            FAIL: "The clerk slides a fresh Helios credit chip across the desk with a polite nod. Priya doesn't move until the door latches. 'Now they get to walk in here whenever they want, {name}.'",
          },
          nonRiskyResolutionLine:
            "The clerk slides a fresh Helios credit chip across the desk with a polite nod. Priya doesn't move until the door latches. 'Now they get to walk in here whenever they want, {name}.'",
          nextBeatId: 'debt1_b3_aftermath',
        },
        {
          id: 'debt1_c_gunther',
          actionTag: 'OBSERVE',
          label: 'Let Gunther cover the freeze from his personal reserve (+8,000 CR debt).',
          subtext:
            '0 CR cash now · +8,000 CR to your Bay 2 note · Keeps Helios out · Gunther & Priya +respect',
          risky: false,
          tactic: 'dialogue',
          debtDelta: 8000,
          setFlags: ['debt1_gunther_covered'],
          respectDelta: { west: 2, priya: 1 },
          resolutionSpeaker: 'GUNTHER_WEST',
          resolutionLines: {
            CRIT: "Gunther unlocks his floor safe without a word and drops a banded transfer chit onto the clerk's blotter. He doesn't look up until the door shuts. 'That's eight more on your tab, {name}. Don't make me regret it.'",
            SUCCESS:
              "Gunther unlocks his floor safe without a word and drops a banded transfer chit onto the clerk's blotter. He doesn't look up until the door shuts. 'That's eight more on your tab, {name}. Don't make me regret it.'",
            PARTIAL:
              "Gunther unlocks his floor safe without a word and drops a banded transfer chit onto the clerk's blotter. He doesn't look up until the door shuts. 'That's eight more on your tab, {name}. Don't make me regret it.'",
            FAIL: "Gunther unlocks his floor safe without a word and drops a banded transfer chit onto the clerk's blotter. He doesn't look up until the door shuts. 'That's eight more on your tab, {name}. Don't make me regret it.'",
          },
          nonRiskyResolutionLine:
            "Gunther unlocks his floor safe without a word and drops a banded transfer chit onto the clerk's blotter. He doesn't look up until the door shuts. 'That's eight more on your tab, {name}. Don't make me regret it.'",
          nextBeatId: 'debt1_b3_aftermath',
        },
      ],
    },

    // B3 — PUMPS UNLOCKED
    {
      id: 'debt1_b3_aftermath',
      index: 3,
      phase: 'POST_SORTIE',
      location: 'BAY 2 HANGAR // DAWN',
      title: 'PUMPS UNLOCKED',
      imageSrc: HANGAR_IMG,
      imageAlt: 'Bay 2 hangar deck coming back online under wet fluorescent light',
      imageOrientation: 'landscape',
      imageBadge: 'AFTERMATH',
      narration: [
        "When the gray slicker vanishes into the rain outside the roll-up door, the fuel manifold relay clicks twice and the low hum of the bay pumps returns. Nobody celebrates. The red ink is still wet on the carbon copy pinned to Gunther's corkboard.",
        "Down on the concrete deck, Rossi is already checking seals on the Assault-class frame's intake baffles for Sector 06's sulfur fog.",
      ],
      dialogue: [
        {
          speaker: 'GUNTHER_WEST',
          name: 'Gunther West',
          callsign: 'BROKER · BAY 2',
          text: "Pumps are back. Helios has an ash-pipe job in Sector 06 for twenty-four five—too much money for a sweep, and we don't have the luxury of turning it down. Get your suit on.",
        },
      ],
      choices: [
        {
          id: 'debt1_b3_finish',
          actionTag: 'BRIEFING',
          label: 'Return to the bay deck.',
          subtext: 'Audit settled · Unlocks OP-1C: Ash-Pipe Escort',
          risky: false,
          tactic: 'dialogue',
          resolutionSpeaker: 'GUNTHER_WEST',
          resolutionLines: {
            CRIT: "Gunther locks the carbon copy into his ledger drawer. 'Pay the note down when you can. K-Trust won't wait.'",
            SUCCESS:
              "Gunther locks the carbon copy into his ledger drawer. 'Pay the note down when you can. K-Trust won't wait.'",
            PARTIAL:
              "Gunther locks the carbon copy into his ledger drawer. 'Pay the note down when you can. K-Trust won't wait.'",
            FAIL: "Gunther locks the carbon copy into his ledger drawer. 'Pay the note down when you can. K-Trust won't wait.'",
          },
          nonRiskyResolutionLine:
            "Gunther locks the carbon copy into his ledger drawer. 'Pay the note down when you can. K-Trust won't wait.'",
          nextBeatId: null,
          finishesSortie: true,
          victoryOnFinish: true,
        },
      ],
    },
  ],
};
