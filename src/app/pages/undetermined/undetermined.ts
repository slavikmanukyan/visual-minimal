import { ChangeDetectionStrategy, Component, inject, linkedSignal } from '@angular/core';
import { FunctionStore } from '../../core/function-store';
import { UndeterminedResult, undeterminedCoefficients } from '../../core/logic';
import { CoverSelectionView } from '../../shared/cover-selection';
import { EquationSystem } from '../../shared/equation-system';
import { ImplicantTable } from '../../shared/implicant-table';
import { MethodLayout } from '../../shared/method-layout';
import { ResultCard } from '../../shared/result-card';
import { Step } from '../../shared/step';

@Component({
  selector: 'app-undetermined-page',
  imports: [MethodLayout, Step, EquationSystem, ImplicantTable, CoverSelectionView, ResultCard],
  templateUrl: './undetermined.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UndeterminedPage {
  protected readonly store = inject(FunctionStore);

  /** The solution for the current function; cleared whenever the function changes. */
  protected readonly result = linkedSignal<unknown, UndeterminedResult | null>({
    source: this.store.fn,
    computation: () => null,
  });

  protected solve(): void {
    const { ones, n } = this.store.fn();
    this.result.set(undeterminedCoefficients(ones, n));
  }
}
