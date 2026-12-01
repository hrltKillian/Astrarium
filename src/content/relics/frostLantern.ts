import { towerRelic } from '@/sim/relics';

/** Frost Lantern (GDD §8): the Rime's towers see half a tile further. */
export default towerRelic('frost_lantern', {
  school: 'rime',
  modifiers: [{ stat: 'range', op: 'add', value: 0.5 }],
});
