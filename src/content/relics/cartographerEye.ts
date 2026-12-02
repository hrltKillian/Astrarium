import { towerRelic } from '@/sim/relics';

/** Cartographer's Eye (GDD §8): every tower sees a tile further, but strikes softer. */
export default towerRelic('cartographer_eye', {
  modifiers: [
    { stat: 'range', op: 'add', value: 1 },
    { stat: 'damage', op: 'increased', value: -0.15 },
  ],
});
