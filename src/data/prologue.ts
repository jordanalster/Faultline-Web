import type { OriginId } from '../types/game';
import type { ImageOrientation } from '../types/story';

export interface PrologueSlide {
  index: number;
  code: string;
  tag: string;
  title: string;
  imageSrc: string;
  imageAlt: string;
  orientation: ImageOrientation;
  body: string;
  originBody?: Record<OriginId, string>;
  showCallsign?: boolean;
}

export const PROLOGUE_SLIDES: PrologueSlide[] = [
  {
    index: 0,
    code: '01',
    tag: 'SECTOR 00 // THE SINKS',
    title: 'THE BASIN',
    imageSrc: '/assets/aistudio/scene-viaduct-approach_d6dbd0a2.webp',
    imageAlt: 'Rusted rail viaducts and dark flooded sorting yards in the Sinks under sleet',
    orientation: 'landscape',
    body: 'Forty kilometers of collapsed strip-mines and flooded rail beds, sunk low enough that the rain never drains out. It pools black with iron oxide and slag dust between rusted viaducts and drowned sorting yards. Up on the Rim, the smelter stacks still burn clean and bright. Down here, nobody leaves the Sinks without paying off a ledger that only ever grows.',
  },
  {
    index: 1,
    code: '02',
    tag: 'DEEP CORE // THE FRACTURE',
    title: 'THE FRACTURE',
    imageSrc: '/assets/aistudio/fracture-banner_6dc4e92b.webp',
    imageAlt: 'Industrial geothermal chasm cutting deep into the rock floor of the Sinks',
    orientation: 'landscape',
    body: 'At the bottom of the basin lies the Fracture, a vertical geothermal fault tapped by Helios Geothermal and K-Trust to feed the upland grid. Old surveyors say the deep rock has been groaning at lower frequencies every winter, low enough to sit in your back teeth on quiet nights. Two years ago, the corporate seismographs stopped publishing raw charts. Everybody noticed. Nobody asked twice.',
  },
  {
    index: 2,
    code: '03',
    tag: 'CONTRACTOR REALITY',
    title: 'BURNERS AND PILOTS',
    imageSrc: '/assets/aistudio/hangar-bay_b7e123bf.webp',
    imageAlt: 'Overhead gantry and weathered surplus walker parked inside Bay 2 hangar',
    orientation: 'landscape',
    body: 'To hold the rail lines, the corps hire independent stables running thirty-ton surplus walkers welded from auctioned steel. Every unproven driver strapped into a frame is a Burner: cheap, replaceable, expected to cook out before their debt clears. Nobody hands you the word Pilot on a contract sheet. You earn it the day veterans stop looking through you.',
  },
  {
    index: 3,
    code: '04',
    tag: 'PERSONNEL FILE',
    title: "WHY YOU'RE HERE",
    imageSrc: '/assets/aistudio/hangar-bay_b7e123bf.webp',
    imageAlt: 'Bay 2 maintenance floor lit by overhead sodium lamps',
    orientation: 'landscape',
    body: '',
    originBody: {
      LEASE_BOUND:
        'There is a worn brass lease plate bolted beside your throttle: your debt, bought out of a corporate court and folded into a mercenary ledger. Every clean contract trims a notch off the principal. Every missed payment adds interest. You came because a thirty-ton frame was the only way left to buy your own name back.',
      RIM_SCAVENGER:
        "You grew up listening to diesel walkers grind past the quarry walls and stripping copper out of rigs the corps left to rot. You know wet concrete and dead sightlines better than any field manual. The veterans in Bay 2 think you're another twitchy scrap-rat who breaks formation under heavy fire, and you've got one month to prove them wrong.",
      CASHIERED_REGULAR:
        "No flags left on your sleeve, just muscle memory that still checks ammo feeds twice before your brain wakes up, and a redacted service file nobody in the Sinks is polite enough to leave alone. Regular-army doctrine kept you alive once, right up until the day it didn't. Out here, nobody salutes. They watch to see if you freeze when the optics turn white.",
    },
  },
  {
    index: 4,
    code: '05',
    tag: 'WEST BROKERAGE // ARRIVAL',
    title: 'BAY 2',
    imageSrc: '/assets/aistudio/scene-war-room_26370edc.webp',
    imageAlt: 'War Room drafting table in Bay 2 under amber lamps',
    orientation: 'portrait',
    body: 'You step off the rain-slicked siding into Bay 2. Sodium lamps buzz against corrugated iron. The air smells of cold axle grease, wet concrete, and cheap tobacco drifting from the med-bay doorway, where a former army medic everyone calls Doc leans with a dented tin mug. In the corner, Priya Nair\'s three green CRTs hiss with static. Sgt. John Rossi watches you cross the deck without a word. Teague "Tig" already has fifty credits riding on how long you last. Inside the War Room, Gunther West taps an amber map with a chewed pen. Your first sortie leaves in an hour.',
    showCallsign: true,
  },
];
