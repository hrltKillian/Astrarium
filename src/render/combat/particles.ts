import { Particle, ParticleContainer } from 'pixi.js';
import type { Point } from '@/core/vec2';
import { GLOW_SIZE, glowDisc } from '../art/recipes/fx';
import { bakeCached } from '../art/textureCache';

/**
 * Sparks and star dust (GDD §11 juice, §14.10 one ParticleContainer). A fixed pool used as a
 * ring: nothing is allocated while playing, and the oldest sparks give way when it is full.
 */
export const PARTICLE_CAPACITY = 4000;

/** Radius of one spark, in logical pixels. */
const SPARK_RADIUS = 3;
const GRAVITY = 40;
const LIFE_MS: readonly [min: number, max: number] = [280, 650];

export interface Burst {
  at: Point;
  count: number;
  color: number;
  /** Pixels per second at the burst's strongest. */
  speed: number;
}

interface Spark {
  readonly particle: Particle;
  vx: number;
  vy: number;
  ageMs: number;
  lifeMs: number;
}

export interface Particles {
  view: ParticleContainer;
  burst(burst: Burst): void;
  update(deltaMs: number): void;
  /** Sparks still alive. */
  count(): number;
}

function createSparks(view: ParticleContainer): Spark[] {
  const texture = bakeCached(glowDisc, null);
  const scale = (SPARK_RADIUS * 2) / GLOW_SIZE;
  return Array.from({ length: PARTICLE_CAPACITY }, () => {
    const particle = new Particle({
      texture,
      anchorX: 0.5,
      anchorY: 0.5,
      scaleX: scale,
      scaleY: scale,
      alpha: 0,
    });
    view.addParticle(particle);
    return { particle, vx: 0, vy: 0, ageMs: 0, lifeMs: 0 };
  });
}

function launch(spark: Spark, burst: Burst): void {
  const angle = Math.random() * Math.PI * 2;
  const speed = burst.speed * (0.3 + 0.7 * Math.random());
  spark.particle.x = burst.at.x;
  spark.particle.y = burst.at.y;
  spark.particle.tint = burst.color;
  spark.particle.alpha = 1;
  spark.vx = Math.cos(angle) * speed;
  spark.vy = Math.sin(angle) * speed;
  spark.ageMs = 0;
  spark.lifeMs = LIFE_MS[0] + Math.random() * (LIFE_MS[1] - LIFE_MS[0]);
}

/** Moves a live spark; returns false once it has faded out. */
function age(spark: Spark, deltaMs: number): boolean {
  spark.ageMs += deltaMs;
  const { particle } = spark;
  if (spark.ageMs >= spark.lifeMs) {
    particle.alpha = 0;
    return false;
  }
  const seconds = deltaMs / 1000;
  particle.x += spark.vx * seconds;
  particle.y += spark.vy * seconds;
  spark.vy += GRAVITY * seconds;
  particle.alpha = 1 - spark.ageMs / spark.lifeMs;
  return true;
}

/** `density` is the share of each burst's sparks drawn (GDD §13: particle density). */
export function createParticles(density = 1): Particles {
  const view = new ParticleContainer({ dynamicProperties: { position: true, color: true } });
  view.blendMode = 'add';
  const sparks = createSparks(view);
  let next = 0;
  let alive = 0;
  return {
    view,
    burst(burst) {
      const count = Math.max(1, Math.round(burst.count * density));
      for (let i = 0; i < count; i++) {
        const spark = sparks[next];
        if (spark) launch(spark, burst);
        next = (next + 1) % PARTICLE_CAPACITY;
      }
    },
    update(deltaMs) {
      alive = 0;
      for (const spark of sparks) {
        if (spark.ageMs < spark.lifeMs && age(spark, deltaMs)) alive += 1;
      }
    },
    count: () => alive,
  };
}
