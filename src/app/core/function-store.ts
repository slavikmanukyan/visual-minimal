import { Injectable, computed, signal } from '@angular/core';
import { Cube, MAX_VARIABLES, MIN_VARIABLES, allMinterms, normalize } from './logic';

/** A Boolean function given by its number of variables and the rows where it is 1. */
export interface BooleanFunction {
  readonly n: number;
  readonly ones: readonly Cube[];
}

/**
 * The function the user is building in the truth table. It is shared by all
 * three method pages, so the same function can be solved by each method.
 */
@Injectable({ providedIn: 'root' })
export class FunctionStore {
  private readonly _n = signal(3);
  private readonly _ones = signal<ReadonlySet<Cube>>(new Set());

  readonly n = this._n.asReadonly();
  readonly rows = computed(() => allMinterms(this._n()));
  readonly ones = computed(() => normalize(this._ones()));
  readonly fn = computed<BooleanFunction>(() => ({ n: this._n(), ones: this.ones() }));
  readonly isZero = computed(() => this._ones().size === 0);
  readonly isOne = computed(() => this._ones().size === 2 ** this._n());

  isOn(row: Cube): boolean {
    return this._ones().has(row);
  }

  setVariables(n: number): void {
    const clamped = Math.min(MAX_VARIABLES, Math.max(MIN_VARIABLES, Math.trunc(n)));
    if (clamped === this._n()) return;
    this._n.set(clamped);
    this._ones.set(new Set());
  }

  set(row: Cube, value: boolean): void {
    this._ones.update((ones) => {
      if (ones.has(row) === value) return ones;
      const next = new Set(ones);
      if (value) next.add(row);
      else next.delete(row);
      return next;
    });
  }

  toggle(row: Cube): void {
    this.set(row, !this.isOn(row));
  }

  clear(): void {
    this._ones.set(new Set());
  }

  invert(): void {
    this._ones.update((ones) => new Set(this.rows().filter((r) => !ones.has(r))));
  }

  randomize(random: () => number = Math.random): void {
    this._ones.set(new Set(this.rows().filter(() => random() < 0.5)));
  }

  /** Replaces the function, e.g. with an example. */
  load(fn: BooleanFunction): void {
    this._n.set(fn.n);
    this._ones.set(new Set(fn.ones));
  }
}
