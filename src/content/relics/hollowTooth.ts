import { defineRelic } from '@/sim/definitions';
import { addHook } from '@/sim/triggers';

/** Hollow Tooth (GDD §8): every Hollow that gets through leaves a little Glimmer behind. */
const ID = 'hollow_tooth';

export default defineRelic({
  id: ID,
  equip: (world) => {
    addHook(world, {
      owner: ID,
      on: 'enemyLeaked',
      priority: 0,
      handle: (current, { enemy }) => {
        current.glimmer += 10;
        current.fx.push({ type: 'relic', relic: ID, at: enemy.position });
      },
    });
  },
});
