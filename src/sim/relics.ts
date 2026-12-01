import type { RelicDef } from './definitions';
import { layoutChanged } from './layout';
import { lendEnemyModifiers, lendTowerModifiers, releaseOwner, type TowerLoan } from './owned';
import type { EnemyStat } from './definitions';
import type { Modifier } from './stats';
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

/** A relic that only lends modifiers to the towers (some, or all of them). */
export function towerRelic(id: string, loan: TowerLoan): RelicDef {
  return {
    id,
    equip: (world) => {
      lendTowerModifiers(world, id, loan);
    },
  };
}

/** A relic that only lends modifiers to the Hollow. */
export function hollowRelic(id: string, modifiers: readonly Modifier<EnemyStat>[]): RelicDef {
  return {
    id,
    equip: (world) => {
      lendEnemyModifiers(world, id, modifiers);
    },
  };
}
