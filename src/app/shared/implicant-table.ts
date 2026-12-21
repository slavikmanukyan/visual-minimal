import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { CoverSelection } from '../core/logic';
import { TermView } from './term';

/**
 * The implicant matrix: one row per prime implicant, one column per minterm,
 * a ✓ where the prime covers the minterm. Essential primes and the chosen
 * minimal cover are highlighted.
 */
@Component({
  selector: 'app-implicant-table',
  imports: [TermView],
  template: `
    <div class="scroll">
      <table>
        <thead>
          <tr>
            <th rowspan="2" class="corner">ԿԴՆՁ</th>
            <th [attr.colspan]="selection().table.minterms.length">ԴԿՆՁ</th>
          </tr>
          <tr>
            @for (m of selection().table.minterms; track m) {
              <th class="col" [class.covered-once]="onlyOnce().has(m)">
                <app-term [cube]="m" [binary]="binary()" />
              </th>
            }
          </tr>
        </thead>
        <tbody>
          @for (p of selection().table.primes; track p; let i = $index) {
            <tr [class.essential]="essential().has(p)" [class.chosen]="chosen().has(p)">
              <th class="prime">
                <span class="label"
                  >P<sub>{{ i + 1 }}</sub></span
                >
                <app-term [cube]="p" [binary]="binary()" />
              </th>
              @for (mark of selection().table.marks[i]; track $index) {
                <td [class.mark]="mark">{{ mark ? '✓' : '' }}</td>
              }
            </tr>
          }
        </tbody>
      </table>
    </div>
    <p class="legend">
      <span><span class="swatch essential"></span> պարտադիր (էական) իմպլիկանտ</span>
      <span><span class="swatch chosen"></span> ընտրված լրացուցիչ իմպլիկանտ</span>
      <span><span class="swatch once"></span> սյուն, որը ծածկում է միայն մեկ իմպլիկանտ</span>
    </p>
  `,
  styleUrl: './implicant-table.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ImplicantTable {
  readonly selection = input.required<CoverSelection>();
  readonly binary = input(false);

  protected readonly essential = computed(() => new Set(this.selection().essential));
  protected readonly chosen = computed(() => new Set(this.selection().cover));
  protected readonly onlyOnce = computed(() => {
    const t = this.selection().table;
    return new Set(t.minterms.filter((_, r) => t.marks.filter((row) => row[r]).length === 1));
  });
}
