import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { CoverSelection } from '../core/logic';

/** Explains how the minimal cover was chosen: essential primes, then Petrick's method. */
@Component({
  selector: 'app-cover-selection',
  template: `
    @let s = selection();
    @if (s.essential.length) {
      <p>
        Պարտադիր (էական) են այն իմպլիկանտները, որոնք միակն են ծածկում որևէ սյուն՝
        <strong class="math">{{ labels(essentialIdx()) }}</strong>։
      </p>
    } @else {
      <p>Պարտադիր իմպլիկանտներ չկան. յուրաքանչյուր սյուն ծածկում են առնվազն երկու իմպլիկանտ։</p>
    }

    @if (s.petrick; as p) {
      <p>
        Պարտադիր իմպլիկանտներով չծածկված սյուների համար կազմենք Պետրիկի արտահայտությունը.
        յուրաքանչյուր փակագիծ ասում է, թե որ իմպլիկանտներից գոնե մեկը պետք է ընտրել։
      </p>
      <p class="expr math">
        @for (c of p.clauses; track $index) {
          <span class="clause">({{ sum(c) }})</span>
        }
        = 1
      </p>
      @if (p.searched) {
        <p class="muted">
          Արտահայտությունը բացելիս ստացվում են շատ արտադրյալներ, ուստի ամենաէժան ծածկույթը գտնված է
          լրիվ որոնմամբ (ճյուղերի և սահմանների մեթոդով)։
        </p>
      } @else {
        <p>
          Բացենք փակագծերը՝ կիրառելով կլանման օրենքը (A + A·B = A).
          @if (p.products.length <= 12) {
            Կստանանք՝
          } @else {
            Կստանանք {{ p.products.length }} արտադրյալ. ահա առաջինները՝
          }
        </p>
        <p class="expr math">
          @for (prod of p.products.slice(0, 12); track $index) {
            <span class="product" [class.best]="$index === 0">{{ product(prod) }}</span>
            @if (!$last) {
              <span class="op">+</span>
            }
          }
        </p>
      }
      <p>
        Ընտրում ենք ամենաքիչ իմպլիկանտներով, իսկ հավասարության դեպքում՝ ամենաքիչ տառերով արտադրյալը՝
        <strong class="math">{{ product(p.cheapest[0]) }}</strong>
        @if (p.cheapest.length > 1) {
          <span class="muted"> (կան {{ p.cheapest.length }} հավասարապես մինիմալ տարբերակ)</span>
        }
        ։
      </p>
    } @else {
      <p>Պարտադիր իմպլիկանտները ծածկում են բոլոր սյուները, ուստի ուրիշ ընտրություն պետք չէ։</p>
    }
  `,
  styles: `
    .expr {
      padding: 0.6rem 0.9rem;
      border-radius: 10px;
      background: var(--surface-2);
      line-height: 2;
      overflow-wrap: anywhere;
    }
    .op {
      margin: 0 0.3em;
      color: var(--muted);
    }
    .product.best {
      color: var(--pick);
      font-weight: 700;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CoverSelectionView {
  readonly selection = input.required<CoverSelection>();

  protected readonly essentialIdx = computed(() => {
    const primes = this.selection().table.primes;
    return this.selection().essential.map((e) => primes.indexOf(e));
  });

  private sub(i: number): string {
    const digits = '₀₁₂₃₄₅₆₇₈₉';
    return 'P' + String(i + 1).replace(/\d/g, (d) => digits[+d]);
  }

  protected labels(idx: readonly number[]): string {
    return idx.map((i) => this.sub(i)).join(', ');
  }

  protected sum(idx: readonly number[]): string {
    return idx.map((i) => this.sub(i)).join(' + ');
  }

  protected product(idx: readonly number[]): string {
    return idx.map((i) => this.sub(i)).join('·');
  }
}
