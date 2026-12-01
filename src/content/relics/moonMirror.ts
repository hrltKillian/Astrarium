import { towerRelic } from '@/sim/relics';

/** Moon Mirror (GDD §8): every tower may echo a tenth of its shots. */
export default towerRelic('moon_mirror', { modifiers: [{ stat: 'echo', op: 'add', value: 0.1 }] });
