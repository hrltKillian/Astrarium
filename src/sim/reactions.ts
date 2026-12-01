import type { ReactionDef } from './definitions';
import { removeStatus } from './statuses';
import { emit } from './triggers';
import type { Enemy, World } from './world';

/**
 * Reactions between schools (GDD §4.5, §14.6), looked up by pair of statuses. Each one
 * consumes at least one of its statuses before it strikes, so chains of reactions always end.
 */
const pairKey = (a: string, b: string): string => (a < b ? `${a}+${b}` : `${b}+${a}`);

const indexes = new WeakMap<readonly ReactionDef[], Map<string, ReactionDef>>();

function indexOf(reactions: readonly ReactionDef[]): Map<string, ReactionDef> {
  let index = indexes.get(reactions);
  if (!index) {
    index = new Map(reactions.map((reaction) => [pairKey(...reaction.requires), reaction]));
    indexes.set(reactions, index);
  }
  return index;
}

/** The reaction set off by a status that has just been applied, its statuses consumed. */
export function triggerReaction(
  world: World,
  enemy: Enemy,
  applied: string,
): ReactionDef | undefined {
  const index = indexOf(world.setup.reactions);
  for (const status of enemy.statuses) {
    const reaction = index.get(pairKey(applied, status.def.id));
    if (!reaction || status.def.id === applied) continue;
    const schools = enemy.statuses
      .filter((candidate) => reaction.requires.includes(candidate.def.id))
      .map((candidate) => candidate.def.school);
    for (const consumed of reaction.consumes) removeStatus(enemy, consumed);
    const radius = reaction.radius ?? 0;
    world.fx.push({ type: 'reaction', reaction: reaction.id, at: enemy.position, radius, schools });
    emit(world, { type: 'reactionTriggered', reaction: reaction.id });
    return reaction;
  }
  return undefined;
}
