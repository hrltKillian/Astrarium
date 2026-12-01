import { towerRelic } from '@/sim/relics';

/** Star Compass (GDD §8): every tower sees a little further. */
export default towerRelic('star_compass', {
  modifiers: [{ stat: 'range', op: 'add', value: 0.3 }],
});
