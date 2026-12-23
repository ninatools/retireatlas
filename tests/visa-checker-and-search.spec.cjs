/* Batch C: Visa & Residency Income Checker calculations + site search.
   Run: node tests/visa-checker-and-search.spec.cjs */
const assert = require('node:assert/strict');
const vc = require('../assets/visa-checker.js');
const search = require('../assets/ra-search.js');
let n = 0;
const eq = (a, b, msg) => { assert.equal(a, b, msg); n++; };
const ok = (v, msg) => { assert.ok(v, msg); n++; };

/* Portugal D7: 920 / couple 1380 / couple+child 1656 / single+2 children 1472 */
eq(vc.check({ route: 'portugal-d7', adults: 1, children: 0, monthlyIncome: 920, savings: 0 }).requiredMonthly, 920);
eq(vc.check({ route: 'portugal-d7', adults: 1, monthlyIncome: 920 }).status, 'meets');
eq(vc.check({ route: 'portugal-d7', adults: 2, monthlyIncome: 1379 }).status, 'short');
eq(vc.check({ route: 'portugal-d7', adults: 2, children: 1, monthlyIncome: 1656 }).requiredMonthly, 1656);
eq(vc.check({ route: 'portugal-d7', adults: 1, children: 2, monthlyIncome: 0 }).requiredMonthly, 1472);
eq(vc.check({ route: 'portugal-d7', adults: 1, monthlyIncome: 500, savings: 11040 }).status, 'check'); // 12mo cover, consulate decides
eq(vc.check({ route: 'portugal-d7', adults: 1, monthlyIncome: 500, savings: 11039 }).status, 'short');

/* Spain NLV: 2400 / couple 3000 / couple+2 dep 4200; savings route; combo = check */
eq(vc.check({ route: 'spain-nlv', adults: 1, monthlyIncome: 2400 }).requiredAnnual, 28800);
eq(vc.check({ route: 'spain-nlv', adults: 2, monthlyIncome: 3000 }).status, 'meets');
eq(vc.check({ route: 'spain-nlv', adults: 2, children: 2, monthlyIncome: 0 }).requiredMonthly, 4200);
eq(vc.check({ route: 'spain-nlv', adults: 1, monthlyIncome: 0, savings: 28800 }).status, 'meets');
eq(vc.check({ route: 'spain-nlv', adults: 1, monthlyIncome: 1200, savings: 14400 }).status, 'check');
eq(vc.check({ route: 'spain-nlv', adults: 1, monthlyIncome: 2399, savings: 0 }).status, 'short');

/* Thailand O-A + extension: three options, age gate, dependants add no figure */
for (const route of ['thailand-oa', 'thailand-extension']) {
  eq(vc.check({ route, age: 65, monthlyIncome: 65000, savings: 0 }).status, 'meets', route + ' income');
  eq(vc.check({ route, age: 50, monthlyIncome: 0, savings: 800000 }).status, 'meets', route + ' deposit');
  eq(vc.check({ route, age: 60, monthlyIncome: 40000, savings: 320000 }).status, 'meets', route + ' combo 320k+480k');
  eq(vc.check({ route, age: 60, monthlyIncome: 40000, savings: 319999 }).status, 'short', route + ' combo just under');
  eq(vc.check({ route, age: 49, monthlyIncome: 999999, savings: 9999999 }).status, 'check', route + ' under 50');
  eq(vc.check({ route, age: 65, adults: 2, children: 3, monthlyIncome: 65000 }).requiredMonthly, 65000, route + ' no per-dependant figure');
}

/* Malaysia MM2H tiers: deposit only, property separate, SEZ age bands */
eq(vc.check({ route: 'malaysia-silver', age: 60, savings: 150000 }).status, 'meets');
eq(vc.check({ route: 'malaysia-silver', age: 60, savings: 149999 }).status, 'short');
eq(vc.check({ route: 'malaysia-silver', age: 60, savings: 150000 }).propertyRM, 600000);
eq(vc.check({ route: 'malaysia-gold', savings: 500000 }).propertyRM, 1000000);
eq(vc.check({ route: 'malaysia-platinum', savings: 1000000 }).propertyRM, 2000000);
eq(vc.check({ route: 'malaysia-sez', age: 50, savings: 32000 }).status, 'meets');
eq(vc.check({ route: 'malaysia-sez', age: 49, savings: 32000 }).status, 'short');
eq(vc.check({ route: 'malaysia-sez', age: 49, savings: 65000 }).requiredDeposit, 65000);
eq(vc.check({ route: 'malaysia-sez', savings: 999999 }).status, 'check'); // no age entered
eq(vc.check({ route: 'malaysia-sez', age: 20, savings: 999999 }).status, 'check'); // under 21
ok(!vc.check({ route: 'malaysia-silver', savings: 1 }).requiredMonthly, 'MM2H has no monthly-income requirement');

/* Currency: explicit rate wins; indicative flagged; same currency = 1 */
const conv = vc.check({ route: 'portugal-d7', adults: 1, monthlyIncome: 1000, inputCurrency: 'USD', rate: 0.92 });
eq(conv.income, 920); eq(conv.status, 'meets'); eq(conv.rateIsIndicative, false);
const ind = vc.check({ route: 'thailand-oa', age: 65, monthlyIncome: 2000, inputCurrency: 'USD' });
eq(ind.rateIsIndicative, true); ok(ind.income > 65000 && ind.income < 80000, 'USD->THB indicative');
eq(vc.check({ route: 'spain-nlv', monthlyIncome: 2400, inputCurrency: 'EUR' }).rateUsed, 1);

/* Edge cases: blanks, negatives, huge household clamps */
eq(vc.check({ route: 'portugal-d7', monthlyIncome: '', savings: -5 }).status, 'short');
eq(vc.check({ route: 'portugal-d7', adults: 99, children: 99, monthlyIncome: 0 }).adults, 6);
assert.throws(() => vc.check({ route: 'nope' })); n++;

/* Search: exact, category, typo tolerance, no results, index size */
ok(search.INDEX.length >= 77, 'index covers 77 pages, got ' + search.INDEX.length);
ok(search.search('Lisbon').some(e => e.u === 'portugal/lisbon/'), 'Lisbon found');
ok(search.search('visa').some(e => e.u === 'visa-income-checker/'), 'visa checker found');
ok(search.search('methodology').some(e => e.u === 'methodology/'), 'methodology found');
ok(search.search('Thailand calculator').length > 0, 'multi-token');
ok(search.search('Lisbn').some(e => e.u === 'portugal/lisbon/'), 'typo Lisbn -> Lisbon');
eq(search.search('zzzzqqqq').length, 0, 'no results');
eq(search.search('').length, 0, 'empty query');
ok(search.search('pension rankings').some(e => e.u === 'pension-rankings/'), 'rankings found');
ok(search.search('Chiang Mai').some(e => e.u === 'thailand/chiang-mai/'), 'city found');

console.log('visa-checker-and-search: ' + n + ' assertions passed');
