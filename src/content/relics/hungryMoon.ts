import { defineRelic } from '@/sim/definitions';
import { count } from '@/sim/owned';
import { corePosition } from '@/sim/terrain';
import { addHook } from '@/sim/triggers';

/** Hungry Moon (GDD §8): every 25 Hollow slain, the Star Core mends by one point. */
const ID = 'hungry_moon';
const KILLS_PER_MEND = 25;

export default defineRelic({
  id: ID,
  equip: (world) => {
    addHook(world, {
      owner: ID,
      on: 'enemyKilled',
      priority: 2,
      handle: (current) => {
        if (count(current, ID) % KILLS_PER_MEND !== 0) return;
        current.coreHp = Math.min(current.setup.rules.coreHp, current.coreHp + 1);
        current.fx.push({ type: 'relic', relic: ID, at: corePosition(current) });
      },
    });
  },
});
