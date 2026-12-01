import { isInsideGrid, tileCenter, tileKey, type Tile } from '../grid';
import { baseStats, refreshTowerStats } from '../towerStats';
import type { World } from '../world';

export interface BuildRequest {
  tower: string;
  tile: Tile;
}

/**
 * Building a tower (GDD §4.4): on a free tile off the path, paid in Glimmer. Returns the i18n
 * key of the reason a build is refused, or undefined when it is allowed (also used to preview it).
 */
export function buildRefusal(world: World, request: BuildRequest): string | undefined {
  const def = world.setup.towers[request.tower];
  const key = tileKey(request.tile);
  if (!def) return 'combat.reject.unknownTower';
  if (!isInsideGrid(request.tile) || world.pathKeys.has(key)) return 'combat.reject.tileBlocked';
  if (world.towers.some((tower) => tileKey(tower.tile) === key)) return 'combat.reject.tileBlocked';
  if (world.glimmer < def.cost) return 'combat.reject.notEnoughGlimmer';
  return undefined;
}

export function buildTower(world: World, request: BuildRequest): void {
  const reason = buildRefusal(world, request);
  const def = world.setup.towers[request.tower];
  if (reason !== undefined || !def) {
    world.fx.push({ type: 'commandRejected', reason: reason ?? 'combat.reject.unknownTower' });
    return;
  }
  world.glimmer -= def.cost;
  const tower = {
    id: world.nextId++,
    def,
    tile: request.tile,
    position: tileCenter(request.tile),
    cooldown: 0,
    stats: baseStats(def),
    strike: [],
    focus: null,
    boostedBy: [],
  };
  world.towers.push(tower);
  refreshTowerStats(world);
  world.fx.push({ type: 'towerBuilt', towerId: tower.id });
}
