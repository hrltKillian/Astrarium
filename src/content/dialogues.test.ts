import { describe, expect, it } from 'vitest';
import { isMessageKey, nameKey } from '@/i18n/i18n';
import { SPEAKERS } from '@/meta/dialogues';
import { RUN_SETUP } from './run';
import { DIALOGUES } from './dialogues';
import { MILESTONES } from './milestones';

/** The hub's lines (GDD §2.3) are said by someone, written, and only wait on what exists. */
describe('dialogue lines', () => {
  it('have unique ids and a text each', () => {
    const ids = DIALOGUES.map((line) => line.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) expect(isMessageKey(`dialogue.${id}`), id).toBe(true);
  });

  it('give every speaker a name and a line it can always say', () => {
    for (const speaker of SPEAKERS) {
      expect(() => nameKey('speaker', speaker)).not.toThrow();
      const fallback = DIALOGUES.find(
        (line) => line.speaker === speaker && !line.once && (line.when ?? []).length === 0,
      );
      expect(fallback, speaker).toBeDefined();
    }
  });

  it('only wait on lines, milestones and Astromancers that exist', () => {
    const ids = new Set(DIALOGUES.map((line) => line.id));
    const milestones = new Set(MILESTONES.map((milestone) => milestone.id));
    const characters = new Set(RUN_SETUP.characters.map((character) => character.id));
    for (const condition of DIALOGUES.flatMap((line) => line.when ?? [])) {
      if (condition.kind === 'heard') expect(ids.has(condition.id), condition.id).toBe(true);
      if (condition.kind === 'milestone') {
        expect(milestones.has(condition.id), condition.id).toBe(true);
      }
      if (condition.kind === 'lastCharacter') {
        expect(characters.has(condition.id), condition.id).toBe(true);
      }
    }
  });
});
