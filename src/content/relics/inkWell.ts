import { gainMana } from '@/sim/damage';
import { defineRelic } from '@/sim/definitions';
import { addHook } from '@/sim/triggers';

/** Ink Well (GDD §8): every Hollow slain brings 2 more mana. */
const ID = 'ink_well';

export default defineRelic({
  id: ID,
  equip: (world) => {
    addHook(world, {
      owner: ID,
      on: 'enemyKilled',
      priority: 0,
      handle: (current) => {
        gainMana(current, 2);
      },
    });
  },
});
