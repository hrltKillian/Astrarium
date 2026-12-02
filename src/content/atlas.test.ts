import { describe, expect, it } from 'vitest';
import { descriptionKey, nameKey } from '@/i18n/i18n';
import { RUN_COMBAT, RUN_SETUP } from './run';

/** Every entry the Atlas may open (GDD §10) has a name and a description. */
describe('atlas entries', () => {
  it('name and describe every tower, spell, relic and enemy', () => {
    const { base } = RUN_COMBAT;
    const entries = [
      ...Object.keys(base.towers).map((id) => ['tower', id] as const),
      ...base.spells.map(({ id }) => ['spell', id] as const),
      ...Object.keys(RUN_SETUP.loot.relics).map((id) => ['relic', id] as const),
      ...Object.keys(base.enemies).map((id) => ['enemy', id] as const),
    ];
    for (const [kind, id] of entries) {
      expect(() => nameKey(kind, id), `${kind} ${id}`).not.toThrow();
      expect(() => descriptionKey(kind, id), `${kind} ${id}`).not.toThrow();
    }
  });
});
