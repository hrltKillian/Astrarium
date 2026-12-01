import { Container, Graphics } from 'pixi.js';
import { PALETTE } from '@/core/tokens';
import type { Point } from '@/core/vec2';
import type { World } from '@/sim/world';
import { drawConstellationPath } from '../constellationPath';
import { toScreen } from '../layout';

/**
 * Threads between towers, on the ground under them: constellation threads from each support to
 * the towers it boosts (GDD §4.4), and Merid's lines in gold (GDD §7.1), thicker for the
 * Meridian's. They only change with the layout, so they are redrawn only then.
 */
export interface TowerThreads {
  view: Container;
  update(world: World): void;
}

function drawGoldLine(ends: readonly [Point, Point], weight: number): Graphics {
  const [from, to] = ends;
  const line = new Graphics().moveTo(from.x, from.y).lineTo(to.x, to.y);
  line.stroke({ width: 1 + weight, color: PALETTE.gold, alpha: 0.55 });
  return line;
}

export function createTowerThreads(): TowerThreads {
  const view = new Container();
  let shown = '';
  return {
    view,
    update(world) {
      const boosts = world.towers.flatMap((tower) =>
        tower.boostedBy.map((supportId) => [supportId, tower.id] as const),
      );
      const key = `${boosts.join(';')}|${world.links.map((link) => `${String(link.from)}-${String(link.to)}`).join(';')}`;
      if (key === shown) return;
      shown = key;
      for (const child of view.removeChildren()) child.destroy();
      const positions = new Map<number, Point>(
        world.towers.map((tower) => [tower.id, toScreen(tower.position)]),
      );
      for (const link of world.links) {
        view.addChild(drawGoldLine([toScreen(link.ends[0]), toScreen(link.ends[1])], link.weight));
      }
      for (const [from, to] of boosts) {
        const ends = [positions.get(from), positions.get(to)];
        if (ends[0] && ends[1]) view.addChild(drawConstellationPath([ends[0], ends[1]]));
      }
    },
  };
}
