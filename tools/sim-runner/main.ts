/// <reference types="node" />
import { readFileSync, writeFileSync } from 'node:fs';
import { parseArgs } from 'node:util';
import { ACT1_COMBAT } from '@/content/combat';
import type { ScriptedCommand } from '@/sim/headless';
import { playAndReport, toCsv } from './report';

/**
 * Headless balancing runner (GDD §14.12):
 *   npm run sim -- --build tools/sim-runner/builds/act1-mixed.json --out report/act1.csv
 * Without --out the CSV goes to the standard output; the summary always goes to stderr.
 * The simulation has no randomness yet, so one run per build is enough.
 */
interface Build {
  name: string;
  commands: ScriptedCommand[];
}

const { values } = parseArgs({
  options: { build: { type: 'string' }, out: { type: 'string' } },
});
const build: Build = values.build
  ? (JSON.parse(readFileSync(values.build, 'utf8')) as Build)
  : { name: 'no towers', commands: [] };

const started = performance.now();
const report = playAndReport(ACT1_COMBAT, build.commands);
const elapsedMs = performance.now() - started;

const csv = toCsv(report.waves);
if (values.out) writeFileSync(values.out, csv);
else process.stdout.write(csv);
console.error(
  `${build.name}: ${report.outcome} after ${report.seconds.toFixed(1)} s of play, ` +
    `simulated in ${elapsedMs.toFixed(0)} ms`,
);
