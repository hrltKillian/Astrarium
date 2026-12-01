import { defineRelic } from '@/sim/definitions';
import { addHook } from '@/sim/triggers';

/** Gilded Scales (GDD §8): every wave that begins brings 15 Glimmer. */
const ID = 'gilded_scales';

export default defineRelic({
  id: ID,
  equip: (world) => {
    addHook(world, {
      owner: ID,
      on: 'waveStarted',
      priority: 0,
      handle: (current) => {
        current.glimmer += 15;
      },
    });
  },
});
