import { defineRelic } from '@/sim/definitions';
import { lendTowerModifiers } from '@/sim/owned';

/** Cracked Lens (GDD §8, a curse): every tower sees a little less far. */
const ID = 'cracked_lens';

export default defineRelic({
  id: ID,
  equip: (world) => {
    lendTowerModifiers(world, ID, { modifiers: [{ stat: 'range', op: 'increased', value: -0.1 }] });
  },
});
