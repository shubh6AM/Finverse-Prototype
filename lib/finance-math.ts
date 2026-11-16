export function formatINR(value: number, decimals = 0): string {
  if (!Number.isFinite(value)) return '₹0';
  const sign = value < 0 ? '-' : '';
  const abs = Math.abs(value);
  return `${sign}₹${abs.toLocaleString('en-IN', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })}`;
}

export function formatCompactINR(value: number): string {
  if (!Number.isFinite(value)) return '₹0';
  const sign = value < 0 ? '-' : '';
  const abs = Math.abs(value);
  if (abs >= 1e7) return `${sign}₹${(abs / 1e7).toFixed(2)} Cr`;
  if (abs >= 1e5) return `${sign}₹${(abs / 1e5).toFixed(2)} L`;
  if (abs >= 1e3) return `${sign}₹${(abs / 1e3).toFixed(1)}K`;
  return `${sign}₹${abs.toFixed(0)}`;
}

export function formatPercent(value: number, decimals = 2): string {
  if (!Number.isFinite(value)) return '0.00%';
  return `${value.toFixed(decimals)}%`;
}

export function calculateNPV(ratePercent: number, initialOutflow: number, cashFlows: number[]): number {
  const r = ratePercent / 100;
  if (r <= -1) return NaN;
  const pv = cashFlows.reduce((acc, cf, idx) => acc + cf / Math.pow(1 + r, idx + 1), 0);
  return pv - initialOutflow;
}

export function calculateIRR(initialOutflow: number, cashFlows: number[]): number | null {
  const flows = [-Math.abs(initialOutflow), ...cashFlows];
  let low = -0.95;
  let high = 5.0;

  const npvAt = (rate: number) =>
    flows.reduce((sum, cf, t) => sum + cf / Math.pow(1 + rate, t), 0);

  let fLow = npvAt(low);
  let fHigh = npvAt(high);
  if (fLow * fHigh > 0) return null;

  for (let i = 0; i < 80; i++) {
    const mid = (low + high) / 2;
    const fMid = npvAt(mid);
    if (Math.abs(fMid) < 1e-6) return mid * 100;
    if (fLow * fMid < 0) {
      high = mid;
      fHigh = fMid;
    } else {
      low = mid;
      fLow = fMid;
    }
  }
  return ((low + high) / 2) * 100;
}

export interface DCFProjectionRow {
  year: number;
  revenue: number;
  ebitda: number;
  ebit: number;
  nopat: number;
  capex: number;
  nwcChange: number;
  fcff: number;
  discountFactor: number;
  pvFcff: number;
}

export interface DCFResult {
  rows: DCFProjectionRow[];
  sumPvFcff: number;
  terminalValue: number;
  pvTerminalValue: number;
  enterpriseValue: number;
  equityValue: number;
  impliedSharePrice: number;
}

export function calculateDCFModel(params: {
  baseRevenue: number;
  revenueGrowthPct: number;
  ebitdaMarginPct: number;
  daPctOfRev: number;
  taxRatePct: number;
  capexPctOfRev: number;
  nwcPctOfRev: number;
  waccPct: number;
  terminalGrowthPct: number;
  netDebt: number;
  sharesOutstanding: number;
}): DCFResult {
  const {
    baseRevenue,
    revenueGrowthPct,
    ebitdaMarginPct,
    daPctOfRev,
    taxRatePct,
    capexPctOfRev,
    nwcPctOfRev,
    waccPct,
    terminalGrowthPct,
    netDebt,
    sharesOutstanding,
  } = params;

  const wacc = Math.max(0.01, waccPct / 100);
  const gTerm = Math.min(wacc - 0.005, terminalGrowthPct / 100);
  const rows: DCFProjectionRow[] = [];
  let prevRevenue = baseRevenue;

  for (let yr = 1; yr <= 5; yr++) {
    const revenue = prevRevenue * (1 + revenueGrowthPct / 100);
    const ebitda = revenue * (ebitdaMarginPct / 100);
    const da = revenue * (daPctOfRev / 100);
    const ebit = ebitda - da;
    const nopat = ebit * (1 - taxRatePct / 100);
    const capex = revenue * (capexPctOfRev / 100);
    const nwcChange = (revenue - prevRevenue) * (nwcPctOfRev / 100);
    const fcff = nopat + da - capex - nwcChange;
    const discountFactor = 1 / Math.pow(1 + wacc, yr);
    const pvFcff = fcff * discountFactor;

    rows.push({
      year: yr,
      revenue,
      ebitda,
      ebit,
      nopat,
      capex,
      nwcChange,
      fcff,
      discountFactor,
      pvFcff,
    });
    prevRevenue = revenue;
  }

  const sumPvFcff = rows.reduce((s, r) => s + r.pvFcff, 0);
  const year5Fcff = rows[rows.length - 1]?.fcff ?? 0;
  const terminalValue = (year5Fcff * (1 + gTerm)) / Math.max(0.005, wacc - gTerm);
  const pvTerminalValue = terminalValue / Math.pow(1 + wacc, 5);
  const enterpriseValue = sumPvFcff + pvTerminalValue;
  const equityValue = enterpriseValue - netDebt;
  const impliedSharePrice = sharesOutstanding > 0 ? equityValue / sharesOutstanding : 0;

  return {
    rows,
    sumPvFcff,
    terminalValue,
    pvTerminalValue,
    enterpriseValue,
    equityValue,
    impliedSharePrice,
  };
}

export function calculateEMI(principal: number, annualRatePct: number, tenureMonths: number) {
  if (principal <= 0 || tenureMonths <= 0) {
    return { emi: 0, totalPayment: 0, totalInterest: 0 };
  }
  const r = annualRatePct / 12 / 100;
  if (r === 0) {
    const emi = principal / tenureMonths;
    return { emi, totalPayment: principal, totalInterest: 0 };
  }
  const factor = Math.pow(1 + r, tenureMonths);
  const emi = (principal * r * factor) / (factor - 1);
  const totalPayment = emi * tenureMonths;
  return {
    emi,
    totalPayment,
    totalInterest: totalPayment - principal,
  };
}

export function generateAmortizationSchedule(principal: number, annualRatePct: number, tenureMonths: number) {
  const { emi } = calculateEMI(principal, annualRatePct, tenureMonths);
  const r = annualRatePct / 12 / 100;
  let balance = principal;
  const schedule: {
    month: number;
    emi: number;
    principalPaid: number;
    interestPaid: number;
    endingBalance: number;
  }[] = [];

  const cappedMonths = Math.min(tenureMonths, 360);
  for (let m = 1; m <= cappedMonths; m++) {
    const interestPaid = balance * r;
    const principalPaid = Math.min(balance, emi - interestPaid);
    balance = Math.max(0, balance - principalPaid);
    schedule.push({
      month: m,
      emi,
      principalPaid,
      interestPaid,
      endingBalance: balance,
    });
    if (balance <= 0.01) break;
  }
  return schedule;
}

export function calculateSIP(monthlyInvestment: number, annualReturnPct: number, years: number, stepUpPct = 0) {
  const months = Math.max(1, Math.round(years * 12));
  const r = annualReturnPct / 12 / 100;
  let totalInvested = 0;
  let corpus = 0;
  let currentMonthly = monthlyInvestment;
  const yearlySnapshots: { year: number; invested: number; value: number }[] = [];

  for (let m = 1; m <= months; m++) {
    if (m > 1 && (m - 1) % 12 === 0 && stepUpPct > 0) {
      currentMonthly *= 1 + stepUpPct / 100;
    }
    totalInvested += currentMonthly;
    corpus = (corpus + currentMonthly) * (1 + r);
    if (m % 12 === 0 || m === months) {
      yearlySnapshots.push({
        year: Math.ceil(m / 12),
        invested: Math.round(totalInvested),
        value: Math.round(corpus),
      });
    }
  }

  return {
    totalInvested,
    futureValue: corpus,
    wealthGain: corpus - totalInvested,
    yearlySnapshots,
  };
}

export function calculateCompoundInterest(
  principal: number,
  annualRatePct: number,
  years: number,
  compoundingPerYear = 4
) {
  const r = annualRatePct / 100;
  const amount = principal * Math.pow(1 + r / compoundingPerYear, compoundingPerYear * years);
  return {
    futureValue: amount,
    interestEarned: amount - principal,
  };
}

export function calculateWACC(params: {
  equityValue: number;
  debtValue: number;
  costOfEquityPct: number;
  costOfDebtPct: number;
  taxRatePct: number;
}) {
  const total = params.equityValue + params.debtValue;
  if (total <= 0) return 0;
  const we = params.equityValue / total;
  const wd = params.debtValue / total;
  return we * params.costOfEquityPct + wd * params.costOfDebtPct * (1 - params.taxRatePct / 100);
}

export function calculateBondPrice(faceValue: number, couponRatePct: number, ytmPct: number, years: number) {
  const c = faceValue * (couponRatePct / 100);
  const y = ytmPct / 100;
  let pvCoupons = 0;
  for (let t = 1; t <= years; t++) {
    pvCoupons += c / Math.pow(1 + y, t);
  }
  const pvFace = faceValue / Math.pow(1 + y, years);
  return pvCoupons + pvFace;
}

export function estimateIllustrativeTax(annualIncome: number, regime: 'new' | 'old', deductions = 0) {
  // Illustrative educational slab model (FY 2025-26 educational reference only)
  const stdDeduction = regime === 'new' ? 75000 : 50000;
  const taxable = Math.max(0, annualIncome - stdDeduction - (regime === 'old' ? deductions : 0));
  let tax = 0;

  if (regime === 'new') {
    const slabs = [
      { limit: 400000, rate: 0 },
      { limit: 800000, rate: 0.05 },
      { limit: 1200000, rate: 0.1 },
      { limit: 1600000, rate: 0.15 },
      { limit: 2000000, rate: 0.2 },
      { limit: 2400000, rate: 0.25 },
      { limit: Infinity, rate: 0.3 },
    ];
    let prev = 0;
    for (const slab of slabs) {
      if (taxable > prev) {
        tax += (Math.min(taxable, slab.limit) - prev) * slab.rate;
        prev = slab.limit;
      }
    }
    if (taxable <= 1200000) tax = 0;
  } else {
    const slabs = [
      { limit: 250000, rate: 0 },
      { limit: 500000, rate: 0.05 },
      { limit: 1000000, rate: 0.2 },
      { limit: Infinity, rate: 0.3 },
    ];
    let prev = 0;
    for (const slab of slabs) {
      if (taxable > prev) {
        tax += (Math.min(taxable, slab.limit) - prev) * slab.rate;
        prev = slab.limit;
      }
    }
    if (taxable <= 500000) tax = 0;
  }

  const cess = tax * 0.04;
  return {
    taxableIncome: taxable,
    baseTax: Math.round(tax),
    cess: Math.round(cess),
    totalTax: Math.round(tax + cess),
    effectiveRatePct: annualIncome > 0 ? ((tax + cess) / annualIncome) * 100 : 0,
  };
}

export function getLevelTitleFromXP(xp: number): string {
  if (xp >= 5000) return 'Finance Master';
  if (xp >= 3500) return 'Corporate Finance Expert';
  if (xp >= 2200) return 'Valuation Specialist';
  if (xp >= 1200) return 'Investment Strategist';
  if (xp >= 600) return 'Finance Analyst';
  if (xp >= 250) return 'Accounting Apprentice';
  return 'Finance Explorer';
}
