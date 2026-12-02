import { RUN_COMBAT, RUN_SETUP } from '@/content/run';
import { isDiscovered, type AtlasKind } from '@/meta/atlas';
import type { Profile } from '@/meta/profile';
import type { Rarity } from '@/run/definitions';
import { choicesOf, holdsDivine, RARITIES, sealsOf } from '@/run/reliquaries';
import { flowView, type LootView } from '@/ui/store';
import { publishIfChanged } from './uiBridge';

/**
 * Publishes the Atlas (GDD §10): every tower, spell, relic and enemy of the act, open once
 * met; and the loot tables, open from the start (GDD §6).
 */
const { base } = RUN_COMBAT;
const { loot } = RUN_SETUP;

function entry(kind: AtlasKind, id: string, rarity?: Rarity) {
  return { kind, id, rarity: rarity ?? null };
}

/** By rarity, from the commonest; what the reliquaries never hold comes last. */
const order = ({ rarity }: { rarity: Rarity | null }): number =>
  rarity ? RARITIES.indexOf(rarity) : RARITIES.length;

const ENTRIES = [
  ...Object.keys(base.towers).map((id) => entry('tower', id, loot.towers[id])),
  ...base.spells.map(({ id }) => entry('spell', id, loot.spells[id])),
  ...Object.entries(loot.relics).map(([id, rarity]) => entry('relic', id, rarity)),
  ...Object.keys(base.enemies).map((id) => entry('enemy', id)),
].sort((a, b) => order(a) - order(b));

const STARS = ['combat', 'elite', 'boss', 'blackStar'] as const;

function lootView(): LootView {
  const { rewards, reliquaries, corruption } = RUN_SETUP;
  return {
    rarities: RARITIES.map((rarity) => ({
      rarity,
      seals: sealsOf(rarity),
      choices: choicesOf(rarity),
    })),
    sources: STARS.map((star) => ({
      star,
      rarity: rewards.reliquaries[star],
      chance: star === 'combat' ? rewards.combatReliquary : 1,
    })),
    pity: reliquaries.pity,
    rises: corruption.flatMap(({ at, reliquaryRise, divine }) => {
      const reachesDivine = divine === true && holdsDivine(loot);
      return reliquaryRise || reachesDivine
        ? [{ at, chance: reliquaryRise ?? 0, divine: reachesDivine }]
        : [];
    }),
  };
}

export function publishAtlas(profile: Profile): void {
  const entries = ENTRIES.map((item) => ({
    ...item,
    open: isDiscovered(profile, item.kind, item.id),
  }));
  publishIfChanged(flowView.atlas, entries);
  flowView.loot.value ??= lootView();
}
