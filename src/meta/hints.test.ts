import { describe, expect, it } from 'vitest';
import { hinted, isHinted } from './hints';
import { NEW_PROFILE } from './profile';

describe('hints', () => {
  it('gives each hint once', () => {
    const profile = hinted(NEW_PROFILE, 'map');
    expect(isHinted(NEW_PROFILE, 'map')).toBe(false);
    expect(isHinted(profile, 'map')).toBe(true);
    expect(hinted(profile, 'map')).toBe(profile);
    expect(hinted(profile, 'combat').hinted).toEqual(['map', 'combat']);
  });
});
