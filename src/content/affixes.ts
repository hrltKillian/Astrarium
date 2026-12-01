import { defineAffix } from '@/sim/definitions';

/** Affixes (GDD §4.8): traits that turn a normal enemy into an elite, pure data. */
const AFFIX_LIST = [
  defineAffix({
    id: 'armored',
    traits: [{ type: 'modifiers', modifiers: [{ stat: 'armor', op: 'add', value: 4 }] }],
  }),
  defineAffix({
    id: 'hasty',
    traits: [{ type: 'modifiers', modifiers: [{ stat: 'speed', op: 'increased', value: 0.4 }] }],
  }),
  defineAffix({ id: 'regenerating', traits: [{ type: 'regen', perSecond: 4 }] }),
  defineAffix({ id: 'ghostly', traits: [{ type: 'invisible', revealRadius: 1.5 }] }),
  defineAffix({ id: 'explosive', traits: [{ type: 'explosive', radius: 1.5, disable: 2 }] }),
  defineAffix({ id: 'pyre_resistant', traits: [{ type: 'resist', school: 'pyre', share: 0.5 }] }),
  defineAffix({ id: 'rime_resistant', traits: [{ type: 'resist', school: 'rime', share: 0.5 }] }),
  defineAffix({
    id: 'tempest_resistant',
    traits: [{ type: 'resist', school: 'tempest', share: 0.5 }],
  }),
  /** Below half its life, it hurries and hardens. */
  defineAffix({
    id: 'enraged',
    traits: [
      {
        type: 'modifiers',
        below: 0.5,
        modifiers: [
          { stat: 'speed', op: 'increased', value: 0.5 },
          { stat: 'armor', op: 'add', value: 2 },
        ],
      },
    ],
  }),
];

export const AFFIXES = Object.fromEntries(AFFIX_LIST.map((affix) => [affix.id, affix]));
