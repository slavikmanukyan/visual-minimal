import { Cube, allMinterms, contains, covers, literalCount, normalize } from './cube';
import { CoverSelection, selectMinimalCover } from './cover';

/**
 * An undetermined coefficient `K` with a lower index (the variables it uses,
 * e.g. `"13"` for `x₁x₃`) and an upper index (their values on a row, e.g.
 * `"01"`). Each coefficient stands for exactly one conjunction, `cube`.
 */
export interface Coefficient {
  readonly vars: string;
  readonly values: string;
  readonly cube: Cube;
}

export interface Equation {
  /** The truth-table row this equation is written for. */
  readonly row: Cube;
  /** The value of the function on that row. */
  readonly value: 0 | 1;
  readonly coefficients: readonly Coefficient[];
}

export interface UndeterminedResult {
  readonly method: 'undetermined';
  readonly n: number;
  readonly ones: readonly Cube[];
  /** Step 1: one equation per truth-table row, with all `2ⁿ − 1` coefficients. */
  readonly system: readonly Equation[];
  /** Step 2: coefficients of zero rows are 0; only rows with value 1 remain. */
  readonly afterZeroRows: readonly Equation[];
  /** Step 3: coefficients absorbed by a coefficient of smaller rank are 0 too. */
  readonly afterAbsorption: readonly Equation[];
  /** Step 4: only the coefficients of the minimal cover are 1. */
  readonly final: readonly Equation[];
  readonly primes: readonly Cube[];
  readonly selection: CoverSelection | null;
  readonly cover: readonly Cube[];
  /** `true` for f ≡ 1, which has no coefficient of its own (the answer is the constant 1). */
  readonly constantOne: boolean;
}

function coefficientsForRow(row: Cube, n: number): Coefficient[] {
  const list: Coefficient[] = [];
  for (let mask = 1; mask < 2 ** n; mask++) {
    let vars = '';
    let values = '';
    let cube = '';
    for (let i = 0; i < n; i++) {
      if (mask & (1 << (n - 1 - i))) {
        vars += String(i + 1);
        values += row[i];
        cube += row[i];
      } else {
        cube += '-';
      }
    }
    list.push({ vars, values, cube });
  }
  // Lower rank first, then by variable indices: K₁, K₂, …, K₁₂, K₁₃, …
  return list.sort((a, b) => a.vars.length - b.vars.length || a.vars.localeCompare(b.vars));
}

/**
 * The method of undetermined coefficients. The function is written as a sum
 * of every possible conjunction, each with an unknown 0/1 coefficient:
 *
 *   f = K₁ˣ¹ + K₂ˣ² + … + K₁₂ˣ¹ˣ² + … + K₁₂…ₙ
 *
 * Substituting every row of the truth table gives a system of `2ⁿ`
 * equations. Every coefficient in a row where `f = 0` must be 0. In each of
 * the remaining equations at least one coefficient must be 1, and we want as
 * few, and as short, conjunctions as possible.
 *
 * The non-zero coefficients are exactly the implicants of `f`; those not
 * absorbed by a shorter non-zero coefficient are the prime implicants. Choosing
 * which coefficients are 1 is then the same cover problem as in the implicant
 * matrix, and it is solved exactly.
 *
 * Coefficients are values, never shared mutable objects, so setting one to 0
 * in one equation cannot leak into another by accident.
 */
export function undeterminedCoefficients(
  onesInput: readonly Cube[],
  n: number,
): UndeterminedResult {
  const ones = normalize(onesInput);
  const onSet = new Set(ones);
  const rows = allMinterms(n);
  const system: Equation[] = rows.map((row) => ({
    row,
    value: onSet.has(row) ? 1 : 0,
    coefficients: coefficientsForRow(row, n),
  }));

  const zero = new Set<Cube>();
  for (const eq of system) if (eq.value === 0) for (const k of eq.coefficients) zero.add(k.cube);

  const afterZeroRows: Equation[] = system
    .filter((eq) => eq.value === 1)
    .map((eq) => ({ ...eq, coefficients: eq.coefficients.filter((k) => !zero.has(k.cube)) }));

  const implicants = new Set(afterZeroRows.flatMap((eq) => eq.coefficients.map((k) => k.cube)));
  const isPrime = (cube: Cube) =>
    ![...implicants].some(
      (other) =>
        other !== cube && literalCount(other) < literalCount(cube) && contains(other, cube),
    );
  const primes = normalize([...implicants].filter(isPrime));

  const afterAbsorption: Equation[] = afterZeroRows.map((eq) => ({
    ...eq,
    coefficients: eq.coefficients.filter((k) => isPrime(k.cube)),
  }));

  const constantOne = ones.length === rows.length;
  if (constantOne) {
    const one = '-'.repeat(n);
    return {
      method: 'undetermined',
      n,
      ones,
      system,
      afterZeroRows,
      afterAbsorption,
      final: [],
      primes: [one],
      selection: null,
      cover: [one],
      constantOne,
    };
  }

  const selection = ones.length ? selectMinimalCover(ones, primes) : null;
  const cover = selection?.cover ?? [];
  const chosen = new Set(cover);
  const final: Equation[] = afterAbsorption.map((eq) => ({
    ...eq,
    coefficients: eq.coefficients.filter((k) => chosen.has(k.cube) && covers(k.cube, eq.row)),
  }));

  return {
    method: 'undetermined',
    n,
    ones,
    system,
    afterZeroRows,
    afterAbsorption,
    final,
    primes,
    selection,
    cover,
    constantOne,
  };
}
