import { describe, expect, it } from 'vitest';
import { ACT1_COMBAT } from '@/content/combat';
import build from './builds/act1-mixed.json';
import { playAndReport, toCsv } from './report';
import type { ScriptedCommand } from '@/sim/headless';

const COMMANDS = build.commands as ScriptedCommand[];

describe('headless runner', () => {
  it('simulates the 10 waves of act 1 in under a second (GDD §15, P1)', () => {
    const started = performance.now();
    const report = playAndReport(ACT1_COMBAT, COMMANDS);
    expect(performance.now() - started).toBeLessThan(1000);
    expect(report.waves).toHaveLength(ACT1_COMBAT.waves.length);
  });

  it('reports one CSV line per wave', () => {
    const csv = toCsv(playAndReport(ACT1_COMBAT, COMMANDS).waves);
    const lines = csv.trim().split('\n');
    expect(lines[0]).toBe('wave,startSecond,glimmer,coreHp,kills,leaks');
    expect(lines).toHaveLength(ACT1_COMBAT.waves.length + 1);
  });
});
