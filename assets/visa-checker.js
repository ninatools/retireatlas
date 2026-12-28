/* RetireAtlas Visa & Residency Income Checker v1.
   Educational only. Figures checked against direct official sources on 23 Dec 2026.
   All calculation happens in the browser; nothing is sent to a server. */
(function (global) {
  'use strict';

  var CHECKED = '28 December 2026';

  /* Indicative conversion only, matching the simple rates already used by
     RetireAtlas Budget by City (USD base). The official test is always in
     the route currency; users can edit the rate to today's rate. */
  var USD_PER_UNIT = { USD: 1, EUR: 1.08, GBP: 1.27, THB: 0.028, MYR: 0.238, AUD: 0.65, CAD: 0.72 };

  var ROUTES = {
    'portugal-d7': {
      country: 'Portugal', name: 'Portugal — D7 passive-income residence visa',
      currency: 'EUR', symbol: '€', kind: 'monthly-means',
      hub: '../portugal/', hubLabel: 'Portugal country guide',
      sourceLabel: 'Portugal Ministry of Foreign Affairs — Means of subsistence scale; 2027 €970 approved by Council of Ministers 16 Dec 2026, pending Diário da República publication',
      sourceUrl: 'https://vistos.mne.gov.pt/en/national-visas/necessary-documentation/means-of-subsistence',
      notes: [
        'Official scale (MNE): first adult 100% of the minimum monthly wage, each additional adult 50%, each child under 18 or dependent adult child 30%. This result uses the application year you selected: 2026 = €920 in force; 2027 = €970 approved 16 December 2026, subject to official publication in the Diário da República and entry into force — confirm with the consulate.',
        'The D7 is for retirees and people living on their own (passive) income. How a consulate tests the evidence — pension letters, bank statements, funds available in Portugal — varies; confirm with the consulate that will take your application.',
        'Savings are shown below only as “months of cover” at the threshold. That is our arithmetic, not an official savings route.'
      ]
    },
    'spain-nlv': {
      country: 'Spain', name: 'Spain — non-lucrative (non-working) residence visa',
      currency: 'EUR', symbol: '€', kind: 'monthly-means-annual',
      hub: '../spain/', hubLabel: 'Spain country guide',
      sourceLabel: 'Spain Ministry of Foreign Affairs consulate — Non-working Residency Visa (400% IPREM + 100% per family member; 2026 IPREM €600/month)',
      sourceUrl: 'https://www.exteriores.gob.es/Consulados/washington/en/ServiciosConsulares/Paginas/Consular/Visado-de-residencia-no-lucrativa.aspx',
      notes: [
        'Official rule: 400% of IPREM for the main applicant plus 100% of IPREM for each dependent family member. In 2026 IPREM is €600/month (€7,200/year), so €2,400/month (€28,800 for the first year) plus €600/month (€7,200/year) per family member.',
        'Consulates accept bank savings covering the first year and/or regular income that continues without working. No work is allowed, including remote/online work.',
        'Renewals cover two years at a time, so the amount to evidence at renewal is larger. Health insurance, criminal-record and medical certificates are also required.'
      ]
    },
    'thailand-oa': {
      country: 'Thailand', name: 'Thailand — Non-Immigrant O-A (Long Stay), applied for abroad',
      currency: 'THB', symbol: '฿', kind: 'thailand', minAge: 50,
      hub: '../thailand/', hubLabel: 'Thailand country guide',
      sourceLabel: 'Thailand Ministry of Foreign Affairs — Non-Immigrant Visa “O-A” (Long Stay) required documents, effective 1 May 2022',
      sourceUrl: 'https://image.mfa.go.th/mfa/0/qcuTAU8W4b/Non_Imm_O-A_retired_visa_effective_1_May_2022.pdf',
      notes: [
        'Age 50 or over. One of three money options: deposit of at least ฿800,000, OR monthly income of at least ฿65,000, OR deposit plus annual income totalling at least ฿800,000.',
        'Health insurance covering the entire stay with cover of at least USD 100,000 or ฿3,000,000 is required. Employment of any kind is prohibited.',
        'A spouse who is not eligible for O-A is considered for a temporary-stay Category “O” visa instead (marriage certificate required). The official text sets no extra money figure per dependant — confirm current practice with your Thai embassy or consulate, which may ask for more documents.'
      ]
    },
    'thailand-extension': {
      country: 'Thailand', name: 'Thailand — one-year retirement extension of stay (applied for in Thailand)',
      currency: 'THB', symbol: '฿', kind: 'thailand', minAge: 50, extension: true,
      hub: '../thailand/', hubLabel: 'Thailand country guide',
      sourceLabel: 'THAILAND.GO.TH (source: Immigration Office) — Application to stay in Thailand in the case of retirement; Immigration Bureau public handbook 2.22',
      sourceUrl: 'https://qa.thailand.go.th/guide-book-detail/001_01_134',
      notes: [
        'Separate from the O-A visa: you must already hold a non-immigrant visa and be aged 50 or over, then apply at the immigration office where you live for up to one year at a time.',
        'One of three money options: income of at least ฿65,000/month; OR at least ฿800,000 in a commercial bank account in Thailand for at least 2 months before applying and 3 months after approval, then never below ฿400,000; OR annual income plus Thai-bank deposit totalling at least ฿800,000 with the same deposit timing.',
        'Holders who entered on O-A must also keep health insurance of at least USD 100,000 or ฿3,000,000 for the whole stay. The official page above states information as of 8 February 2023 — confirm the current checklist with your local immigration office before relying on it.'
      ]
    },
    'malaysia-silver': {
      country: 'Malaysia', name: 'Malaysia — MM2H Silver', currency: 'USD', symbol: 'US$',
      kind: 'mm2h', deposit: 150000, propertyRM: 600000, passYears: 5, feeRM: 1000,
      hub: '../malaysia/', hubLabel: 'Malaysia country guide',
      sourceLabel: 'Ministry of Tourism, Arts and Culture (MOTAC) — MM2H Category Silver',
      sourceUrl: 'https://www.mm2h.gov.my/category/silver',
      notes: mm2hNotes('5-year renewable pass. Work and business activities are not allowed on Silver.')
    },
    'malaysia-gold': {
      country: 'Malaysia', name: 'Malaysia — MM2H Gold', currency: 'USD', symbol: 'US$',
      kind: 'mm2h', deposit: 500000, propertyRM: 1000000, passYears: 15, feeRM: 3000,
      hub: '../malaysia/', hubLabel: 'Malaysia country guide',
      sourceLabel: 'Ministry of Tourism, Arts and Culture (MOTAC) — MM2H Category Gold',
      sourceUrl: 'https://www.mm2h.gov.my/category/gold',
      notes: mm2hNotes('15-year renewable pass. Work and business activities are not allowed on Gold.')
    },
    'malaysia-platinum': {
      country: 'Malaysia', name: 'Malaysia — MM2H Platinum', currency: 'USD', symbol: 'US$',
      kind: 'mm2h', deposit: 1000000, propertyRM: 2000000, passYears: 20, feeRM: 200000,
      hub: '../malaysia/', hubLabel: 'Malaysia country guide',
      sourceLabel: 'Ministry of Tourism, Arts and Culture (MOTAC) — MM2H Category Platinum',
      sourceUrl: 'https://www.mm2h.gov.my/category/platinum',
      notes: mm2hNotes('20-year renewable pass. Platinum is the only tier where the official page says business/investment activities and career opportunities are permissible.')
    },
    'malaysia-sez': {
      country: 'Malaysia', name: 'Malaysia — MM2H Special Economic Zone / Special Financial Zone (SEZ/SFZ)',
      currency: 'USD', symbol: 'US$', kind: 'mm2h-sez', passYears: 10, feeRM: 1000,
      hub: '../malaysia/', hubLabel: 'Malaysia country guide',
      sourceLabel: 'Ministry of Tourism, Arts and Culture (MOTAC) — MM2H Category Special Economic Zone / Special Financial Zone',
      sourceUrl: 'https://www.mm2h.gov.my/category/sez',
      notes: [
        'Fixed deposit: US$65,000 for ages 21–49, or US$32,000 for ages 50 and above, in a Malaysian financial institution licensed under the Financial Services Act 2013 or Islamic Financial Services Act 2013.',
        'Compulsory purchase of a property/house in Forest City, Johor after approval; the floor price is subject to Johor state property acquisition policy (the official category page publishes no ringgit floor price, so this checker does not invent one). Selling is not allowed for 10 years, though upgrading to a higher-value residence is allowed.',
        '10-year renewable pass, one-off participating fee RM1,000 for the principal, 90 cumulative days in Malaysia per year. Work and business activities are not allowed.',
        'MM2H has no monthly-income requirement in the current official category pages. The deposit and the home purchase are capital commitments, not monthly income — do not treat them as income.'
      ]
    }
  };

  function mm2hNotes(extra) {
    return [
      'Fixed deposit in a Malaysian financial institution licensed under the Financial Services Act 2013 or Islamic Financial Services Act 2013. After approval, up to 50% of the principal may be withdrawn for purchasing a residence, education, medical or tourism activities in Malaysia.',
      'Compulsory purchase and ownership of a residence after approval at or above the value shown; selling is not allowed for 10 years (upgrading to a higher-value residence is allowed). Failure to comply can result in the MM2H pass being revoked.',
      '90 cumulative days in Malaysia per year and a compulsory medical check-up apply. ' + extra,
      'MM2H has no monthly-income requirement in the current official category pages. The deposit and the home purchase are capital commitments, not monthly income — do not treat them as income.'
    ];
  }

  function num(v) { var n = parseFloat(v); return isFinite(n) && n > 0 ? n : 0; }
  function clampInt(v, lo, hi) { var n = Math.floor(num(v)); return Math.min(hi, Math.max(lo, n)); }

  /* input: {route, adults, children, age, monthlyIncome, savings, inputCurrency, rate}
     rate = route-currency units per 1 unit of inputCurrency. If omitted, an
     indicative rate is derived and returned so the UI can show it. */
  function check(input) {
    var route = ROUTES[input.route];
    if (!route) throw new Error('Unknown route: ' + input.route);
    var adults = clampInt(input.adults == null ? 1 : input.adults, 1, 6);
    var children = clampInt(input.children == null ? 0 : input.children, 0, 10);
    var age = input.age == null || input.age === '' ? null : clampInt(input.age, 0, 120);
    var inputCurrency = input.inputCurrency || route.currency;
    var indicative = (USD_PER_UNIT[inputCurrency] || 1) / (USD_PER_UNIT[route.currency] || 1);
    var rate = num(input.rate) || (inputCurrency === route.currency ? 1 : indicative);
    var income = num(input.monthlyIncome) * rate;   /* in route currency */
    var savings = num(input.savings) * rate;        /* in route currency */
    var dependants = (adults - 1) + children;
    var r = {
      route: input.route, routeName: route.name, country: route.country,
      currency: route.currency, symbol: route.symbol, checked: CHECKED,
      adults: adults, children: children, dependants: dependants, age: age,
      inputCurrency: inputCurrency, rateUsed: rate, rateIsIndicative: !num(input.rate) && inputCurrency !== route.currency,
      income: income, savings: savings, warnings: [], lines: [], status: 'check'
    };
    if (route.minAge && age !== null && age < route.minAge) {
      r.warnings.push('This route requires age ' + route.minAge + ' or over; the age entered (' + age + ') is below that.');
    }
    if (route.kind === 'monthly-means') { /* Portugal D7 */
      var d7Year = String(input.d7Year) === '2027' ? 2027 : 2026;
      var wage = d7Year === 2027 ? 970 : 920;
      r.d7Year = d7Year; r.d7Wage = wage;
      var req = wage * (1 + 0.5 * (adults - 1) + 0.3 * children);
      r.requiredMonthly = req; r.requiredAnnual = req * 12;
      r.incomeDiff = income - req;
      r.savingsMonthsCover = req > 0 ? savings / req : 0;
      r.lines.push(['Required means', req, '/month']);
      r.lines.push(['Same threshold over 12 months (our arithmetic)', req * 12, '']);
      r.lines.push(['Your monthly income (converted)', income, '/month']);
      r.lines.push([r.incomeDiff >= 0 ? 'Monthly surplus' : 'Monthly shortfall', Math.abs(r.incomeDiff), '/month']);
      r.lines.push(['Your savings (converted)', savings, '']);
      r.status = r.warnings.length ? 'check' : (income >= req ? 'meets' : (savings >= req * 12 ? 'check' : 'short'));
      r.headline = income >= req
        ? 'Your income meets the published monthly threshold for this household.'
        : (savings >= req * 12
          ? 'Your income is below the monthly threshold, but your savings equal at least 12 months at the threshold. Whether savings evidence is accepted is for the consulate to decide.'
          : 'Your income is below the published monthly threshold for this household.');
    } else if (route.kind === 'monthly-means-annual') { /* Spain */
      var reqM = 2400 + 600 * dependants;
      r.requiredMonthly = reqM; r.requiredAnnual = reqM * 12;
      r.incomeDiff = income - reqM;
      r.resourcesFirstYear = savings + income * 12;
      r.annualDiff = r.resourcesFirstYear - r.requiredAnnual;
      r.lines.push(['Required means', reqM, '/month']);
      r.lines.push(['Required for the first year', r.requiredAnnual, '']);
      r.lines.push(['Your monthly income (converted)', income, '/month']);
      r.lines.push([r.incomeDiff >= 0 ? 'Monthly surplus' : 'Monthly shortfall', Math.abs(r.incomeDiff), '/month']);
      r.lines.push(['Your savings (converted)', savings, '']);
      r.lines.push(['Savings + 12 months of income (our arithmetic)', r.resourcesFirstYear, '']);
      var ok = income >= reqM || savings >= r.requiredAnnual;
      r.status = r.warnings.length ? 'check' : (ok ? 'meets' : (r.resourcesFirstYear >= r.requiredAnnual ? 'check' : 'short'));
      r.headline = income >= reqM
        ? 'Your monthly income meets the published threshold for this household.'
        : (savings >= r.requiredAnnual
          ? 'Your savings alone cover the published first-year amount for this household.'
          : (r.resourcesFirstYear >= r.requiredAnnual
            ? 'Savings plus a year of income reach the first-year amount on paper; how the consulate weighs the mix is its decision.'
            : 'Your income and savings are below the published first-year amount for this household.'));
    } else if (route.kind === 'thailand') {
      r.requiredMonthly = 65000; r.requiredDeposit = 800000;
      r.combo = savings + income * 12;
      r.incomeDiff = income - 65000; r.depositDiff = savings - 800000; r.comboDiff = r.combo - 800000;
      r.lines.push(['Option A — required monthly income', 65000, '/month']);
      r.lines.push(['Your monthly income (converted)', income, '/month']);
      r.lines.push([r.incomeDiff >= 0 ? 'Income surplus' : 'Income shortfall', Math.abs(r.incomeDiff), '/month']);
      r.lines.push(['Option B — required deposit', 800000, '']);
      r.lines.push(['Your savings / deposit (converted)', savings, '']);
      r.lines.push([r.depositDiff >= 0 ? 'Deposit surplus' : 'Deposit shortfall', Math.abs(r.depositDiff), '']);
      r.lines.push(['Option C — deposit + annual income', r.combo, '']);
      r.lines.push([r.comboDiff >= 0 ? 'Combined surplus over ฿800,000' : 'Combined shortfall under ฿800,000', Math.abs(r.comboDiff), '']);
      var met = income >= 65000 || savings >= 800000 || r.combo >= 800000;
      r.status = r.warnings.length ? 'check' : (met ? 'meets' : 'short');
      r.headline = met
        ? 'You meet at least one of the three published money options on these figures.'
        : 'None of the three published money options is met on these figures.';
      if (dependants > 0) r.warnings.push('The official text sets no extra money figure per dependant for this route; a spouse who is not eligible in their own right follows a different category. Confirm family arrangements with the embassy/consulate or immigration office.');
    } else { /* MM2H */
      var deposit = route.kind === 'mm2h-sez' ? (age !== null && age >= 50 ? 32000 : 65000) : route.deposit;
      r.requiredDeposit = deposit; r.depositDiff = savings - deposit;
      r.propertyRM = route.propertyRM || null; r.passYears = route.passYears; r.feeRM = route.feeRM;
      r.lines.push(['Required fixed deposit', deposit, '']);
      r.lines.push(['Your savings available for the deposit (converted)', savings, '']);
      r.lines.push([r.depositDiff >= 0 ? 'Deposit surplus' : 'Deposit shortfall', Math.abs(r.depositDiff), '']);
      if (route.kind === 'mm2h-sez' && age === null) r.warnings.push('Enter your age: the SEZ/SFZ deposit is US$65,000 at ages 21–49 and US$32,000 at age 50+. US$65,000 is shown until an age is entered.');
      if (route.kind === 'mm2h-sez' && age !== null && age < 21) r.warnings.push('The SEZ/SFZ deposit bands start at age 21; the age entered (' + age + ') is below that.');
      r.status = r.warnings.length ? 'check' : (savings >= deposit ? 'meets' : 'short');
      r.headline = savings >= deposit
        ? 'Your savings cover the published fixed deposit for this tier. The compulsory home purchase is separate — see below.'
        : 'Your savings are below the published fixed deposit for this tier, before the separate compulsory home purchase.';
    }
    r.sourceLabel = route.sourceLabel; r.sourceUrl = route.sourceUrl;
    r.hub = route.hub; r.hubLabel = route.hubLabel; r.notes = route.notes;
    return r;
  }

  var api = { ROUTES: ROUTES, CHECKED: CHECKED, USD_PER_UNIT: USD_PER_UNIT, check: check };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  global.RetireAtlasVisaChecker = api;

  /* ---------- Browser UI (only when the checker form is present) ---------- */
  if (typeof document === 'undefined') return;
  var form = document.getElementById('visa-checker-form');
  if (!form) return;
  var $ = function (id) { return document.getElementById(id); };
  function fmt(symbol, n) {
    return symbol + Math.round(n).toLocaleString('en-US');
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function syncCurrencyHint() {
    var route = ROUTES[$('vc-route').value];
    $('vc-currency-note').textContent = 'Official figures for this route are in ' + route.currency +
      '. Enter your amounts in the currency you choose; if it differs, an indicative rate is applied and shown with the result — edit the rate to today\u2019s rate for a closer check.';
    var sel = $('vc-currency');
    if (!sel.dataset.touched) sel.value = route.currency;
  }
  function render() {
    var input = {
      route: $('vc-route').value, adults: $('vc-adults').value, children: $('vc-children').value,
      age: $('vc-age').value, monthlyIncome: $('vc-income').value, savings: $('vc-savings').value,
      inputCurrency: $('vc-currency').value, rate: $('vc-rate').value, d7Year: $('vc-d7-year') ? $('vc-d7-year').value : '2026'
    };
    var r = check(input);
    var badge = r.status === 'meets' ? ['Meets the published money threshold', 'ok']
      : r.status === 'short' ? ['Below the published money threshold', 'over']
      : ['Needs a closer official check', 'close'];
    var html = '<p class="vc-badge ' + badge[1] + '">' + badge[0] + '</p>' +
      '<h3>' + esc(r.routeName) + '</h3><p>' + esc(r.headline) + '</p>';
    html += '<div class="vc-table-wrap"><table class="vc-table"><tbody>' + r.lines.map(function (l) {
      return '<tr><th scope="row">' + esc(l[0]) + '</th><td>' + fmt(r.symbol, l[1]) + esc(l[2]) + '</td></tr>';
    }).join('') + '</tbody></table></div>';
    if (r.propertyRM) html += '<p><strong>Separate compulsory home purchase:</strong> RM' + r.propertyRM.toLocaleString('en-US') +
      ' or above (not included in the deposit, and not monthly income). Pass: ' + r.passYears + ' years. One-off participating fee: RM' + r.feeRM.toLocaleString('en-US') + '.</p>';
    if (r.route === 'malaysia-sez') html += '<p><strong>Separate compulsory home purchase:</strong> a property/house in Forest City, Johor (floor price subject to Johor state policy; no ringgit figure is published on the official category page). Pass: 10 years. One-off participating fee: RM1,000.</p>';
    if (r.savingsMonthsCover != null) html += '<p>Your savings equal about <strong>' + (Math.round(r.savingsMonthsCover * 10) / 10) + ' months</strong> at the required monthly threshold (our arithmetic, not an official savings route).</p>';
    r.warnings.forEach(function (w) { html += '<p class="vc-warn">' + esc(w) + '</p>'; });
    html += '<h4>Conditions that sit beside the money</h4><ul>' + r.notes.map(function (n) { return '<li>' + esc(n) + '</li>'; }).join('') + '</ul>';
    html += '<p class="vc-source">Official source (checked ' + r.checked + '): <a href="' + esc(r.sourceUrl) + '" rel="noopener">' + esc(r.sourceLabel) + '</a></p>';
    if (r.inputCurrency !== r.currency) {
      html += '<p class="vc-source">Currency: your ' + esc(r.inputCurrency) + ' amounts were converted at 1 ' + esc(r.inputCurrency) + ' = ' +
        (Math.round(r.rateUsed * 10000) / 10000) + ' ' + esc(r.currency) + (r.rateIsIndicative ? ' (indicative rate — check today\u2019s rate; the official test is in ' + esc(r.currency) + ')' : ' (rate you entered)') + '.</p>';
    }
    html += '<p class="vc-next">Next steps: <a href="' + esc(r.hub) + '">' + esc(r.hubLabel) + '</a> · ' +
      '<a href="../retirement-budget-by-city/">Budget by City</a> · <a href="../guides/10-cities-retire-2000/">Free guide: Retire on $2,500 a month</a> · ' +
      '<a href="../methodology/">How we check figures</a></p>';
    html += '<p class="vc-disclaimer">Educational information only — not immigration, legal, financial or tax advice, and not a guarantee that any visa or pass will be granted. Insurance, health, criminal-record, housing, tax and officer discretion also apply. Always confirm current rules with the official authority before applying or moving money.</p>';
    $('vc-result').innerHTML = html;
  }
  $('vc-currency').addEventListener('change', function () { this.dataset.touched = '1'; });
  $('vc-route').addEventListener('change', function () { delete $('vc-currency').dataset.touched; syncCurrencyHint(); render(); });
  form.addEventListener('submit', function (e) { e.preventDefault(); render(); });
  form.addEventListener('input', render);
  syncCurrencyHint(); render();
})(typeof window !== 'undefined' ? window : globalThis);
