import { describe, expect, it } from 'vitest';
import { discover, entryOf, isDiscovered, sightings } from './atlas';
import { NEW_PROFILE } from './profile';

describe('atlas', () => {
  it('opens what a combat showed: the Grimoire carried and the enemies that came', () => {
    const grimoire = {
      towers: { lantern: 1 as const },
      spells: ['rain'],
      relics: ['tooth'],
      curses: ['blight'],
    };
    expect(sightings(['prowler'], grimoire)).toEqual([
      'tower:lantern',
      'spell:rain',
      'relic:tooth',
      'enemy:prowler',
    ]);
  });

  it('keeps each entry once, in the order it was met', () => {
    const once = discover(NEW_PROFILE, ['enemy:prowler', 'tower:lantern', 'enemy:prowler']);
    expect(once.atlas).toEqual(['enemy:prowler', 'tower:lantern']);
    expect(discover(once, ['tower:lantern'])).toBe(once);
    expect(isDiscovered(once, 'enemy', 'prowler')).toBe(true);
    expect(isDiscovered(once, 'enemy', 'colossus')).toBe(false);
    expect(entryOf('relic', 'tooth')).toBe('relic:tooth');
  });
});
