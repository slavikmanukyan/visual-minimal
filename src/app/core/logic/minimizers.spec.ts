import { Cube, coverCost, implementsFunction } from './cube';
import { quine } from './quine';
import { quineMcCluskey } from './quine-mccluskey';
import { undeterminedCoefficients } from './undetermined';
import {
  allFunctions,
  bruteForceCost,
  bruteForcePrimes,
  randomFunctions,
} from './testing/brute-force';

const methods = {
  'undetermined coefficients': undeterminedCoefficients,
  Quine: quine,
  'Quine–McCluskey': quineMcCluskey,
} as const;

function expectMinimal(ones: Cube[], n: number) {
  const expectedCost = bruteForceCost(ones, n);
  const expectedPrimes = bruteForcePrimes(ones, n);
  for (const [name, minimize] of Object.entries(methods)) {
    const result = minimize(ones, n);
    const label = `${name}, n=${n}, ones=[${ones.join(',')}]`;
    expect(implementsFunction(result.cover, ones, n), label).toBe(true);
    expect(coverCost(result.cover), label).toEqual(expectedCost);
    if (ones.length > 0 && ones.length < 2 ** n) {
      expect([...result.primes], label).toEqual(expectedPrimes);
    }
  }
}

describe('minimizers against a brute-force exact minimizer', () => {
  it('handle every function of 2 variables', () => {
    for (const ones of allFunctions(2)) expectMinimal(ones, 2);
  });

  it('handle every function of 3 variables', () => {
    for (const ones of allFunctions(3)) expectMinimal(ones, 3);
  });

  it('handle 600 random functions of 4 variables', () => {
    for (const ones of randomFunctions(4, 600, 4)) expectMinimal(ones, 4);
  });

  it('handle 150 random functions of 5 variables', () => {
    for (const ones of randomFunctions(5, 150, 5)) expectMinimal(ones, 5);
  });

  it('handle 10 random functions of 6 variables', () => {
    for (const ones of randomFunctions(6, 10, 6)) expectMinimal(ones, 6);
  });
});

describe('cases the original version got wrong', () => {
  // The old undetermined-coefficients code returned 4 terms here (0-1, 01-, 10-, 1-0).
  it('solves the classic cyclic function of 3 variables with 3 terms', () => {
    const ones = ['001', '010', '011', '100', '101', '110'];
    for (const minimize of Object.values(methods)) {
      expect(minimize(ones, 3).cover.length).toBe(3);
    }
    expectMinimal(ones, 3);
  });

  // The old Quine and Quine–McCluskey code chose greedily after the essential
  // primes and returned 5 terms; 4 are enough.
  it('does not pick greedily after the essential primes', () => {
    const ones = ['0001', '0010', '0100', '0101', '0110', '1000', '1001', '1010'];
    for (const minimize of Object.values(methods)) {
      expect(minimize(ones, 4).cover.length).toBe(4);
    }
    expectMinimal(ones, 4);
  });

  // The old undetermined-coefficients code shared coefficient objects between
  // equations and dropped the longest one per row, returning 5 terms.
  it('undetermined coefficients keeps each equation independent', () => {
    const ones = ['0000', '0001', '0011', '0111', '1111', '1110', '1100', '1000'];
    expect(undeterminedCoefficients(ones, 4).cover.length).toBe(4);
    expectMinimal(ones, 4);
  });
});

describe('constant functions', () => {
  for (const [name, minimize] of Object.entries(methods)) {
    it(`${name}: f ≡ 0 gives an empty DNF`, () => {
      expect(minimize([], 3).cover).toEqual([]);
    });
    it(`${name}: f ≡ 1 gives the constant 1`, () => {
      const all = ['00', '01', '10', '11'];
      expect(minimize(all, 2).cover).toEqual(['--']);
    });
  }
});

describe('teaching steps', () => {
  it('undetermined coefficients: zero rows clear their coefficients everywhere', () => {
    const r = undeterminedCoefficients(['01', '10', '11'], 2);
    expect(r.system).toHaveLength(4);
    expect(r.afterZeroRows).toHaveLength(3);
    const zeroCubes = new Set(r.system[0].coefficients.map((k) => k.cube));
    for (const eq of r.afterZeroRows) {
      for (const k of eq.coefficients) expect(zeroCubes.has(k.cube)).toBe(false);
    }
    expect([...r.cover]).toEqual(['-1', '1-']);
    for (const eq of r.final) expect(eq.coefficients.length).toBeGreaterThan(0);
  });

  it('Quine–McCluskey groups terms by the number of ones', () => {
    const r = quineMcCluskey(['000', '001', '011', '111'], 3);
    expect(r.stages[0].groups.map((g) => g.length)).toEqual([1, 1, 1, 1]);
    expect([...r.primes]).toEqual(['-11', '0-1', '00-']);
  });

  it('Quine: the last stage has nothing left to glue', () => {
    const r = quine(['000', '001', '010', '011'], 3);
    expect(r.stages.at(-1)!.pairs.every((p) => p.result === null)).toBe(true);
    expect([...r.cover]).toEqual(['0--']);
  });
});
