# Switzerland Retirement Calculator — methodology (draft)

## Status
Approved for indexing after browser validation. The page uses `index, follow` and is included in the public sitemap.

## Scope
An educational projection across Switzerland's three pillars:
- Pillar 1: AHV/OASI. The user supplies an estimated monthly AHV pension from their compensation office. The calculator does not attempt to reproduce the official AHV pension formula.
- Pillar 2: occupational pension. User supplies current retirement assets, annual total savings contributions, assumed annual growth/interest, and a conversion-rate assumption.
- Pillar 3a and 3b: user supplies current balances, annual contributions, and separate annual return assumptions.

## Projection formula
For each capital account:
`FV = balance * (1+r)^n + contribution * (((1+r)^n - 1) / r)`
when r is non-zero. When r is zero: `FV = balance + contribution * n`.
The implementation currently iterates annual periods and adds contributions at each year end.

Pillar 2 estimated annual pension = projected Pillar 2 capital × user-entered conversion rate.
AHV annual amount = user-entered monthly estimate × 13 (13th AHV pension from 2026).
Combined annual pension = AHV annual amount + Pillar 2 estimated annual pension.
Pillar 3 capital is shown separately and is not converted into a guaranteed monthly annuity.

## 2026 reference values
- Pillar 3a annual maximum: CHF 7,258 for contributors affiliated with a Pillar 2 pension fund; without Pillar 2, up to 20% of earned income, capped at CHF 36,288.
- Mandatory BVG thresholds: entry threshold CHF 22,680; coordination deduction CHF 26,460; maximum qualifying annual salary CHF 90,720; maximum coordinated salary CHF 64,260; minimum coordinated salary CHF 3,780.
- Statutory BVG minimum conversion rate 6.8% applies to mandatory BVG retirement assets at reference age; actual fund statements and extra-mandatory rules may differ.
- AHV reference age is generally 65; early withdrawal may begin from 63 and deferral up to 70, with cohort-specific transitional rules.

## Limitations
No direct calculation of AHV entitlement, contribution gaps, average lifetime income, spouse cap, parental/care credits, women’s transitional generation supplements, early/late adjustment percentages, cross-border coordination, tax, inflation, fees, salary growth, changing contribution rates, disability/survivor benefits, pension fund-specific benefits, partial retirement, or lump-sum election. Results are not official benefit determinations or financial advice.

## Sources
- Swiss Federal Social Insurance Office, Retirement: https://www.bsv.admin.ch/en/retirement-steps
- Swiss Federal Social Insurance Office, 2026 AHV/OASI brochure: https://www.bsv.admin.ch/dam/en/sd-web/HPs3-Czqe8-1/BSV_AHV_BroschureA5_ENG_2026.pdf
- Swiss Confederation, Third pillar: https://www.ch.ch/en/taxes-and-finances/old-age-pension/3rd-pillar/
- Swiss Federal Social Insurance Office, Occupational pension financing: https://www.bsv.admin.ch/en/financing-of-occupational-pension-funds
- 2026 BVG thresholds: https://www.asga.ch/wp-content/uploads/downloads/merkblaetter/merkblaetter-e/renten-und-grenzbetraege_2026_e.pdf
