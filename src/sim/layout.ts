import { refreshLinks } from './links';
import { refreshResonances } from './resonances';
import { refreshTowerStats } from './towerStats';
import type { World } from './world';

/**
 * Everything derived from the towers on the map (GDD §14.6: layoutChanged), recomputed when
 * a tower is built, upgraded or sold, or when a rank changes: resonances and Merid's lines,
 * then tower stats.
 */
export function layoutChanged(world: World): void {
  refreshResonances(world);
  refreshLinks(world);
  refreshTowerStats(world);
}
