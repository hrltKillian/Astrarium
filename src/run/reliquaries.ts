import { nextFloat, pickFrom } from '@/core/rng';
import { corruptionEffects } from './corruption';
import { gainFortune } from './fortune';
import type { LootTable, Rarity } from './definitions';
import type { RunState } from './runState';

/**
 * Reliquaries (GDD §6). Their contents are drawn when they are won, not when opened (Aléa will
 * be able to read them, and loot never shifts the combat's randomness). The rarer, the more
 * offers; a run of reliquaries below Epic ends with an Epic one (pity). Opening one keeps a
 * single offer; a duplicate tower fuses into a higher rank.
 */
export type LootKind = 'tower' | 'spell' | 'relic';

export interface Offer {
  readonly kind: LootKind;
  readonly id: string;
  readonly rarity: Rarity;
}

export interface Reliquary {
  readonly rarity: Rarity;
  readonly offers: readonly Offer[];
}

export const RARITIES: readonly Rarity[] = ['common', 'rare', 'epic', 'legendary', 'divine'];

/** Seals broken in the ritual, one per step of rarity (GDD §6). */
export function sealsOf(rarity: Rarity): number {
  return RARITIES.indexOf(rarity) + 1;
}

const CHOICES: Readonly<Record<Rarity, number>> = {
  common: 1,
  rare: 2,
  epic: 3,
  legendary: 3,
  divine: 2,
};

/** How many offers a reliquary of this rarity shows (GDD §6). */
export function choicesOf(rarity: Rarity): number {
  return CHOICES[rarity];
}

const rank = (rarity: Rarity): number => RARITIES.indexOf(rarity);

/** Every item the run may still find: owned relics are left out, they cannot be doubled. */
function pool(run: RunState, upTo: Rarity): Offer[] {
  const { loot } = run.setup;
  const items = (kind: LootKind, table: Readonly<Record<string, Rarity>>): Offer[] =>
    Object.entries(table).map(([id, rarity]) => ({ kind, id, rarity }));
  return [
    ...items('tower', loot.towers),
    ...items('spell', loot.spells),
    ...items('relic', loot.relics).filter((offer) => !run.grimoire.relics.includes(offer.id)),
  ].filter((offer) => rank(offer.rarity) <= rank(upTo));
}

/** Offers of a reliquary: distinct, the first one of its own rarity when the pool has one. */
export function drawOffers(run: RunState, rarity: Rarity): Offer[] {
  const available = pool(run, rarity);
  const offers: Offer[] = [];
  const top = available.filter((offer) => offer.rarity === rarity);
  if (top.length > 0) offers.push(pickFrom(run.streams.loot, top));
  while (offers.length < CHOICES[rarity] && offers.length < available.length) {
    const offer = pickFrom(run.streams.loot, available);
    if (!offers.includes(offer)) offers.push(offer);
  }
  return offers;
}

/** Pity: after enough reliquaries below Epic, the next is lifted to Epic. */
function withPity(run: RunState, rarity: Rarity): Rarity {
  const lifted = run.pity >= run.setup.reliquaries.pity && rank(rarity) < rank('epic');
  const final = lifted ? 'epic' : rarity;
  run.pity = rank(final) >= rank('epic') ? 0 : run.pity + 1;
  return final;
}

/** Divine items exist in the loot: until then, no reliquary rises to the divine (GDD §6). */
export function holdsDivine(loot: LootTable): boolean {
  return [loot.towers, loot.spells, loot.relics].some((table) =>
    Object.values(table).includes('divine'),
  );
}

/**
 * The Corruption may lift a reliquary one rarity (GDD §5.2), up to Legendary, or to the divine
 * once the Night is Black and the loot holds divine items. No roll is made while it cannot
 * happen, so loot stays the same.
 */
function risen(run: RunState, rarity: Rarity): Rarity {
  const { reliquaryRise, divine } = corruptionEffects(run);
  const ceiling = divine && holdsDivine(run.setup.loot) ? 'divine' : 'legendary';
  if (reliquaryRise <= 0 || rank(rarity) >= rank(ceiling)) return rarity;
  if (nextFloat(run.streams.loot) >= reliquaryRise) return rarity;
  return RARITIES[rank(rarity) + 1] ?? rarity;
}

export function grantReliquary(run: RunState, rarity: Rarity): Reliquary {
  const final = withPity(run, risen(run, rarity));
  const reliquary = { rarity: final, offers: drawOffers(run, final) };
  run.reliquaries.push(reliquary);
  return reliquary;
}

/** What taking an offer would do: a new item, a higher rank, or Starshards for a duplicate. */
export type Outcome = 'new' | 'rankUp' | 'starshards';

export function outcomeOf(run: RunState, offer: Offer): Outcome {
  const { grimoire } = run;
  if (offer.kind === 'tower') {
    const owned = grimoire.towers[offer.id];
    if (owned === undefined) return 'new';
    return owned < 3 ? 'rankUp' : 'starshards';
  }
  const owned = offer.kind === 'spell' ? grimoire.spells : grimoire.relics;
  // A relic cannot be doubled (GDD §6); one drawn twice by two waiting reliquaries pays instead.
  return owned.includes(offer.id) ? 'starshards' : 'new';
}

function take(run: RunState, offer: Offer): void {
  const { grimoire } = run;
  const outcome = outcomeOf(run, offer);
  if (outcome === 'starshards') {
    run.starshards += run.setup.reliquaries.duplicateStarshards;
  } else if (offer.kind === 'tower') {
    const rank = Math.min(3, (grimoire.towers[offer.id] ?? 0) + 1) as 1 | 2 | 3;
    run.grimoire = { ...grimoire, towers: { ...grimoire.towers, [offer.id]: rank } };
  } else if (offer.kind === 'spell') {
    run.grimoire = { ...grimoire, spells: [...grimoire.spells, offer.id] };
  } else {
    run.grimoire = { ...grimoire, relics: [...grimoire.relics, offer.id] };
  }
}

/** Opens the first waiting reliquary and keeps the chosen offer (a common one has only one). */
export function openReliquary(run: RunState, choice: number): Offer | undefined {
  const reliquary = run.reliquaries[0];
  const offer = reliquary?.offers[choice];
  if (!reliquary || !offer) return undefined;
  run.reliquaries.shift();
  take(run, offer);
  if (offer.rarity === 'common') gainFortune(run, run.setup.fortune.commonFind);
  return offer;
}
