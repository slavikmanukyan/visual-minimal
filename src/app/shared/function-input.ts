import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { FunctionStore } from '../core/function-store';
import { MAX_VARIABLES, MIN_VARIABLES } from '../core/logic';

/** The truth table where the user sets the function, row by row. */
@Component({
  selector: 'app-function-input',
  templateUrl: './function-input.html',
  styleUrl: './function-input.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FunctionInput {
  protected readonly store = inject(FunctionStore);
  protected readonly counts = Array.from(
    { length: MAX_VARIABLES - MIN_VARIABLES + 1 },
    (_, i) => MIN_VARIABLES + i,
  );
}
