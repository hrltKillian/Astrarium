import { Container } from 'pixi.js';
import type { Point } from '@/core/vec2';
import type { World } from '@/sim/world';
import { drawConstellationPath } from '../constellationPath';
import { toScreen } from '../layout';

/**
 * Constellation threads from each support to the towers it boosts (GDD §4.4), on the ground
 * under the towers. They only change with the layout, so they are redrawn only then.
 */
export interface SupportLinks {
  view: Container;
  update(world: World): void;
}

export function createSupportLinks(): SupportLinks {
  const view = new Container();
  let shown = '';
  return {
    view,
    update(world) {
      const links = world.towers.flatMap((tower) =>
        tower.boostedBy.map((supportId) => [supportId, tower.id] as const),
      );
      const key = links.join(';');
      if (key === shown) return;
      shown = key;
      for (const child of view.removeChildren()) child.destroy();
      const positions = new Map<number, Point>(
        world.towers.map((tower) => [tower.id, toScreen(tower.position)]),
      );
      for (const [from, to] of links) {
        const ends = [positions.get(from), positions.get(to)];
        if (ends[0] && ends[1]) view.addChild(drawConstellationPath([ends[0], ends[1]]));
      }
    },
  };
}
