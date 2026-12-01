import { defineRelic } from '@/sim/definitions';
import { changeTowers } from '@/sim/owned';

/** Stubborn Embers (GDD §4.9, §8): the straight shots of the Pyre towers home in on their prey. */
export default defineRelic({
  id: 'stubborn_embers',
  equip: (world) => {
    changeTowers(world, 'stubborn_embers', (def) =>
      def.school === 'pyre' && 'projectile' in def && def.projectile.motion === 'straight'
        ? { ...def, projectile: { ...def.projectile, motion: 'homing' } }
        : def,
    );
  },
});
