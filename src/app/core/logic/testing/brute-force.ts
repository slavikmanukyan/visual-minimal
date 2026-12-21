import { Cube, allMinterms, contains, covers, literalCount } from '../cube';

/**
 * A deliberately naive exact minimizer, written independently of the app's
 * algorithms so the tests can compare against it:
 *
 * - implicants are found by trying every one of the `3ⁿ` possible cubes,
 * - primes are implicants not contained in another implicant,
 * - the cover is found by exhaustive depth-first search over primes.
 */
export function bruteForcePrimes(ones: readonly Cube[], n: number): Cube[] {
  const on = new Set(ones);
  const rows = allMinterms(n);
  const cubes: Cube[] = [];
  for (let k = 0; k < 3 ** n; k++) {
    let s = '';
    for (let i = 0, x = k; i < n; i++, x = Math.floor(x / 3)) s = '01-'[x % 3] + s;
    cubes.push(s);
  }
  const implicants = cubes.filter((c) => rows.every((r) => !covers(c, r) || on.has(r)));
  return implicants.filter((c) => !implicants.some((d) => d !== c && contains(d, c))).sort();
}

export function bruteForceCost(
  ones: readonly Cube[],
  n: number,
): { terms: number; literals: number } {
  if (ones.length === 0) return { terms: 0, literals: 0 };
  const primes = bruteForcePrimes(ones, n);
  const coveredBy = ones.map((m) => primes.filter((p) => covers(p, m)));
  let best = { terms: Infinity, literals: Infinity };

  const search = (chosen: Cube[], literals: number) => {
    const worse =
      chosen.length > best.terms || (chosen.length === best.terms && literals >= best.literals);
    if (worse) return;
    const row = coveredBy.findIndex((list) => !list.some((p) => chosen.includes(p)));
    if (row < 0) {
      best = { terms: chosen.length, literals };
      return;
    }
    for (const p of coveredBy[row]) search([...chosen, p], literals + literalCount(p));
  };
  search([], 0);
  return best;
}

/** Small deterministic pseudo-random generator, so test runs are repeatable. */
export function seededRandom(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 2 ** 32;
  };
}

/** Every non-constant and constant function of `n` variables, as lists of ones. */
export function allFunctions(n: number): Cube[][] {
  const rows = allMinterms(n);
  return Array.from({ length: 2 ** rows.length }, (_, f) => rows.filter((_, i) => (f >> i) & 1));
}

export function randomFunctions(n: number, count: number, seed: number): Cube[][] {
  const next = seededRandom(seed);
  const rows = allMinterms(n);
  return Array.from({ length: count }, () => rows.filter(() => next() < 0.5));
}
