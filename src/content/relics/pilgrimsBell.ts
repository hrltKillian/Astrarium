import { defineRelic } from '@/sim/definitions';
import { count } from '@/sim/owned';
import { addHook } from '@/sim/triggers';

/** Pilgrim's Bell (GDD §8): the first Hollow to get through in each wave costs no Star Core. */
const ID = 'pilgrims_bell';

export default defineRelic({
  id: ID,
  equip: (world) => {
    addHook(world, {
      owner: ID,
      on: 'waveStarted',
      priority: 0,
      handle: (current, { wave }) => {
        current.owned.counters.set(ID, wave * 1000);
      },
    });
    addHook(world, {
      owner: ID,
      on: 'enemyLeaked',
      priority: -10,
      handle: (current, { enemy }) => {
        if (count(current, ID) % 1000 !== 1) return;
        current.coreHp = Math.min(
          current.setup.rules.coreHp,
          current.coreHp + enemy.def.leakDamage,
        );
        current.fx.push({ type: 'relic', relic: ID, at: enemy.position });
      },
    });
  },
});
