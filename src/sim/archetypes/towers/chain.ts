import { runActions, scaleDamage } from '../../actions';
import { firstInRange, nearestTo } from '../../queries';
import type { Enemy, Tower, World } from '../../world';

/** Chain archetype (GDD §4.4): an instant strike that jumps from enemy to enemy, weakening each time. */
export function strikeChain(world: World, tower: Tower): boolean {
  const { def, stats } = tower;
  if (def.archetype !== 'chain') return false;
  const first = firstInRange(world, tower.position, stats.range);
  if (!first) return false;
  const links: Enemy[] = [first];
  for (let jump = 0; jump < def.chain.jumps; jump++) {
    const from = links.at(-1) ?? first;
    const next = nearestTo(world, {
      center: from.position,
      range: def.chain.jumpRange,
      exclude: new Set(links),
    });
    if (!next) break;
    links.push(next);
  }
  world.fx.push({
    type: 'chain',
    towerId: tower.id,
    points: [tower.position, ...links.map((e) => e.position)],
  });
  let factor = stats.damage;
  for (const enemy of links) {
    runActions(world, enemy, scaleDamage(def.onHit, factor));
    factor *= def.chain.falloff;
  }
  return true;
}
