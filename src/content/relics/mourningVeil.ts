import { hollowRelic } from '@/sim/relics';

/** Mourning Veil (GDD §8): the Hollow take 10% more damage. */
export default hollowRelic('mourning_veil', [{ stat: 'damageTaken', op: 'increased', value: 0.1 }]);
