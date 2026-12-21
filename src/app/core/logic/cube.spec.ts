import {
  allMinterms,
  contains,
  covers,
  glue,
  implementsFunction,
  literalCount,
  onesCount,
} from './cube';

describe('cube helpers', () => {
  it('lists truth-table rows in order', () => {
    expect(allMinterms(2)).toEqual(['00', '01', '10', '11']);
  });

  it('glues terms that differ in exactly one position', () => {
    expect(glue('010', '011')).toBe('01-');
    expect(glue('0-1', '1-1')).toBe('--1');
  });

  it('does not glue terms with different dashes or more than one difference', () => {
    expect(glue('010', '001')).toBeNull();
    expect(glue('010', '010')).toBeNull();
    // A term must not glue with a minterm it already contains.
    expect(glue('1-0', '110')).toBeNull();
    expect(glue('1-0', '-10')).toBeNull();
  });

  it('checks coverage and containment', () => {
    expect(covers('1-0', '110')).toBe(true);
    expect(covers('1-0', '111')).toBe(false);
    expect(contains('--1', '0-1')).toBe(true);
    expect(contains('0-1', '--1')).toBe(false);
  });

  it('counts literals and ones', () => {
    expect(literalCount('1-0-')).toBe(2);
    expect(onesCount('1-01')).toBe(2);
  });

  it('checks that a DNF implements a function', () => {
    expect(implementsFunction(['1-'], ['10', '11'], 2)).toBe(true);
    expect(implementsFunction(['1-'], ['10'], 2)).toBe(false);
  });
});
