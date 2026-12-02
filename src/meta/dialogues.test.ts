import { describe, expect, it } from 'vitest';
import { archived, hasNews, hear, lineOf, type DialogueLine } from './dialogues';
import { NEW_PROFILE, type Profile } from './profile';

const LINES: readonly DialogueLine[] = [
  { id: 'greeting', speaker: 'clockmaker', priority: 9, once: true },
  {
    id: 'after_win',
    speaker: 'clockmaker',
    priority: 5,
    once: true,
    when: [{ kind: 'nightsWon', atLeast: 1 }],
  },
  {
    id: 'echo',
    speaker: 'clockmaker',
    priority: 3,
    once: true,
    when: [{ kind: 'heard', id: 'greeting' }],
  },
  { id: 'idle', speaker: 'clockmaker', priority: 0 },
  { id: 'whisper', speaker: 'captive', priority: 0 },
];

function heard(profile: Profile, ids: readonly string[]): Profile {
  return { ...profile, heard: ids };
}

describe('dialogues', () => {
  it('says the highest priority line whose conditions hold', () => {
    expect(lineOf(NEW_PROFILE, LINES, 'clockmaker')?.id).toBe('greeting');
    expect(lineOf(heard(NEW_PROFILE, ['greeting']), LINES, 'clockmaker')?.id).toBe('echo');
    const won = { ...heard(NEW_PROFILE, ['greeting']), nightsWon: 1 };
    expect(lineOf(won, LINES, 'clockmaker')?.id).toBe('after_win');
  });

  it('says a line once only, then falls back on the repeatable one', () => {
    let profile = NEW_PROFILE;
    for (let i = 0; i < 3; i++) {
      const line = lineOf(profile, LINES, 'clockmaker');
      if (line) profile = hear(profile, line);
    }
    expect(profile.heard).toEqual(['greeting', 'echo', 'idle']);
    expect(lineOf(profile, LINES, 'clockmaker')?.id).toBe('idle');
    expect(hear(profile, LINES[3] as DialogueLine)).toBe(profile);
  });

  it('marks a speaker with news only while a once-line waits', () => {
    expect(hasNews(NEW_PROFILE, LINES, 'clockmaker')).toBe(true);
    expect(hasNews(NEW_PROFILE, LINES, 'captive')).toBe(false);
    expect(hasNews(heard(NEW_PROFILE, ['greeting', 'echo']), LINES, 'clockmaker')).toBe(false);
  });

  it('keeps in the Archives the once-lines heard, in the order they were said', () => {
    const profile = heard(NEW_PROFILE, ['echo', 'idle', 'greeting']);
    expect(archived(profile, LINES).map((line) => line.id)).toEqual(['echo', 'greeting']);
  });

  it('speaks of the last Night and of who played it', () => {
    const lines: DialogueLine[] = [
      {
        id: 'lost',
        speaker: 'peddler',
        priority: 2,
        when: [{ kind: 'lastNight', outcome: 'defeat' }],
      },
      {
        id: 'dice',
        speaker: 'peddler',
        priority: 1,
        when: [{ kind: 'lastCharacter', id: 'alea' }],
      },
    ];
    const profile: Profile = {
      ...NEW_PROFILE,
      lastNight: { outcome: 'victory', character: 'alea' },
    };
    expect(lineOf(profile, lines, 'peddler')?.id).toBe('dice');
    expect(lineOf(NEW_PROFILE, lines, 'peddler')).toBeUndefined();
  });
});
