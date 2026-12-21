/**
 * Measures how often each method returns a truly minimal DNF, for the
 * original 2015 solver (read from git history) and for the current one, and
 * writes docs/minimality.json. Run with `npm run report`.
 */
import { execSync } from 'node:child_process';
import { writeFileSync, mkdirSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import {
  Cube,
  coverCost,
  implementsFunction,
  quine,
  quineMcCluskey,
  undeterminedCoefficients,
} from '../src/app/core/logic';
import {
  allFunctions,
  bruteForceCost,
  randomFunctions,
} from '../src/app/core/logic/testing/brute-force';

const LEGACY_COMMIT = '3520220';
type Minimize = (ones: Cube[], n: number) => readonly Cube[];

function loadLegacy(): Record<string, Minimize> {
  const source = execSync(`git show ${LEGACY_COMMIT}:services/services.js`, { encoding: 'utf8' });
  let factory: (() => any) | undefined;
  const angular = { module: () => ({ factory: (_: string, f: () => any) => (factory = f) }) };
  runInNewContext(source, { angular });
  const svc = factory!();
  return {
    undetermined: (ones, n) => svc.indeterminate.getMinimal([...ones], n),
    quine: (ones, n) => svc.matrixlike.getMinimal([...ones], n, 'kvayn'),
    'quine-mccluskey': (ones, n) => svc.matrixlike.getMinimal([...ones], n, 'cluskey'),
  };
}

const current: Record<string, Minimize> = {
  undetermined: (ones, n) => undeterminedCoefficients(ones, n).cover,
  quine: (ones, n) => quine(ones, n).cover,
  'quine-mccluskey': (ones, n) => quineMcCluskey(ones, n).cover,
};

const datasets: { n: number; label: string; functions: Cube[][] }[] = [
  { n: 2, label: 'all 14', functions: allFunctions(2) },
  { n: 3, label: 'all 254', functions: allFunctions(3) },
  { n: 4, label: 'all 65,534', functions: allFunctions(4) },
  { n: 5, label: '2,000 random', functions: randomFunctions(5, 2000, 2015) },
  { n: 6, label: '300 random', functions: randomFunctions(6, 300, 2026) },
].map((d) => ({
  ...d,
  // Constants are left out: the old app did not let you solve them.
  functions: d.functions.filter((f) => f.length > 0 && f.length < 2 ** d.n),
}));

const legacy = loadLegacy();
const report: any[] = [];
for (const { n, label, functions } of datasets) {
  const expected = functions.map((f) => bruteForceCost(f, n));
  const row: any = { n, label, total: functions.length };
  for (const [version, impl] of [
    ['before', legacy],
    ['after', current],
  ] as const) {
    row[version] = {};
    for (const [method, minimize] of Object.entries(impl)) {
      let correct = 0;
      let minimal = 0;
      functions.forEach((f, i) => {
        const cover = minimize(f, n);
        if (!implementsFunction(cover, f, n)) return;
        correct++;
        const cost = coverCost(cover);
        if (cost.terms === expected[i].terms && cost.literals === expected[i].literals) minimal++;
      });
      row[version][method] = { correct, minimal };
    }
  }
  report.push(row);
  console.log(JSON.stringify(row));
}
mkdirSync('docs', { recursive: true });
writeFileSync('docs/minimality.json', JSON.stringify(report, null, 2) + '\n');
