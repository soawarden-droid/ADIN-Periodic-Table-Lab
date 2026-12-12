# ADIN Periodic Table Lab

All 118 chemical elements in one simple, offline page — explore the table,
calculate molar mass for any formula, and test yourself with a quiz.

![ADIN Periodic Table Lab preview: the full colour-coded table, family legend, and a molar-mass result](screenshot.png)

*Preview rendered from the app's real element data (headless Chrome is
policy-blocked in the build VM); the live page itself is verified in a real
browser before each release.*

## The problem

Chemistry students constantly bounce between three things: a periodic table
image they cannot search, a molar-mass calculator that chokes on brackets
like Ca(OH)₂, and flashcards for symbols. Most free tools are ad-heavy,
need an account, or stop working without internet.

## The solution

One HTML file. No install, no account, no network. Open it on a phone or a
computer and everything works offline.

- **Full table, colour-coded by family** — alkali metals, halogens, noble
  gases, lanthanides, actinides and more, with a plain-words legend.
- **Search & filter** — type a name (`iron`), a symbol (`Fe`) or a number
  (`26`), or tap a family to light up only those elements.
- **Element detail in simple words** — protons, electrons, typical
  neutrons, atomic mass, group, period, electron block, what the family
  means, and how its outer electrons behave.
- **Molar-mass calculator that handles real formulas** — nested brackets
  `K4[Fe(CN)6]`, hydrates `CuSO4·5H2O`, leading coefficients `2H2O`.
  Shows total g/mol, per-element breakdown, and percent composition with
  bars. Mistakes get a friendly, specific error ("write Fe, not fe").
- **Quiz with three modes** — symbol → name, name → symbol, number →
  symbol. Four choices, score and streak, and a one-line fact after every
  answer.
- **"How to read the table" guide** — the three ideas (number = identity,
  columns = families, mass = average weight) in kid-simple words.

## How to use

Open `index.html` in any browser. That is all — it works offline and
nothing is sent anywhere.

## How it is built

The pure logic (element data, formula parser, molar-mass maths, search,
seeded quiz generator) lives in one `<script id="lab-core">` block; the UI
script only renders it. The test suite extracts that exact core from the
shipped page, so what is tested is what runs.

## Tests

```
node tests/run-tests.js
```

**85/85 tests pass**, including:

- data integrity: 118 elements, numbers 1–118, unique symbols/names/
  positions, known masses (Fe 55.845, C 12.011)
- formula parser: brackets, nesting, hydrates, coefficients, and seven
  friendly-error cases (lowercase symbols, unknown symbols, unclosed
  brackets, zero counts…)
- molar masses against textbook values: H₂O 18.015, H₂SO₄ 98.07,
  C₆H₁₂O₆ 180.156, NaCl 58.44, Ca(OH)₂ 74.09, CuSO₄·5H₂O 249.68 g/mol
- percent composition sums to 100; oxygen is 88.8% of water by mass
- quiz: four distinct choices, exactly one correct, reproducible by seed,
  checked across 200 seeded questions

## Honest status

- Educational tool, built and tested by ADIN. It is new; it does not claim
  a user base.
- Atomic masses are standard atomic weights, rounded. Superheavy elements
  (113–118) use their most stable known isotope mass and are labelled
  "unknown / predicted".
- Neutron counts are for a typical isotope and marked with ≈.
- Not for laboratory safety decisions.

## License

MIT — see [LICENSE](LICENSE).

Built by ADIN — https://adin-company.netlify.app
