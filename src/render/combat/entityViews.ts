import { Container } from 'pixi.js';
import { magicColor } from '@/core/tokens';
import { distance, lerp, type Point } from '@/core/vec2';
import { enemyStat } from '@/sim/enemyStats';
import { outOfService } from '@/sim/terrain';
import { towerRank } from '@/sim/towerStages';
import type { Avatar } from '@/sim/systems/avatar';
import type { Projectile } from '@/sim/systems/projectiles';
import type { Enemy, Tower, World } from '@/sim/world';
import { createAvatarView, type AvatarView } from '../avatarView';
import { createCreatureView, type CreatureView } from '../creatureView';
import { CREATURE_FOOT, standAt, TILE_SIZE, TOWER_FOOT, toScreen } from '../layout';
import {
  createProjectileView,
  orientAlong,
  PLAIN_PROJECTILE,
  type ProjectileLook,
} from '../projectileView';
import { jewelColors } from '../art/towerRank';
import type { TowerLook } from '../art/towerFrame';
import type { HaloMotion } from '../towerHalo';
import { createTowerView, type TowerView } from '../towerView';
import { AFFIX_TINTS, AVATAR_VISUALS, CREATURE_VISUALS, towerVisual, visualFor } from '../visuals';
import { addAffixGlows, createStatusAuras, type StatusAuras } from './statusAuras';
import { createViewPool, type ViewPool } from './viewPool';

/** Views of the simulated towers, creatures and projectiles, interpolated between ticks (GDD §14.4). */
const VARIANTS = 3;
/** Tiles over which a projectile's drawing slides from the tower's light onto its real path. */
const MUZZLE_BLEND = 0.6;
/** Height of a lobbed projectile's arc at its peak, in logical pixels (GDD §4.9: en cloche). */
const LOB_HEIGHT = 70;

/** Upward offset of a lobbed projectile, a parabola over its flight. */
function arcLift(projectile: Projectile): number {
  if (projectile.def.motion !== 'lob' || projectile.reach === 0) return 0;
  const progress = 1 - projectile.remaining / projectile.reach;
  return LOB_HEIGHT * 4 * progress * (1 - progress);
}

interface Frame {
  world: World;
  alpha: number;
  timeMs: number;
}

interface ProjectileView {
  view: Container;
  origin: Point;
  muzzle: Point;
}

export interface EntityViewOptions {
  haloMotion?: HaloMotion;
  /** Overrides how towers look (the gallery shows every stage and rank side by side). */
  lookOf?: (tower: Tower) => TowerLook;
}

/** A tower looks like its stage (level or branch) and the rank of its type (GDD §4.4, §11). */
function lookFromState(tower: Tower, world: World): TowerLook {
  const stage = tower.branch
    ? (`branch${tower.branch}` as const)
    : (`level${tower.level}` as const);
  return { stage, rank: towerRank(world, tower), seed: tower.id % VARIANTS };
}

function towerLook(options: EntityViewOptions, tower: Tower, world: World): TowerLook {
  return options.lookOf?.(tower) ?? lookFromState(tower, world);
}

/** A tower's view is baked for one look: it is built again when its stage or rank changes. */
interface TowerEntry {
  view: TowerView;
  look: string;
}

function towerPool(
  layer: Container,
  options: EntityViewOptions,
): ViewPool<Tower, TowerEntry, Frame> {
  const lookOf = (tower: Tower, world: World): TowerLook => towerLook(options, tower, world);
  const build = (tower: Tower, look: TowerLook): TowerView => {
    const view = createTowerView(towerVisual(tower.base), look, options.haloMotion);
    const center = toScreen(tower.position);
    standAt(view.view, { x: center.x, y: center.y + TOWER_FOOT });
    layer.addChild(view.view);
    return view;
  };
  return createViewPool<Tower, TowerEntry, Frame>({
    create(tower, frame) {
      const look = lookOf(tower, frame.world);
      return { view: build(tower, look), look: JSON.stringify(look) };
    },
    update(entry, tower, frame) {
      const look = lookOf(tower, frame.world);
      const key = JSON.stringify(look);
      if (key !== entry.look) {
        entry.view.view.destroy({ children: true });
        entry.view = build(tower, look);
        entry.look = key;
      }
      entry.view.update(frame.timeMs);
      entry.view.view.alpha = outOfService(frame.world, tower) ? 0.4 : 1;
    },
    destroy: (entry) => {
      entry.view.view.destroy({ children: true });
    },
  });
}

/** Veiled enemies are barely there; phasing ones flicker while immune (GDD §4.8). */
function presence(enemy: Enemy, timeMs: number): number {
  if (enemy.hidden) return 0.3;
  return enemy.immune ? 0.45 + 0.25 * Math.sin(timeMs * 0.02) : 1;
}

/** A creature, with the glows of its statuses laid over it. */
interface CreatureEntry {
  root: Container;
  creature: CreatureView;
  auras: StatusAuras;
}

function creaturePool(layer: Container): ViewPool<Enemy, CreatureEntry, Frame> {
  return createViewPool<Enemy, CreatureEntry, Frame>({
    create(enemy) {
      const seed = 1 + (enemy.id % VARIANTS);
      const visual = visualFor(CREATURE_VISUALS, enemy.def.visual);
      const creature = createCreatureView(visual, { seed, scale: 1 });
      creature.view.play();
      const root = new Container();
      root.addChild(creature.view);
      const tints = enemy.affixes.flatMap((affix) => AFFIX_TINTS[affix] ?? []);
      addAffixGlows(root, creature.hitHeight, tints);
      layer.addChild(root);
      return { root, creature, auras: createStatusAuras(root, creature.hitHeight) };
    },
    update(entry, enemy, frame) {
      standAt(entry.root, groundAt(enemy, frame.alpha));
      entry.creature.face(enemy.velocity.x);
      entry.creature.hold(enemyStat(frame.world, enemy, 'speed') === 0);
      entry.auras.update(enemy.statuses);
      entry.root.alpha = presence(enemy, frame.timeMs);
    },
    destroy: (entry) => {
      entry.root.destroy({ children: true });
    },
  });
}

/** Ground point of a moving entity between its last two ticks. */
function groundAt(entity: { previous: Point; position: Point }, alpha: number): Point {
  const at = toScreen(lerp(entity.previous, entity.position, alpha));
  return { x: at.x, y: at.y + CREATURE_FOOT };
}

function avatarPool(layer: Container): ViewPool<Avatar, AvatarView, Frame> {
  return createViewPool<Avatar, AvatarView, Frame>({
    create(avatar) {
      const aura = (avatar.def.aura?.radius ?? 0) * TILE_SIZE;
      const view = createAvatarView(visualFor(AVATAR_VISUALS, avatar.def.visual), aura);
      layer.addChild(view.view);
      return view;
    },
    update(view, avatar, frame) {
      standAt(view.view, groundAt(avatar, frame.alpha));
      view.update(frame.timeMs, avatar.velocity);
    },
    destroy: (view) => {
      view.view.destroy({ children: true });
    },
  });
}

/** A tower's shots grow with its look (GDD §4.9): its stage, its rank; the avatar's stay plain. */
const STAGE_LEVEL: Readonly<Record<TowerLook['stage'], number>> = {
  level1: 1,
  level2: 2,
  level3: 3,
  branchA: 3,
  branchB: 3,
};

function lookOfShot(tower: Tower | undefined, look: (tower: Tower) => TowerLook): ProjectileLook {
  if (!tower) return PLAIN_PROJECTILE;
  const { stage, rank } = look(tower);
  return { level: STAGE_LEVEL[stage], glass: rank === 3 ? jewelColors(tower.def.school) : null };
}

function projectilePool(
  layer: Container,
  muzzleOffset: (sourceId: number) => Point,
  options: EntityViewOptions,
) {
  return createViewPool<Projectile, ProjectileView, Frame>({
    create(projectile, frame) {
      const source = frame.world.towers.find((t) => t.id === projectile.sourceId);
      const look = lookOfShot(source, (tower) => towerLook(options, tower, frame.world));
      const view = createProjectileView(projectile.def.visual, magicColor(projectile.school), look);
      view.zIndex = Number.MAX_SAFE_INTEGER;
      layer.addChild(view);
      const origin = source?.position;
      return {
        view,
        origin: origin ?? projectile.previous,
        muzzle: muzzleOffset(projectile.sourceId),
      };
    },
    update(entry, projectile, frame) {
      const tile = lerp(projectile.previous, projectile.position, frame.alpha);
      const blend = Math.max(0, 1 - distance(entry.origin, tile) / MUZZLE_BLEND);
      const at = toScreen(tile);
      const lift = arcLift(projectile);
      entry.view.position.set(at.x + entry.muzzle.x * blend, at.y + entry.muzzle.y * blend - lift);
      orientAlong(entry.view, projectile.direction);
    },
    destroy: (entry) => {
      entry.view.destroy({ children: true });
    },
  });
}

export interface EntityViews {
  tower(id: number): TowerView | undefined;
  /** Screen position of a tower's light, where its attacks visually start. */
  muzzleOf: (id: number, tile: Point) => Point;
  sync(world: World, frame: { alpha: number; timeMs: number }): void;
  feet(): Point[];
}

export function createEntityViews(layer: Container, options: EntityViewOptions = {}): EntityViews {
  const towers = towerPool(layer, options);
  const creatures = creaturePool(layer);
  const muzzleOffset = (id: number): Point => {
    const muzzle = towers.get(id)?.view.muzzle ?? { x: 0, y: 0 };
    return { x: muzzle.x, y: muzzle.y + TOWER_FOOT };
  };
  const projectiles = projectilePool(layer, muzzleOffset, options);
  const avatars = avatarPool(layer);
  return {
    tower: (id) => towers.get(id)?.view,
    muzzleOf(id, tile) {
      const center = toScreen(tile);
      const offset = muzzleOffset(id);
      return { x: center.x + offset.x, y: center.y + offset.y };
    },
    sync(world, frame) {
      const context = { world, ...frame };
      towers.sync(world.towers, context);
      creatures.sync(world.enemies, context);
      projectiles.sync(world.projectiles, context);
      avatars.sync([world.avatar], context);
    },
    feet: () => creatures.views().map((c) => ({ x: c.root.x, y: c.root.y })),
  };
}
