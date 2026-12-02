import { describe, expect, it } from 'vitest';
import { defineCharacter } from '@/run/definitions';
import { AVATAR } from '@/sim/testSetup';
import { afterNight, isUnlocked, NEW_PROFILE } from './profile';

const grimoire = { towers: {}, spells: [], relics: [], curses: [] };
const first = defineCharacter({ id: 'first', avatar: AVATAR, grimoire, unlock: 'start' });
const later = defineCharacter({ id: 'later', avatar: AVATAR, grimoire, unlock: 'firstNight' });

describe('the profile', () => {
  it('unlocks the second Astromancer once a Night has ended', () => {
    expect([isUnlocked(NEW_PROFILE, first), isUnlocked(NEW_PROFILE, later)]).toEqual([true, false]);
    const ended = afterNight(NEW_PROFILE, { won: false, stardust: 0, character: 'first' });
    expect(isUnlocked(ended, later)).toBe(true);
  });

  it('keeps the Nights won and the Stardust they brought', () => {
    const profile = afterNight(NEW_PROFILE, { won: true, stardust: 42, character: 'first' });
    expect(profile).toMatchObject({ nightsEnded: 1, nightsWon: 1, stardust: 42 });
  });
});
