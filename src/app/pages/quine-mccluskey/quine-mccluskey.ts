import { ChangeDetectionStrategy, Component, inject, linkedSignal } from '@angular/core';
import { FunctionStore } from '../../core/function-store';
import { McCluskeyResult, quineMcCluskey } from '../../core/logic';
import { CoverSelectionView } from '../../shared/cover-selection';
import { Formula } from '../../shared/formula';
import { ImplicantTable } from '../../shared/implicant-table';
import { MethodLayout } from '../../shared/method-layout';
import { ResultCard } from '../../shared/result-card';
import { Step } from '../../shared/step';

@Component({
  selector: 'app-quine-mccluskey-page',
  imports: [MethodLayout, Step, Formula, ImplicantTable, CoverSelectionView, ResultCard],
  templateUrl: './quine-mccluskey.html',
  styleUrl: '../stages.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class McCluskeyPage {
  protected readonly store = inject(FunctionStore);

  protected readonly result = linkedSignal<unknown, McCluskeyResult | null>({
    source: this.store.fn,
    computation: () => null,
  });

  protected solve(): void {
    const { ones, n } = this.store.fn();
    this.result.set(quineMcCluskey(ones, n));
  }
}
