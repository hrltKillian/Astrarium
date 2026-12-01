import { secondsToTicks } from '@/core/fixedLoop';
import { segmentContact, type Point } from '@/core/vec2';
import { runActions } from './actions';
import type { Action, TowerStat } from './definitions';
import type { Tile } from './grid';
import type { Modifier } from './stats';
import type { Tower, World } from './world';

/**
 * Merid's constellation lines (GDD §7.1), derived from the layout (GDD §14.6): two towers on a
 * row, a column or a diagonal, close enough, are linked. Each link lends a little power to both
 * ends, up to a few links a tower; a Meridian links its whole row and column, each link counting
 * twice. The Hollow crossing a line take light damage.
 */
export interface LinkRules {
  /** Tiles between two linked towers, at most. */
  readonly reach: number;
  /** Links a tower may hold (a Meridian has no limit). */
  readonly perTower: number;
  /** Lent for each link a tower holds, scaled by the link's weight. */
  readonly modifiers: readonly Modifier<TowerStat>[];
  /** What a line does to the Hollow on it, every so many seconds. */
  readonly crossing: {
    readonly every: number;
    readonly width: number;
    readonly actions: readonly Action[];
  };
}

export interface Link {
  readonly from: number;
  readonly to: number;
  /** 2 for a Meridian's link. */
  readonly weight: number;
  readonly ends: readonly [Point, Point];
}

const isMeridian = (tower: Tower): boolean =>
  tower.def.archetype === 'support' && tower.def.linksAcross === true;

function span(a: Tile, b: Tile): { dx: number; dy: number; reach: number } {
  const dx = Math.abs(a[0] - b[0]);
  const dy = Math.abs(a[1] - b[1]);
  return { dx, dy, reach: Math.max(dx, dy) };
}

/** The weight of a possible link, 0 when the two towers cannot be linked. */
function weightOf(rules: LinkRules, a: Tower, b: Tower): number {
  const { dx, dy, reach } = span(a.tile, b.tile);
  if (reach === 0) return 0;
  if ((isMeridian(a) || isMeridian(b)) && (dx === 0 || dy === 0)) return 2;
  const aligned = dx === 0 || dy === 0 || dx === dy;
  return aligned && reach <= rules.reach ? 1 : 0;
}

/** Every possible link, the Meridian's and the shortest first, so the choice is stable. */
function candidates(rules: LinkRules, towers: readonly Tower[]): Link[] {
  const links: Link[] = [];
  towers.forEach((a, index) => {
    for (const b of towers.slice(index + 1)) {
      const weight = weightOf(rules, a, b);
      if (weight > 0) links.push({ from: a.id, to: b.id, weight, ends: [a.position, b.position] });
    }
  });
  const length = (link: Link) =>
    Math.abs(link.ends[0].x - link.ends[1].x) + Math.abs(link.ends[0].y - link.ends[1].y);
  return links.sort(
    (a, b) => b.weight - a.weight || length(a) - length(b) || a.from - b.from || a.to - b.to,
  );
}

export function refreshLinks(world: World): void {
  const rules = world.setup.links;
  world.links = [];
  if (!rules) return;
  const held = new Map<number, number>();
  const meridians = new Set(world.towers.filter(isMeridian).map((tower) => tower.id));
  const free = (id: number) => meridians.has(id) || (held.get(id) ?? 0) < rules.perTower;
  const linkable = world.towers.filter((tower) => tower.dispelled === 0);
  for (const link of candidates(rules, linkable)) {
    if (!free(link.from) || !free(link.to)) continue;
    world.links.push(link);
    for (const id of [link.from, link.to]) held.set(id, (held.get(id) ?? 0) + 1);
  }
}

/** What a tower's links lend it: the per-link modifiers, times the weight of its links. */
export function linkModifiers(world: World, towerId: number | undefined): Modifier<TowerStat>[] {
  const rules = world.setup.links;
  if (!rules || towerId === undefined) return [];
  const weight = world.links
    .filter((link) => link.from === towerId || link.to === towerId)
    .reduce((sum, link) => sum + link.weight, 0);
  if (weight === 0) return [];
  return rules.modifiers.map((modifier) =>
    modifier.op === 'more' || modifier.op === 'override'
      ? modifier
      : { ...modifier, value: modifier.value * weight },
  );
}

/** The Hollow on a line take its strike, every so many ticks. */
export function updateLinks(world: World): void {
  const crossing = world.setup.links?.crossing;
  if (!crossing || world.links.length === 0 || world.tick % secondsToTicks(crossing.every) !== 0)
    return;
  for (const enemy of world.enemies) {
    if (!enemy.alive) continue;
    const onLine = world.links.some(
      ({ ends }) =>
        segmentContact({ start: ends[0], end: ends[1] }, enemy.position, crossing.width) !==
        undefined,
    );
    if (onLine) runActions(world, enemy, crossing.actions);
  }
}
