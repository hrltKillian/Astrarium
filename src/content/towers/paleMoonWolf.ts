import { defineTower } from '@/sim/definitions';

/** Pale Moon Wolf (pulse): a howl around it that wounds a little and slows. */
export default defineTower({
  id: 'pale_moon_wolf',
  archetype: 'pulse',
  school: 'rime',
  cost: 70,
  range: 1.6,
  cooldown: 1.8,
  onHit: [
    { type: 'damage', amount: 3 },
    { type: 'applyStatus', status: 'slow' },
  ],
  visual: 'tower/pale_moon_wolf',
});
