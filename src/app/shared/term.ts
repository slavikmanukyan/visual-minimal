import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { Cube } from '../core/logic';

/** Renders one conjunction, e.g. `0-1` as x̄₁x₃, or in binary notation. */
@Component({
  selector: 'app-term',
  template: `
    @if (binary()) {
      <span class="bin">{{ cube() }}</span>
    } @else if (literals().length === 0) {
      <span class="math">1</span>
    } @else {
      <span class="math">
        @for (l of literals(); track l.index) {
          <span [class.neg]="l.negated">x</span><sub>{{ l.index }}</sub>
        }
      </span>
    }
  `,
  styles: `
    :host {
      white-space: nowrap;
    }
    sub {
      font-size: 0.65em;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TermView {
  readonly cube = input.required<Cube>();
  readonly binary = input(false);

  protected readonly literals = computed(() =>
    [...this.cube()]
      .map((ch, i) => ({ index: i + 1, negated: ch === '0', present: ch !== '-' }))
      .filter((l) => l.present),
  );
}
