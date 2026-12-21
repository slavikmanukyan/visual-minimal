/**
 * Draws the README figures as plain SVG files (no dependencies):
 *   docs/images/minimality-chart.svg  from docs/minimality.json (see `npm run report`)
 *   docs/images/pipeline.svg          a diagram of how the app solves a function
 * Run with `npm run charts`.
 */
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';

mkdirSync('docs/images', { recursive: true });
const data = JSON.parse(readFileSync('docs/minimality.json', 'utf8'));

const pct = (row, version, method) => (100 * row[version][method].minimal) / row.total;
const series = [
  {
    key: 'after',
    name: 'After the fix (all three methods)',
    short: 'after',
    cls: 's3',
    values: data.map((r) =>
      Math.min(...['undetermined', 'quine', 'quine-mccluskey'].map((m) => pct(r, 'after', m))),
    ),
  },
  {
    key: 'quine',
    name: 'Before: Quine and Quine–McCluskey (greedy choice)',
    short: 'Quine / QM before',
    cls: 's2',
    values: data.map((r) => pct(r, 'before', 'quine')),
  },
  {
    key: 'undetermined',
    name: 'Before: undetermined coefficients',
    short: 'undetermined before',
    cls: 's1',
    values: data.map((r) => pct(r, 'before', 'undetermined')),
  },
];

const W = 880;
const H = 470;
const m = { top: 96, right: 190, bottom: 78, left: 64 };
const pw = W - m.left - m.right;
const ph = H - m.top - m.bottom;
const x = (i) => m.left + (pw * i) / (data.length - 1);
const y = (v) => m.top + ph * (1 - v / 100);
const fmt = (v) => (Number.isInteger(v) ? `${v}%` : `${v.toFixed(1)}%`);

const style = `
  .bg { fill: #ffffff; }
  text { font-family: -apple-system, 'Segoe UI', Helvetica, Arial, sans-serif; fill: #191919; }
  .muted { fill: #666666; }
  .grid { stroke: #e6e6e6; stroke-width: 1; }
  .axis { stroke: #bdbdbd; stroke-width: 1; }
  .s1 { stroke: #257de0; fill: #257de0; }
  .s2 { stroke: #f47230; fill: #f47230; }
  .s3 { stroke: #00b894; fill: #00b894; }
  .line { fill: none; stroke-width: 2; stroke-linejoin: round; stroke-linecap: round; }
  .dot { stroke: #ffffff; stroke-width: 2; }
  @media (prefers-color-scheme: dark) {
    .bg { fill: #0d1117; }
    text { fill: #efefef; }
    .muted { fill: #9c9c9c; }
    .grid { stroke: #262c36; }
    .axis { stroke: #3d444d; }
    .s1 { stroke: #338ced; fill: #338ced; }
    .s2 { stroke: #e76624; fill: #e76624; }
    .s3 { stroke: #00a888; fill: #00a888; }
    .dot { stroke: #0d1117; }
  }`;

let svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-labelledby="t d">
<title id="t">Share of truly minimal answers, before and after the fix</title>
<desc id="d">${series
  .map((s) => `${s.name}: ${s.values.map((v, i) => `${data[i].n} variables ${fmt(v)}`).join(', ')}`)
  .join('. ')}.</desc>
<style>${style}</style>
<rect class="bg" width="${W}" height="${H}" rx="12"/>
<text x="${m.left}" y="34" font-size="19" font-weight="600">How often each method returns a truly minimal DNF</text>
<text class="muted" x="${m.left}" y="58" font-size="13">Checked against a brute-force exact minimizer · ${data
  .map((r) => r.label)
  .join(' / ')} functions</text>
`;

// Legend
let lx = m.left;
for (const s of [...series].reverse()) {
  svg += `<rect class="${s.cls}" x="${lx}" y="72" width="14" height="4" rx="2" stroke="none"/>`;
  svg += `<text x="${lx + 20}" y="78" font-size="12.5">${s.name}</text>`;
  lx += 26 + s.name.length * 6.6;
}

// Grid and axes
for (const v of [0, 25, 50, 75, 100]) {
  svg += `<line class="${v === 0 ? 'axis' : 'grid'}" x1="${m.left}" x2="${m.left + pw}" y1="${y(v)}" y2="${y(v)}"/>`;
  svg += `<text class="muted" x="${m.left - 10}" y="${y(v) + 4}" font-size="12" text-anchor="end">${v}%</text>`;
}
data.forEach((r, i) => {
  svg += `<text x="${x(i)}" y="${m.top + ph + 22}" font-size="13" text-anchor="middle">${r.n} variables</text>`;
  svg += `<text class="muted" x="${x(i)}" y="${m.top + ph + 40}" font-size="11.5" text-anchor="middle">${r.label}</text>`;
});

// Lines, then dots on top
for (const s of series) {
  const d = s.values
    .map((v, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(v).toFixed(1)}`)
    .join(' ');
  svg += `<path class="line ${s.cls}" d="${d}" style="fill:none"/>`;
}
for (const s of series) {
  s.values.forEach((v, i) => {
    svg += `<circle class="dot ${s.cls}" cx="${x(i).toFixed(1)}" cy="${y(v).toFixed(1)}" r="5"><title>${s.name}, ${data[i].n} variables: ${fmt(v)}</title></circle>`;
  });
}

// Direct labels at the line ends
const last = data.length - 1;
for (const s of series) {
  const v = s.values[last];
  svg += `<text x="${x(last) + 12}" y="${y(v) - 2}" font-size="13" font-weight="600">${fmt(v)}</text>`;
  svg += `<text class="muted" x="${x(last) + 12}" y="${y(v) + 14}" font-size="11.5">${s.short}</text>`;
}
svg += `</svg>\n`;
writeFileSync('docs/images/minimality-chart.svg', svg);

// ---------------------------------------------------------------------------
// Pipeline diagram
const PW = 900;
const PH = 380;
const box = (cx, cy, w, h, title, sub, cls = '') =>
  `<g class="box ${cls}"><rect x="${cx - w / 2}" y="${cy - h / 2}" width="${w}" height="${h}" rx="12"/>` +
  `<text x="${cx}" y="${cy - (sub ? 6 : -5)}" text-anchor="middle" font-size="14" font-weight="600">${title}</text>` +
  (sub
    ? `<text class="muted" x="${cx}" y="${cy + 14}" text-anchor="middle" font-size="12">${sub}</text>`
    : '') +
  `</g>`;
const arrow = (x1, y1, x2, y2) =>
  `<path class="arrow" d="M${x1},${y1} C${(x1 + x2) / 2},${y1} ${(x1 + x2) / 2},${y2} ${x2},${y2}" marker-end="url(#head)"/>`;

let p = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${PW} ${PH}" width="${PW}" height="${PH}" role="img" aria-labelledby="pt pd">
<title id="pt">How visual-minimal solves a function</title>
<desc id="pd">The truth table goes to one of three methods, which all produce the prime implicants. The implicant table then gives the essential primes, Petrick's method picks the rest, and the result is the minimal DNF.</desc>
<style>
  .bg { fill: #ffffff; }
  text { font-family: -apple-system, 'Segoe UI', Helvetica, Arial, sans-serif; fill: #191919; }
  .muted { fill: #666666; }
  .box rect { fill: #f6f8fa; stroke: #d0d7de; stroke-width: 1; }
  .box.method rect { fill: #eef5fd; stroke: #257de0; }
  .box.cover rect { fill: #fff3ec; stroke: #f47230; }
  .box.done rect { fill: #e6f8f3; stroke: #00b894; }
  .arrow { fill: none; stroke: #8c959f; stroke-width: 1.5; }
  #head path { fill: #8c959f; }
  .stage { font-size: 11.5px; letter-spacing: 0.08em; font-weight: 700; }
  @media (prefers-color-scheme: dark) {
    .bg { fill: #0d1117; }
    text { fill: #efefef; }
    .muted { fill: #9c9c9c; }
    .box rect { fill: #161b22; stroke: #3d444d; }
    .box.method rect { fill: #0f2236; stroke: #338ced; }
    .box.cover rect { fill: #2d1a10; stroke: #e76624; }
    .box.done rect { fill: #0b2a24; stroke: #00a888; }
    .arrow { stroke: #6e7681; }
    #head path { fill: #6e7681; }
  }
</style>
<defs><marker id="head" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<rect class="bg" width="${PW}" height="${PH}" rx="12"/>
<text class="muted stage" x="40" y="40">1 · INPUT</text>
<text class="muted stage" x="250" y="40">2 · FIND THE PRIME IMPLICANTS</text>
<text class="muted stage" x="560" y="40">3 · CHOOSE THE CHEAPEST COVER</text>
`;
p += box(110, 200, 150, 70, 'Truth table', '2–6 variables');
p += box(350, 100, 230, 62, 'Undetermined coefficients', 'zero rows → absorption', 'method');
p += box(350, 200, 230, 62, 'Quine', 'glue every pair of terms', 'method');
p += box(350, 300, 230, 62, 'Quine–McCluskey', 'glue neighbouring groups', 'method');
p += box(620, 150, 180, 62, 'Implicant table', 'essential primes first', 'cover');
p += box(620, 260, 180, 62, "Petrick's method", 'cheapest product', 'cover');
p += box(820, 205, 120, 70, 'Minimal DNF', 'fewest terms', 'done');
p += arrow(185, 200, 233, 100) + arrow(185, 200, 233, 200) + arrow(185, 200, 233, 300);
p += arrow(467, 100, 528, 150) + arrow(467, 200, 528, 150) + arrow(467, 300, 528, 150);
p += `<path class="arrow" d="M620,181 L620,227" marker-end="url(#head)"/>`;
p += arrow(712, 150, 758, 205) + arrow(712, 260, 758, 205);
p += `<text class="muted" x="620" y="312" text-anchor="middle" font-size="12">only if the essential primes leave rows uncovered</text>`;
p += `</svg>\n`;
writeFileSync('docs/images/pipeline.svg', p);
console.log('wrote docs/images/minimality-chart.svg and docs/images/pipeline.svg');
