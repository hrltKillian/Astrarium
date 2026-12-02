import type { CharacterDef, Rarity } from '@/run/definitions';
import type { EnemyDef, RelicDef, TowerDef } from '@/sim/definitions';

/**
 * Content registries (GDD §14.6, §16): every file of a content folder registers itself, so
 * adding a tower or an enemy only touches its own file, its visual recipe and its texts.
 */
function byId<T extends { id: string }>(modules: Record<string, T>): Readonly<Record<string, T>> {
  return Object.fromEntries(Object.values(modules).map((def) => [def.id, def]));
}

const towerModules = import.meta.glob<TowerDef>('./towers/*.ts', {
  eager: true,
  import: 'default',
});

export const TOWERS = byId(towerModules);

/**
 * Each tower's rarity in the reliquaries, from its own file (GDD §6, §16); every tower file
 * must name one (the build checks it), null for an Astromancer's own tower.
 */
export const TOWER_RARITIES: Readonly<Record<string, Rarity>> = Object.fromEntries(
  Object.entries(
    import.meta.glob<Rarity | null>('./towers/*.ts', { eager: true, import: 'rarity' }),
  ).flatMap(([path, rarity]) => {
    const tower = towerModules[path];
    return tower && rarity ? [[tower.id, rarity]] : [];
  }),
);

export const ENEMIES = byId(
  import.meta.glob<EnemyDef>('./enemies/*.ts', { eager: true, import: 'default' }),
);

export const RELICS = byId(
  import.meta.glob<RelicDef>('./relics/*.ts', { eager: true, import: 'default' }),
);

/** Curses are worn like relics (GDD §8), from their own folder. */
export const CURSES = byId(
  import.meta.glob<RelicDef>('./curses/*.ts', { eager: true, import: 'default' }),
);

/** The playable Astromancers (GDD §7), those playable from the start first. */
export const CHARACTERS: readonly CharacterDef[] = Object.values(
  import.meta.glob<CharacterDef>('./characters/*.ts', { eager: true, import: 'default' }),
).sort((a, b) => Number(a.unlock !== 'start') - Number(b.unlock !== 'start'));
