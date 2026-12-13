import type { Station } from './types';
import { santa } from './santa';

/** Every station, in display order after the lead. Station Droids add exactly one line each. */
export const STATIONS: Station[] = [
  santa,
];
import { shopping } from './shopping'; STATIONS.push(shopping);
import { baking } from './baking'; STATIONS.push(baking);
import { tree } from './tree'; STATIONS.push(tree);
import { plans } from './plans'; STATIONS.push(plans);

export function stationById(id: string): Station | undefined {
  return STATIONS.find((s) => s.id === id);
}
