import type { SortieScript } from '../../types/story';
import { EVENT_DEBT_01 } from './eventDebt01';
import { GANTRY_SCENE_01 } from './gantryScene01';
import { INTRO_DROZ } from './introDroz';
import { OP_1A_SAMPLE } from './op1aSample';
import { OP_1B_SCRAPYARD } from './op1bScrapyard';
import { OP_1C_ASHPIPE } from './op1cAshpipe';
import { SIDE_SALVAGE_01 } from './sideSalvage01';

export const OPS_REGISTRY: Record<string, SortieScript> = {
  [OP_1A_SAMPLE.contractId]: OP_1A_SAMPLE,
  [GANTRY_SCENE_01.contractId]: GANTRY_SCENE_01,
  [SIDE_SALVAGE_01.contractId]: SIDE_SALVAGE_01,
  [OP_1B_SCRAPYARD.contractId]: OP_1B_SCRAPYARD,
  [INTRO_DROZ.contractId]: INTRO_DROZ,
  [EVENT_DEBT_01.contractId]: EVENT_DEBT_01,
  [OP_1C_ASHPIPE.contractId]: OP_1C_ASHPIPE,
};

export const OPS_LIST: SortieScript[] = Object.values(OPS_REGISTRY).sort(
  (a, b) => (a.order ?? 99) - (b.order ?? 99)
);

export function getSortieScript(contractId: string): SortieScript | null {
  return OPS_REGISTRY[contractId] ?? null;
}
