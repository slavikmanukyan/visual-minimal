import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { FunctionStore } from '../../core/function-store';

@Component({
  selector: 'app-home-page',
  imports: [RouterLink],
  templateUrl: './home.html',
  styleUrl: './home.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HomePage {
  private readonly store = inject(FunctionStore);
  private readonly router = inject(Router);

  protected readonly methods = [
    {
      path: '/indeterminate',
      title: 'Անորոշ գործակիցների մեթոդ',
      text: 'Ֆունկցիան որպես բոլոր կոնյունկցիաների գումար՝ անհայտ գործակիցներով. զրոյական տողերը զրոյացնում են գործակիցները, մնացածից ընտրվում է նվազագույն ծածկույթը։',
      tag: 'Հավասարումների համակարգ',
    },
    {
      path: '/matrix',
      title: 'Կվայնի մեթոդ',
      text: 'Կոնյունկցիաների բոլոր զույգերի սոսնձում, մինչև ստացվի կրճատ ԴՆՁ-ն, հետո՝ իմպլիկանտային մատրից և Պետրիկի մեթոդ։',
      tag: 'Զույգերի սոսնձում',
    },
    {
      path: '/cluskey',
      title: 'Կվայն–Մակ-Կլասկիի մեթոդ',
      text: 'Երկուական կոդեր՝ խմբավորված ըստ մեկերի թվի. համեմատվում են միայն հարևան խմբերը, ինչը մեթոդը դարձնում է ավելի արագ։',
      tag: 'Խմբեր ըստ մեկերի',
    },
  ];

  /** Opens a method with a well-known example: two essential primes and one choice left for Petrick's method. */
  protected tryExample(path: string): void {
    this.store.load({
      n: 4,
      ones: ['0000', '0001', '0010', '0101', '0110', '0111', '1000', '1001', '1010', '1110'],
    });
    void this.router.navigateByUrl(path);
  }
}
