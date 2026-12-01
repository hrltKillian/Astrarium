import { defineRelic } from '@/sim/definitions';
import { lendEnemyModifiers, withdrawEnemyModifiers } from '@/sim/owned';
import { addHook } from '@/sim/triggers';

/** Inverted Hourglass (GDD §8): the first wave of each combat crawls at half speed. */
const ID = 'inverted_hourglass';

export default defineRelic({
  id: ID,
  equip: (world) => {
    addHook(world, {
      owner: ID,
      on: 'waveStarted',
      priority: 0,
      handle: (current, { wave }) => {
        if (wave === 1)
          lendEnemyModifiers(current, ID, [{ stat: 'speed', op: 'more', value: -0.5 }]);
        else withdrawEnemyModifiers(current, ID);
      },
    });
  },
});
