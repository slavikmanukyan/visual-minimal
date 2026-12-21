<div align="center">

# visual-minimal

**See how a Boolean function gets minimized, one step at a time.**

An interactive teaching tool (in Armenian 🇦🇲) for the three classic textbook methods of
finding the minimal disjunctive normal form (DNF) of a logic function of 2 to 6 variables.

**[Open the app →](https://slavikmanukyan.github.io/visual-minimal/)**

<img src="docs/images/home.png" alt="The home page of visual-minimal, with cards for the three methods" width="900">

</div>

---

## Contents

- [What it does](#what-it-does)
- [A quick tour](#a-quick-tour)
- [How it works](#how-it-works)
  - [Notation](#notation)
  - [1. Undetermined coefficients](#1-undetermined-coefficients-անորոշ-գործակիցների-մեթոդ)
  - [2. Quine](#2-quine-կվայնի-մեթոդ)
  - [3. Quine–McCluskey](#3-quinemccluskey-կվայնմակ-կլասկիի-մեթոդ)
  - [Choosing the cover: implicant table and Petrick's method](#choosing-the-cover-implicant-table-and-petricks-method)
- [Is the answer really minimal?](#is-the-answer-really-minimal)
- [Running it](#running-it)
- [Project structure](#project-structure)
- [Tech stack](#tech-stack)

## What it does

You fill in a truth table by clicking rows, press **Որոշել** (*Solve*), and the app shows the
whole solution the way you would write it in a notebook:

| Method | Armenian name | What you see |
|---|---|---|
| Undetermined coefficients | Անորոշ գործակիցների մեթոդ | the system of equations, how zero rows and absorption clear coefficients, and which coefficients end up equal to 1 |
| Quine | Կվայնի մեթոդ | every stage of pairwise gluing, which terms glue (marked `*`), and the abbreviated DNF |
| Quine–McCluskey | Կվայն–Մակ-Կլասկիի մեթոդ | binary codes grouped by the number of ones, stage by stage |

All three then build the **implicant table**, take the **essential prime implicants**, and
finish with **Petrick's method**, so the final answer is always a truly minimal DNF: the
fewest terms, and among those, the fewest literals.

Other things worth knowing:

- The function you enter is shared by all three pages, so you can solve the same function
  with each method and compare.
- Shortcuts to **clear**, **invert** or **randomize** the truth table.
- Light and dark themes follow your system setting, and the layout works on a phone.
- The old addresses still work: `#/indeterminate`, `#/matrix`, `#/cluskey`.

## A quick tour

<table>
<tr>
<td width="50%" valign="top">

**Quine's method.** Each stage lists the terms, the pairs that glue and the function
that is left. When nothing glues, the remaining terms are the prime implicants.

<img src="docs/images/quine.png" alt="Quine's method: stages of gluing, the implicant table and the cover" width="100%">

</td>
<td width="50%" valign="top">

**Quine–McCluskey.** The same function in binary. Only neighbouring groups (by the number
of ones) are compared, which is why this method is faster.

<img src="docs/images/quine-mccluskey.png" alt="Quine–McCluskey: groups of binary codes by number of ones" width="100%">

</td>
</tr>
<tr>
<td width="50%" valign="top">

**Undetermined coefficients** on the classic cyclic function of 3 variables, which has no
essential primes at all.

<img src="docs/images/undetermined.png" alt="The method of undetermined coefficients: the systems of equations" width="100%">

</td>
<td width="50%" valign="top">

**Dark theme** and **phone layout**.

<img src="docs/images/dark.png" alt="The Quine–McCluskey page in the dark theme" width="100%">
<br><br>
<p align="center"><img src="docs/images/mobile.png" alt="Quine's method on a phone" width="45%"></p>

</td>
</tr>
</table>

## How it works

<p align="center">
  <img src="docs/images/pipeline.svg" alt="Truth table, then one of three methods that find the prime implicants, then the implicant table and Petrick's method, then the minimal DNF" width="900">
</p>

Every method answers the same two questions in turn:

1. **Which conjunctions are worth using at all?** These are the *prime implicants*: products
   of literals that are 1 only where the function is 1, and that cannot be shortened. The
   three methods differ only in how they find them, and they always find the same set.
2. **Which of them should we keep?** We need a set of prime implicants that covers every
   row where `f = 1`, with as few terms (and then as few literals) as possible. This is the
   same for all three methods.

### Notation

Inside the app a conjunction is a string with one symbol per variable:

| Symbol | Meaning | Example | Conjunction |
|---|---|---|---|
| `1` | the variable as is | `1-0` | x₁ x̄₃ |
| `0` | the variable negated | `01-` | x̄₁ x₂ |
| `-` | the variable is absent | `--1` | x₃ |

A row of the truth table (a *minterm*) is a string with no dashes. Two conjunctions **glue**
when they have dashes in the same places and differ in exactly one other place:
`x·A + x̄·A = A`, so `010` and `011` glue to `01-`.

### 1. Undetermined coefficients (Անորոշ գործակիցների մեթոդ)

Write the function as the sum of **every** possible conjunction, each with an unknown
coefficient `K` that is 0 or 1:

```text
f = K₁ˣ¹ + K₂ˣ² + K₃ˣ³ + K₁₂ˣ¹ˣ² + K₁₃ˣ¹ˣ³ + K₂₃ˣ²ˣ³ + K₁₂₃ˣ¹ˣ²ˣ³
```

The lower index lists the variables, the upper index their values. Substituting each row of
the truth table gives one equation per row (`2ⁿ` equations with `2ⁿ − 1` coefficients each).

1. **Zero rows.** In a row where `f = 0`, every coefficient must be 0. Those coefficients are
   erased from every other equation, and the zero rows disappear.
2. **Absorption.** A coefficient whose conjunction contains a shorter non-zero one is
   redundant (`A + A·B = A`). What is left are exactly the prime implicants.
3. **Choice.** Each remaining equation needs at least one coefficient equal to 1. Picking
   the fewest and shortest ones is the cover problem below.

### 2. Quine (Կվայնի մեթոդ)

Start from the perfect DNF (one term per row where `f = 1`) and compare **every pair** of
terms. Each pair that glues produces a shorter term for the next stage; terms that glued
are marked `*`. Terms that did not glue are carried over unchanged. When a stage produces
no gluing at all, the terms left form the **abbreviated DNF** (ԿԴՆՁ), the sum of all prime
implicants.

### 3. Quine–McCluskey (Կվայն–Մակ-Կլասկիի մեթոդ)

The same idea, organised so less work is needed. Terms are written in binary and grouped
by their number of ones. Two terms can only glue if their numbers of ones differ by exactly
one, so only **neighbouring groups** are compared. Every new stage is grouped again. Terms
that never glue are the prime implicants.

### Choosing the cover: implicant table and Petrick's method

<p align="center">
  <img src="docs/images/implicant-table.png" alt="An implicant table with essential primes in green and the extra chosen prime in pink" width="760">
</p>

The **implicant table** (իմպլիկանտային մատրից) has one row per prime implicant and one
column per row of the truth table where `f = 1`, with a ✓ where the prime covers it.

1. **Essential primes** (green). If a column has a single ✓, its prime must be in the
   answer. Columns marked with an orange underline are the ones that force this.
2. **Petrick's method** for whatever is still uncovered. For each uncovered column write
   the sum of the primes that cover it, multiply the sums together and simplify with
   absorption. Each product that remains is a complete cover; the cheapest wins (pink).

<p align="center">
  <img src="docs/images/petrick.png" alt="Petrick's method: the product of sums, its expansion and the cheapest product" width="760">
</p>

For the cyclic function above, the table has no essential primes and Petrick's method gives
`P₁·P₄·P₅`, that is `x̄₂x₃ + x̄₁x₂ + x₁x̄₃`: 3 terms and 6 literals. (There is a second,
equally short answer, and the app says so.)

When the expansion would grow past 1,000 products (this can happen with 6 variables), the app
says so and finds the same answer with an exhaustive branch-and-bound search instead.

## Is the answer really minimal?

It is now. The original 2015 version always returned a *correct* formula, but not always the
*shortest* one:

- **Quine and Quine–McCluskey:** after the essential primes, the old code kept picking
  whichever prime covered the most remaining columns (a greedy choice) and never dropped
  primes that later became redundant.
- **Undetermined coefficients:** the old code removed the longest coefficient from each
  equation one at a time instead of using absorption, and every equation shared the same
  coefficient objects, so clearing a coefficient in one equation silently changed others.
- Smaller things: loop variables leaked as globals, a few template typos, and the solve
  button was disabled for the constant 1.

Every method now picks its cover exactly, and the tests compare all three with an
independent brute-force minimizer (it tries all `3ⁿ` conjunctions and searches every cover).

<p align="center">
  <img src="docs/images/minimality-chart.svg" alt="Line chart: before the fix, the share of minimal answers falls with more variables, to 68.7% for Quine and 18.3% for undetermined coefficients at 6 variables; after the fix it is 100% for every method" width="880">
</p>

<details>
<summary>The numbers behind the chart</summary>

Share of answers with the minimal number of terms and literals. Constant functions are left
out because the old app could not solve them. Every answer, before and after, was a correct
formula for its function.

| Variables | Functions checked | Undetermined, before | Quine / QM, before | All methods, after |
|---|---|---:|---:|---:|
| 2 | all 14 | 100% | 100% | **100%** |
| 3 | all 254 | 98.4% | 100% | **100%** |
| 4 | all 65,534 | 86.1% | 99.1% | **100%** |
| 5 | 2,000 random | 54.4% | 91.3% | **100%** |
| 6 | 300 random | 18.3% | 68.7% | **100%** |

The raw data is in [`docs/minimality.json`](docs/minimality.json), produced by
`npm run report`, which loads the 2015 solver straight from git history.

</details>

## Running it

You need [Node.js](https://nodejs.org) 22.12 or newer.

```bash
git clone https://github.com/slavikmanukyan/visual-minimal.git
cd visual-minimal
npm install
npm start           # http://localhost:4200
```

| Command | What it does |
|---|---|
| `npm start` | development server with live reload |
| `npm run build` | production build in `dist/visual-minimal/browser` (any static host works, thanks to hash URLs) |
| `npm test` | unit tests with Vitest: the solver against brute force, the store and the three pages |
| `npm run report` | measures how often each method is minimal, before and after the fix (takes a few minutes) |
| `npm run charts` | redraws the SVG figures in `docs/images` from that report |
| `npm run screenshots` | retakes the screenshots from a running build (uses Playwright) |

### Deploying

Every push to `master` runs [`.github/workflows/deploy-pages.yml`](.github/workflows/deploy-pages.yml):
it runs the tests, builds with the base path `/visual-minimal/` and publishes the result to
GitHub Pages at <https://slavikmanukyan.github.io/visual-minimal/>. Because the app uses hash
URLs (`#/matrix`), links to any page work without server rewrites. Pages has to be set to
**Settings → Pages → Source: GitHub Actions** once.

What the tests check:

- every function of 2 and 3 variables, 600 random functions of 4 variables, 150 of 5 and
  10 of 6, for all three methods: the answer implements the function, has the minimal
  number of terms and literals, and the prime implicants match the brute-force ones;
- the exact functions where the old code went wrong;
- the constants 0 and 1, and the intermediate steps that the pages display;
- each page end to end: clicking rows, solving, and clearing the answer when the function
  changes.

## Project structure

```text
src/app/
├── core/
│   ├── logic/                  # the solver: plain TypeScript, no Angular
│   │   ├── cube.ts             # conjunctions as strings, gluing, coverage
│   │   ├── cover.ts            # implicant table, essential primes, Petrick's method
│   │   ├── undetermined.ts     # method of undetermined coefficients
│   │   ├── quine.ts            # Quine's method
│   │   ├── quine-mccluskey.ts  # Quine–McCluskey
│   │   └── testing/brute-force.ts
│   └── function-store.ts       # the function being edited (signals)
├── shared/                     # truth table, formula, implicant table, equations…
└── pages/                      # home and one page per method
scripts/                        # report, charts and screenshots for this README
docs/                           # images and measurement data
```

The solver returns every intermediate step as plain data, and the pages only display it. So
the same code that the tests check is the code that draws the steps.

## Tech stack

- **Angular 22** with standalone components, signals (`signal`, `computed`, `linkedSignal`,
  `input`, `output`), the built-in control flow (`@if`, `@for`, `@let`), zoneless change
  detection and lazy-loaded routes
- **TypeScript** in strict mode, with strict template checking
- **Vite / esbuild** through `@angular/build`
- **Vitest** for unit tests
- Self-hosted **Inter** and **Noto Sans Armenian** variable fonts; no CSS framework

Version 1 (2015) was built with AngularJS 1.4, Bootstrap 3 and Bower. It is still in the
git history.

## Author

© 2015–2026 [Slavik Manukyan](https://github.com/slavikmanukyan). MIT license.
