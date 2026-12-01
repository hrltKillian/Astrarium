import type { Action } from '@/sim/definitions';
import type { RiteDef } from '@/sim/sanctuaryDefinitions';
import { starById } from './constellation';
import { HOUSES, type House } from './definitions';
import type { RunState } from './runState';

/**
 * The sigil (GDD §5.2): the Houses of the stars visited in the act. At the boss it grants a
 * Rite: of the dominant House, as strong as its glyphs; or of Harmony when the four Houses are
 * there, as strong as the rarest of them.
 */
export interface Sigil {
  readonly rite: House | 'harmony';
  readonly power: number;
}

export function sigilOf(run: RunState): Sigil | null {
  const houses = run.path.flatMap((id) => starById(run.map, id)?.house ?? []);
  if (houses.length === 0) return null;
  const counts = HOUSES.map((house) => houses.filter((glyph) => glyph === house).length);
  if (counts.every((count) => count > 0)) return { rite: 'harmony', power: Math.min(...counts) };
  const most = Math.max(...counts);
  const dominant = HOUSES[counts.indexOf(most)] ?? 'crown';
  return { rite: dominant, power: most };
}

function scaled(action: Action, power: number): Action {
  if (action.type === 'damage') return { ...action, amount: action.amount * power };
  if (action.type === 'applyStatus') return { ...action, stacks: (action.stacks ?? 1) * power };
  return { ...action, distance: action.distance * power };
}

/** A Rite of the content, its strength multiplied by the sigil's power. */
export function riteOf(def: RiteDef, power: number): RiteDef {
  return {
    ...def,
    power,
    actions: def.actions?.map((action) => scaled(action, power)),
    glimmer: (def.glimmer ?? 0) * power,
    mana: (def.mana ?? 0) * power,
  };
}
