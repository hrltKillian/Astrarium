import { Container } from 'pixi.js';
import type { World } from '@/sim/world';
import { toScreen } from '../layout';
import { createAimPreview, type AimPreview } from './aimPreview';
import { createCombatFx } from './combatFx';
import { createEntityViews, type EntityViewOptions } from './entityViews';
import { playFx } from './fxHandlers';
import { createInkTrail } from './inkTrail';
import { createParticles } from './particles';
import { createBeams } from './beams';
import { createTowerThreads } from './towerThreads';
import { createZoneViews } from './zoneViews';
import { createGroundMarks } from './groundMarks';
import { createLightLayer, type BloomQuality } from './lightLayer';
import { createScreenShake } from './screenShake';
import { createFloatingNumbers } from './floatingNumbers';
import { buildSanctuaryGround } from './sanctuaryGround';

/**
 * The combat on screen: it only reads the world and its events (GDD §14.1). Layers, back to
 * front: ground, ink trail, zones, tower threads, aim preview, entities (sorted by depth),
 * then the light layer, which alone blooms: beams, sparks, effects.
 */
export interface CombatFrame {
  alpha: number;
  timeMs: number;
  /** Game time elapsed this frame (0 while paused). */
  deltaMs: number;
}

export interface CombatScene {
  view: Container;
  /** Plays the events of the tick that just ran. */
  handleFx(world: World): void;
  render(world: World, frame: CombatFrame): void;
  /** Cheap to call every frame: the preview is only redrawn when it changes. */
  setPreview(preview: AimPreview | null): void;
  /** Sparks alive, for the performance overlay. */
  particleCount(): number;
}

/** How the combat looks, as the options set it (GDD §13). */
export interface SceneLook {
  bloom: BloomQuality;
  /** Share of the sparks drawn, from 0.25 to 1. */
  particles: number;
  reduceFlashes: boolean;
  screenShake: boolean;
}

export const FULL_LOOK: SceneLook = {
  bloom: 'high',
  particles: 1,
  reduceFlashes: false,
  screenShake: true,
};

export type SceneOptions = EntityViewOptions & { look?: SceneLook };

/** The sanctuary's ground, drawn once: its paths and its terrain. */
function groundOf(world: World): Container {
  const paths = world.routes.map((route) => route.points.map(toScreen));
  return buildSanctuaryGround(paths, world.setup.terrain);
}

export function createCombatScene(world: World, options: SceneOptions = {}): CombatScene {
  const look = options.look ?? FULL_LOOK;
  const view = new Container();
  const trailLayer = new Container();
  const preview = createAimPreview();
  const entityLayer = new Container({ sortableChildren: true });
  const fxLayer = new Container();
  const particles = createParticles(look.particles);
  const links = createTowerThreads();
  const zoneLayer = new Container();
  const beams = createBeams();
  const marks = createGroundMarks();
  const numbers = createFloatingNumbers();
  view.addChild(
    groundOf(world),
    marks.view,
    trailLayer,
    zoneLayer,
    links.view,
    preview.view,
    entityLayer,
    createLightLayer(look.bloom, beams.view, particles.view, fxLayer),
    numbers.view,
  );
  const zones = createZoneViews(zoneLayer);
  const entities = createEntityViews(entityLayer, options);
  const fx = createCombatFx(fxLayer, look.reduceFlashes);
  const shake = createScreenShake(view, look.screenShake);
  const trail = createInkTrail(trailLayer);
  return {
    view,
    handleFx(current) {
      playFx(current, { fx, particles, entities, marks, shake, numbers });
    },
    render(current, frame) {
      links.update(current);
      zones.sync(current.zones, frame);
      entities.sync(current, frame);
      beams.update(current, { alpha: frame.alpha, muzzleOf: entities.muzzleOf });
      trail.update(frame.deltaMs, entities.feet());
      fx.update(frame.deltaMs);
      particles.update(frame.deltaMs);
      shake.update(frame.timeMs);
      numbers.update(frame.deltaMs);
    },
    setPreview: preview.set,
    particleCount: () => particles.count(),
  };
}
