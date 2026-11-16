'use client';

import React, { useState } from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { AlertTriangle } from 'lucide-react';
import {
  calculateEMI,
  calculateSIP,
  estimateIllustrativeTax,
  formatCompactINR,
  formatINR,
  generateAmortizationSchedule,
} from '@/lib/finance-math';

export default function PersonalFinanceView() {
  const [tab, setTab] = useState<'sip' | 'emi' | 'budget' | 'tax_ins'>('sip');

  // SIP & Retirement
  const [monthlySip, setMonthlySip] = useState(15000);
  const [sipReturn, setSipReturn] = useState(12);
  const [sipYears, setSipYears] = useState(20);
  const [stepUpPct, setStepUpPct] = useState(10);
  const [inflationPct, setInflationPct] = useState(6);

  // Loan EMI
  const [loanAmount, setLoanAmount] = useState(4000000);
  const [loanRate, setLoanRate] = useState(8.75);
  const [loanYears, setLoanYears] = useState(20);

  // Budget & Net Worth
  const [monthlyIncome, setMonthlyIncome] = useState(100000);
  const [needsSpend, setNeedsSpend] = useState(48000);
  const [wantsSpend, setWantsSpend] = useState(22000);
  const [totalAssets, setTotalAssets] = useState(1850000);
  const [totalLiabilities, setTotalLiabilities] = useState(420000);

  // Tax & Insurance
  const [annualIncome, setAnnualIncome] = useState(1500000);
  const [oldDeductions, setOldDeductions] = useState(250000);
  const [annualExpensesForCover, setAnnualExpensesForCover] = useState(720000);

  const sipRes = calculateSIP(monthlySip, sipReturn, sipYears, stepUpPct);
  const inflationAdjustedCorpus = sipRes.futureValue / Math.pow(1 + inflationPct / 100, sipYears);

  const emiRes = calculateEMI(loanAmount, loanRate, loanYears * 12);
  const amortization = generateAmortizationSchedule(loanAmount, loanRate, loanYears * 12).slice(0, 12);

  const monthlySavings = monthlyIncome - needsSpend - wantsSpend;
  const savingsRatePct = monthlyIncome > 0 ? (monthlySavings / monthlyIncome) * 100 : 0;
  const netWorth = totalAssets - totalLiabilities;

  const taxNew = estimateIllustrativeTax(annualIncome, 'new');
  const taxOld = estimateIllustrativeTax(annualIncome, 'old', oldDeductions);
  const recommendedTermCover = annualExpensesForCover * 15 + totalLiabilities;

  return (
    <div className="space-y-6">
      <div className="bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-3 flex items-center gap-3 text-xs text-slate-600 dark:text-slate-300">
        <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
        <span>
          <strong>Educational Estimates Only:</strong> All compounding, EMI, tax, and insurance illustrations are mathematical learning aids and do not constitute regulated investment or tax advice.
        </span>
      </div>

      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-5 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            Personal Finance &amp; Wealth Simulator
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Step-Up SIP compounding, Inflation adjustment, Loan EMI amortization, Budgeting, Net Worth, and Tax/Insurance planning.
          </p>
        </div>

        <div className="flex flex-wrap gap-1 p-1 bg-slate-100 dark:bg-slate-900 rounded-lg">
          {[
            { id: 'sip', label: 'SIP & Inflation' },
            { id: 'emi', label: 'Loan EMI & Schedule' },
            { id: 'budget', label: 'Budget & Net Worth' },
            { id: 'tax_ins', label: 'Tax & Insurance' },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id as typeof tab)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 cursor-pointer ${
                tab === t.id ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs' : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {tab === 'sip' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
            <h2 className="text-base font-semibold">Step-Up SIP &amp; Retirement Planner</h2>
            <div className="space-y-3 text-xs">
              <div>
                <div className="flex justify-between mb-1">
                  <span>Monthly SIP (₹)</span>
                  <span className="font-mono-num font-semibold">{formatINR(monthlySip)}</span>
                </div>
                <input type="range" min={1000} max={100000} step={1000} value={monthlySip} onChange={(e) => setMonthlySip(Number(e.target.value))} className="w-full accent-blue-700" />
              </div>
              <div>
                <div className="flex justify-between mb-1">
                  <span>Annual Step-Up (%)</span>
                  <span className="font-mono-num font-semibold">{stepUpPct}%</span>
                </div>
                <input type="range" min={0} max={25} step={1} value={stepUpPct} onChange={(e) => setStepUpPct(Number(e.target.value))} className="w-full accent-blue-700" />
              </div>
              <div>
                <div className="flex justify-between mb-1">
                  <span>Expected Annual Return (%)</span>
                  <span className="font-mono-num font-semibold">{sipReturn}%</span>
                </div>
                <input type="range" min={5} max={18} step={0.5} value={sipReturn} onChange={(e) => setSipReturn(Number(e.target.value))} className="w-full accent-blue-700" />
              </div>
              <div>
                <div className="flex justify-between mb-1">
                  <span>Duration (Years)</span>
                  <span className="font-mono-num font-semibold">{sipYears} yrs</span>
                </div>
                <input type="range" min={3} max={35} step={1} value={sipYears} onChange={(e) => setSipYears(Number(e.target.value))} className="w-full accent-blue-700" />
              </div>
              <div>
                <div className="flex justify-between mb-1">
                  <span>Assumed Inflation (%)</span>
                  <span className="font-mono-num font-semibold">{inflationPct}%</span>
                </div>
                <input type="range" min={3} max={9} step={0.5} value={inflationPct} onChange={(e) => setInflationPct(Number(e.target.value))} className="w-full accent-blue-700" />
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-5">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="p-3 bg-slate-50 dark:bg-slate-950 rounded-lg border border-slate-200 dark:border-slate-800">
                <p className="text-xs text-slate-500">Total Invested</p>
                <p className="text-base font-bold font-mono-num mt-1">{formatCompactINR(sipRes.totalInvested)}</p>
              </div>
              <div className="p-3 bg-slate-50 dark:bg-slate-950 rounded-lg border border-slate-200 dark:border-slate-800">
                <p className="text-xs text-slate-500">Wealth Gain</p>
                <p className="text-base font-bold font-mono-num text-emerald-700 dark:text-emerald-400 mt-1">{formatCompactINR(sipRes.wealthGain)}</p>
              </div>
              <div className="p-3 bg-slate-50 dark:bg-slate-950 rounded-lg border border-slate-200 dark:border-slate-800">
                <p className="text-xs text-slate-500">Nominal Corpus</p>
                <p className="text-base font-bold font-mono-num text-blue-700 dark:text-blue-400 mt-1">{formatCompactINR(sipRes.futureValue)}</p>
              </div>
              <div className="p-3 bg-slate-50 dark:bg-slate-950 rounded-lg border border-slate-200 dark:border-slate-800">
                <p className="text-xs text-slate-500">Today&apos;s Purchasing Power</p>
                <p className="text-base font-bold font-mono-num mt-1">{formatCompactINR(inflationAdjustedCorpus)}</p>
              </div>
            </div>

            <div className="h-60">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={sipRes.yearlySnapshots}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                  <XAxis dataKey="year" tickFormatter={(v) => `Y${v}`} tick={{ fontSize: 11 }} />
                  <YAxis tickFormatter={(v) => formatCompactINR(v)} tick={{ fontSize: 11 }} />
                  <Tooltip formatter={(v: unknown) => [formatINR(Number(v)), '']} />
                  <Area type="monotone" dataKey="value" name="Portfolio Value" stroke="#1d4ed8" fill="#dbeafe" />
                  <Area type="monotone" dataKey="invested" name="Amount Invested" stroke="#475569" fill="#e2e8f0" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {tab === 'emi' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
            <h2 className="text-base font-semibold">Home / Education Loan EMI Calculator</h2>
            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-500 mb-1">Loan Principal (₹)</label>
                <input type="number" step={100000} value={loanAmount} onChange={(e) => setLoanAmount(Math.max(10000, Number(e.target.value)))} className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 rounded-lg font-mono-num bg-slate-50 dark:bg-slate-950" />
              </div>
              <div>
                <label className="block text-slate-500 mb-1">Interest Rate (% p.a.)</label>
                <input type="number" step={0.25} value={loanRate} onChange={(e) => setLoanRate(Math.max(0, Number(e.target.value)))} className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 rounded-lg font-mono-num bg-slate-50 dark:bg-slate-950" />
              </div>
              <div>
                <label className="block text-slate-500 mb-1">Tenure (Years)</label>
                <input type="number" min={1} max={30} value={loanYears} onChange={(e) => setLoanYears(Math.max(1, Number(e.target.value)))} className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 rounded-lg font-mono-num bg-slate-50 dark:bg-slate-950" />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 pt-3 border-t border-slate-200 dark:border-slate-800">
              <div>
                <p className="text-xs text-slate-500">Monthly EMI</p>
                <p className="text-base font-bold font-mono-num text-blue-700 dark:text-blue-400">{formatINR(emiRes.emi)}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Total Interest</p>
                <p className="text-base font-bold font-mono-num text-red-700 dark:text-red-400">{formatCompactINR(emiRes.totalInterest)}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Total Payable</p>
                <p className="text-base font-bold font-mono-num">{formatCompactINR(emiRes.totalPayment)}</p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 overflow-x-auto">
            <h2 className="text-base font-semibold mb-3">First 12 Months Amortization Schedule</h2>
            <table className="w-full text-xs text-right">
              <thead className="bg-slate-50 dark:bg-slate-950 text-slate-500">
                <tr>
                  <th className="px-3 py-2 text-left">Month</th>
                  <th className="px-3 py-2">EMI</th>
                  <th className="px-3 py-2">Principal</th>
                  <th className="px-3 py-2">Interest</th>
                  <th className="px-3 py-2">Ending Balance</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800 font-mono-num">
                {amortization.map((row) => (
                  <tr key={row.month}>
                    <td className="px-3 py-2 text-left">M{row.month}</td>
                    <td className="px-3 py-2">{formatINR(row.emi)}</td>
                    <td className="px-3 py-2 text-emerald-700 dark:text-emerald-400">{formatINR(row.principalPaid)}</td>
                    <td className="px-3 py-2 text-red-700 dark:text-red-400">{formatINR(row.interestPaid)}</td>
                    <td className="px-3 py-2">{formatINR(row.endingBalance)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'budget' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
            <h2 className="text-base font-semibold">Monthly Cash-Flow &amp; 50/30/20 Budgeter</h2>
            <div className="space-y-3 text-xs">
              <div className="flex justify-between items-center">
                <span>Monthly Take-Home Income (₹)</span>
                <input type="number" value={monthlyIncome} onChange={(e) => setMonthlyIncome(Number(e.target.value))} className="w-32 px-2.5 py-1.5 border border-slate-200 dark:border-slate-700 rounded-lg font-mono-num text-right bg-slate-50 dark:bg-slate-950" />
              </div>
              <div className="flex justify-between items-center">
                <span>Essential Needs (Rent, Groceries, EMIs)</span>
                <input type="number" value={needsSpend} onChange={(e) => setNeedsSpend(Number(e.target.value))} className="w-32 px-2.5 py-1.5 border border-slate-200 dark:border-slate-700 rounded-lg font-mono-num text-right bg-slate-50 dark:bg-slate-950" />
              </div>
              <div className="flex justify-between items-center">
                <span>Lifestyle Wants</span>
                <input type="number" value={wantsSpend} onChange={(e) => setWantsSpend(Number(e.target.value))} className="w-32 px-2.5 py-1.5 border border-slate-200 dark:border-slate-700 rounded-lg font-mono-num text-right bg-slate-50 dark:bg-slate-950" />
              </div>
            </div>
            <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex justify-between items-center">
              <span className="text-sm font-semibold">Monthly Investable Surplus</span>
              <span className={`text-lg font-bold font-mono-num ${monthlySavings >= 0 ? 'text-emerald-700 dark:text-emerald-400' : 'text-red-700 dark:text-red-400'}`}>
                {formatINR(monthlySavings)} ({savingsRatePct.toFixed(1)}%)
              </span>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
            <h2 className="text-base font-semibold">Personal Net Worth Tracker</h2>
            <div className="space-y-3 text-xs">
              <div className="flex justify-between items-center">
                <span>Total Assets (Savings, Investments, Property)</span>
                <input type="number" value={totalAssets} onChange={(e) => setTotalAssets(Number(e.target.value))} className="w-36 px-2.5 py-1.5 border border-slate-200 dark:border-slate-700 rounded-lg font-mono-num text-right bg-slate-50 dark:bg-slate-950" />
              </div>
              <div className="flex justify-between items-center">
                <span>Total Liabilities (Loans, Credit Cards)</span>
                <input type="number" value={totalLiabilities} onChange={(e) => setTotalLiabilities(Number(e.target.value))} className="w-36 px-2.5 py-1.5 border border-slate-200 dark:border-slate-700 rounded-lg font-mono-num text-right bg-slate-50 dark:bg-slate-950" />
              </div>
            </div>
            <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex justify-between items-center">
              <span className="text-sm font-semibold">Net Worth (Assets - Liabilities)</span>
              <span className="text-lg font-bold font-mono-num text-blue-700 dark:text-blue-400">{formatINR(netWorth)}</span>
            </div>
          </div>
        </div>
      )}

      {tab === 'tax_ins' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
            <h2 className="text-base font-semibold">Illustrative Income Tax Regime Comparator</h2>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <label className="block text-slate-500 mb-1">Annual Gross Salary (₹)</label>
                <input type="number" step={50000} value={annualIncome} onChange={(e) => setAnnualIncome(Number(e.target.value))} className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 rounded-lg font-mono-num bg-slate-50 dark:bg-slate-950" />
              </div>
              <div>
                <label className="block text-slate-500 mb-1">Old Regime Deductions (80C/HRA)</label>
                <input type="number" step={25000} value={oldDeductions} onChange={(e) => setOldDeductions(Number(e.target.value))} className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 rounded-lg font-mono-num bg-slate-50 dark:bg-slate-950" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3 pt-2">
              <div className="p-3 bg-slate-50 dark:bg-slate-950 rounded-lg border border-slate-200 dark:border-slate-800">
                <p className="text-xs text-slate-500">Illustrative New Regime Tax</p>
                <p className="text-base font-bold font-mono-num text-blue-700 dark:text-blue-400">{formatINR(taxNew.totalTax)}</p>
                <p className="text-[11px] text-slate-500">Effective: {taxNew.effectiveRatePct.toFixed(1)}%</p>
              </div>
              <div className="p-3 bg-slate-50 dark:bg-slate-950 rounded-lg border border-slate-200 dark:border-slate-800">
                <p className="text-xs text-slate-500">Illustrative Old Regime Tax</p>
                <p className="text-base font-bold font-mono-num">{formatINR(taxOld.totalTax)}</p>
                <p className="text-[11px] text-slate-500">Effective: {taxOld.effectiveRatePct.toFixed(1)}%</p>
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
            <h2 className="text-base font-semibold">Term Life Insurance Need Estimator</h2>
            <div className="text-xs">
              <label className="block text-slate-500 mb-1">Annual Household Living Expenses (₹)</label>
              <input type="number" step={50000} value={annualExpensesForCover} onChange={(e) => setAnnualExpensesForCover(Number(e.target.value))} className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 rounded-lg font-mono-num bg-slate-50 dark:bg-slate-950" />
            </div>
            <div className="p-4 bg-slate-50 dark:bg-slate-950 rounded-lg border border-slate-200 dark:border-slate-800">
              <p className="text-xs text-slate-500">Suggested Pure Term Cover (15× Annual Expense + Liabilities)</p>
              <p className="text-lg font-bold font-mono-num text-emerald-700 dark:text-emerald-400 mt-1">
                {formatCompactINR(recommendedTermCover)}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
