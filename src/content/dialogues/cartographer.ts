import type { DialogueLine } from '@/meta/dialogues';

/** The blind Cartographer (GDD §2.3), keeper of the Atlas, who sees through the stars. */
export const CARTOGRAPHER: readonly DialogueLine[] = [
  { id: 'carto_meeting', speaker: 'cartographer', priority: 100, once: true },
  {
    id: 'carto_names',
    speaker: 'cartographer',
    priority: 60,
    once: true,
    when: [{ kind: 'nightsEnded', atLeast: 1 }],
  },
  {
    id: 'carto_omens',
    speaker: 'cartographer',
    priority: 50,
    once: true,
    when: [{ kind: 'nightsEnded', atLeast: 2 }],
  },
  {
    id: 'carto_roads',
    speaker: 'cartographer',
    priority: 45,
    once: true,
    when: [{ kind: 'nightsEnded', atLeast: 3 }],
  },
  {
    id: 'carto_moon',
    speaker: 'cartographer',
    priority: 40,
    once: true,
    when: [{ kind: 'milestone', id: 'rime_choir' }],
  },
  {
    id: 'carto_sun',
    speaker: 'cartographer',
    priority: 40,
    once: true,
    when: [{ kind: 'milestone', id: 'pyre_vigil' }],
  },
  {
    id: 'carto_thunder',
    speaker: 'cartographer',
    priority: 40,
    once: true,
    when: [{ kind: 'milestone', id: 'storm_rite' }],
  },
  {
    id: 'carto_crook',
    speaker: 'cartographer',
    priority: 55,
    once: true,
    when: [{ kind: 'nightsWon', atLeast: 1 }],
  },
  {
    id: 'carto_count',
    speaker: 'cartographer',
    priority: 35,
    once: true,
    when: [{ kind: 'nightsEnded', atLeast: 6 }],
  },
  {
    id: 'carto_lights',
    speaker: 'cartographer',
    priority: 60,
    once: true,
    when: [
      { kind: 'heard', id: 'carto_count' },
      { kind: 'nightsWon', atLeast: 2 },
    ],
  },
  {
    id: 'carto_margins',
    speaker: 'cartographer',
    priority: 30,
    once: true,
    when: [{ kind: 'nightsEnded', atLeast: 4 }],
  },
  { id: 'carto_open', speaker: 'cartographer', priority: 0 },
  {
    id: 'carto_redraw',
    speaker: 'cartographer',
    priority: 1,
    when: [{ kind: 'lastNight', outcome: 'defeat' }],
  },
];
