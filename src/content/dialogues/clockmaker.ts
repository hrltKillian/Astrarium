import type { DialogueLine } from '@/meta/dialogues';

/** The Clockmaker (GDD §2.3): the guardian automaton, who knows more than she says. */
export const CLOCKMAKER: readonly DialogueLine[] = [
  { id: 'clock_waking', speaker: 'clockmaker', priority: 100, once: true },
  {
    id: 'clock_first_fall',
    speaker: 'clockmaker',
    priority: 60,
    once: true,
    when: [
      { kind: 'nightsEnded', atLeast: 1 },
      { kind: 'lastNight', outcome: 'defeat' },
    ],
  },
  {
    id: 'clock_shepherd',
    speaker: 'clockmaker',
    priority: 90,
    once: true,
    when: [{ kind: 'nightsWon', atLeast: 1 }],
  },
  {
    id: 'clock_mechanism',
    speaker: 'clockmaker',
    priority: 50,
    once: true,
    when: [{ kind: 'nightsEnded', atLeast: 2 }],
  },
  {
    id: 'clock_captive',
    speaker: 'clockmaker',
    priority: 45,
    once: true,
    when: [{ kind: 'nightsEnded', atLeast: 3 }],
  },
  {
    id: 'clock_alea',
    speaker: 'clockmaker',
    priority: 40,
    once: true,
    when: [{ kind: 'lastCharacter', id: 'alea' }],
  },
  {
    id: 'clock_merid',
    speaker: 'clockmaker',
    priority: 40,
    once: true,
    when: [{ kind: 'lastCharacter', id: 'merid' }],
  },
  {
    id: 'clock_dark',
    speaker: 'clockmaker',
    priority: 70,
    once: true,
    when: [{ kind: 'milestone', id: 'deep_night' }],
  },
  {
    id: 'clock_keeper',
    speaker: 'clockmaker',
    priority: 35,
    once: true,
    when: [{ kind: 'nightsEnded', atLeast: 5 }],
  },
  {
    id: 'clock_thinner',
    speaker: 'clockmaker',
    priority: 55,
    once: true,
    when: [{ kind: 'nightsWon', atLeast: 2 }],
  },
  {
    id: 'clock_lies',
    speaker: 'clockmaker',
    priority: 65,
    once: true,
    when: [{ kind: 'heard', id: 'captive_clock' }],
  },
  {
    id: 'clock_volunteer',
    speaker: 'clockmaker',
    priority: 30,
    once: true,
    when: [{ kind: 'nightsEnded', atLeast: 8 }],
  },
  { id: 'clock_patient', speaker: 'clockmaker', priority: 0 },
  {
    id: 'clock_good_night',
    speaker: 'clockmaker',
    priority: 1,
    when: [{ kind: 'lastNight', outcome: 'victory' }],
  },
  {
    id: 'clock_mend',
    speaker: 'clockmaker',
    priority: 1,
    when: [{ kind: 'lastNight', outcome: 'defeat' }],
  },
];
