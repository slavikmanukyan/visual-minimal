/**
 * Basic building blocks for working with Boolean functions.
 *
 * A *cube* (a conjunction / implicant) over `n` variables is written as a
 * string of length `n` over the alphabet `0`, `1` and `-`:
 *
 * - `1` at position `i` means the literal `xᵢ`,
 * - `0` means the negated literal `¬xᵢ`,
 * - `-` means the variable does not appear in the conjunction.
 *
 * A *minterm* is a cube without dashes, i.e. one row of the truth table.
 */
export type Cube = string;

export const MIN_VARIABLES = 2;
export const MAX_VARIABLES = 6;

/** Writes `value` as an `n`-digit binary string, most significant bit first. */
export function toBinary(value: number, n: number): string {
  return value.toString(2).padStart(n, '0');
}

/** All `2ⁿ` rows of the truth table in natural order. */
export function allMinterms(n: number): Cube[] {
  return Array.from({ length: 2 ** n }, (_, i) => toBinary(i, n));
}

/** Number of literals in a cube (its rank). */
export function literalCount(cube: Cube): number {
  let count = 0;
  for (const ch of cube) if (ch !== '-') count++;
  return count;
}

/** Number of `1` symbols in a cube; used to form groups in Quine–McCluskey. */
export function onesCount(cube: Cube): number {
  let count = 0;
  for (const ch of cube) if (ch === '1') count++;
  return count;
}

/** `true` when the conjunction `cube` equals 1 on the truth-table row `minterm`. */
export function covers(cube: Cube, minterm: Cube): boolean {
  for (let i = 0; i < cube.length; i++) {
    const c = cube[i];
    if (c !== '-' && c !== minterm[i]) return false;
  }
  return true;
}

/** `true` when every row covered by `inner` is also covered by `outer`. */
export function contains(outer: Cube, inner: Cube): boolean {
  for (let i = 0; i < outer.length; i++) {
    if (outer[i] !== '-' && outer[i] !== inner[i]) return false;
  }
  return true;
}

/**
 * The gluing rule `x·A + ¬x·A = A`. Two cubes glue when they have dashes in
 * the same positions and differ in exactly one other position. Returns the
 * glued cube, or `null` when the cubes cannot be glued.
 */
export function glue(a: Cube, b: Cube): Cube | null {
  if (a.length !== b.length) return null;
  let diff = -1;
  for (let i = 0; i < a.length; i++) {
    if (a[i] === b[i]) continue;
    if (a[i] === '-' || b[i] === '-' || diff !== -1) return null;
    diff = i;
  }
  if (diff === -1) return null;
  return a.slice(0, diff) + '-' + a.slice(diff + 1);
}

/** Sorts cubes in truth-table order and removes duplicates. */
export function normalize(cubes: Iterable<Cube>): Cube[] {
  return [...new Set(cubes)].sort(compareCubes);
}

/** Plain lexicographic order (`-` < `0` < `1`), so minterms come out in truth-table order. */
export function compareCubes(a: Cube, b: Cube): number {
  return a < b ? -1 : a > b ? 1 : 0;
}

/** Evaluates a disjunction of cubes on one truth-table row. */
export function evaluate(cover: readonly Cube[], minterm: Cube): boolean {
  return cover.some((cube) => covers(cube, minterm));
}

/** `true` when the disjunction `cover` has exactly the given set of ones. */
export function implementsFunction(
  cover: readonly Cube[],
  ones: readonly Cube[],
  n: number,
): boolean {
  const on = new Set(ones);
  return allMinterms(n).every((m) => evaluate(cover, m) === on.has(m));
}

/** Total number of literals of a DNF. */
export function coverCost(cover: readonly Cube[]): { terms: number; literals: number } {
  return { terms: cover.length, literals: cover.reduce((sum, c) => sum + literalCount(c), 0) };
}

/**
 * Validates user input: every minterm has length `n` and consists of 0/1.
 * Throws a descriptive error otherwise.
 */
export function assertMinterms(minterms: readonly Cube[], n: number): void {
  if (!Number.isInteger(n) || n < 1 || n > 10) {
    throw new RangeError(`Unsupported number of variables: ${n}`);
  }
  for (const m of minterms) {
    if (m.length !== n || !/^[01]+$/.test(m)) {
      throw new RangeError(`Invalid minterm "${m}" for ${n} variables`);
    }
  }
}
