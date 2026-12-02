import { defineTower } from '@/sim/definitions';

/**
 * The Meridian (GDD §7.1, Merid's own tower): a pylon that never attacks. It links every tower
 * of its row and column, whatever the distance, each link counting twice. Its school, the
 * Dawn, has no resonance in the demo.
 */
/** No reliquary holds it: it is Merid's own tower (GDD §7). */
export const rarity = null;

export default defineTower({
  id: 'meridian',
  archetype: 'support',
  school: 'dawn',
  cost: 70,
  range: 0,
  buffs: [],
  linksAcross: true,
  visual: 'tower/meridian',
});
