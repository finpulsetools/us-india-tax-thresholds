<a href="https://github.com/finpulsetools/us-india-tax-thresholds/actions/workflows/verify-formulas.yml"><img src="https://github.com/finpulsetools/us-india-tax-thresholds/actions/workflows/verify-formulas.yml/badge.svg" alt="Verify Statutory Tax Formulas"></a>

# US & India Tax Thresholds, Brackets & Limits (2026–2027)

An evergreen, verified public reference of official **United States (IRS, SSA, CMS)** and **India (CBDT, EPFO)** personal finance, tax, and retirement thresholds—maintained by [FinPulse Tools](https://www.finpulsetools.com/).

## United States — Verified 2027 Key Thresholds

| Rule / Limit | 2027 Official Figure | Primary Source | Interactive Calculator |
| :--- | :--- | :--- | :--- |
| **401(k) Base Deferral Limit** | $25,500 | IRS Notice 2026-66 | [401(k) Roth Catch-Up Calculator](https://www.finpulsetools.com/?tool=k401) |
| **401(k) Catch-Up (Age 50+ / 60–63)** | $8,500 / $11,750 | IRS Notice 2026-66 | [401(k) Roth Catch-Up Calculator](https://www.finpulsetools.com/?tool=k401) |
| **Mandatory Roth Catch-Up Wage Threshold** | $155,000 (prior-year FICA) | IRS Notice 2026-66 | [401(k) Roth Catch-Up Calculator](https://www.finpulsetools.com/?tool=k401) |
| **Social Security Wage Base (OASDI)** | $192,300 ($184,500 in 2026) | SSA Contribution & Benefit Base | [S-Corp vs LLC Calculator](https://www.finpulsetools.com/?tool=scorp) |
| **IRS Standard Mileage Rate (Business)** | 76.5¢ / mile | IRS Notice 2027-2 (IR-2026-155) | [2027 Mileage & Gig Calculator](https://www.finpulsetools.com/?tool=gig) |
| **Medicare Part B Standard Premium** | $209.40 / month ($292 deductible) | CMS (Nov 17, 2026) | [2027 Medicare IRMAA Calculator](https://www.finpulsetools.com/?tool=irmaa) |
| **Medicare IRMAA Tier 1 Cliff (2025 MAGI)** | $112,000 Single / $224,000 MFJ | CMS (Nov 17, 2026) | [2027 Medicare IRMAA Calculator](https://www.finpulsetools.com/?tool=irmaa) |
| **IRS Q1 2027 Underpayment Interest Rate** | 8% (compounded daily) | IRS IR-2026-144 | [Quarterly Safe Harbor Calculator](https://www.finpulsetools.com/?tool=qtax) |

## India — Verified FY 2026–27 Key Thresholds

| Rule / Limit | FY 2026–27 Official Figure | Primary Source | Interactive Calculator |
| :--- | :--- | :--- | :--- |
| **New Regime Zero-Tax Rebate (Sec 87A / Sec 156)** | ₹12,00,000 taxable (₹12,75,000 salaried) | Income-tax Act, 2025 | [Marginal Relief Calculator](https://www.finpulsetools.com/?tool=mrelief) |
| **Section 44ADA Presumptive Limit** | ₹75,00,000 (cash receipts ≤ 5%) | Income Tax India | [Section 44ADA Calculator](https://www.finpulsetools.com/?tool=s44ada) |
| **Property Capital Gains CII Benchmark** | CII 384 (12.5% flat vs 20% indexation) | CBDT Notification | [Property LTCG CII 384 Calculator](https://www.finpulsetools.com/?tool=propcii) |
| **EPF/VPF Tax-Free Employee Cap (Rule 9D)** | ₹2,50,000 / year | CBDT / EPFO | [EPF & VPF Rule 9D Calculator](https://www.finpulsetools.com/?tool=epfvpf) |

## Machine-Readable Data

See [`rates.json`](./rates.json) for a lightweight, structured JSON snapshot of these verified public thresholds.

## Live Privacy-First Calculators

All interactive calculators run 100% client-side in your browser with zero login or data storage at **[www.finpulsetools.com](https://www.finpulsetools.com/)**.

*Disclaimer: Public reference data compiled from official IRS, SSA, CMS, CBDT, and EPFO announcements for educational and informational purposes only.*

## Automated Verification Tests (2026–2027)
All US IRS (Schedule 1-A, W-2 Box 12 Code TT, 2027 401(k), 2027 Mileage, 2027 SSA) and India FY 2026–27 (New Regime Section 87A, Section 44ADA) worked examples can be verified locally with zero dependencies:
```bash
python3 verify_tax_thresholds.py

