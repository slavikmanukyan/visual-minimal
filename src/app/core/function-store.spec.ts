import { TestBed } from '@angular/core/testing';
import { FunctionStore } from './function-store';

describe('FunctionStore', () => {
  let store: FunctionStore;

  beforeEach(() => {
    store = TestBed.inject(FunctionStore);
  });

  it('starts with 3 variables and f ≡ 0', () => {
    expect(store.n()).toBe(3);
    expect(store.ones()).toEqual([]);
    expect(store.isZero()).toBe(true);
  });

  it('toggles rows and keeps them sorted', () => {
    store.toggle('110');
    store.toggle('001');
    expect(store.ones()).toEqual(['001', '110']);
    store.toggle('110');
    expect(store.ones()).toEqual(['001']);
  });

  it('clears the function when the number of variables changes', () => {
    store.toggle('001');
    store.setVariables(4);
    expect(store.n()).toBe(4);
    expect(store.ones()).toEqual([]);
  });

  it('keeps the number of variables between 2 and 6', () => {
    store.setVariables(9);
    expect(store.n()).toBe(6);
    store.setVariables(1);
    expect(store.n()).toBe(2);
  });

  it('inverts the function', () => {
    store.setVariables(2);
    store.toggle('00');
    store.invert();
    expect(store.ones()).toEqual(['01', '10', '11']);
    expect(store.isOne()).toBe(false);
    store.toggle('00');
    expect(store.isOne()).toBe(true);
  });
});
