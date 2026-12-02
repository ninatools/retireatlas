# Spain Retirement Calculator — Quick Estimate methodology

Status: approved product direction; methodology specification only. No calculator code or production page is included in this change.

## 1. Product scope

- Country: Spain.
- Calculator name: Spain Retirement Calculator.
- Default language: English; local-language option: Español.
- Mode: Quick Estimate (Option A).
- Currency: EUR.
- Public pension outputs are gross estimates.
- Personal savings are projected separately and must not be added to the public pension as though they were a Social Security benefit.

The calculator is an independent educational planning tool, not a substitute for the official Spanish Social Security simulator or a pension decision.

## 2. User inputs

### Personal and contribution history
- Current age (years; allow decimals only if the existing shared calculator pattern supports them).
- Planned pension start age.
- Contribution years already completed (internally convert to months).
- Expected additional contribution years until the planned start age.
- Average monthly Spanish Social Security contribution base for the relevant reference career period (EUR/month).
- Optional expected real annual growth of the contribution base (default 0%).

### Personal retirement savings
- Current savings/investments (EUR).
- Monthly savings contribution (EUR).
- Expected annual nominal investment return (%).
- Inflation assumption (%).
- Optional planned withdrawal period (years), if the shared calculator pattern displays an illustrative monthly drawdown.

Validation must prevent negative values where inappropriate, contribution periods beyond the elapsed time, retirement ages before current age, and impossible or inconsistent inputs. Display a clear validation message rather than silently clamping values.

## 3. Public pension estimate

### 3.1 Approximate regulatory base

The actual Spanish base reguladora is calculated from monthly contribution bases, with the applicable statutory look-back window, CPI revaluation rules and transitional selection/divisor rules. A Quick Estimate cannot reproduce that calculation from one average input.

For an explicitly labelled approximation only:
- Use the user's entered average monthly contribution base as a proxy for the monthly bases in the applicable reference period.
- Because one average cannot identify which monthly bases would rank among the highest, do not pretend to calculate the actual statutory selection. For a transparent proxy, assume every month in each statutory window equals the user's entered average, calculate both applicable statutory ratios, and use the more beneficial ratio where the law requires a comparison. Label this as a constant-average proxy, not the official base reguladora.
- For 2026–2040, compare the legacy ratio (300 × average / 350) with the transitional new-method ratio (selected months × average / annual divisor); use the higher proxy. This does not reproduce CPI revaluation, contribution gaps or the ranking of actual monthly bases.
- For 2041–2043, compare the fully phased-in new-method ratio (324 × average / 378) with the transitional legacy-style calculation (306 / 357 in 2041; 312 / 364 in 2042; 318 / 371 in 2043). From 2044, use only 324 / 378.
- Maintain the verified statutory parameter table below in code and tests. Do not extrapolate beyond 2044; show an unsupported-year notice if the planned start year is outside the verified table.

### Verified statutory base-reguladora parameter table

| Pension-start year | New method: bases selected | Window (months) | Divisor | Comparison |
|---|---:|---:|---:|---|
| 2026 | 302 | 304 | 352.33 | Higher of legacy 300/350 and transitional new method |
| 2027 | 304 | 308 | 354.67 | Higher of legacy 300/350 and transitional new method |
| 2028 | 306 | 312 | 357.00 | Higher of legacy 300/350 and transitional new method |
| 2029 | 308 | 316 | 359.33 | Higher of legacy 300/350 and transitional new method |
| 2030 | 310 | 320 | 361.67 | Higher of legacy 300/350 and transitional new method |
| 2031 | 312 | 324 | 364.00 | Higher of legacy 300/350 and transitional new method |
| 2032 | 314 | 328 | 366.33 | Higher of legacy 300/350 and transitional new method |
| 2033 | 316 | 332 | 368.67 | Higher of legacy 300/350 and transitional new method |
| 2034 | 318 | 336 | 371.00 | Higher of legacy 300/350 and transitional new method |
| 2035 | 320 | 340 | 373.33 | Higher of legacy 300/350 and transitional new method |
| 2036 | 322 | 344 | 375.67 | Higher of legacy 300/350 and transitional new method |
| 2037–2040 | 324 | 348 | 378.00 | Higher of legacy 300/350 and fully phased-in new method |
| 2041 | 324 | 348 | 378.00 | Higher of new method and transitional 306/357 |
| 2042 | 324 | 348 | 378.00 | Higher of new method and transitional 312/364 |
| 2043 | 324 | 348 | 378.00 | Higher of new method and transitional 318/371 |
| 2044 onward | 324 | 348 | 378.00 | New method only; implementation support limited to verified years |

For this Quick Estimate, the ratio for each method is selected-bases-count divided by its statutory divisor, multiplied by the entered constant average. This is intentionally a simplified proxy and may differ materially from the official result.

### 3.2 Contribution percentage

Calculate completed contribution months, not rounded whole years. Apply the official accrual scale for the pension-start year:

- 2026: 50% after 15 years; add 0.21 percentage points for each additional contribution month from month 1 to 49, then 0.19 percentage points for each further month.
- From 2027: 50% after 15 years; add 0.19 percentage points for each additional contribution month from month 1 to 248, then 0.18 percentage points for each further month.
- Cap the ordinary percentage at 100%. Do not include the delayed-retirement supplement in the Quick Estimate.

If the user has fewer than 15 qualifying contribution years, show that the general minimum contribution condition is not met and do not present a positive contributory public-pension estimate as an entitlement. The calculator cannot verify the separate requirement that at least 2 years were contributed within the 15 years immediately before the qualifying event; state this limitation.

### 3.3 Retirement age eligibility

For 2026, ordinary retirement age is:
- 65 with at least 38 years and 3 months of contributions;
- otherwise 66 years and 10 months.

From 2027, ordinary retirement age is:
- 65 with at least 38 years and 6 months of contributions;
- otherwise 67.

For future years, use a verified official age-rule table. Do not extrapolate unverified legal changes. If the planned start age is below the applicable ordinary age, do not calculate an early-retirement reduction using a generic factor. Display that early retirement is outside this Quick Estimate and direct the user to the official simulator.

### 3.4 Public pension amount and payments

Estimated gross pension per payment = approximate base reguladora × contribution percentage.

Spain's ordinary contributory retirement pension is normally paid in 14 instalments: 12 monthly payments plus extra payments in June and November. Show:
- estimated gross amount per payment/month;
- estimated gross annual pension = per-payment amount × 14;
- an explanatory note that monthly cash flow differs in the two extra-payment months.

Do not label the 14-payment annual total as a 12-payment annual salary equivalent without a separate calculation.

## 4. Personal savings projection

Use a transparent monthly-compounding future-value model:
- Current savings grow at the selected nominal annual return.
- Monthly contributions are added at the end of each month.
- Project over the months between current age and planned retirement age.
- Show the nominal projected balance and, where inflation is supplied, its approximate value in today's euros.
- If showing a sustainable monthly withdrawal illustration, state the assumed withdrawal period and return assumption; do not describe it as a guaranteed annuity or pension.

## 5. Results

Required:
1. Estimated gross Spanish public pension per payment (14 payments/year).
2. Estimated gross public pension annual total (14 payments).
3. Contribution percentage used.
4. Approximate regulatory base used, with a clear proxy label.
5. Projected personal savings at retirement (nominal and today's euros).
6. Combined indicative retirement income only if the savings withdrawal assumption is explicitly shown.
7. Shortfall/surplus against a user-entered desired monthly retirement income, if that target input is included.

Do not calculate Spanish IRPF/net pension without sufficient tax and household information.

## 6. Prominent limitations

The notice and methodology section must state:
- This is a rough independent estimate, not the official Seguridad Social simulator, pension statement, legal advice, tax advice or financial advice.
- The user-entered average contribution base does not replace the official month-by-month record.
- The calculator does not reproduce CPI revaluation of historical contribution bases or the full statutory comparison/selection of monthly bases.
- Contribution gaps, part-time work, self-employment rules, special regimes and overlapping or foreign contribution periods can change the result.
- It cannot verify the 2-years-within-the-last-15-years condition.
- It does not calculate early-retirement reductions, delayed-retirement bonuses, minimum-pension supplements, gender-gap supplements or special retirement routes.
- Results are gross, before IRPF.
- Rules may change before the user's retirement date.
- Users should verify their record and estimate with the official Tu Seguridad Social simulator.

## 7. Official references

1. Seguridad Social — pension amount, base reguladora and contribution percentage:
   https://www.seg-social.es/wps/portal/wss/internet/Trabajadores/PrestacionesPensionesTrabajadores/10963/28393/28396/28475/6159
2. Seguridad Social — retirement age and qualifying periods:
   https://www.seg-social.es/wps/portal/wss/internet/Trabajadores/PrestacionesPensionesTrabajadores/10963/28393/28396/28472/6156?changeLanguage=en
3. Seguridad Social — general retirement pension, 14 payments and IRPF:
   https://www.seg-social.es/wps/portal/wss/internet/InformacionUtil/44539/45370/45372?changeLanguage=es
4. BOE — Royal Decree-Law 2/2023, including the transitional base-reguladora schedule:
   https://www.boe.es/eli/es/rdl/2023/03/16/2/con/20230317
5. BOE — consolidated General Social Security Law:
   https://www.boe.es/buscar/act.php?id=BOE-A-2015-11724
6. Seguridad Social — official retirement pension simulator:
   https://prestaciones.seg-social.es/servicio/pension-jubilacion.html

## 8. Required test cases before implementation

- 14 years 11 months: below minimum 15-year contribution period.
- Exactly 15 years: 50% contribution percentage.
- 15 years plus 1 month: first incremental month applied correctly.
- 2026 accrual fixtures: 15 years = 50%; 15 years 1 month = 50.21%; 19 years 1 month = 60.29%; 35 years = 96.58%; 36 years 6 months = 100% (cap).
- 2027 accrual fixtures: 15 years = 50%; 15 years 1 month = 50.19%; 35 years = 95.60%; 37 years = 100% (cap).
- 2026 age threshold: 65 with 38 years 3 months; one month below threshold.
- 2027 age threshold: 65 with 38 years 6 months; one month below threshold.
- Planned age below ordinary retirement age: early-retirement limitation displayed; no unsupported reduction estimated.
- 2-year recent contribution condition: explicit limitation shown.
- 14 instalments: annual gross total equals per-payment estimate × 14.
- Zero and positive savings, zero monthly contribution, zero return, negative allowed return, inflation-adjusted balance.
- Invalid values and mobile/tablet overflow.
- English/Spanish language switch preserves all entered values and recalculates formatted labels/results.

## 9. Release gate

Do not implement the calculator page until the annual statutory parameter table and all test expected values have been checked against the current official sources. Keep the work on a feature branch; do not merge to main or publish until automated tests pass and the user has had the opportunity to review the preview.
