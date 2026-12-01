import { secondsToTicks, TICK_RATE } from '@/core/fixedLoop';
import type { Point } from '@/core/vec2';
import { runActionsAround } from '../actions';
import { bless, updateBlessings } from '../blessings';
import { gainMana } from '../damage';
import type { SpellDef } from '../definitions';
import type { World } from '../world';
import { createZone } from './zones';

/** Spells (GDD §4.6): paid in mana, each with its own cooldown, aimed at a point of the map. */
export interface CastRequest {
  spell: string;
  /** Tile units. */
  at: Point;
}

/** i18n key of the reason a spell cannot be cast now, or undefined when it can. */
export function castRefusal(world: World, spell: SpellDef | undefined): string | undefined {
  if (!spell) return 'combat.reject.unknownSpell';
  if ((world.spellCooldowns.get(spell.id) ?? 0) > 0) return 'combat.reject.spellNotReady';
  if (world.mana < spell.cost) return 'combat.reject.notEnoughMana';
  return undefined;
}

export function castSpell(world: World, request: CastRequest): void {
  const spell = world.setup.spells.find((candidate) => candidate.id === request.spell);
  const reason = castRefusal(world, spell);
  if (reason !== undefined || !spell) {
    world.fx.push({ type: 'commandRejected', reason: reason ?? 'combat.reject.unknownSpell' });
    return;
  }
  world.mana -= spell.cost;
  world.spellCooldowns.set(spell.id, secondsToTicks(spell.cooldown));
  runActionsAround(world, { center: request.at, radius: spell.radius }, spell.actions);
  const { radius, school } = spell;
  if (spell.zone) createZone(world, { def: spell.zone, at: request.at, school });
  if (spell.blessing) bless(world, { center: request.at, radius, ...spell.blessing });
  world.glimmer += spell.glimmer ?? 0;
  world.fx.push({ type: 'spell', spell: spell.id, at: request.at, radius, school });
}

/** Mana comes back over time; cooldowns run down; blessings wear off. */
export function updateSpells(world: World): void {
  gainMana(world, world.setup.rules.mana.perSecond / TICK_RATE);
  updateBlessings(world);
  for (const [id, ticks] of world.spellCooldowns) {
    if (ticks > 0) world.spellCooldowns.set(id, ticks - 1);
  }
}
