import { defineVial, type VialDef } from '@/sim/definitions';

/** The vials (GDD §8): used once in combat, each releasing its burst on every Hollow at once. */
const VIALS: readonly VialDef[] = [
  defineVial({
    id: 'vial_of_embers',
    burst: { actions: [{ type: 'applyStatus', status: 'burn', stacks: 2 }] },
  }),
  defineVial({
    id: 'vial_of_frost',
    burst: { actions: [{ type: 'applyStatus', status: 'frozen' }] },
  }),
  defineVial({ id: 'vial_of_light', burst: { glimmer: 60 } }),
  defineVial({ id: 'vial_of_stars', burst: { mana: 50, refresh: true } }),
  defineVial({ id: 'vial_of_mending', burst: { heal: 3 } }),
];

export const VIALS_BY_ID: Readonly<Record<string, VialDef>> = Object.fromEntries(
  VIALS.map((vial) => [vial.id, vial]),
);
