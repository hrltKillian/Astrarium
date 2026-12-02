import { describe, expect, it } from 'vitest';
import { isMessageKey } from '@/i18n/i18n';
import { HINT_MOMENTS } from '@/meta/hints';
import type { World } from '@/sim/world';
import { hintsOf } from './hints';

describe('the hints of a combat', () => {
  it('come with its first two waves and its first leak', () => {
    const fx: World['fx'] = [
      { type: 'waveStart', wave: 1 },
      { type: 'waveStart', wave: 3 },
      { type: 'leak', enemyId: 1, at: { x: 0, y: 0 } },
      { type: 'waveStart', wave: 2 },
    ];
    expect(hintsOf({ fx } as World)).toEqual(['wave1', 'leak', 'wave2']);
  });

  it('each have a text', () => {
    for (const moment of HINT_MOMENTS) expect(isMessageKey(`hint.${moment}`), moment).toBe(true);
  });
});
