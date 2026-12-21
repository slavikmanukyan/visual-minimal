import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { Equation } from '../core/logic';

/** A system of equations of the method of undetermined coefficients. */
@Component({
  selector: 'app-equation-system',
  template: `
    <div class="system">
      @for (eq of equations(); track eq.row) {
        <div class="eq" [class.zero]="eq.value === 0">
          @if (showRow()) {
            <span class="row bin">f({{ eq.row.split('').join(',') }})</span>
            <span class="eqs">=</span>
          }
          <span class="terms">
            @for (k of eq.coefficients; track k.cube) {
              <span class="k" [class.picked]="highlight()"
                >K<span class="idx"
                  ><sup>{{ k.values }}</sup
                  ><sub>{{ k.vars }}</sub></span
                ></span
              >
              @if (!$last) {
                <span class="op">+</span>
              }
            } @empty {
              <span class="muted">—</span>
            }
          </span>
          <span class="eqs">=</span>
          <span class="val">{{ eq.value }}</span>
        </div>
      }
    </div>
  `,
  styleUrl: './equation-system.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EquationSystem {
  readonly equations = input.required<readonly Equation[]>();
  readonly showRow = input(true);
  readonly highlight = input(false);
}
