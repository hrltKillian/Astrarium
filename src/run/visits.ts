import { forkRng, pickFrom, type Rng } from '@/core/rng';
import type { Star } from './constellation';
import type { Choice, EventDef, NodeKind } from './definitions';
import { applyEffects } from './effects';
import type { RunState } from './runState';

/**
 * The stars that are not fought (GDD §5.1): the Crypt and the Altar offer their fixed choices,
 * an Omen tells a story drawn for the star, the Peddler shows a stock drawn for the star. A
 * star's draw comes from the seed and the star, so a reload sees the same. The Peddler keeps
 * its door open until the player leaves; at the other stars, one choice ends the visit.
 */
const VISITS: ReadonlySet<NodeKind> = new Set(['crypt', 'altar', 'omen', 'merchant']);

export function isVisit(star: Star): boolean {
  return VISITS.has(star.kind);
}

/** The Omen drawn for a star; its texts are keyed by its id. */
export function eventAt(run: RunState, star: Star): EventDef | undefined {
  const { events } = run.setup;
  if (star.kind !== 'omen' || events.length === 0) return undefined;
  return pickFrom(forkRng(run.seed, `event:${star.id}`), events);
}

const ITEM_EFFECT = { relics: 'relic', spells: 'spell' } as const;

/**
 * One relic or spell the Grimoire lacks, priced by its rarity. One bought here stays among the
 * candidates, so the draw does not shift after a purchase.
 */
function itemOnSale(run: RunState, rng: Rng, kind: keyof typeof ITEM_EFFECT): Choice[] {
  const owned = run.grimoire[kind];
  const candidates = Object.entries(run.setup.loot[kind]).filter(
    ([id]) => !owned.includes(id) || run.taken.includes(`${kind}:${id}`),
  );
  if (candidates.length === 0) return [];
  const [id, rarity] = pickFrom(rng, candidates);
  const effect = { type: ITEM_EFFECT[kind], id };
  return [{ id: `${kind}:${id}`, cost: run.setup.prices.item[rarity], effects: [effect] }];
}

/** A vial, while a slot is free (one bought here stays in the stock). */
function vialOnSale(run: RunState, rng: Rng): Choice[] {
  const { ids, slots } = run.setup.vials;
  const id = ids.length > 0 ? pickFrom(rng, ids) : undefined;
  const bought = run.taken.includes(`vials:${id ?? ''}`);
  if (!id || (run.vials.length >= slots && !bought)) return [];
  return [{ id: `vials:${id}`, cost: run.setup.prices.vial, effects: [{ type: 'vial', id }] }];
}

function stockOf(run: RunState, star: Star): Choice[] {
  const rng = forkRng(run.seed, `shop:${star.id}`);
  const { prices } = run.setup;
  return [
    { id: 'reliquary', cost: prices.reliquary, effects: [{ type: 'reliquary', rarity: 'rare' }] },
    ...itemOnSale(run, rng, 'relics'),
    ...itemOnSale(run, rng, 'spells'),
    ...vialOnSale(run, rng),
    ...run.grimoire.curses.map((id) => ({
      id: `cleanse:${id}`,
      cost: prices.cleanse,
      effects: [{ type: 'cleanse' as const, id }],
    })),
  ];
}

export function choicesAt(run: RunState, star: Star): readonly Choice[] {
  switch (star.kind) {
    case 'crypt':
      return run.setup.crypt;
    case 'altar':
      return run.setup.altar;
    case 'omen':
      return eventAt(run, star)?.choices ?? [];
    case 'merchant':
      return stockOf(run, star);
    default:
      return [];
  }
}

export function canTake(run: RunState, choice: Choice): boolean {
  return !run.taken.includes(choice.id) && run.starshards >= (choice.cost ?? 0);
}

/** Pays for and applies a choice of the star; false when it cannot be taken. */
export function take(run: RunState, star: Star, choiceId: string): boolean {
  const choice = choicesAt(run, star).find((candidate) => candidate.id === choiceId);
  if (!choice || !canTake(run, choice)) return false;
  run.starshards -= choice.cost ?? 0;
  run.taken.push(choice.id);
  applyEffects(run, choice.effects);
  if (!staysOpen(star)) run.resolved = true;
  return true;
}

/** Whether the visit goes on after a choice: only at the Peddler. */
export function staysOpen(star: Star): boolean {
  return star.kind === 'merchant';
}

/** Walking away, with or without a choice. */
export function leave(run: RunState): void {
  run.resolved = true;
}
