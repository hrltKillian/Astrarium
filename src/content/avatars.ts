import { defineAvatar } from '@/sim/definitions';

/** The avatar every Astromancer wears on the map (GDD §4.7); each brings their own aura and ability. */
export const astromancer = defineAvatar({
  id: 'astromancer',
  speed: 3,
  range: 2,
  cooldown: 1.2,
  onHit: [{ type: 'damage', amount: 4 }],
  projectile: {
    motion: 'straight',
    aim: 'lead',
    speed: 10,
    persistence: 0.5,
    radius: 0.12,
    visual: 'projectile/starBolt',
  },
  visual: 'avatar/astromancer',
});
