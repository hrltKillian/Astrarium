import { TICK_RATE } from '@/core/fixedLoop';
import type { CombatSetup } from '@/sim/definitions';
import { playScript, type ScriptedCommand } from '@/sim/headless';
import type { Outcome, World } from '@/sim/world';

/**
 * Balancing report of a headless combat (GDD §14.12): for each wave, the Glimmer and Star Core
 * when it starts, then the kills and leaks until the next one (the Glimmer curve).
 */
export interface WaveRow {
  wave: number;
  startSecond: number;
  glimmer: number;
  coreHp: number;
  kills: number;
  leaks: number;
}

export interface CombatReport {
  outcome: Outcome;
  seconds: number;
  waves: WaveRow[];
}

function record(rows: WaveRow[], world: World): void {
  for (const event of world.fx) {
    if (event.type === 'waveStart') {
      rows.push({
        wave: event.wave,
        startSecond: Math.round((world.tick / TICK_RATE) * 100) / 100,
        glimmer: world.glimmer,
        coreHp: world.coreHp,
        kills: 0,
        leaks: 0,
      });
    }
    const current = rows.at(-1);
    if (current && event.type === 'death') current.kills += 1;
    if (current && event.type === 'leak') current.leaks += 1;
  }
}

export function playAndReport(
  setup: CombatSetup,
  script: readonly ScriptedCommand[],
): CombatReport {
  const waves: WaveRow[] = [];
  const world = playScript(setup, script, (current) => {
    record(waves, current);
  });
  return { outcome: world.outcome, seconds: world.tick / TICK_RATE, waves };
}

const COLUMNS: readonly (keyof WaveRow)[] = [
  'wave',
  'startSecond',
  'glimmer',
  'coreHp',
  'kills',
  'leaks',
];

export function toCsv(rows: readonly WaveRow[]): string {
  const lines = rows.map((row) => COLUMNS.map((column) => String(row[column])).join(','));
  return [COLUMNS.join(','), ...lines].join('\n') + '\n';
}
