import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/** A numbered card for one step of a method. */
@Component({
  selector: 'app-step',
  template: `
    <div class="badge" aria-hidden="true">{{ number() }}</div>
    <div class="body">
      <h3>{{ heading() }}</h3>
      <ng-content />
    </div>
  `,
  styles: `
    :host {
      display: grid;
      grid-template-columns: 2.25rem 1fr;
      gap: 1rem;
      padding: 1.25rem 1.5rem;
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: var(--radius);
      box-shadow: var(--shadow);
      min-width: 0;
    }
    .badge {
      display: grid;
      place-items: center;
      width: 2.25rem;
      height: 2.25rem;
      border-radius: 50%;
      background: var(--accent-soft);
      color: var(--accent);
      font-weight: 700;
    }
    .body {
      min-width: 0;
      overflow-x: auto;
    }
    h3 {
      font-size: 1.05rem;
      margin-top: 0.35rem;
    }
    @media (max-width: 600px) {
      :host {
        grid-template-columns: 1fr;
        gap: 0.5rem;
        padding: 1rem;
      }
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Step {
  readonly number = input.required<number>();
  readonly heading = input.required<string>();
}
