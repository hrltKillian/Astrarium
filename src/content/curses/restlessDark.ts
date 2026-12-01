import { defineRelic } from '@/sim/definitions';
import { lendEnemyModifiers } from '@/sim/owned';

/** Restless Dark (GDD §8, a curse): the Hollow hurry. */
const ID = 'restless_dark';

export default defineRelic({
  id: ID,
  equip: (world) => {
    lendEnemyModifiers(world, ID, [{ stat: 'speed', op: 'increased', value: 0.1 }]);
  },
});
