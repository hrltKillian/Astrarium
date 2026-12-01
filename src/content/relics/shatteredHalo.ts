import { defineRelic } from '@/sim/definitions';
import { addHook } from '@/sim/triggers';

/** Shattered Halo (GDD §8): every reaction brings 6 Glimmer. */
const ID = 'shattered_halo';

export default defineRelic({
  id: ID,
  equip: (world) => {
    addHook(world, {
      owner: ID,
      on: 'reactionTriggered',
      priority: 0,
      handle: (current) => {
        current.glimmer += 6;
      },
    });
  },
});
