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
    expect(isUnlocked(afterNight(NEW_PROFILE), later)).toBe(true);
  });
});
