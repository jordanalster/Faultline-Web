import type { SortieScript } from '../../types/story';
import { GANTRY_SCENE_01 } from './gantryScene01';
import { OP_1A_SAMPLE } from './op1aSample';
import { OP_1B_SCRAPYARD } from './op1bScrapyard';
import { SIDE_SALVAGE_01 } from './sideSalvage01';

export const OPS_REGISTRY: Record<string, SortieScript> = {
  [OP_1A_SAMPLE.contractId]: OP_1A_SAMPLE,
  [GANTRY_SCENE_01.contractId]: GANTRY_SCENE_01,
  [SIDE_SALVAGE_01.contractId]: SIDE_SALVAGE_01,
  [OP_1B_SCRAPYARD.contractId]: OP_1B_SCRAPYARD,
};

export const OPS_LIST: SortieScript[] = Object.values(OPS_REGISTRY).sort(
  (a, b) => (a.order ?? 99) - (b.order ?? 99)
);

export function getSortieScript(contractId: string): SortieScript | null {
  return OPS_REGISTRY[contractId] ?? null;
}
