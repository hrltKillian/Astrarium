/// <reference types="node" />
import { readFileSync, writeFileSync } from 'node:fs';
import { parseArgs } from 'node:util';
import { ACT1_COMBAT } from '@/content/combat';
import type { ScriptedCommand } from '@/sim/headless';
import { playNight } from './night';
import { playAndReport, toCsv } from './report';

/**
 * Headless balancing runner (GDD §14.12):
 *   npm run sim -- --build tools/sim-runner/builds/act1-mixed.json --out report/act1.csv
 * Without --out the CSV goes to the standard output; the summary always goes to stderr.
 *   npm run sim -- --nights 20 --character alea
 * plays whole Nights with the autopilot, one per seed (Merid unless named), and sums them up.
 * A build plays one seed: the combat draws from its own random stream, seeded once.
 */
interface Build {
  name: string;
  commands: ScriptedCommand[];
}

const { values } = parseArgs({
  options: {
    build: { type: 'string' },
    out: { type: 'string' },
    nights: { type: 'string' },
    character: { type: 'string' },
  },
});

if (values.nights) {
  const { character } = values;
  const reports = Array.from({ length: Number(values.nights) }, (_, seed) =>
    playNight(seed + 1, character),
  );
  for (const [seed, report] of reports.entries()) {
    const style = `links ${String(report.links)}, prophecies ${String(report.prophecies)}, fortune ${String(report.fortune)}`;
    console.error(
      `seed ${String(seed + 1)}: ${report.outcome}, ${report.stars.join(' > ')} (${style})`,
    );
  }
  const won = reports.filter((report) => report.outcome === 'victory').length;
  console.error(`${String(won)} / ${String(reports.length)} Nights won`);
  process.exit(0);
}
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
