import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { Cube, coverCost } from '../core/logic';
import { Formula } from './formula';

/** The final answer: the minimal DNF and its cost. */
@Component({
  selector: 'app-result-card',
  imports: [Formula],
  template: `
    <p class="title">Այստեղից որոշենք ֆունկցիայի մինիմալ ձևը՝</p>
    <p class="answer"><app-formula [terms]="cover()" [n]="n()" /></p>
    <p class="muted cost">
      {{ cost().terms }} անդամ, {{ cost().literals }} տառ։ Ծածկույթն ընտրված է ճշգրիտ, ուստի ավելի
      քիչ անդամներով կամ տառերով համարժեք ԴՆՁ գոյություն չունի։
    </p>
  `,
  styles: `
    :host {
      display: block;
      padding: 1.25rem 1.5rem;
      border-radius: var(--radius);
      background: linear-gradient(135deg, var(--accent-soft), var(--one-soft));
      border: 1px solid var(--border);
    }
    .title {
      margin: 0;
      font-weight: 600;
    }
    .answer {
      font-size: 1.35rem;
      margin: 0.5rem 0;
      overflow-wrap: anywhere;
    }
    .cost {
      margin: 0;
      font-size: 0.9rem;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ResultCard {
  readonly cover = input.required<readonly Cube[]>();
  readonly n = input.required<number>();
  protected readonly cost = computed(() => coverCost(this.cover()));
}
