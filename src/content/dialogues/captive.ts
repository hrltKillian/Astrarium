import type { DialogueLine } from '@/meta/dialogues';

/** The Captive (GDD §2.3), a shard of a Fallen in its sphere, who says a little more after every Night. */
export const CAPTIVE: readonly DialogueLine[] = [
  {
    id: 'captive_light',
    speaker: 'captive',
    priority: 100,
    once: true,
    when: [{ kind: 'nightsEnded', atLeast: 1 }],
  },
  {
    id: 'captive_seals',
    speaker: 'captive',
    priority: 90,
    once: true,
    when: [
      { kind: 'nightsEnded', atLeast: 2 },
      { kind: 'heard', id: 'captive_light' },
    ],
  },
  {
    id: 'captive_afraid',
    speaker: 'captive',
    priority: 80,
    once: true,
    when: [
      { kind: 'nightsEnded', atLeast: 3 },
      { kind: 'heard', id: 'captive_seals' },
    ],
  },
  {
    id: 'captive_hollow',
    speaker: 'captive',
    priority: 70,
    once: true,
    when: [
      { kind: 'nightsEnded', atLeast: 4 },
      { kind: 'heard', id: 'captive_afraid' },
    ],
  },
  {
    id: 'captive_clock',
    speaker: 'captive',
    priority: 60,
    once: true,
    when: [
      { kind: 'nightsEnded', atLeast: 5 },
      { kind: 'heard', id: 'captive_hollow' },
    ],
  },
  {
    id: 'captive_thanked',
    speaker: 'captive',
    priority: 85,
    once: true,
    when: [
      { kind: 'nightsWon', atLeast: 1 },
      { kind: 'heard', id: 'captive_afraid' },
    ],
  },
  {
    id: 'captive_choice',
    speaker: 'captive',
    priority: 50,
    once: true,
    when: [
      { kind: 'nightsEnded', atLeast: 6 },
      { kind: 'heard', id: 'captive_clock' },
    ],
  },
  {
    id: 'captive_dark',
    speaker: 'captive',
    priority: 75,
    once: true,
    when: [
      { kind: 'milestone', id: 'deep_night' },
      { kind: 'heard', id: 'captive_light' },
    ],
  },
  {
    id: 'captive_lines',
    speaker: 'captive',
    priority: 65,
    once: true,
    when: [
      { kind: 'lastCharacter', id: 'merid' },
      { kind: 'heard', id: 'captive_seals' },
    ],
  },
  {
    id: 'captive_dice',
    speaker: 'captive',
    priority: 65,
    once: true,
    when: [
      { kind: 'lastCharacter', id: 'alea' },
      { kind: 'heard', id: 'captive_seals' },
    ],
  },
  {
    id: 'captive_loudly',
    speaker: 'captive',
    priority: 40,
    once: true,
    when: [
      { kind: 'nightsEnded', atLeast: 8 },
      { kind: 'heard', id: 'captive_choice' },
    ],
  },
  { id: 'captive_silence', speaker: 'captive', priority: 0 },
  {
    id: 'captive_closer',
    speaker: 'captive',
    priority: 1,
    when: [{ kind: 'nightsEnded', atLeast: 3 }],
  },
];
