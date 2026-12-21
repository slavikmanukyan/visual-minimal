import { Cube, glue, normalize, onesCount } from './cube';
import { CoverSelection, selectMinimalCover } from './cover';

/** One stage of the Quine–McCluskey method. */
export interface McCluskeyStage {
  readonly terms: readonly Cube[];
  /** `groups[k]` lists indices of the terms with exactly `k` ones. */
  readonly groups: readonly (readonly number[])[];
  /** `glued[i]` is `true` when term `i` glued with a term of a neighbouring group. */
  readonly glued: readonly boolean[];
  /** New terms, each produced from a pair of neighbouring groups. */
  readonly created: readonly Cube[];
}

export interface McCluskeyResult {
  readonly method: 'quine-mccluskey';
  readonly n: number;
  readonly ones: readonly Cube[];
  readonly stages: readonly McCluskeyStage[];
  readonly primes: readonly Cube[];
  readonly selection: CoverSelection | null;
  readonly cover: readonly Cube[];
}

/**
 * The Quine–McCluskey method. Terms are grouped by their number of ones, and
 * only terms of neighbouring groups are compared, because two terms can glue
 * only when their numbers of ones differ by exactly one. Terms that never glue
 * at any stage are the prime implicants.
 */
export function quineMcCluskey(onesInput: readonly Cube[], n: number): McCluskeyResult {
  const ones = normalize(onesInput);
  const stages: McCluskeyStage[] = [];
  const primes: Cube[] = [];
  let terms: Cube[] = ones;

  while (terms.length > 0) {
    const groups: number[][] = Array.from({ length: n + 1 }, () => []);
    terms.forEach((t, i) => groups[onesCount(t)].push(i));
    const glued = terms.map(() => false);
    const created: Cube[] = [];
    for (let k = 0; k < n; k++) {
      for (const a of groups[k]) {
        for (const b of groups[k + 1]) {
          const result = glue(terms[a], terms[b]);
          if (!result) continue;
          glued[a] = glued[b] = true;
          if (!created.includes(result)) created.push(result);
        }
      }
    }
    stages.push({ terms, groups, glued, created });
    primes.push(...terms.filter((_, i) => !glued[i]));
    terms = created;
  }

  const sortedPrimes = normalize(primes);
  const selection = ones.length ? selectMinimalCover(ones, sortedPrimes) : null;
  return {
    method: 'quine-mccluskey',
    n,
    ones,
    stages,
    primes: sortedPrimes,
    selection,
    cover: selection?.cover ?? [],
  };
}
