/* Pure, framework-free finance helpers used by the calculators. All money values in INR. */

/** Monthly EMI for principal P, annual rate (%), tenure in months */
export function emi(P, annualRate, months) {
  if (!P || !months) return 0;
  const r = annualRate / 12 / 100;
  if (!r) return P / months;
  const f = (1 + r) ** months;
  return (P * r * f) / (f - 1);
}

/** Loan amount a given EMI can service */
export function principalFromEmi(E, annualRate, months) {
  if (!E || !months) return 0;
  const r = annualRate / 12 / 100;
  if (!r) return E * months;
  const f = (1 + r) ** months;
  return (E * (f - 1)) / (r * f);
}

/** Month-by-month schedule. Returns { rows, years, emi, totalInterest } */
export function schedule(P, annualRate, months, startDate = new Date()) {
  const r = annualRate / 12 / 100;
  const E = emi(P, annualRate, months);
  const rows = [];
  let bal = P;
  const d = new Date(startDate.getFullYear(), startDate.getMonth(), 1);
  for (let m = 1; m <= months && bal > 0.005; m += 1) {
    const interest = bal * r;
    const principal = Math.min(E - interest, bal);
    bal = Math.max(0, bal - principal);
    rows.push({ m, date: new Date(d.getFullYear(), d.getMonth() + m - 1, 1), emi: principal + interest, principal, interest, balance: bal });
  }
  const years = [];
  for (const row of rows) {
    const y = row.date.getFullYear();
    let g = years[years.length - 1];
    if (!g || g.year !== y) {
      g = { year: y, principal: 0, interest: 0, paid: 0, balance: 0 };
      years.push(g);
    }
    g.principal += row.principal;
    g.interest += row.interest;
    g.paid += row.emi;
    g.balance = row.balance;
  }
  return { rows, years, emi: E, totalInterest: rows.reduce((s, x) => s + x.interest, 0) };
}

/**
 * Home-loan eligibility using FOIR (fixed obligations to income ratio).
 * Lenders typically allow 40–60% of net monthly income for all EMIs combined.
 */
export function eligibility({ income, existingEmi = 0, rate, tenureYears, age, retirementAge = 60, foir = 50 }) {
  const maxTenure = Math.max(0, Math.min(tenureYears, 30, retirementAge - age));
  const months = maxTenure * 12;
  const capacity = Math.max(0, (income * foir) / 100 - existingEmi);
  const loan = principalFromEmi(capacity, rate, months);
  // RBI loan-to-value caps for housing loans
  const ltv = loan <= 3000000 ? 0.9 : loan <= 7500000 ? 0.8 : 0.75;
  return { months, tenureYears: maxTenure, emi: capacity, loan, propertyValue: loan / ltv, ltv };
}

/** Haryana stamp duty (% of the higher of circle-rate value and consideration) */
export const HARYANA_STAMP_DUTY = {
  urban: { male: 7, female: 5, joint: 6 },
  rural: { male: 5, female: 3, joint: 4 },
};

/** Haryana registration fee slabs (fixed amount by transaction value, capped at ₹50,000) */
export const HARYANA_REGISTRATION_SLABS = [
  [50000, 100],
  [500000, 1000],
  [1000000, 5000],
  [2000000, 10000],
  [2500000, 12500],
  [4000000, 20000],
  [5000000, 25000],
  [6000000, 30000],
  [7000000, 35000],
  [8000000, 40000],
  [9000000, 45000],
  [Infinity, 50000],
];

export function registrationFee(value) {
  if (value === 2500000) return 15000;
  return HARYANA_REGISTRATION_SLABS.find(([upto]) => value <= upto)?.[1] || 0;
}

export function stampDuty({ value, area = 'urban', buyer = 'male' }) {
  const rate = HARYANA_STAMP_DUTY[area]?.[buyer] ?? 0;
  const duty = (value * rate) / 100;
  const reg = registrationFee(value);
  return { rate, duty, reg, total: duty + reg };
}

/** Area units expressed in square feet */
export const AREA_UNITS = [
  { key: 'sqft', label: 'Square Feet (sq.ft.)', f: 1 },
  { key: 'sqyd', label: 'Square Yards / Gaj (sq.yd.)', f: 9 },
  { key: 'sqm', label: 'Square Metres (sq.m.)', f: 10.7639104 },
  { key: 'sqin', label: 'Square Inches', f: 1 / 144 },
  { key: 'acre', label: 'Acres', f: 43560 },
  { key: 'hectare', label: 'Hectares', f: 107639.104 },
  { key: 'bigha-hr', label: 'Bigha (Haryana, pucca)', f: 27225 },
  { key: 'kanal', label: 'Kanal', f: 5445 },
  { key: 'marla', label: 'Marla', f: 272.25 },
  { key: 'cent', label: 'Cents', f: 435.6 },
  { key: 'rood', label: 'Roods', f: 10890 },
  { key: 'sqrod', label: 'Square Rods', f: 272.25 },
  { key: 'sqchain', label: 'Square Chains', f: 4356 },
  { key: 'sqmile', label: 'Square Miles', f: 27878400 },
];

export function convertArea(value, from, to) {
  const a = AREA_UNITS.find((u) => u.key === from);
  const b = AREA_UNITS.find((u) => u.key === to);
  if (!a || !b) return 0;
  return (value * a.f) / b.f;
}

/** Balance transfer: what you save by moving the outstanding loan to a lower rate */
export function balanceTransfer({ outstanding, currentRate, newRate, months, fees = 0 }) {
  const oldEmi = emi(outstanding, currentRate, months);
  const newEmi = emi(outstanding, newRate, months);
  const oldInterest = oldEmi * months - outstanding;
  const newInterest = newEmi * months - outstanding;
  return { oldEmi, newEmi, oldInterest, newInterest, gross: oldInterest - newInterest, net: oldInterest - newInterest - fees, monthly: oldEmi - newEmi };
}

/** ₹ 12,34,567 */
export const inr = (n) => `₹${Math.round(n || 0).toLocaleString('en-IN')}`;
/** ₹1.25 Cr / ₹85.4 L */
export const inrShort = (n) => {
  const v = Math.round(n || 0);
  if (v >= 1e7) return `₹${(v / 1e7).toFixed(2).replace(/\.?0+$/, '')} Cr`;
  if (v >= 1e5) return `₹${(v / 1e5).toFixed(2).replace(/\.?0+$/, '')} L`;
  return inr(v);
};
