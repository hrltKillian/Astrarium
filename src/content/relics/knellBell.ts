import { runActionsAround } from '@/sim/actions';
import { defineRelic } from '@/sim/definitions';
import { addHook } from '@/sim/triggers';

/** Knell Bell (GDD §8): each death tolls, and the Hollow around it falter. */
const ID = 'knell_bell';

export default defineRelic({
  id: ID,
  equip: (world) => {
    addHook(world, {
      owner: ID,
      on: 'enemyKilled',
      priority: 1,
      handle: (current, { enemy }) => {
        const area = { center: enemy.position, radius: 1.2 };
        runActionsAround(current, area, [{ type: 'applyStatus', status: 'slow' }]);
      },
    });
  },
});
