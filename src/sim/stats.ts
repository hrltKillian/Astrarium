/**
 * Stats and modifiers (GDD §14.6): a stat is its base value changed by modifiers,
 * (base + Σadd) × (1 + Σincreased) × Π(1 + more); an override replaces everything.
 * Towers, enemies, relics and resonances all go through this one formula.
 */
export type StatOp = 'add' | 'increased' | 'more' | 'override';

export interface Modifier<S extends string = string> {
  readonly stat: S;
  readonly op: StatOp;
  readonly value: number;
}

export function modified<S extends string>(
  base: number,
  stat: S,
  modifiers: readonly Modifier<S>[],
): number {
  let add = 0;
  let increased = 0;
  let more = 1;
  let override: number | undefined;
  for (const modifier of modifiers) {
    if (modifier.stat !== stat) continue;
    if (modifier.op === 'add') add += modifier.value;
    else if (modifier.op === 'increased') increased += modifier.value;
    else if (modifier.op === 'more') more *= 1 + modifier.value;
    else override = modifier.value;
  }
  return override ?? (base + add) * (1 + increased) * more;
}
