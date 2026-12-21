import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { Cube } from '../core/logic';
import { TermView } from './term';

/** Renders `f(x₁, …, xₙ) = term + term + …`. */
@Component({
  selector: 'app-formula',
  imports: [TermView],
  template: `
    @if (withHead()) {
      <!-- prettier-ignore -->
      <span class="math head">f(@for (i of vars(); track i) {<span>x<sub>{{ i }}</sub>{{ $last ? '' : ', ' }}</span>}) =</span>
    }
    @if (terms().length === 0) {
      <span class="math">0</span>
    } @else {
      @for (t of terms(); track t) {
        <app-term [cube]="t" [binary]="binary()" />
        @if (!$last) {
          <span class="op">{{ binary() ? '∨' : '+' }}</span>
        }
      }
    }
  `,
  styles: `
    :host {
      display: inline;
      line-height: 2;
    }
    .op {
      margin: 0 0.35em;
      color: var(--muted);
    }
    sub {
      font-size: 0.65em;
    }
    .head {
      margin-right: 0.3em;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Formula {
  readonly terms = input.required<readonly Cube[]>();
  readonly n = input.required<number>();
  readonly binary = input(false);
  readonly withHead = input(true);

  protected readonly vars = computed(() => Array.from({ length: this.n() }, (_, i) => i + 1));
}
