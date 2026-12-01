import { tileCenter, tileKey, type Tile } from '../grid';
import { layoutChanged } from '../layout';
import { isBuildable } from '../terrain';
import { baseStats } from '../towerStats';
import type { TowerDef } from '../definitions';
import type { PlacedTower } from '../sanctuaryDefinitions';
import type { Tower, World } from '../world';

export interface BuildRequest {
  tower: string;
  tile: Tile;
}

/**
 * Building a tower (GDD §4.4): on a free tile off the path, paid in Glimmer. Each copy of a type
 * already on the map makes the next one dearer, to encourage variety.
 */
export function buildCost(world: World, def: TowerDef): number {
  const copies = world.towers.filter((tower) => tower.base.id === def.id).length;
  return Math.round(def.cost * (1 + world.setup.rules.progression.copySurcharge * copies));
}

/** i18n key of the reason a build is refused, or undefined when it is allowed (also previewed). */
export function buildRefusal(world: World, request: BuildRequest): string | undefined {
  const def = world.setup.towers[request.tower];
  const key = tileKey(request.tile);
  if (!def) return 'combat.reject.unknownTower';
  if (!isBuildable(world, request.tile)) return 'combat.reject.tileBlocked';
  if (world.towers.some((tower) => tileKey(tower.tile) === key)) return 'combat.reject.tileBlocked';
  if (world.glimmer < buildCost(world, def)) return 'combat.reject.notEnoughGlimmer';
  return undefined;
}

export function buildTower(world: World, request: BuildRequest): void {
  const reason = buildRefusal(world, request);
  const def = world.setup.towers[request.tower];
  if (reason !== undefined || !def) {
    world.fx.push({ type: 'commandRejected', reason: reason ?? 'combat.reject.unknownTower' });
    return;
  }
  const cost = buildCost(world, def);
  world.glimmer -= cost;
  const placed = {
    tower: def.id,
    tile: request.tile,
    level: 1,
    branch: null,
    spent: cost,
  } as const;
  const tower = addTower(world, def, placed);
  layoutChanged(world);
  world.fx.push({ type: 'towerBuilt', towerId: tower.id });
}

function addTower(world: World, def: TowerDef, placed: PlacedTower): Tower {
  const tower: Tower = {
    id: world.nextId++,
    base: def,
    def,
    level: placed.level,
    branch: placed.branch,
    spent: placed.spent,
    builtWave: world.waves.next,
    disabled: 0,
    dispelled: 0,
    tile: placed.tile,
    position: tileCenter(placed.tile),
    cooldown: 0,
    stats: baseStats(def),
    strike: [],
    focus: null,
    boostedBy: [],
  };
  world.towers.push(tower);
  return tower;
}

/**
 * The towers the act's earlier combats left on the sanctuary (GDD §5.3), standing before the
 * first wave. They were paid for then, so they are never refunded in full.
 */
export function placeTowers(world: World, placed: readonly PlacedTower[]): void {
  for (const entry of placed) {
    const def = world.setup.towers[entry.tower];
    if (def) addTower(world, def, entry).builtWave = -1;
  }
  if (placed.length > 0) layoutChanged(world);
}

/** The towers standing at the end of a combat, as the sanctuary keeps them. */
export function placedTowers(world: World): PlacedTower[] {
  return world.towers.map(({ base, tile, level, branch, spent }) => ({
    tower: base.id,
    tile,
    level,
    branch,
    spent,
  }));
}
