import type { Action, ProjectileDef, TowerArchetype, TowerDef } from './definitions';
import type { TowerPreview } from './towerStats';

/**
 * Live numbers for the tooltips (GDD §13, §14.9): what a tower or a spell does once every
 * modifier applies, as plain values. The UI only words them; it computes nothing.
 */
export interface Fact {
  /** i18n key under `fact.`. */
  readonly key: string;
  readonly value?: number;
}

export interface ActionsSummary {
  /** Damage of one strike, critical hits aside. */
  damage: number;
  statuses: string[];
}

export interface TowerSummary extends ActionsSummary {
  archetype: TowerArchetype;
  /** Attacks per second (0 for supports). */
  rate: number;
  range: number;
  critChance: number;
  facts: Fact[];
}

export function summarizeActions(actions: readonly Action[]): ActionsSummary {
  let damage = 0;
  const statuses: string[] = [];
  for (const action of actions) {
    if (action.type === 'damage') damage += action.amount;
    else if (action.type === 'applyStatus' && !statuses.includes(action.status)) {
      statuses.push(action.status);
    }
  }
  return { damage, statuses };
}

function projectileFacts(projectile: ProjectileDef): Fact[] {
  const facts: (Fact | false)[] = [
    projectile.motion !== 'straight' && { key: projectile.motion },
    projectile.pierce !== undefined && { key: 'pierce', value: projectile.pierce },
    projectile.explosion !== undefined && { key: 'explosion', value: projectile.explosion },
    projectile.zone !== undefined && { key: 'zone', value: projectile.zone.duration },
    projectile.volley !== undefined && { key: 'volley', value: projectile.volley.count },
    projectile.split !== undefined && { key: 'split', value: projectile.split.count },
    projectile.bounce !== undefined && { key: 'bounce', value: projectile.bounce.count },
  ];
  return facts.filter((fact) => fact !== false);
}

const percent = (value: number): number => Math.round(value * 100);

/** What sets the archetype apart, in facts. */
function archetypeFacts(def: TowerDef): Fact[] {
  switch (def.archetype) {
    case 'shooter':
    case 'artillery':
      return projectileFacts(def.projectile);
    case 'chain':
      return [{ key: 'jumps', value: def.chain.jumps }];
    case 'cone':
      return [{ key: 'angle', value: def.cone.angle }];
    case 'beam':
      return [{ key: 'ramp', value: def.beam.maxRamp }];
    case 'support':
      return def.buffs.map((buff) => ({ key: `buff.${buff.stat}`, value: percent(buff.value) }));
    case 'pulse':
      return [];
  }
}

export function summarizeTower({ def, stats, strike }: TowerPreview): TowerSummary {
  const zone = 'projectile' in def ? (def.projectile.zone?.actions ?? []) : [];
  const { damage } = summarizeActions(strike);
  const { statuses } = summarizeActions([...strike, ...zone]);
  const rate = 'cooldown' in def ? stats.attackSpeed / def.cooldown : 0;
  return {
    archetype: def.archetype,
    damage,
    statuses,
    rate,
    range: stats.range,
    critChance: stats.critChance,
    facts: archetypeFacts(def),
  };
}
