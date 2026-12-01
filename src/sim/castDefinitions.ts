import type { SchoolId } from '@/core/tokens';
import type { Action, Attack, ProjectileDef, TowerStat, ZoneDef } from './definitions';
import type { Modifier } from './stats';
import type { Burst } from './burst';
import type { AbilityDef } from './systems/ability';

/**
 * What the player casts in combat: the Astromancer's avatar on the map, its aura and ability
 * (GDD §4.7), and the spells of the Grimoire (GDD §4.6).
 */
/** The Astromancer on the map (GDD §4.7): walks where it is sent and shoots weakly on its own. */
export interface AvatarDef extends Attack {
  readonly id: string;
  /** Used with its key, then cooling down (GDD §4.7). */
  readonly ability?: AbilityDef;
  /** Lent to the towers within its radius while the avatar stands near them (GDD §4.7). */
  readonly aura?: { readonly radius: number; readonly modifiers: readonly Modifier<TowerStat>[] };
  /** Tiles. */
  readonly range: number;
  /** Tiles per second. */
  readonly speed: number;
  readonly projectile: ProjectileDef;
  readonly visual: string;
}

/** A spell (GDD §4.6): paid in mana, aimed at a point, affects every enemy around it. */
export interface SpellDef {
  readonly id: string;
  readonly school?: SchoolId;
  /** Mana. */
  readonly cost: number;
  /** Seconds before it can be cast again. */
  readonly cooldown: number;
  /** Tiles around the aimed point. */
  readonly radius: number;
  readonly actions: readonly Action[];
  /** A lasting zone laid on the aimed point (a seal, a falling comet). */
  readonly zone?: ZoneDef;
  /** Modifiers lent for a while to the towers within the radius (Blessing). */
  readonly blessing?: {
    readonly duration: number;
    readonly modifiers: readonly Modifier<TowerStat>[];
  };
  /** Glimmer it brings at once (Tide of Glimmer). */
  readonly glimmer?: number;
}

export function defineAvatar(def: AvatarDef): AvatarDef {
  return def;
}

export function defineSpell(def: SpellDef): SpellDef {
  return def;
}

/** A vial (GDD §8): used once in combat, it releases its burst on every Hollow at once. */
export interface VialDef {
  readonly id: string;
  readonly burst: Burst;
}

/** The vials of a combat: those the Night carries, and those a slain Carrier may leave. */
export interface VialRules {
  readonly pool: readonly VialDef[];
  readonly carried: readonly string[];
  readonly slots: number;
}

export function defineVial(def: VialDef): VialDef {
  return def;
}
