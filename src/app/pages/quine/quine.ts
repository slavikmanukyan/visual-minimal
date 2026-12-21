import { ChangeDetectionStrategy, Component, inject, linkedSignal } from '@angular/core';
import { FunctionStore } from '../../core/function-store';
import { QuineResult, QuineStage, quine } from '../../core/logic';
import { CoverSelectionView } from '../../shared/cover-selection';
import { Formula } from '../../shared/formula';
import { ImplicantTable } from '../../shared/implicant-table';
import { MethodLayout } from '../../shared/method-layout';
import { ResultCard } from '../../shared/result-card';
import { Step } from '../../shared/step';
import { TermView } from '../../shared/term';

@Component({
  selector: 'app-quine-page',
  imports: [MethodLayout, Step, Formula, TermView, ImplicantTable, CoverSelectionView, ResultCard],
  templateUrl: './quine.html',
  styleUrl: '../stages.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class QuinePage {
  protected readonly store = inject(FunctionStore);

  protected readonly result = linkedSignal<unknown, QuineResult | null>({
    source: this.store.fn,
    computation: () => null,
  });

  protected solve(): void {
    const { ones, n } = this.store.fn();
    this.result.set(quine(ones, n));
  }

  protected gluedPairs(stage: QuineStage) {
    return stage.pairs.filter((p) => p.result !== null);
  }
}
