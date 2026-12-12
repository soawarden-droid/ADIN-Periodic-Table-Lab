#!/usr/bin/env node
/* ADIN Periodic Table Lab — automated tests.
   Extracts the pure logic core (<script id="lab-core">) from ../index.html
   so the exact code that ships in the page is what gets tested.
   Run: node tests/run-tests.js   (exit code 0 = all pass) */
"use strict";
const fs = require("fs");
const path = require("path");

const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
const match = html.match(/<script id="lab-core">([\s\S]*?)<\/script>/);
if (!match) { console.error("FAIL: lab-core script not found in index.html"); process.exit(1); }
const C = new Function(match[1] + "\nreturn LabCore;")();

let pass = 0, fail = 0;
function t(name, cond) {
  if (cond) { pass++; console.log("PASS " + name); }
  else { fail++; console.log("FAIL " + name); }
}
function eq(name, got, want) {
  t(name + " (got " + JSON.stringify(got) + ", want " + JSON.stringify(want) + ")", got === want);
}
function near(name, got, want, tol) {
  t(name + " (got " + got.toFixed(3) + ", want ~" + want + ")", Math.abs(got - want) <= (tol || 0.02));
}
function throws(name, fn) {
  try { fn(); t(name + " (did not throw)", false); }
  catch (e) { t(name + " — error: " + e.message, e.message.length > 10); }
}

/* --- element data integrity --- */
eq("118 elements", C.ELEMENTS.length, 118);
eq("atomic numbers run 1..118 in order",
   C.ELEMENTS.map(e => e.z).join(","), Array.from({length:118},(_,i)=>i+1).join(","));
eq("symbols are unique", new Set(C.ELEMENTS.map(e => e.symbol)).size, 118);
eq("names are unique", new Set(C.ELEMENTS.map(e => e.name)).size, 118);
t("every mass is positive", C.ELEMENTS.every(e => e.mass > 0));
t("every category is known", C.ELEMENTS.every(e => C.CATEGORIES[e.category]));
t("every element has a plain-words category note",
  Object.values(C.CATEGORIES).every(c => c.label.length > 3 && c.plain.length > 20));
eq("display positions are unique", new Set(C.ELEMENTS.map(e => e.x + "," + e.y)).size, 118);
t("positions fit the 18-column grid", C.ELEMENTS.every(e => e.x >= 1 && e.x <= 18 && e.y >= 1 && e.y <= 10));
eq("hydrogen is element 1", C.BY_SYMBOL.H.z, 1);
eq("iron is element 26", C.BY_SYMBOL.Fe.z, 26);
eq("gold is element 79", C.BY_SYMBOL.Au.z, 79);
eq("oganesson is element 118", C.BY_NUMBER[118].symbol, "Og");
near("iron mass", C.BY_SYMBOL.Fe.mass, 55.845);
near("carbon mass", C.BY_SYMBOL.C.mass, 12.011);
eq("18 noble+halogen+... sanity: 6 noble gases", C.ELEMENTS.filter(e => e.category === "noble").length, 6);
eq("15 lanthanides", C.ELEMENTS.filter(e => e.category === "lanthanide").length, 15);
eq("15 actinides", C.ELEMENTS.filter(e => e.category === "actinide").length, 15);
eq("6 alkali metals", C.ELEMENTS.filter(e => e.category === "alkali").length, 6);
t("lanthanides sit in display row 9", C.ELEMENTS.filter(e => e.category === "lanthanide").every(e => e.y === 9));
t("actinides sit in display row 10", C.ELEMENTS.filter(e => e.category === "actinide").every(e => e.y === 10));

/* --- blocks, neutrons, valence --- */
eq("helium is s-block despite group 18", C.blockOf(C.BY_SYMBOL.He), "s");
eq("iron is d-block", C.blockOf(C.BY_SYMBOL.Fe), "d");
eq("oxygen is p-block", C.blockOf(C.BY_SYMBOL.O), "p");
eq("uranium is f-block", C.blockOf(C.BY_SYMBOL.U), "f");
eq("sodium is s-block", C.blockOf(C.BY_SYMBOL.Na), "s");
eq("carbon-12 has about 6 neutrons", C.approxNeutrons(C.BY_SYMBOL.C), 6);
eq("iron has about 30 neutrons", C.approxNeutrons(C.BY_SYMBOL.Fe), 30);
eq("hydrogen has about 0 neutrons", C.approxNeutrons(C.BY_SYMBOL.H), 0);
t("valence hint for sodium mentions 1", C.valenceHint(C.BY_SYMBOL.Na).includes("1 outer"));
t("valence hint for neon mentions full shell", /[Ff]ull/.test(C.valenceHint(C.BY_SYMBOL.Ne)));

/* --- search / filter --- */
eq("search 'iron' finds Fe", C.searchElements("iron", "all")[0].symbol, "Fe");
eq("search 'FE' finds Fe (case-insensitive symbol)", C.searchElements("FE", "all")[0].symbol, "Fe");
eq("search '26' finds Fe", C.searchElements("26", "all")[0].symbol, "Fe");
eq("empty search returns all", C.searchElements("", "all").length, 118);
eq("halogen filter returns 5 (Ts is unknown/predicted)", C.searchElements("", "halogen").length, 5);
eq("search+filter combine (chlorine is a halogen)", C.searchElements("chlor", "halogen").length, 1);
eq("search+filter can exclude (chlorine is not noble)", C.searchElements("chlor", "noble").length, 0);
eq("nonsense search returns none", C.searchElements("zzzz", "all").length, 0);

/* --- formula parser --- */
eq("H2O parses", JSON.stringify(C.parseFormula("H2O")), JSON.stringify({H:2,O:1}));
eq("NaCl parses", JSON.stringify(C.parseFormula("NaCl")), JSON.stringify({Na:1,Cl:1}));
eq("Ca(OH)2 expands brackets", JSON.stringify(C.parseFormula("Ca(OH)2")), JSON.stringify({Ca:1,O:2,H:2}));
eq("nested brackets K4[Fe(CN)6]",
   JSON.stringify(C.parseFormula("K4[Fe(CN)6]")), JSON.stringify({K:4,Fe:1,C:6,N:6}));
eq("hydrate CuSO4·5H2O", JSON.stringify(C.parseFormula("CuSO4·5H2O")),
   JSON.stringify({Cu:1,S:1,O:9,H:10}));
eq("leading coefficient 2H2O doubles", JSON.stringify(C.parseFormula("2H2O")), JSON.stringify({H:4,O:2}));
eq("spaces are ignored", JSON.stringify(C.parseFormula(" H2 SO4 ")), JSON.stringify({H:2,S:1,O:4}));
eq("repeated element adds up CH3COOH", JSON.stringify(C.parseFormula("CH3COOH")),
   JSON.stringify({C:2,H:4,O:2}));
throws("empty formula errors", () => C.parseFormula(""));
throws("lowercase symbol errors with hint", () => C.parseFormula("fe"));
throws("unknown symbol errors", () => C.parseFormula("Xx2"));
throws("unclosed bracket errors", () => C.parseFormula("Ca(OH2"));
throws("stray closing bracket errors", () => C.parseFormula("H2O)"));
throws("zero count errors", () => C.parseFormula("H0"));
throws("junk character errors", () => C.parseFormula("H2O!"));

/* --- molar mass (known textbook values) --- */
near("water H2O = 18.015 g/mol", C.molarMass("H2O").total, 18.015);
near("sulfuric acid H2SO4 = 98.079 g/mol", C.molarMass("H2SO4").total, 98.079, 0.03);
near("glucose C6H12O6 = 180.156 g/mol", C.molarMass("C6H12O6").total, 180.156, 0.03);
near("table salt NaCl = 58.44 g/mol", C.molarMass("NaCl").total, 58.44);
near("calcium hydroxide Ca(OH)2 = 74.09 g/mol", C.molarMass("Ca(OH)2").total, 74.09, 0.03);
near("blue vitriol CuSO4·5H2O = 249.68 g/mol", C.molarMass("CuSO4·5H2O").total, 249.68, 0.05);
near("carbon dioxide CO2 = 44.009 g/mol", C.molarMass("CO2").total, 44.009);
eq("glucose has 24 atoms", C.molarMass("C6H12O6").atoms, 24);
eq("glucose has 3 elements", C.molarMass("C6H12O6").elements, 3);
near("percent composition sums to 100",
     C.molarMass("H2SO4").rows.reduce((s, r) => s + r.percent, 0), 100, 0.001);
eq("rows sorted heaviest first (O before H in water)", C.molarMass("H2O").rows[0].symbol, "O");
near("oxygen is ~88.8% of water by mass", C.molarMass("H2O").rows[0].percent, 88.8, 0.15);

/* --- pretty formula + compare --- */
eq("pretty H2SO4", C.prettyFormula("H2SO4"), "H₂SO₄");
eq("pretty Ca(OH)2", C.prettyFormula("Ca(OH)2"), "Ca(OH)₂");
eq("gold is heavier than iron", C.compareElements(C.BY_SYMBOL.Au, C.BY_SYMBOL.Fe).heavier.symbol, "Au");
near("gold/iron mass ratio ~3.53", C.compareElements(C.BY_SYMBOL.Au, C.BY_SYMBOL.Fe).ratio, 3.53, 0.01);

/* --- quiz --- */
for (const mode of ["symbol-name", "name-symbol", "number-symbol"]) {
  const q = C.quizQuestion(12345, mode);
  eq(mode + ": four choices", q.choices.length, 4);
  eq(mode + ": exactly one correct", q.choices.filter(c => c.correct).length, 1);
  eq(mode + ": choices are distinct elements",
     new Set(q.choices.map(c => c.element.z)).size, 4);
  t(mode + ": question is a real sentence", q.question.length > 15 && q.question.endsWith("?"));
}
eq("same seed = same question (reproducible)",
   C.quizQuestion(777, "symbol-name").question, C.quizQuestion(777, "symbol-name").question);
t("different seeds vary the answer",
  new Set([1,2,3,4,5,6,7,8].map(s => C.quizQuestion(s, "symbol-name").answer.z)).size > 3);
t("200 seeded questions all have one correct answer",
  Array.from({length:200},(_,i)=>C.quizQuestion(i*31+7,"name-symbol"))
       .every(q => q.choices.filter(c => c.correct).length === 1));

console.log("\n" + pass + " passed, " + fail + " failed, " + (pass + fail) + " total");
process.exit(fail ? 1 : 0);
