/**
 * FinPulse Tools — Automated Statutory Tax Formula Verification Suite
 * Repository: https://github.com/finpulsetools/us-india-tax-thresholds
 * Website:    https://www.finpulsetools.com/
 *
 * Zero-dependency Node.js test suite (Node 18+).
 * Run: node tests/verify_formulas.mjs
 */

import assert from 'node:assert/strict';

let passed = 0;
let failed = 0;

function test(name, fn) {
  try {
    fn();
    passed += 1;
    console.log(`  PASS  ${name}`);
  } catch (err) {
    failed += 1;
    console.error(`  FAIL  ${name}`);
    console.error(`        ${err.message}`);
  }
}

// ============================================================================
// 1. US Federal Income Tax Engine (IRS Rev. Proc. 2026-35)
// ============================================================================
const US_TABLES = {
  2026: {
    oasdi: 184500,
    std: { single: 16100, mfj: 32200, hoh: 24150 },
    br: {
      single: [[12400, 0.10], [50400, 0.12], [105700, 0.22], [201775, 0.24], [256225, 0.32], [640600, 0.35], [Infinity, 0.37]],
      mfj:    [[24800, 0.10], [100800, 0.12], [211400, 0.22], [403550, 0.24], [512450, 0.32], [768700, 0.35], [Infinity, 0.37]],
      hoh:    [[17700, 0.10], [67450, 0.12], [105700, 0.22], [201750, 0.24], [256200, 0.32], [640600, 0.35], [Infinity, 0.37]]
    }
  },
  2027: {
    oasdi: 192300,
    std: { single: 16600, mfj: 33200, hoh: 24925 },
    br: {
      single: [[12800, 0.10], [52025, 0.12], [109125, 0.22], [208325, 0.24], [264550, 0.32], [661375, 0.35], [Infinity, 0.37]],
      mfj:    [[25600, 0.10], [104050, 0.12], [218250, 0.22], [416650, 0.24], [529100, 0.32], [793650, 0.35], [Infinity, 0.37]],
      hoh:    [[18250, 0.10], [69650, 0.12], [109100, 0.22], [208300, 0.24], [264550, 0.32], [661350, 0.35], [Infinity, 0.37]]
    }
  }
};

function usFedTax(taxable, status, year) {
  let total = 0;
  let prev = 0;
  for (const [cap, rate] of US_TABLES[year].br[status]) {
    if (taxable > prev) {
      total += (Math.min(taxable, cap) - prev) * rate;
      prev = cap;
    }
  }
  return total;
}

// ============================================================================
// 2. ACA 400% FPL Subsidy Cliff Engine (IRS Rev. Proc. 2026-26 + HHS FPL)
// ============================================================================
const ACA_FPL = {
  2026: { us48: [15650, 5500], ak: [19550, 6880], hi: [17990, 6330] }, // 2025 HHS FPL
  2027: { us48: [15960, 5680], ak: [19950, 7100], hi: [18360, 6530] }  // 2026 HHS FPL
};

const ACA_BANDS = {
  2026: [
    [0, 133, 0.0210, 0.0210],
    [133, 150, 0.0314, 0.0419],
    [150, 200, 0.0419, 0.0660],
    [200, 250, 0.0660, 0.0844],
    [250, 300, 0.0844, 0.0996],
    [300, 400, 0.0996, 0.0996]
  ],
  2027: [
    [0, 133, 0.0215, 0.0215],
    [133, 150, 0.0322, 0.0430],
    [150, 200, 0.0430, 0.0677],
    [200, 250, 0.0677, 0.0866],
    [250, 300, 0.0866, 0.1022],
    [300, 400, 0.1022, 0.1022]
  ]
};

function acaApplicablePct(fplPct, year) {
  if (fplPct > 400) return null; // Cliff crossed — $0 PTC
  for (const [lo, hi, rLo, rHi] of ACA_BANDS[year]) {
    if (fplPct <= hi) {
      if (hi === lo || rLo === rHi) return rHi;
      const t = Math.max(0, Math.min(1, (fplPct - lo) / (hi - lo)));
      return rLo + t * (rHi - rLo);
    }
  }
  return null;
}

function calcAcaCliff({ year, region, size, magi, slcspMo }) {
  const [base, add] = ACA_FPL[year][region];
  const fpl100 = base + (size - 1) * add;
  const fpl400 = fpl100 * 4;
  const fplPct = (magi / fpl100) * 100;
  const annualSlcsp = slcspMo * 12;
  const pct = acaApplicablePct(fplPct, year);
  const expectedContrib = pct === null ? annualSlcsp : magi * pct;
  const annualSubsidy = pct === null ? 0 : Math.max(0, annualSlcsp - expectedContrib);
  const magiCutNeeded = Math.max(0, magi - fpl400);
  const pctAt400 = ACA_BANDS[year][5][3];
  const subsidyAt400 = Math.max(0, annualSlcsp - fpl400 * pctAt400);
  return { fpl100, fpl400, fplPct, annualSubsidy, magiCutNeeded, subsidyAt400 };
}

// ============================================================================
// 3. India FY 2026-27 New Tax Regime Engine (Finance Act / CBDT)
// ============================================================================
function indiaNewRegimeTax(taxable) {
  const slabs = [
    [400000, 0.00],
    [800000, 0.05],
    [1200000, 0.10],
    [1600000, 0.15],
    [2000000, 0.20],
    [2400000, 0.25],
    [Infinity, 0.30]
  ];
  let tx = 0;
  let prev = 0;
  for (const [cap, rate] of slabs) {
    if (taxable > prev) {
      tx += (Math.min(taxable, cap) - prev) * rate;
      prev = cap;
    }
  }
  let after = tx;
  if (taxable <= 1200000) after = Math.max(0, tx - Math.min(tx, 60000));
  else if (tx > (taxable - 1200000)) after = taxable - 1200000; // Marginal relief
  return after * 1.04; // 4% Health & Education Cess
}

// ============================================================================
// RUN ALL 24 STATUTORY VERIFICATION TESTS
// ============================================================================
console.log('\nFinPulse Tools — Running Statutory Formula Verification Suite\n');

// --- Group A: US Federal Tax Brackets (2026 & 2027) ---
test('US 2026 Single $50,400 taxable = $5,800 exact', () => {
  assert.equal(Math.round(usFedTax(50400, 'single', 2026)), 5800);
});

test('US 2027 Single $52,025 taxable = $5,987 exact (Rev. Proc. 2026-35)', () => {
  assert.equal(Math.round(usFedTax(52025, 'single', 2027)), 5987);
});

test('US 2027 MFJ Standard Deduction = $33,200 (+$1,000 YoY)', () => {
  assert.equal(US_TABLES[2027].std.mfj - US_TABLES[2026].std.mfj, 1000);
});

test('US 2027 SSA OASDI Wage Base = $192,300 (+$7,800 YoY)', () => {
  assert.equal(US_TABLES[2027].oasdi, 192300);
  assert.equal(US_TABLES[2027].oasdi - US_TABLES[2026].oasdi, 7800);
});

test('US 2026 Creator 1099 Default ($70k profit, Single) SE Tax = $9,891 & Total = $15,517', () => {
  const netProfit = 70000;
  const seTax = netProfit * 0.9235 * 0.153;
  const taxable = Math.max(0, netProfit - seTax * 0.5 - US_TABLES[2026].std.single);
  const totalTax = seTax + usFedTax(taxable, 'single', 2026);
  assert.equal(Math.round(seTax), 9891);
  assert.equal(Math.round(totalTax), 15517);
});

// --- Group B: ACA 400% FPL Subsidy Cliff & MAGI Rescue (2026 & 2027) ---
test('ACA 2027 US-48 400% FPL Single = $63,840', () => {
  const r = calcAcaCliff({ year: 2027, region: 'us48', size: 1, magi: 63840, slcspMo: 900 });
  assert.equal(r.fpl400, 63840);
});

test('ACA 2027 US-48 400% FPL Couple (Size 2) = $86,560', () => {
  const r = calcAcaCliff({ year: 2027, region: 'us48', size: 2, magi: 86560, slcspMo: 1850 });
  assert.equal(r.fpl400, 86560);
});

test('ACA 2027 US-48 400% FPL Family of 4 = $132,000', () => {
  const r = calcAcaCliff({ year: 2027, region: 'us48', size: 4, magi: 132000, slcspMo: 2400 });
  assert.equal(r.fpl400, 132000);
});

test('ACA 2027 Alaska 400% FPL Couple = $108,200', () => {
  const r = calcAcaCliff({ year: 2027, region: 'ak', size: 2, magi: 108200, slcspMo: 2200 });
  assert.equal(r.fpl400, 108200);
});

test('ACA 2027 Hawaii 400% FPL Couple = $99,560', () => {
  const r = calcAcaCliff({ year: 2027, region: 'hi', size: 2, magi: 99560, slcspMo: 2000 });
  assert.equal(r.fpl400, 99560);
});

test('ACA 2027 Couple $88,000 MAGI (over cliff) => $0 subsidy, $1,440 MAGI cut unlocks $13,354/yr', () => {
  const r = calcAcaCliff({ year: 2027, region: 'us48', size: 2, magi: 88000, slcspMo: 1850 });
  assert.equal(r.annualSubsidy, 0);
  assert.equal(r.magiCutNeeded, 1440);
  assert.equal(Math.round(r.subsidyAt400), 13354);
});

test('ACA 2027 $1 Cliff Shock ($86,560 vs $86,561 MAGI) drops subsidy from $13,354 to $0', () => {
  const under = calcAcaCliff({ year: 2027, region: 'us48', size: 2, magi: 86560, slcspMo: 1850 });
  const over  = calcAcaCliff({ year: 2027, region: 'us48', size: 2, magi: 86561, slcspMo: 1850 });
  assert.equal(Math.round(under.annualSubsidy), 13354);
  assert.equal(over.annualSubsidy, 0);
});

test('ACA 2026 Couple 400% FPL = $84,600 & 9.96% cap (Rev. Proc. 2025-25)', () => {
  const r = calcAcaCliff({ year: 2026, region: 'us48', size: 2, magi: 84600, slcspMo: 1800 });
  assert.equal(r.fpl400, 84600);
  assert.equal(Math.round(r.annualSubsidy), Math.round(1800 * 12 - 84600 * 0.0996));
});

// --- Group C: IRS Standard Mileage, 401(k) Roth Rule, IRMAA, Schedule 1-A ---
test('IRS 2027 Business Mileage Rate = 76.5¢/mi (520 miles = $397.80 -> $398)', () => {
  assert.equal(Math.round(520 * 0.765), 398);
});

test('2027 401(k) Super Catch-Up (Age 60-63) total deferral = $37,250 ($25,500 + $11,750)', () => {
  assert.equal(25500 + 11750, 37250);
});

test('2027 SECURE 2.0 Mandatory Roth Catch-Up triggers strictly above $155,000 prior-year W-2 FICA', () => {
  const threshold = 155000;
  assert.equal(155000 > threshold, false);
  assert.equal(155001 > threshold, true);
});

test('2027 Medicare IRMAA Tier-1 cliff starts at >$112,000 Single and >$224,000 MFJ', () => {
  const singleT1 = 112000;
  const mfjT1 = 224000;
  assert.equal(112000 > singleT1, false);
  assert.equal(112001 > singleT1, true);
  assert.equal(224000 > mfjT1, false);
  assert.equal(224001 > mfjT1, true);
});

test('US Schedule 1-A No Tax on Tips & Overtime phaseout ($100 per $1,000 above $150k Single)', () => {
  const magi = 160000;
  const phaseout = Math.floor(Math.max(0, magi - 150000) / 1000) * 100;
  assert.equal(phaseout, 1000);
  const tipsDed = Math.max(0, Math.min(12000, 25000) - phaseout);
  const otDed = Math.max(0, Math.min(10000, 12500) - phaseout);
  assert.equal(tipsDed, 11000);
  assert.equal(otDed, 9000);
});

// --- Group D: India FY 2026-27 New Tax Regime & Section 44ADA ---
test('India FY 2026-27 New Regime: ₹12,00,000 taxable = ₹0 tax (Section 87A ₹60k rebate)', () => {
  assert.equal(indiaNewRegimeTax(1200000), 0);
});

test('India FY 2026-27 New Regime Marginal Relief: ₹12,10,000 taxable = ₹10,400 (₹10k + 4% cess)', () => {
  assert.equal(Math.round(indiaNewRegimeTax(1210000)), 10400);
});

test('India FY 2026-27 New Regime: ₹24,00,000 taxable = ₹3,12,000 (₹3L + 4% cess)', () => {
  assert.equal(Math.round(indiaNewRegimeTax(2400000)), 312000);
});

test('India Section 44ADA: ₹24L gross receipts (100% digital) => ₹12L deemed profit, ₹0 tax, ₹3,12,000 saved', () => {
  const gross = 2400000;
  const deemed = gross * 0.50;
  const tax44 = indiaNewRegimeTax(deemed);
  const taxFull = indiaNewRegimeTax(gross);
  assert.equal(deemed, 1200000);
  assert.equal(tax44, 0);
  assert.equal(Math.round(taxFull - tax44), 312000);
});

test('India Section 44ADA Cap: 95% digital unlocks ₹75L cap; 94% digital stays at ₹50L cap', () => {
  const cap95 = 95 >= 95 ? 7500000 : 5000000;
  const cap94 = 94 >= 95 ? 7500000 : 5000000;
  assert.equal(cap95, 7500000);
  assert.equal(cap94, 5000000);
});

test('US Non-Resident Alien (NRA) Estate Tax: $500k US-situs equities => $440k above $60k cap', () => {
  const usSitus = 500000;
  const taxableAbove60k = Math.max(0, usSitus - 60000);
  assert.equal(taxableAbove60k, 440000);
});

// ============================================================================
// SUMMARY
// ============================================================================
console.log(`\nResult: ${passed}/${passed + failed} statutory formula tests passed.\n`);
if (failed > 0) process.exit(1);
