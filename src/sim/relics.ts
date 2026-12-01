import type { RelicDef } from './definitions';
import { layoutChanged } from './layout';
import { releaseOwner } from './owned';
import type { World } from './world';

/** Equipping and removing relics (GDD §8): what they hung is owned by their id. */
export function equipRelic(world: World, relic: RelicDef): void {
  if (world.relics.includes(relic.id)) return;
  relic.equip(world);
  world.relics.push(relic.id);
  layoutChanged(world);
}

export function unequipRelic(world: World, id: string): void {
  releaseOwner(world, id);
  world.relics = world.relics.filter((relic) => relic !== id);
  layoutChanged(world);
}
