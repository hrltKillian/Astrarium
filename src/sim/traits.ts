import { secondsToTicks, TICK_RATE } from '@/core/fixedLoop';
import { distance } from '@/core/vec2';
import type { EnemyStat, TraitDef } from './definitions';
import { layoutChanged } from './layout';
import { spawnGroup } from './spawn';
import { findVial } from './systems/vials';
import type { Modifier } from './stats';
import { addHook } from './triggers';
import type { Enemy, World } from './world';

/**
 * Enemy traits (GDD §4.8): one behaviour per trait type, shared by every enemy, elite and boss.
 * They act each tick (with a clock of their own), when their enemy dies (through the
 * TriggerBus), and through the enemy's stats and the damage it takes.
 */
type Trait<K extends TraitDef['type']> = Extract<TraitDef, { type: K }>;

/** Where a trait acts this tick: its enemy, and how long the trait has been active. */
interface TraitTick {
  world: World;
  enemy: Enemy;
  /** Ticks since the trait became active. */
  clock: number;
}

interface Behaviour<K extends TraitDef['type']> {
  tick?: (at: TraitTick, trait: Trait<K>) => void;
  onDeath?: (world: World, enemy: Enemy, trait: Trait<K>) => void;
}

const every = (clock: number, seconds: number): boolean =>
  clock > 0 && clock % secondsToTicks(seconds) === 0;

/** Silences the given towers for a while; they show it on screen. */
function silence(towers: World['towers'], seconds: number): void {
  for (const tower of towers) tower.disabled = Math.max(tower.disabled, secondsToTicks(seconds));
}

function towersAround(world: World, enemy: Enemy, radius: number): World['towers'] {
  return world.towers.filter((tower) => distance(tower.position, enemy.position) <= radius);
}

const BEHAVIOURS: { readonly [K in TraitDef['type']]: Behaviour<K> } = {
  modifiers: {},
  resist: {},
  regen: {
    tick: ({ enemy }, trait) => {
      enemy.hp = Math.min(enemy.def.hp, enemy.hp + trait.perSecond / TICK_RATE);
    },
  },
  invisible: {
    tick: ({ world, enemy }, trait) => {
      const near = (at: { x: number; y: number }): boolean =>
        distance(at, enemy.position) <= trait.revealRadius;
      enemy.hidden =
        !near(world.avatar.position) && !world.towers.some((tower) => near(tower.position));
    },
  },
  phase: {
    tick: ({ enemy, clock }, trait) => {
      const period = secondsToTicks(trait.every);
      enemy.immune = clock % period >= period - secondsToTicks(trait.duration);
    },
  },
  split: {
    onDeath: (world, enemy, trait) => {
      const def = world.setup.enemies[trait.into];
      for (let i = 0; i < trait.count && def; i++) {
        const lateral = enemy.lateral + (i - (trait.count - 1) / 2) * 0.3;
        spawnGroup(world, def, { travelled: enemy.travelled, lateral, route: enemy.route });
      }
    },
  },
  aura: {
    tick: ({ world, enemy }, trait) => {
      const heal = (trait.healPerSecond ?? 0) / TICK_RATE;
      for (const ally of world.enemies) {
        if (ally === enemy || !ally.alive || heal === 0) continue;
        if (distance(ally.position, enemy.position) > trait.radius) continue;
        ally.hp = Math.min(ally.def.hp, ally.hp + heal);
      }
    },
  },
  spawner: {
    tick: ({ world, enemy, clock }, trait) => {
      const def = world.setup.enemies[trait.enemy];
      if (!def || !every(clock, trait.every)) return;
      const arrival = { travelled: enemy.travelled, route: enemy.route };
      for (let i = 0; i < trait.count; i++) spawnGroup(world, def, arrival);
    },
  },
  explosive: {
    onDeath: (world, enemy, trait) => {
      silence(towersAround(world, enemy, trait.radius), trait.disable);
      world.fx.push({ type: 'sabotage', at: enemy.position, radius: trait.radius });
    },
  },
  saboteur: {
    tick: ({ world, enemy, clock }, trait) => {
      if (!every(clock, trait.every)) return;
      const target = towersAround(world, enemy, trait.radius)[0];
      if (!target) return;
      silence([target], trait.disable);
      world.fx.push({ type: 'sabotage', at: target.position, radius: 0.5 });
    },
  },
  dispel: {
    tick: ({ world, enemy, clock }, trait) => {
      if (!every(clock, trait.every)) return;
      const towers = towersAround(world, enemy, trait.radius);
      if (towers.length === 0) return;
      for (const tower of towers) {
        tower.dispelled = Math.max(tower.dispelled, secondsToTicks(trait.duration));
      }
      layoutChanged(world);
      world.fx.push({ type: 'dispel', at: enemy.position, radius: trait.radius });
    },
  },
  carrier: {
    onDeath: (world, enemy, trait) => {
      if (!findVial(world)) world.found.push(trait.rarity);
      world.fx.push({ type: 'relic', relic: 'carrier', at: enemy.position });
    },
  },
};

function behaviourOf(trait: TraitDef): Behaviour<TraitDef['type']> {
  return BEHAVIOURS[trait.type] as Behaviour<TraitDef['type']>;
}

/** A boss passes into its next phase once its life falls below the phase's share. */
function enterPhases(world: World, enemy: Enemy): void {
  const phase = enemy.def.phases?.[enemy.phasesReached];
  if (!phase || enemy.hp / enemy.def.hp >= phase.below) return;
  enemy.phasesReached += 1;
  enemy.traits.push(...phase.traits);
  enemy.clocks.push(...phase.traits.map(() => 0));
  world.fx.push({ type: 'bossPhase', at: enemy.position, phase: enemy.phasesReached });
}

export function updateTraits(world: World): void {
  world.auraSources = world.enemies.filter(
    (enemy) => enemy.alive && enemy.traits.some((trait) => trait.type === 'aura'),
  );
  for (const enemy of world.enemies) {
    if (!enemy.alive) continue;
    enterPhases(world, enemy);
    enemy.traits.forEach((trait, index) => {
      const clock = (enemy.clocks[index] ?? 0) + 1;
      enemy.clocks[index] = clock;
      behaviourOf(trait).tick?.({ world, enemy, clock }, trait);
    });
  }
}

/** Death traits hang on the TriggerBus once per combat. */
export function hangDeathTraits(world: World): void {
  addHook(world, {
    owner: 'traits',
    on: 'enemyKilled',
    priority: -1,
    handle: (current, { enemy }) => {
      for (const trait of enemy.traits) behaviourOf(trait).onDeath?.(current, enemy, trait);
    },
  });
}

/** Modifiers an enemy owes to its own traits and to the auras around it. */
export function traitModifiers(world: World, enemy: Enemy): Modifier<EnemyStat>[] {
  const life = enemy.hp / enemy.def.hp;
  const own = enemy.traits.flatMap((trait) =>
    trait.type === 'modifiers' && (trait.below === undefined || life < trait.below)
      ? trait.modifiers
      : [],
  );
  const lent = world.auraSources.flatMap((source) =>
    source === enemy
      ? []
      : source.traits.flatMap((trait) =>
          trait.type === 'aura' && distance(source.position, enemy.position) <= trait.radius
            ? trait.modifiers
            : [],
        ),
  );
  return [...own, ...lent];
}

/** Share of a school's damage an enemy shrugs off (never all of it). */
export function resistanceTo(enemy: Enemy, school: string | undefined): number {
  if (!school) return 0;
  const share = enemy.traits.reduce(
    (sum, trait) => (trait.type === 'resist' && trait.school === school ? sum + trait.share : sum),
    0,
  );
  return Math.min(0.9, share);
}
