# Changelog — FinPulse Tools Statutory Tax & Finance Thresholds

All notable statutory updates, rate table revisions, and formula verification changes powering [FinPulseTools.com](https://www.finpulsetools.com/) are documented in this file.

This log follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and cites primary government publications (IRS, HHS, CMS, SSA, CBDT, and EPFO) for every numerical threshold.

---

## [2027.1.0] — 2027-01-02

### Added
- **2026–2027 ACA 400% FPL Subsidy Cliff & MAGI Rescue Dataset (`acaclf`):**
  - Added **2026 HHS Federal Poverty Level (FPL)** guidelines (used for 2027 ACA Marketplace coverage):
    - **48 Contiguous States & D.C.:** `$15,960` base + `$5,680` per additional household member (`400% FPL` = `$63,840` Single / `$86,560` Couple / `$132,000` Family of 4).
    - **Alaska:** `$19,950` base + `$7,100` per additional member.
    - **Hawaii:** `$18,360` base + `$6,530` per additional member.
  - Added **2027 IRS Applicable Percentage Table** (`2.15%` to `10.22%` of household income) per [IRS Rev. Proc. 2026-26](https://www.irs.gov/pub/irs-drop/rp-26-26.pdf).
  - Documented the **2026–2027 Zero Form 8962 Repayment Cap** rule (100% clawback of excess Advance Premium Tax Credits when final MAGI exceeds 400% FPL) per [IRS PTC Q&A](https://www.irs.gov/affordable-care-act/individuals-and-families/questions-and-answers-on-the-premium-tax-credit).
- **Automated Formula Verification Suite (`tests/verify_formulas.mjs`):**
  - Added 24 zero-dependency Node.js unit tests validating US 2026–2027 federal brackets, ACA 400% FPL cliff & MAGI rescue math, IRS 2027 mileage, 401(k) Roth catch-up rules, Medicare IRMAA lookback thresholds, Schedule 1-A Tips/Overtime phaseouts, and India FY 2026–27 New Tax Regime + Section 44ADA rules.
- **Continuous Verification Workflow (`.github/workflows/verify-formulas.yml`):**
  - Added GitHub Actions CI to automatically execute `node tests/verify_formulas.mjs` on every push and pull request.

### Changed (2026 → 2027 Statutory Diffs)

| Statutory Parameter | 2026 Value | 2027 Value | Official Primary Source |
| :--- | :--- | :--- | :--- |
| **US Standard Deduction (Single)** | `$16,100` | `$16,600` | [IRS Rev. Proc. 2026-35](https://www.irs.gov/newsroom/irs-releases-tax-inflation-adjustments-for-tax-year-2027-taxpayers-continue-to-benefit-from-the-working-families-tax-cuts) |
| **US Standard Deduction (MFJ)** | `$32,200` | `$33,200` | IRS Rev. Proc. 2026-35 |
| **US Standard Deduction (HOH)** | `$24,150` | `$24,925` | IRS Rev. Proc. 2026-35 |
| **SSA OASDI Wage Base Cap** | `$184,500` | `$192,300` | [SSA 2027 COLA Fact Sheet](https://www.ssa.gov/news/en/cola/factsheets/2027.html) |
| **IRS Business Mileage Rate** | `72.5¢ / mi` | `76.5¢ / mi` | [IRS Notice 2027-2](https://www.irs.gov/newsroom/irs-sets-an-increase-in-the-business-standard-mileage-rate-to-76-point-5-cents-per-mile-for-2027) |
| **401(k) Elective Deferral Limit** | `$24,500` | `$25,500` | IRS Notice 2026-62 / IR-2026-155 |
| **401(k) Age 50+ Catch-Up** | `$8,000` | `$8,500` | IRS Notice 2026-62 |
| **401(k) Age 60–63 Super Catch-Up** | `$11,250` | `$11,750` | SECURE 2.0 / IRS Notice 2026-62 |
| **Mandatory Roth Catch-Up FICA Threshold** | `$150,000` (2025 FICA) | `$155,000` (2026 FICA) | SECURE 2.0 Section 603 |
| **Medicare IRMAA Tier-1 Cliff (Single / MFJ)** | `$109,000` / `$218,000` | `$112,000` / `$224,000` | CMS 2027 Part B/D Fact Sheet |
| **ACA 400% FPL Cliff (Single / Couple, US-48)** | `$62,600` / `$84,600` | `$63,840` / `$86,560` | [HHS ASPE Poverty Guidelines](https://aspe.hhs.gov/topics/poverty-economic-mobility/poverty-guidelines) |
| **ACA Applicable % Range (100%–400% FPL)** | `2.10%` – `9.96%` | `2.15%` – `10.22%` | [IRS Rev. Proc. 2026-26](https://www.irs.gov/pub/irs-drop/rp-26-26.pdf) |

### Fixed
- **E-E-A-T Static HTML Verification (`v33.1`):** Pre-populated default worked scenario outputs across all homepage calculators and replaced raw HTML entity encoding in `<title>` / `og:title` metadata for clean crawler parsing.

---

## [2026.12.0] — 2026-12-31

### Added
- **India FY 2026–27 New Tax Regime Slabs & Section 87A Rebate:**
  - `0%` up to `₹4,00,000`, `5%` (`₹4L–₹8L`), `10%` (`₹8L–₹12L`), `15%` (`₹12L–₹16L`), `20%` (`₹16L–₹20L`), `25%` (`₹20L–₹24L`), `30%` above `₹24,00,000`, plus `₹60,000` Section 87A rebate (zero tax up to `₹12,00,000` taxable income), marginal relief above `₹12L`, and `4%` Health & Education Cess.
- **India Section 44ADA Presumptive Taxation:**
  - `50%` deemed profit up to `₹75,00,000` gross receipts when `>=95%` receipts are digital (`₹50,00,000` standard cap), plus `₹20,00,000` GST / 0% Export LUT threshold alert.
- **US Schedule 1-A No Tax on Tips & Overtime (W-2 Box 12 Code TT):**
  - `$25,000` qualified tips cap, `$12,500` Single / `$25,000` MFJ qualified overtime cap, and `$100` per `$1,000` MAGI phaseout above `$150,000` Single / `$300,000` MFJ.
- **India Cost Inflation Index (CII) FY 2026–27:**
  - Verified CBDT CII `384` (Notification 85/2026) for pre-July 23, 2024 property capital gains comparison (`12.5%` without indexation vs `20%` with indexation).

---

*Disclaimer: This repository provides open-source educational tax threshold datasets and automated math checks for transparency. It does not constitute legal, tax, or CPA/CA advice. Always confirm final filings against official IRS, SSA, CMS, or CBDT publications.*
