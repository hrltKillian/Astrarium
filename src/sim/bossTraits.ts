import type { Tile } from './grid';
import { layoutChanged } from './layout';
import { spawnGroup } from './spawn';
import { openBreach, spreadInk } from './terrain';
import { every, type Behaviour } from './traitClock';
import type { World } from './world';
import { distance } from '@/core/vec2';

/**
 * The Ink Shepherd's later phases (GDD §4.8): a second breach torn open, from which it keeps
 * calling Hollow; then the sanctuary blotted out around the towers nearest to it.
 */
export const OPEN_BREACH: Behaviour<'openBreach'> = {
  tick: ({ world, clock }, trait) => {
    if (clock === 1) {
      const route = openBreach(world);
      if (route !== undefined) world.fx.push({ type: 'breach', route });
    }
    const def = world.setup.enemies[trait.enemy];
    if (!def || !every(clock, trait.every)) return;
    const route = world.routes.length - 1;
    for (let index = 0; index < trait.count; index++) spawnGroup(world, def, { route });
  },
};

function tilesAround(tile: Tile, radius: number): Tile[] {
  const tiles: Tile[] = [];
  for (let dy = -radius; dy <= radius; dy++) {
    for (let dx = -radius; dx <= radius; dx++) tiles.push([tile[0] + dx, tile[1] + dy]);
  }
  return tiles;
}

function nearestTower(world: World, at: { x: number; y: number }) {
  return [...world.towers].sort((a, b) => distance(a.position, at) - distance(b.position, at))[0];
}

export const INK_ERASE: Behaviour<'inkErase'> = {
  tick: ({ world, enemy, clock }, trait) => {
    if (!every(clock, trait.every)) return;
    const target = nearestTower(world, enemy.position);
    if (!target) return;
    const tiles = tilesAround(target.tile, trait.radius);
    spreadInk(world, tiles);
    layoutChanged(world);
    world.fx.push({ type: 'inkErase', tiles });
  },
};
