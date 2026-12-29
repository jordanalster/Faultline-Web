import type { SortieScript } from '../../types/story';
import { OP_1A_SAMPLE } from './op1aSample';

export const OPS_REGISTRY: Record<string, SortieScript> = {
  [OP_1A_SAMPLE.contractId]: OP_1A_SAMPLE,
};

export const OPS_LIST: SortieScript[] = Object.values(OPS_REGISTRY);

export function getSortieScript(contractId: string): SortieScript | null {
  return OPS_REGISTRY[contractId] ?? null;
}
