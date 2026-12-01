import { defineRelic } from '@/sim/definitions';
import { lendTowerModifiers } from '@/sim/owned';

/** Cartographer's Eye (GDD §8): every tower sees a tile further, but strikes softer. */
export default defineRelic({
  id: 'cartographer_eye',
  equip: (world) => {
    lendTowerModifiers(world, 'cartographer_eye', {
      modifiers: [
        { stat: 'range', op: 'add', value: 1 },
        { stat: 'damage', op: 'increased', value: -0.15 },
      ],
    });
  },
});
