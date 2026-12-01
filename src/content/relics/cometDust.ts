import { runActions } from '@/sim/actions';
import { defineRelic } from '@/sim/definitions';
import { count } from '@/sim/owned';
import { corePosition } from '@/sim/terrain';
import { addHook } from '@/sim/triggers';

/** Comet Dust (GDD §8): every 20 Hollow slain, a rain of dust strikes every Hollow for 40. */
const ID = 'comet_dust';
const KILLS = 20;

export default defineRelic({
  id: ID,
  equip: (world) => {
    addHook(world, {
      owner: ID,
      on: 'enemyKilled',
      priority: 3,
      handle: (current) => {
        if (count(current, ID) % KILLS !== 0) return;
        for (const enemy of current.enemies) {
          if (enemy.alive) runActions(current, enemy, [{ type: 'damage', amount: 40 }]);
        }
        current.fx.push({ type: 'relic', relic: ID, at: corePosition(current) });
      },
    });
  },
});
