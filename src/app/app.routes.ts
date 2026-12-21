import { Routes } from '@angular/router';

// Route paths keep the addresses of the original 2015 app (#/indeterminate, #/matrix, #/cluskey).
export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'home' },
  {
    path: 'home',
    title: 'visual-minimal',
    loadComponent: () => import('./pages/home/home').then((m) => m.HomePage),
  },
  {
    path: 'indeterminate',
    title: 'Անորոշ գործակիցների մեթոդ · visual-minimal',
    loadComponent: () =>
      import('./pages/undetermined/undetermined').then((m) => m.UndeterminedPage),
  },
  {
    path: 'matrix',
    title: 'Կվայնի մեթոդ · visual-minimal',
    loadComponent: () => import('./pages/quine/quine').then((m) => m.QuinePage),
  },
  {
    path: 'cluskey',
    title: 'Կվայն–Մակ-Կլասկիի մեթոդ · visual-minimal',
    loadComponent: () =>
      import('./pages/quine-mccluskey/quine-mccluskey').then((m) => m.McCluskeyPage),
  },
  { path: '**', redirectTo: 'home' },
];
