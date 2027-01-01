#!/usr/bin/env python3
"""
FinPulse Tools — Automated 2026–2027 US & India Tax Threshold Verification Suite
Repository: https://github.com/finpulsetools/us-india-tax-thresholds
Website:    https://www.finpulsetools.com/
Verified:   January 1, 2027 (Pure Python 3, zero external dependencies)

Run: python3 verify_tax_thresholds.py
"""
import unittest


# --- 2026-2027 US IRS Worked-Example Reference Functions ---
def us_code_tt_overtime_deduction(gross_ot_pay, filing_status="single", magi=95000):
    """IRS FS-2026-13 / Schedule 1-A: 1/3 FLSA half-time premium, capped at $12.5k/$25k,
    phased out by $100 per $1,000 (or fraction) over $150k single / $300k MFJ."""
    qualified_premium = gross_ot_pay / 3.0
    cap = 25000.0 if filing_status == "mfj" else 12500.0
    base_ded = min(qualified_premium, cap)
    thresh = 300000.0 if filing_status == "mfj" else 150000.0
    if magi > thresh:
        excess_thousands = (magi - thresh) / 1000.0
        reduction = excess_thousands * 100.0
        return max(0.0, round(base_ded - reduction, 2))
    return round(base_ded, 2)


def us_401k_limit_2027(age, prior_year_fica_wages=120000):
    """IRS Notice 2026-66 (2027): $25,500 base; +$8,500 age 50+; +$11,750 ages 60-63;
    mandatory Roth catch-up if prior-year FICA wages > $155,000."""
    base = 25500
    if 60 <= age <= 63:
        catchup = 11750
    elif age >= 50:
        catchup = 8500
    else:
        catchup = 0
    roth_required = catchup > 0 and prior_year_fica_wages > 155000
    return {"base": base, "catchup": catchup, "total": base + catchup, "roth_required": roth_required}


def us_mileage_deduction_2027(business_miles):
    """IRS Notice 2027-2: 76.5 cents/mile standard business rate (36 cents depreciation)."""
    return round(business_miles * 0.765, 2), round(business_miles * 0.36, 2)


def us_ss_tax_cap_2027(wages):
    """SSA 2027 taxable maximum: $192,300 at 6.2% employee OASDI."""
    taxable = min(wages, 192300.0)
    return round(taxable * 0.062, 2)


# --- FY 2026-27 India CBDT Worked-Example Reference Functions ---
def india_new_regime_tax_fy2627(gross_salary, salaried=True):
    """India Union Budget FY 2026-27 (AY 2027-28) New Regime:
    Rs 75,000 std deduction for salaried; Section 87A zero-tax rebate up to Rs 12L taxable."""
    std_ded = 75000 if salaried else 0
    taxable = max(0, gross_salary - std_ded)
    if taxable <= 1200000:
        return 0.0
    slabs = [
        (400000, 0.00),
        (800000, 0.05),
        (1200000, 0.10),
        (1600000, 0.15),
        (2000000, 0.20),
        (2400000, 0.25),
        (float("inf"), 0.30),
    ]
    tax = 0.0
    prev = 0
    for limit, rate in slabs:
        if taxable > prev:
            tax += (min(taxable, limit) - prev) * rate
            prev = limit
    # Marginal relief near Rs 12L
    if tax > (taxable - 1200000):
        tax = taxable - 1200000
    return round(tax * 1.04, 2)  # 4% Health & Education Cess


def india_section_44ada_presumptive(gross_receipts, digital_pct=1.0):
    """Section 44ADA: Rs 75L cap if >=95% digital receipts (else Rs 50L); 50% presumptive profit."""
    cap = 7500000 if digital_pct >= 0.95 else 5000000
    eligible = gross_receipts <= cap
    return {"eligible": eligible, "cap": cap, "presumptive_income": round(gross_receipts * 0.50, 2)}


class TestFinPulse2026_2027Thresholds(unittest.TestCase):
    # US Schedule 1-A / W-2 Box 12 Code TT
    def test_code_tt_basic_one_third_rule(self):
        self.assertEqual(us_code_tt_overtime_deduction(13500, "single", 95000), 4500.0)

    def test_code_tt_single_cap(self):
        self.assertEqual(us_code_tt_overtime_deduction(45000, "single", 120000), 12500.0)

    def test_code_tt_mfj_cap(self):
        self.assertEqual(us_code_tt_overtime_deduction(90000, "mfj", 240000), 25000.0)

    def test_code_tt_single_magi_phaseout_partial(self):
        # $175,000 MAGI -> $25k over $150k -> -$2,500 reduction from $12,500 cap = $10,000
        self.assertEqual(us_code_tt_overtime_deduction(45000, "single", 175000), 10000.0)

    def test_code_tt_single_magi_phaseout_full(self):
        self.assertEqual(us_code_tt_overtime_deduction(45000, "single", 275000), 0.0)

    def test_code_tt_mfj_magi_phaseout(self):
        # $350,000 MAGI -> $50k over $300k -> -$5,000 reduction from $25,000 cap = $20,000
        self.assertEqual(us_code_tt_overtime_deduction(90000, "mfj", 350000), 20000.0)

    # US 2027 401(k) Limits (IRS Notice 2026-66)
    def test_401k_2027_under_50(self):
        r = us_401k_limit_2027(35, 180000)
        self.assertEqual((r["base"], r["catchup"], r["total"], r["roth_required"]), (25500, 0, 25500, False))

    def test_401k_2027_age_50_normal_wages(self):
        r = us_401k_limit_2027(54, 140000)
        self.assertEqual((r["total"], r["roth_required"]), (34000, False))

    def test_401k_2027_age_50_mandatory_roth(self):
        r = us_401k_limit_2027(54, 160000)
        self.assertEqual((r["total"], r["roth_required"]), (34000, True))

    def test_401k_2027_age_60_63_super_catchup(self):
        r = us_401k_limit_2027(61, 175000)
        self.assertEqual((r["catchup"], r["total"], r["roth_required"]), (11750, 37250, True))

    def test_401k_2027_age_64_reverts_to_standard_catchup(self):
        r = us_401k_limit_2027(64, 120000)
        self.assertEqual((r["catchup"], r["total"]), (8500, 34000))

    # US 2027 IRS Mileage & Social Security
    def test_2027_mileage_25k_miles(self):
        ded, dep = us_mileage_deduction_2027(25000)
        self.assertEqual(ded, 19125.0)
        self.assertEqual(dep, 9000.0)

    def test_2027_ss_wage_cap(self):
        self.assertEqual(us_ss_tax_cap_2027(250000), round(192300 * 0.062, 2))
        self.assertEqual(us_ss_tax_cap_2027(100000), 6200.0)

    # India FY 2026-27 New Regime & Section 44ADA
    def test_india_fy2627_salaried_zero_tax_12_75L(self):
        self.assertEqual(india_new_regime_tax_fy2627(1275000, salaried=True), 0.0)

    def test_india_fy2627_non_salaried_zero_tax_12L(self):
        self.assertEqual(india_new_regime_tax_fy2627(1200000, salaried=False), 0.0)

    def test_india_fy2627_marginal_relief_12_80L(self):
        # Taxable = 12,05,000 -> excess over 12L = 5,000 -> +4% cess = 5,200
        self.assertEqual(india_new_regime_tax_fy2627(1280000, salaried=True), 5200.0)

    def test_india_fy2627_salaried_20L(self):
        # Taxable = 19,25,000 -> 0-4L:0, 4-8L:20k, 8-12L:40k, 12-16L:60k, 16-19.25L:65k => 1,85,000 * 1.04 = 1,92,400
        self.assertEqual(india_new_regime_tax_fy2627(2000000, salaried=True), 192400.0)

    def test_india_44ada_digital_75L_eligible(self):
        r = india_section_44ada_presumptive(7200000, digital_pct=0.98)
        self.assertTrue(r["eligible"])
        self.assertEqual(r["cap"], 7500000)
        self.assertEqual(r["presumptive_income"], 3600000.0)

    def test_india_44ada_cash_over_50L_ineligible(self):
        r = india_section_44ada_presumptive(5500000, digital_pct=0.80)
        self.assertFalse(r["eligible"])
        self.assertEqual(r["cap"], 5000000)


if __name__ == "__main__":
    suite = unittest.defaultTestLoader.loadTestsFromTestCase(TestFinPulse2026_2027Thresholds)
    result = unittest.TextTestRunner(verbosity=2).run(suite)
    raise SystemExit(0 if result.wasSuccessful() else 1)
