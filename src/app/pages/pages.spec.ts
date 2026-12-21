import { Type } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { FunctionStore } from '../core/function-store';
import { McCluskeyPage } from './quine-mccluskey/quine-mccluskey';
import { QuinePage } from './quine/quine';
import { UndeterminedPage } from './undetermined/undetermined';

const pages: [string, Type<unknown>][] = [
  ['undetermined coefficients', UndeterminedPage],
  ['Quine', QuinePage],
  ['Quine–McCluskey', McCluskeyPage],
];

describe.each(pages)('%s page', (_, page) => {
  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
  });

  it('solves the function from the truth table and shows the minimal form', async () => {
    const fixture = TestBed.createComponent(page);
    const el = fixture.nativeElement as HTMLElement;
    await fixture.whenStable();

    const solve = [...el.querySelectorAll('button')].find(
      (b) => b.textContent?.trim() === 'Որոշել',
    )!;
    expect(solve.disabled).toBe(true);

    // The cyclic function of 3 variables: f = 1 on rows 1–6.
    const rows = el.querySelectorAll<HTMLButtonElement>('app-function-input button.row');
    for (const i of [1, 2, 3, 4, 5, 6]) rows[i].click();
    await fixture.whenStable();
    expect(solve.disabled).toBe(false);

    solve.click();
    await fixture.whenStable();
    expect(el.querySelectorAll('app-step').length).toBeGreaterThan(1);
    const answer = el.querySelector('app-result-card');
    expect(answer?.querySelectorAll('app-term').length).toBe(3);
    expect(answer?.textContent).toContain('3 անդամ, 6 տառ');

    // Changing the function hides the old solution.
    rows[0].click();
    await fixture.whenStable();
    expect(el.querySelector('app-result-card')).toBeNull();

    TestBed.inject(FunctionStore).clear();
  });
});
