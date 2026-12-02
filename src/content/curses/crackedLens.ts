import { towerRelic } from '@/sim/relics';

/** Cracked Lens (GDD §8, a curse): every tower sees a little less far. */
export default towerRelic('cracked_lens', {
  modifiers: [{ stat: 'range', op: 'increased', value: -0.1 }],
});
