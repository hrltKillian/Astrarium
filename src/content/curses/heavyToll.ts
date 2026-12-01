import { defineRelic } from '@/sim/definitions';
import { addHook } from '@/sim/triggers';

/** Heavy Toll (GDD §8, a curse): every Hollow that gets through takes one more Star Core point. */
const ID = 'heavy_toll';

export default defineRelic({
  id: ID,
  equip: (world) => {
    addHook(world, {
      owner: ID,
      on: 'enemyLeaked',
      priority: 0,
      handle: (current, { enemy }) => {
        current.coreHp = Math.max(0, current.coreHp - 1);
        current.fx.push({ type: 'relic', relic: ID, at: enemy.position });
      },
    });
  },
});
