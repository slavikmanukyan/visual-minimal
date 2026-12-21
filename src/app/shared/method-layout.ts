import { ChangeDetectionStrategy, Component, inject, input, output } from '@angular/core';
import { FunctionStore } from '../core/function-store';
import { Formula } from './formula';
import { FunctionInput } from './function-input';

/** Page frame shared by the three methods: the function on the left, the steps on the right. */
@Component({
  selector: 'app-method-layout',
  imports: [FunctionInput, Formula],
  template: `
    <header class="intro">
      <p class="eyebrow">{{ eyebrow() }}</p>
      <h1>{{ heading() }}</h1>
      <p class="muted lead"><ng-content select="[lead]" /></p>
    </header>

    <div class="layout">
      <aside class="card input">
        <h2>Ֆունկցիայի աղյուսակը</h2>
        <app-function-input />
      </aside>

      <section class="steps">
        <div class="card task">
          <p>Որոշել ֆունկցիայի մինիմալ ձևը, որն ունի հետևյալ տեսքը՝</p>
          <p class="given">
            @if (store.isZero()) {
              <span class="muted">Ընտրեք այն տողերը, որտեղ f = 1</span>
            } @else {
              <app-formula [terms]="store.ones()" [n]="store.n()" />
            }
          </p>
          <button
            type="button"
            class="btn primary"
            [disabled]="store.isZero()"
            (click)="solve.emit()"
          >
            Որոշել
          </button>
        </div>
        <ng-content />
      </section>
    </div>
  `,
  styles: `
    .intro {
      margin-bottom: 1.5rem;
      max-width: 60rem;
    }
    .eyebrow {
      margin: 0;
      font-size: 0.8rem;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      color: var(--accent);
      font-weight: 700;
    }
    h1 {
      font-size: clamp(1.6rem, 3vw, 2.2rem);
    }
    .lead {
      margin: 0;
    }
    .layout {
      display: grid;
      grid-template-columns: minmax(18rem, 26rem) minmax(0, 1fr);
      gap: 1.5rem;
      align-items: start;
    }
    .input {
      position: sticky;
      top: 5rem;
    }
    h2 {
      font-size: 1.1rem;
    }
    .steps {
      display: grid;
      gap: 1rem;
      min-width: 0;
    }
    .given {
      font-size: 1.15rem;
      overflow-wrap: anywhere;
    }
    @media (max-width: 960px) {
      .layout {
        grid-template-columns: 1fr;
      }
      .input {
        position: static;
      }
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MethodLayout {
  protected readonly store = inject(FunctionStore);
  readonly eyebrow = input.required<string>();
  readonly heading = input.required<string>();
  readonly solve = output();
}
