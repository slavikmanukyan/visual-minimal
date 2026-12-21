import { Cube, covers, literalCount } from './cube';

/** The prime implicant table: `rows[r]` lists indices of primes covering minterm `r`. */
export interface PrimeImplicantTable {
  readonly minterms: readonly Cube[];
  readonly primes: readonly Cube[];
  /** `marks[p][r]` is `true` when prime `p` covers minterm `r`. */
  readonly marks: readonly (readonly boolean[])[];
}

/** One step of Petrick's method, shown in the UI. */
export interface PetrickStep {
  /** Remaining rows after the essential primes were taken, each as a sum of prime indices. */
  readonly clauses: readonly (readonly number[])[];
  /** Products (sets of prime indices) left after multiplying out and absorbing. */
  readonly products: readonly (readonly number[])[];
  /** Products of the smallest cost; the first one is the answer that is used. */
  readonly cheapest: readonly (readonly number[])[];
  /** `true` when there were too many products and an exhaustive search was used instead. */
  readonly searched: boolean;
}

export interface CoverSelection {
  readonly table: PrimeImplicantTable;
  /** Primes that are the only cover of some minterm. */
  readonly essential: readonly Cube[];
  /** Petrick's method for the rows the essential primes leave uncovered, if any. */
  readonly petrick: PetrickStep | null;
  /** The minimal cover: fewest terms, then fewest literals. */
  readonly cover: readonly Cube[];
}

/** Above this many intermediate products Petrick's expansion is replaced by a search. */
const MAX_PRODUCTS = 1000;

export function buildTable(
  minterms: readonly Cube[],
  primes: readonly Cube[],
): PrimeImplicantTable {
  return {
    minterms,
    primes,
    marks: primes.map((p) => minterms.map((m) => covers(p, m))),
  };
}

/**
 * Picks a minimal set of prime implicants covering every minterm.
 *
 * 1. Essential primes (the only `+` in some column) are always taken.
 * 2. For the rest, Petrick's method writes "row r is covered" as a sum of the
 *    primes that cover it, multiplies the sums out with absorption
 *    (`A + A·B = A`) and keeps the cheapest product.
 *
 * Cost is the number of terms first and the number of literals second, so the
 * result is a true minimal DNF, not just a short one.
 */
export function selectMinimalCover(
  minterms: readonly Cube[],
  primes: readonly Cube[],
): CoverSelection {
  const table = buildTable(minterms, primes);
  const coveringPrimes = minterms.map((_, r) =>
    primes.map((_, p) => p).filter((p) => table.marks[p][r]),
  );

  for (const [r, list] of coveringPrimes.entries()) {
    if (list.length === 0) throw new Error(`Minterm ${minterms[r]} is not covered by any prime`);
  }

  const essentialIdx = new Set<number>();
  for (const list of coveringPrimes) if (list.length === 1) essentialIdx.add(list[0]);

  const remaining = coveringPrimes.filter((list) => !list.some((p) => essentialIdx.has(p)));
  let petrick: PetrickStep | null = null;
  const chosen = new Set(essentialIdx);

  if (remaining.length > 0) {
    petrick = petricksMethod(remaining, primes);
    for (const p of petrick.cheapest[0]) chosen.add(p);
  }

  const byPrimeOrder = (a: number, b: number) => a - b;
  return {
    table,
    essential: [...essentialIdx].sort(byPrimeOrder).map((p) => primes[p]),
    petrick,
    cover: [...chosen].sort(byPrimeOrder).map((p) => primes[p]),
  };
}

function bit(i: number): bigint {
  return 1n << BigInt(i);
}

function indices(mask: bigint): number[] {
  const out: number[] = [];
  for (let i = 0; mask > 0n; i++, mask >>= 1n) if (mask & 1n) out.push(i);
  return out;
}

/** Keeps only masks that are not supersets of another mask. */
function absorb(masks: bigint[]): bigint[] {
  const unique = [...new Set(masks)]
    .map((mask) => ({ mask, size: indices(mask).length }))
    .sort((a, b) => a.size - b.size);
  const kept: bigint[] = [];
  for (const { mask } of unique) if (!kept.some((k) => (k & mask) === k)) kept.push(mask);
  return kept;
}

export function petricksMethod(
  rows: readonly (readonly number[])[],
  primes: readonly Cube[],
): PetrickStep {
  const literals = (mask: bigint) => indices(mask).reduce((s, p) => s + literalCount(primes[p]), 0);
  const cost = (mask: bigint): [number, number] => [indices(mask).length, literals(mask)];
  const compare = (a: bigint, b: bigint) => {
    const [ta, la] = cost(a);
    const [tb, lb] = cost(b);
    if (ta !== tb) return ta - tb;
    if (la !== lb) return la - lb;
    // Deterministic tie-break: lexicographically smallest list of prime indices.
    const ia = indices(a);
    const ib = indices(b);
    for (let i = 0; i < ia.length; i++) if (ia[i] !== ib[i]) return ia[i] - ib[i];
    return 0;
  };

  // A row whose sum contains another row's sum is implied by it (A ⊂ A + B).
  const clauseMasks = absorb(rows.map((list) => list.reduce((m, p) => m | bit(p), 0n)));
  const clauses = clauseMasks.map(indices);

  let products: bigint[] = [0n];
  let searched = false;
  for (const clause of clauses) {
    const next: bigint[] = [];
    for (const product of products) {
      if (clause.some((p) => product & bit(p))) {
        next.push(product);
        continue;
      }
      for (const p of clause) next.push(product | bit(p));
    }
    products = absorb(next);
    if (products.length > MAX_PRODUCTS) {
      searched = true;
      break;
    }
  }

  if (searched) {
    const best = exhaustiveCover(clauses, primes);
    return { clauses, products: [], cheapest: [best], searched };
  }

  products.sort(compare);
  const best = products[0];
  const cheapest = products.filter((p) => {
    const [t, l] = cost(p);
    const [bt, bl] = cost(best);
    return t === bt && l === bl;
  });
  return { clauses, products: products.map(indices), cheapest: cheapest.map(indices), searched };
}

/**
 * Branch-and-bound exact cover, used only when Petrick's expansion grows too
 * large to show. Always branches on the row with the fewest candidates.
 */
function exhaustiveCover(
  clauses: readonly (readonly number[])[],
  primes: readonly Cube[],
): number[] {
  let best: number[] | null = null;
  let bestCost: [number, number] = [Infinity, Infinity];
  const lits = primes.map(literalCount);

  const visit = (chosen: number[], literals: number) => {
    if (chosen.length > bestCost[0] || (chosen.length === bestCost[0] && literals >= bestCost[1]))
      return;
    let pick: readonly number[] | null = null;
    for (const clause of clauses) {
      if (clause.some((p) => chosen.includes(p))) continue;
      if (!pick || clause.length < pick.length) pick = clause;
    }
    if (!pick) {
      best = [...chosen].sort((a, b) => a - b);
      bestCost = [chosen.length, literals];
      return;
    }
    if (chosen.length + 1 > bestCost[0]) return;
    for (const p of pick) {
      chosen.push(p);
      visit(chosen, literals + lits[p]);
      chosen.pop();
    }
  };
  visit([], 0);
  return best ?? [];
}
