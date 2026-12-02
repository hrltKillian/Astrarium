import type { DialogueLine } from '@/meta/dialogues';

/** The Void Peddler (GDD §2.3), who sells in the hub and between the stars. */
export const PEDDLER: readonly DialogueLine[] = [
  { id: 'peddler_hello', speaker: 'peddler', priority: 100, once: true },
  {
    id: 'peddler_between',
    speaker: 'peddler',
    priority: 60,
    once: true,
    when: [{ kind: 'nightsEnded', atLeast: 1 }],
  },
  {
    id: 'peddler_curses',
    speaker: 'peddler',
    priority: 50,
    once: true,
    when: [{ kind: 'nightsEnded', atLeast: 2 }],
  },
  {
    id: 'peddler_vials',
    speaker: 'peddler',
    priority: 45,
    once: true,
    when: [{ kind: 'nightsEnded', atLeast: 3 }],
  },
  {
    id: 'peddler_alea',
    speaker: 'peddler',
    priority: 45,
    once: true,
    when: [{ kind: 'lastCharacter', id: 'alea' }],
  },
  {
    id: 'peddler_stock',
    speaker: 'peddler',
    priority: 55,
    once: true,
    when: [{ kind: 'milestone', id: 'first_dawn' }],
  },
  {
    id: 'peddler_shepherd',
    speaker: 'peddler',
    priority: 50,
    once: true,
    when: [{ kind: 'nightsWon', atLeast: 1 }],
  },
  {
    id: 'peddler_customers',
    speaker: 'peddler',
    priority: 40,
    once: true,
    when: [{ kind: 'nightsEnded', atLeast: 4 }],
  },
  {
    id: 'peddler_dark',
    speaker: 'peddler',
    priority: 60,
    once: true,
    when: [{ kind: 'milestone', id: 'deep_night' }],
  },
  {
    id: 'peddler_clock',
    speaker: 'peddler',
    priority: 35,
    once: true,
    when: [{ kind: 'nightsEnded', atLeast: 7 }],
  },
  { id: 'peddler_price', speaker: 'peddler', priority: 0 },
  {
    id: 'peddler_spend',
    speaker: 'peddler',
    priority: 1,
    when: [{ kind: 'lastNight', outcome: 'victory' }],
  },
];
