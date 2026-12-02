# Mexico Retirement Calculator — Methodology

Status: approved methodology; implementation on feature branch only.
Branch: feature/mexico-retirement-calculator
Base: main at a8dd8f5ab30b04d418e6ba968af6fb33b74fb8f7

## 1. Scope

Build an independent educational estimator for Mexico's IMSS retirement pathways:
- Ley 73: eligibility screening and an indicative pension estimate using the historical Ley 73 Article 167 table, Article 171 age percentages, and the 250-week average SBC input.
- Ley 97: eligibility screening, AFORE accumulation projection, and separate Pensión Garantizada information.
- Fondo de Pensiones para el Bienestar: separate eligibility explainer; never assume automatic entitlement.
- Cuota Social: include only when an applicable official amount and effective date are verified.

This is not an IMSS decision, official pension forecast, legal advice, tax advice, or a quote from an AFORE/insurer.

## 2. Inputs

Common: date/year of first IMSS registration, age/current date, intended retirement age/year, credited contribution weeks, daily or monthly SBC, and whether the user is currently contributing.

Ley 73: average daily SBC over the last 250 contribution weeks. A single average is a Quick Estimate proxy; the official record and applicable salary cap/grouping must be confirmed.

Ley 97: current AFORE RCV balance, voluntary savings balance/contribution, current SBC, contribution continuity assumption, selected AFORE/SIEFORE fee, and nominal or real annual return scenarios.

Beneficiary details are not used in the initial release calculation. Family allocations/assistance, tax, INFONAVIT housing balance, foreign pension coordination, portability, and insurer-specific annuity pricing are excluded unless separately verified and implemented.

## 3. Ley 73

Eligibility screening:
- First IMSS registration before 1 July 1997.
- At least 500 credited weeks.
- Age 60+ for Cesantía or 65 for Vejez.
- User must meet cessation and rights-conservation requirements; calculator cannot verify IMSS status.

Pension estimate:
- Use the entered average daily SBC for the last 250 credited contribution weeks.
- Apply the corrected historical Ley 73 Article 167 percentage table (22 salary bands). The first band, up to 1.00 minimum-wage multiple, is 80.00% basic and 0.563% annual increment; subsequent bands follow the table as approved by the legislative process and clarified by judicial precedent. Do not copy the misaligned 27 Dec 1990 DOF printing without the judicial correction.
- Full increment per 52 weeks beyond 500; 13–26 residual weeks count as half an increment; more than 26 as one increment; fewer than 13 as none.
- Calculate annual base pension as average daily SBC × 365 × basic percentage / 100; calculate annual increment as average daily SBC × 365 × annual increment percentage × increment count / 100; sum, divide by 12, then apply Article 171 age factor: 60=75%, 61=80%, 62=85%, 63=90%, 64=95%, 65+=100%. Six or more additional months round the completed age up one year for this factor.
- Apply the one-time 2004 Décimo Cuarto Transitorio adjustment for Ley 73 pensions: if the resulting pension is below one monthly minimum-wage equivalent, raise it to that floor; for a pension equal to or above the minimum-wage equivalent and age 60+, multiply once by 1.11. Do not apply 1.11 repeatedly as an annual increase. Subsequent annual pension updates are INPC-based and are outside this estimate.
- Salary averaging uses the final 250 contribution weeks. A one-number average input is explicitly labelled as a proxy.
- Do not use UMA as the Ley 73 salary-group reference. Express the capped 250-week average daily SBC as a multiple of the general minimum wage for the then-Federal District / current Mexico City reference in force at the pension date.
- Apply the 10-times-minimum-wage ceiling to the Ley 73 pensionable average as confirmed in SCJN Amparo Directo 29/2022 and jurisprudence 2a./J. 85/2010. This is distinct from the Ley 97 salary-base ceiling. The historical Article 169 100% ceiling concerns the pension together with family allocations and assistance, and contains an exception for increases derived from recognized contribution weeks; because family allocations/assistance are excluded in the initial release, explain this limitation rather than applying a simplistic 100% cap to the base formula.
- The initial output is the gross estimated pension after the one-time 2004 transitional minimum-wage floor / 1.11 factor, but before family allocations, assistance, aguinaldo, taxes, Article 169 family-allocation cap interactions, subsequent INPC updates, conservation-of-rights determinations, and individualized IMSS adjustments.

The user must supply or confirm the general minimum-wage reference applicable at the planned pension date. Label the default 2026 rate as a proxy; do not imply it is a forecast of future minimum-wage changes.

## 4. Ley 97 and AFORE

Minimum qualifying weeks are year-dependent:
2026 875; 2027 900; 2028 925; 2029 950; 2030 975; 2031 onward 1,000.

AFORE projection:
- Separate current RCV balance, future mandatory contributions, and voluntary contributions.
- Employer retirement contribution: 2%; employee CEAV: 1.125%; employer CEAV rate varies by SBC band and year under the statutory transition table.
- Cuota Social is included only with a verified amount/effective date and qualifying salary band; otherwise disclose exclusion.
- Housing/INFONAVIT funds are not included in AFORE RCV balance.
- Apply a user-selected fee. 2026 SIEFORE Básica fees: 0.54% for Azteca, Banamex, Coppel, Inbursa, Invercap, Principal, Profuturo, SURA and XXI Banorte; 0.52% PENSIONISSSTE. Verify fee schedule at implementation and disclose date.
- Scenario returns are assumptions, not guarantees. Convert annual return to monthly effective return; state whether nominal or real. Contributions are assumed at month-end.
- Do not convert AFORE balance to a guaranteed monthly pension. Renta Vitalicia and Retiros Programados require separate official/insurer calculations.

## 5. Pensión Garantizada and Fondo de Pensiones para el Bienestar

### Governing table and week-column mapping

Use the 330-cell table enacted in the Fourth Transitional Article of the 16 December 2020 decree for transitional years 2021–2030. It has five lifetime-average salary bands, six ages (60, 61, 62, 63, 64, 65+), and eleven week columns. The decree separately defines the applicable week thresholds for each year:

- 2021: 750, 775, 800, 825, 850, 875, 900, 925, 950, 975, 1,000+
- 2022: 775 through 1,025+
- 2023: 800 through 1,050+
- 2024: 825 through 1,075+
- 2025: 850 through 1,100+
- 2026: 875 through 1,125+
- 2027: 900 through 1,150+
- 2028: 925 through 1,175+
- 2029: 950 through 1,200+
- 2030: 975 through 1,225+

The eleven monetary columns are the same enacted sequence in the salary/age matrix; the applicable year row determines which actual week count maps to each column. For 2031 onward, use the current Article 170 table, whose qualifying columns run from 1,000 to 1,250+; do not extend the transitional year schedule beyond 2030. The two statutory matrices are not perfectly identical: for the 2.00–2.99 UMA band, age 61, first 1,000-week column, the Fourth Transitional Article table states MXN 3,467, while the current Article 170 table states MXN 3,457. This is a difference between the two published statutory tables, not a transcription error to be silently harmonized. Use MXN 3,467 for the applicable 2021–2030 transitional column mapping and MXN 3,457 for the 2031+ Article 170 mapping.

### Salary band and inflation handling

The five enacted salary bands are: 1 SM to 1.99 UMA; 2.00–2.99 UMA; 3.00–3.99 UMA; 4.00–4.99 UMA; and 5.00 UMA or more. The user's average registered daily SBC over their entire IMSS affiliation is the relevant salary input, not current salary and not the Ley 73 final-250-week average. Apply an explicit user-supplied cumulative INPC factor to that historic average and compare the updated amount with the pension-date UMA to select the band. Do not silently use today's UMA for a future pension date.

The lifetime-average SBC must be updated by INPC to the pension date to select the salary band, as expressly required by Article 170 and the Fourth Transitional Article. This salary-update factor is not automatically the same as an adjustment to the monetary table amount. Article 170 separately states that the pension amount is updated annually in February by INPC. Therefore, keep the two concepts separate: (1) the cumulative INPC factor applied to the lifetime-average SBC for salary-band selection; and (2) a separately supplied, explicitly dated pension-amount update factor, if the estimate is intended to show an amount updated beyond the table's statutory reference values. Never reuse the salary factor for the pension amount without a verified legal/data basis. Since a single lifetime average SBC does not reproduce IMSS's complete record-level INPC procedure, label this as a Quick Estimate. Do not fetch or infer a future INPC factor. If the user does not provide the required salary-update factor and pension-date UMA, do not claim a definitive salary band. If no pension-amount update factor is supplied, show the statutory table amount and clearly label it as the table reference amount, not a fully updated future purchasing-power estimate.

For actual weeks between 25-week columns, select the greatest applicable threshold not exceeding the user's recognized weeks. Do not interpolate between columns. For eligibility, use the minimum qualifying weeks for the year of pension: 2026 875; 2027 900; 2028 925; 2029 950; 2030 975; 2031 onward 1,000. Eligibility also requires age 60+ and all IMSS cessation/status requirements.

### Official table source and implementation control

Transcribe all 330 amounts from the official decree PDF (Chamber of Deputies copy of the DOF 16 December 2020 decree), then independently validate the transcription against the current LSS Article 170 table for the final 1,000–1,250+ sequence. Do not use third-party 2026 reconstructed tables as the canonical source. The official decree's Fourth Transitional Article and current LSS are the controlling sources.

Fondo de Pensiones para el Bienestar is a separate conditional supplement. Show eligibility information and the verified 2026 reference cap MXN 17,885.85/month only with date/context; never include it automatically in the AFORE balance or pension result.

## 6. Cuota Social data policy

Cuota Social values are adjusted quarterly by INPC. Store the amount, salary band, effective date, and source. If the latest quarter cannot be verified, exclude it from the numerical projection and show a dated disclosure. Never interpolate or invent a quarterly amount.

## 7. AFORE monthly projection

For each month:
- add month-end mandatory contribution based on applicable statutory rates and SBC;
- add voluntary contribution;
- apply effective monthly return;
- deduct monthly fee using the selected fee schedule.
Display ending balance and scenario assumptions. Keep RCV and voluntary savings distinct in the breakdown.

## 8. Required validation tests

- Ley 73 registration date before/after 1 July 1997.
- Ley 73 weeks 499/500; ages 59/60/61/62/63/64/65.
- Increment boundaries: 12/13/26/27/52 residual weeks.
- Corrected Article 167 salary-band boundaries and the 10× minimum-wage ceiling.
- Ley 73 age-month rounding at 5 and 6 months.
- Formula outputs against hand-calculated reference cases.
- Validate minimum-wage reference is positive; clearly label the default 2026 figure as a proxy for future pension dates.
- Ley 97 qualifying weeks for 2026–2031; 330 Pensión Garantizada matrix cells, 2021–2030 transitional week-column mapping, 2031+ Article 170 mapping, salary-band boundaries, and INPC/UMA factor handling.
- AFORE 2026 employer CEAV rates for all eight SBC bands; employer 2% retirement and employee 1.125% CEAV.
- Fees 0.54% and 0.52%; zero return, positive/negative return, zero contribution, monthly contribution and mobile layout.
- Cuota Social excluded if unverified; no invented quarterly update.
- Unique IDs, no JavaScript errors, no mobile horizontal overflow.

## 9. Release gate

Implement and test only on the feature branch. Do not merge to main, publish, or alter the production website until automated tests pass and the user has reviewed the preview and explicitly approved release.


## 10. Primary legal references
- IMSS, Ley del Seguro Social 1973 version (last reform 29 Dec 1994): https://imss.gob.mx/sites/all/statics/pdf/leyes/4129_LSS_1973.pdf
- SCJN, Gaceta del Semanario Judicial de la Federación, January 2020, corrected Article 167 table: https://www.supremacorte.gob.mx/sites/default/files/gaceta/documentos/tomos/2020-02/3_74_ENE.pdf
- SCJN, Amparo Directo 29/2022, decision dated 15 Feb 2023, former Article 33 ten-minimum-wage ceiling: https://www2.scjn.gob.mx/juridica/engroses/2/2022/1/3_301329_6464_firmado.pdf
- IMSS, current pensionable salary FAQ (last 250 contribution weeks): https://www.imss.gob.mx/pensiones/preguntas-frecuentes/salario-pensionable
- IMSS, official pension simulator for Ley 73 comparison: https://tspi.imss.gob.mx/serviciosperifericos-web/servicio/simularPension/inicio/
- IMSS / current Social Security Law, Décimo Cuarto Transitorio (2004 minimum-wage floor and 1.11 factor): https://www.imss.gob.mx/sites/all/statics/pdf/leyes/LSS.pdf
- SCJN, thesis 2028550, one-time application of the 1.11 factor: https://sjfsemanal.scjn.gob.mx/detalle/tesis/2028550
