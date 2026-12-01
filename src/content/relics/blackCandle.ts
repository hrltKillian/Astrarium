import { defineRelic } from '@/sim/definitions';
import { lendEnemyModifiers, lendTowerModifiers } from '@/sim/owned';

/** Black Candle (GDD §8): every tower strikes 20% harder, but the Hollow hurry 10%. */
const ID = 'black_candle';

export default defineRelic({
  id: ID,
  equip: (world) => {
    lendTowerModifiers(world, ID, { modifiers: [{ stat: 'damage', op: 'increased', value: 0.2 }] });
    lendEnemyModifiers(world, ID, [{ stat: 'speed', op: 'increased', value: 0.1 }]);
  },
});
