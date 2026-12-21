import { Cube, glue, normalize } from './cube';
import { CoverSelection, selectMinimalCover } from './cover';

/** A pair of terms of one stage that were checked for gluing. */
export interface GluePair {
  readonly a: number;
  readonly b: number;
  /** The glued term, or `null` when the pair does not glue. */
  readonly result: Cube | null;
}

/** One stage of Quine's method: every pair of terms is checked. */
export interface QuineStage {
  readonly terms: readonly Cube[];
  readonly pairs: readonly GluePair[];
  /** `glued[i]` is `true` when term `i` took part in at least one gluing (marked with *). */
  readonly glued: readonly boolean[];
  /** Terms of the next stage: new glued terms followed by the terms that did not glue. */
  readonly next: readonly Cube[];
}

export interface QuineResult {
  readonly method: 'quine';
  readonly n: number;
  readonly ones: readonly Cube[];
  readonly stages: readonly QuineStage[];
  /** The abbreviated DNF: all prime implicants. */
  readonly primes: readonly Cube[];
  readonly selection: CoverSelection | null;
  /** The minimal DNF. */
  readonly cover: readonly Cube[];
}

/**
 * Quine's method. Starting from the perfect DNF, every pair of conjunctions is
 * checked with the gluing rule `x·A + ¬x·A = A`. Glued conjunctions go to the
 * next stage together with those that did not glue; the process stops when
 * nothing glues. The remaining conjunctions are the prime implicants.
 */
export function quine(onesInput: readonly Cube[], n: number): QuineResult {
  const ones = normalize(onesInput);
  const stages: QuineStage[] = [];
  let terms: Cube[] = ones;

  while (terms.length > 0) {
    const pairs: GluePair[] = [];
    const glued = terms.map(() => false);
    const created: Cube[] = [];
    for (let a = 0; a < terms.length; a++) {
      for (let b = a + 1; b < terms.length; b++) {
        const result = glue(terms[a], terms[b]);
        pairs.push({ a, b, result });
        if (result) {
          glued[a] = glued[b] = true;
          if (!created.includes(result)) created.push(result);
        }
      }
    }
    const next = [...created, ...terms.filter((_, i) => !glued[i])];
    stages.push({ terms, pairs, glued, next });
    if (created.length === 0) break;
    terms = next;
  }

  const primes = normalize(terms);
  const selection = ones.length ? selectMinimalCover(ones, primes) : null;
  return { method: 'quine', n, ones, stages, primes, selection, cover: selection?.cover ?? [] };
}
