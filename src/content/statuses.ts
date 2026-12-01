import { defineStatus } from '@/sim/definitions';

/** Statuses of the three demo schools (GDD §4.5), pure data. */
export const burn = defineStatus({
  id: 'burn',
  school: 'pyre',
  duration: 3,
  maxStacks: 5,
  damagePerSecond: 2,
});

/** Four slows in a row freeze the enemy. */
export const slow = defineStatus({
  id: 'slow',
  school: 'rime',
  duration: 2.5,
  maxStacks: 4,
  modifiers: [{ stat: 'speed', op: 'increased', value: -0.15 }],
  becomes: 'frozen',
});

/** Frozen enemies stand still and are brittle (GDD §4.5: Fragilisé). */
export const frozen = defineStatus({
  id: 'frozen',
  school: 'rime',
  duration: 1.5,
  maxStacks: 1,
  modifiers: [
    { stat: 'speed', op: 'override', value: 0 },
    { stat: 'damageTaken', op: 'increased', value: 0.25 },
  ],
});

/** The next hit leaps on to a neighbour. */
export const electrified = defineStatus({
  id: 'electrified',
  school: 'tempest',
  duration: 4,
  maxStacks: 1,
  discharge: { range: 1.8, share: 0.6 },
});

/** A thunderclap stops the Hollow dead for a moment (GDD §4.5: the Storm Drum). */
export const stunned = defineStatus({
  id: 'stunned',
  school: 'tempest',
  duration: 0.7,
  maxStacks: 1,
  modifiers: [{ stat: 'speed', op: 'override', value: 0 }],
});

/** Snake eyes (GDD §7.2: the Knucklebones' 1-1): a cursed haste, in the Void's colours. */
export const hastened = defineStatus({
  id: 'hastened',
  school: 'void',
  duration: 4,
  maxStacks: 1,
  modifiers: [{ stat: 'speed', op: 'increased', value: 0.4 }],
});

export const STATUSES = Object.fromEntries(
  [burn, slow, frozen, electrified, stunned, hastened].map((status) => [status.id, status]),
);
