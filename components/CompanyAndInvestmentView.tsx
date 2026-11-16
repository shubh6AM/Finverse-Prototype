'use client';

import React, { useState } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { CheckCircle2, FileText } from 'lucide-react';
import { COMPANY_ANALYSIS_DATASET } from '@/lib/simulations-data';
import { calculateBondPrice, formatINR } from '@/lib/finance-math';
import { useFinverse } from './FinverseProvider';

interface Props {
  viewMode: 'company-analysis' | 'investment-lab' | 'investment-banking';
}

export default function CompanyAndInvestmentView({ viewMode }: Props) {
  const { awardXP, saveSimulationSnapshot, showToast } = useFinverse();

  // Company Analysis states
  const [selectedCompanyId, setSelectedCompanyId] = useState(COMPANY_ANALYSIS_DATASET[0].id);
  const [thesisDraft, setThesisDraft] = useState('');
  const [showAnnualAnswer, setShowAnnualAnswer] = useState(false);

  // Investment Lab states
  const [equityAllocPct, setEquityAllocPct] = useState(70);
  const [bondYtmPct, setBondYtmPct] = useState(7.5);
  const [bondYears, setBondYears] = useState(10);

  // IB M&A & LBO states
  const [acquirerNi, setAcquirerNi] = useState(500);
  const [acquirerShares, setAcquirerShares] = useState(10);
  const [targetEbitda, setTargetEbitda] = useState(220);
  const [offerMultiple, setOfferMultiple] = useState(10);
  const [targetDebt, setTargetDebt] = useState(180);
  const [targetCash, setTargetCash] = useState(60);
  const [targetNi, setTargetNi] = useState(125);
  const [debtPctOfDeal, setDebtPctOfDeal] = useState(60);
  const [stockPctOfDeal, setStockPctOfDeal] = useState(20);
  const [debtInterestPct, setDebtInterestPct] = useState(8.5);
  const [synergiesPreTax, setSynergiesPreTax] = useState(45);
  const [acquirerSharePrice, setAcquirerSharePrice] = useState(1200);
  const [memoSaved, setMemoSaved] = useState(false);

  // LBO Quick Calculator
  const [lboEntryEv, setLboEntryEv] = useState(1500);
  const [lboDebtPct, setLboDebtPct] = useState(65);
  const [lboExitEv, setLboExitEv] = useState(2400);
  const [lboDebtPaidDown, setLboDebtPaidDown] = useState(550);

  if (viewMode === 'company-analysis') {
    const comp = COMPANY_ANALYSIS_DATASET.find((c) => c.id === selectedCompanyId) || COMPANY_ANALYSIS_DATASET[0];
    const latest = comp.yearlyData[comp.yearlyData.length - 1];
    const roe = ((latest.pat / latest.equity) * 100).toFixed(1);
    const roce = ((latest.ebit / (latest.equity + latest.debt)) * 100).toFixed(1);
    const roa = ((latest.pat / latest.assets) * 100).toFixed(1);
    const de = (latest.debt / latest.equity).toFixed(2);
    const eps = (latest.pat / comp.sharesCr).toFixed(1);
    const pe = (comp.sharePrice / (latest.pat / comp.sharesCr)).toFixed(1);
    const pb = (comp.marketCapCr / latest.equity).toFixed(1);
    const ev = comp.marketCapCr + latest.debt - latest.cash;
    const evEbitda = (ev / latest.ebitda).toFixed(1);
    const fcf = latest.ocf - latest.capex;

    return (
      <div className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-5 border-b border-slate-200 dark:border-slate-800">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
              Company Analysis Lab
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
              Analyze 4-year financial statements, valuation multiples, cash flows, peer benchmarks, and write investment theses.
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {COMPANY_ANALYSIS_DATASET.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => {
                  setSelectedCompanyId(c.id);
                  setShowAnnualAnswer(false);
                }}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg border cursor-pointer ${
                  selectedCompanyId === c.id
                    ? 'bg-blue-700 text-white border-blue-700'
                    : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800'
                }`}
              >
                {c.ticker}
              </button>
            ))}
          </div>
        </div>

        {/* Company Overview */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 space-y-2">
            <p className="text-xs text-slate-500">{comp.sector} · Simulated Educational Dataset</p>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">{comp.name}</h2>
            <p className="text-sm text-slate-600 dark:text-slate-300">{comp.overview}</p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              <strong>Business Model:</strong> {comp.businessModel}
            </p>
          </div>
          <div className="lg:col-span-4 space-y-2 border-t lg:border-t-0 lg:border-l border-slate-200 dark:border-slate-800 pt-4 lg:pt-0 lg:pl-6 text-xs">
            <p className="font-semibold text-slate-900 dark:text-white">Revenue Mix</p>
            {comp.revenueSegments.map((s) => (
              <div key={s.name} className="space-y-1">
                <div className="flex justify-between">
                  <span>{s.name}</span>
                  <span className="font-mono-num">{s.sharePct}%</span>
                </div>
                <div className="h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                  <div className="h-full bg-blue-700 rounded-full" style={{ width: `${s.sharePct}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Valuation & Ratio Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          {[
            { label: 'ROE / ROCE / ROA', val: `${roe}% / ${roce}% / ${roa}%` },
            { label: 'Debt / Equity', val: `${de}x` },
            { label: 'EPS / P/E Ratio', val: `₹${eps} / ${pe}x` },
            { label: 'P/B & EV/EBITDA', val: `${pb}x / ${evEbitda}x` },
            { label: 'FY25 Free Cash Flow', val: `₹${fcf} Cr` },
          ].map((m) => (
            <div key={m.label} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4">
              <p className="text-xs text-slate-500">{m.label}</p>
              <p className="text-base font-bold font-mono-num text-slate-900 dark:text-white mt-1">{m.val}</p>
            </div>
          ))}
        </div>

        {/* 5-Step DuPont ROE Decomposition & Peer Valuation Range */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                DuPont ROE Decomposition Drivers ({latest.year})
              </h3>
              <span className="text-xs font-mono-num font-bold text-blue-700 dark:text-blue-400">
                ROE = {roe}%
              </span>
            </div>
            <div className="grid grid-cols-3 gap-3 text-xs">
              <div className="p-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg">
                <p className="text-slate-500">Net Profit Margin</p>
                <p className="font-mono-num font-bold text-sm mt-1">
                  {((latest.pat / latest.revenue) * 100).toFixed(1)}%
                </p>
                <p className="text-[11px] text-slate-400 mt-0.5">PAT / Revenue</p>
              </div>
              <div className="p-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg">
                <p className="text-slate-500">Asset Turnover</p>
                <p className="font-mono-num font-bold text-sm mt-1">
                  {(latest.revenue / latest.assets).toFixed(2)}x
                </p>
                <p className="text-[11px] text-slate-400 mt-0.5">Revenue / Assets</p>
              </div>
              <div className="p-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg">
                <p className="text-slate-500">Equity Multiplier</p>
                <p className="font-mono-num font-bold text-sm mt-1">
                  {(latest.assets / latest.equity).toFixed(2)}x
                </p>
                <p className="text-[11px] text-slate-400 mt-0.5">Assets / Equity</p>
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-3">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
              Institutional Valuation Benchmarks vs Sector Peers
            </h3>
            <div className="space-y-2.5 text-xs">
              {[
                { label: 'P/E Multiple', actual: Number(pe), sectorPeer: 22.0, unit: 'x' },
                { label: 'EV / EBITDA', actual: Number(evEbitda), sectorPeer: 14.5, unit: 'x' },
                { label: 'CFO / EBITDA Conversion', actual: Number(((latest.ocf / latest.ebitda) * 100).toFixed(1)), sectorPeer: 75.0, unit: '%' },
              ].map((b) => (
                <div key={b.label} className="space-y-1">
                  <div className="flex justify-between font-mono-num">
                    <span className="font-sans text-slate-600 dark:text-slate-300">{b.label}</span>
                    <span>
                      {b.actual}{b.unit} <span className="text-slate-400">(Sector: {b.sectorPeer}{b.unit})</span>
                    </span>
                  </div>
                  <div className="h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full ${b.actual <= b.sectorPeer || b.unit === '%' ? 'bg-emerald-600' : 'bg-amber-600'}`}
                      style={{ width: `${Math.min(100, (b.actual / Math.max(b.sectorPeer * 1.5, 1)) * 100)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* 4-Year Trend Chart + Statements Table */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
            <h3 className="text-sm font-semibold mb-3">4-Year Revenue, EBITDA &amp; PAT (₹ Cr)</h3>
            <div className="h-60">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={comp.yearlyData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                  <XAxis dataKey="year" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Bar dataKey="revenue" name="Revenue" fill="#1d4ed8" radius={[3, 3, 0, 0]} />
                  <Bar dataKey="ebitda" name="EBITDA" fill="#059669" radius={[3, 3, 0, 0]} />
                  <Bar dataKey="pat" name="PAT" fill="#d97706" radius={[3, 3, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 overflow-x-auto">
            <h3 className="text-sm font-semibold mb-3">Financial Statement Summary (₹ Crores)</h3>
            <table className="w-full text-xs text-right">
              <thead className="bg-slate-50 dark:bg-slate-950 text-slate-500">
                <tr>
                  <th className="px-2.5 py-2 text-left">Metric</th>
                  {comp.yearlyData.map((y) => (
                    <th key={y.year} className="px-2.5 py-2">{y.year}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800 font-mono-num">
                {[
                  { k: 'revenue', label: 'Revenue' },
                  { k: 'ebitda', label: 'EBITDA' },
                  { k: 'pat', label: 'PAT (Net Profit)' },
                  { k: 'assets', label: 'Total Assets' },
                  { k: 'debt', label: 'Total Debt' },
                  { k: 'equity', label: 'Shareholders Equity' },
                  { k: 'ocf', label: 'Operating Cash Flow' },
                ].map((row) => (
                  <tr key={row.k}>
                    <td className="px-2.5 py-2 text-left font-sans font-medium">{row.label}</td>
                    {comp.yearlyData.map((y) => (
                      <td key={y.year} className="px-2.5 py-2">
                        {y[row.k as keyof typeof y]}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Annual Report Reading & Investment Thesis */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-3">
            <h3 className="text-sm font-semibold flex items-center gap-2">
              <FileText className="w-4 h-4 text-blue-700" />
              Annual Report Reading Exercise
            </h3>
            <p className="text-xs italic text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-950 p-3 rounded-lg border border-slate-200 dark:border-slate-800">
              {comp.annualReportExcerpt}
            </p>
            <p className="text-xs font-medium text-slate-900 dark:text-white">{comp.readingQuestion}</p>
            <button
              type="button"
              onClick={() => setShowAnnualAnswer((v) => !v)}
              className="text-xs font-semibold text-blue-700 dark:text-blue-400 hover:underline cursor-pointer"
            >
              {showAnnualAnswer ? 'Hide Analyst Answer Guide' : 'Check Analyst Answer Guide'}
            </button>
            {showAnnualAnswer && (
              <p className="text-xs text-emerald-800 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/30 p-3 rounded-lg">
                {comp.readingAnswerGuide}
              </p>
            )}
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-3">
            <h3 className="text-sm font-semibold">Write Your Investment Thesis</h3>
            <textarea
              rows={4}
              value={thesisDraft}
              onChange={(e) => setThesisDraft(e.target.value)}
              placeholder={`Summarize moat, capital efficiency (ROCE ${roce}%), valuation (${pe}x P/E), and key risks for ${comp.name}...`}
              className="w-full p-3 text-xs border border-slate-200 dark:border-slate-700 rounded-lg bg-slate-50 dark:bg-slate-950"
            />
            <button
              type="button"
              onClick={() => {
                if (thesisDraft.trim().length < 15) {
                  showToast('Write at least a brief 2-line investment thesis first');
                  return;
                }
                awardXP(30);
                showToast('Investment thesis logged (+30 XP)');
              }}
              className="px-4 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg cursor-pointer"
            >
              Save Investment Thesis (+30 XP)
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (viewMode === 'investment-lab') {
    const debtAllocPct = 100 - equityAllocPct;
    const expectedReturn = (equityAllocPct / 100) * 13.5 + (debtAllocPct / 100) * 7.1;
    const portfolioRisk = Math.sqrt(
      Math.pow((equityAllocPct / 100) * 18, 2) +
        Math.pow((debtAllocPct / 100) * 5, 2) +
        2 * (equityAllocPct / 100) * (debtAllocPct / 100) * 18 * 5 * 0.15
    );
    const sharpe = (expectedReturn - 6.5) / Math.max(0.1, portfolioRisk);
    const bondPrice = calculateBondPrice(1000, 7.5, bondYtmPct, bondYears);

    return (
      <div className="space-y-6">
        <div className="pb-5 border-b border-slate-200 dark:border-slate-800">
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            Investment Lab: Risk-Return &amp; Fixed Income Analytics
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Model Equity vs Debt asset allocation, Sharpe Ratio optimization, and Bond Yield-to-Maturity pricing.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
            <h2 className="text-base font-semibold">Portfolio Diversification &amp; Sharpe Optimizer</h2>
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span>Equity Weight ({equityAllocPct}%) / Debt Weight ({debtAllocPct}%)</span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                step={5}
                value={equityAllocPct}
                onChange={(e) => setEquityAllocPct(Number(e.target.value))}
                className="w-full accent-blue-700"
              />
            </div>
            <div className="grid grid-cols-3 gap-3 pt-2">
              <div className="p-3 bg-slate-50 dark:bg-slate-950 rounded-lg border border-slate-200 dark:border-slate-800">
                <p className="text-xs text-slate-500">Exp. Return</p>
                <p className="text-base font-bold font-mono-num text-emerald-700 dark:text-emerald-400">
                  {expectedReturn.toFixed(2)}%
                </p>
              </div>
              <div className="p-3 bg-slate-50 dark:bg-slate-950 rounded-lg border border-slate-200 dark:border-slate-800">
                <p className="text-xs text-slate-500">Volatility (SD)</p>
                <p className="text-base font-bold font-mono-num">{portfolioRisk.toFixed(2)}%</p>
              </div>
              <div className="p-3 bg-slate-50 dark:bg-slate-950 rounded-lg border border-slate-200 dark:border-slate-800">
                <p className="text-xs text-slate-500">Sharpe Ratio</p>
                <p className="text-base font-bold font-mono-num text-blue-700 dark:text-blue-400">
                  {sharpe.toFixed(2)}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
            <h2 className="text-base font-semibold">Bond Valuation Simulator (Face Value ₹1,000, Coupon 7.5%)</h2>
            <div className="grid grid-cols-2 gap-4 text-xs">
              <div>
                <div className="flex justify-between mb-1">
                  <span>Market Yield (YTM)</span>
                  <span className="font-mono-num font-semibold">{bondYtmPct.toFixed(1)}%</span>
                </div>
                <input
                  type="range"
                  min={4}
                  max={12}
                  step={0.5}
                  value={bondYtmPct}
                  onChange={(e) => setBondYtmPct(Number(e.target.value))}
                  className="w-full accent-blue-700"
                />
              </div>
              <div>
                <div className="flex justify-between mb-1">
                  <span>Maturity (Years)</span>
                  <span className="font-mono-num font-semibold">{bondYears}y</span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={25}
                  step={1}
                  value={bondYears}
                  onChange={(e) => setBondYears(Number(e.target.value))}
                  className="w-full accent-blue-700"
                />
              </div>
            </div>
            <div className="p-4 bg-slate-50 dark:bg-slate-950 rounded-lg border border-slate-200 dark:border-slate-800 flex justify-between items-center">
              <span className="text-xs text-slate-500">Intrinsic Bond Fair Value</span>
              <span className="text-lg font-bold font-mono-num text-blue-700 dark:text-blue-400">
                {formatINR(bondPrice, 2)} ({bondPrice >= 1000 ? 'Trading at Premium' : 'Trading at Discount'})
              </span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Investment Banking & M&A Simulator
  const targetEnterpriseValue = targetEbitda * offerMultiple;
  const targetEquityPurchasePrice = targetEnterpriseValue - targetDebt + targetCash;
  const cashPct = Math.max(0, 100 - debtPctOfDeal - stockPctOfDeal);
  const debtUsed = (targetEquityPurchasePrice * debtPctOfDeal) / 100;
  const cashUsed = (targetEquityPurchasePrice * cashPct) / 100;
  const stockUsed = (targetEquityPurchasePrice * stockPctOfDeal) / 100;
  const newSharesIssuedCr = (stockUsed * 1e7) / (acquirerSharePrice * 1e7); // in Cr
  const afterTaxNewDebtInterest = debtUsed * (debtInterestPct / 100) * 0.75;
  const afterTaxForegoneCashYield = cashUsed * 0.055 * 0.75;
  const afterTaxSynergies = synergiesPreTax * 0.75;

  const standaloneEps = acquirerNi / Math.max(0.1, acquirerShares);
  const proFormaNi =
    acquirerNi + targetNi + afterTaxSynergies - afterTaxNewDebtInterest - afterTaxForegoneCashYield;
  const proFormaShares = acquirerShares + newSharesIssuedCr;
  const proFormaEps = proFormaNi / Math.max(0.1, proFormaShares);
  const accretionPct = ((proFormaEps - standaloneEps) / standaloneEps) * 100;

  // Pro-Forma Leverage & Debt Covenant Coverage
  const combinedEbitdaEst = acquirerNi * 1.45 + targetEbitda + synergiesPreTax;
  const proFormaDebt = targetDebt + debtUsed;
  const proFormaNetDebtToEbitda = combinedEbitdaEst > 0 ? Math.max(0, proFormaDebt - targetCash) / combinedEbitdaEst : 0;
  const totalInterestPlusAmort = Math.max(1, debtUsed * (debtInterestPct / 100) + proFormaDebt * 0.08);
  const dscrRatio = combinedEbitdaEst / totalInterestPlusAmort;

  // LBO Return
  const entryDebt = lboEntryEv * (lboDebtPct / 100);
  const entrySponsorEquity = lboEntryEv - entryDebt;
  const exitDebt = Math.max(0, entryDebt - lboDebtPaidDown);
  const exitEquity = Math.max(0, lboExitEv - exitDebt);
  const moic = entrySponsorEquity > 0 ? exitEquity / entrySponsorEquity : 0;
  const lboIrr = entrySponsorEquity > 0 && moic > 0 ? (Math.pow(moic, 1 / 5) - 1) * 100 : 0;

  return (
    <div className="space-y-6">
      <div className="pb-5 border-b border-slate-200 dark:border-slate-800">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
          Banking, M&amp;A &amp; LBO Transaction Simulator
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
          Structure an acquisition (Company A acquiring Company B), test EPS Accretion/Dilution, DSCR covenants, LBO IRR, and Investment Memo.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* M&A Deal Structuring Workbench */}
        <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
          <h2 className="text-base font-semibold">Case: Acquirer Corp Acquiring Target Co. (₹ Crores)</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
            {[
              { label: 'Target EBITDA (Cr)', val: targetEbitda, set: setTargetEbitda },
              { label: 'Offer EV/EBITDA (x)', val: offerMultiple, set: setOfferMultiple },
              { label: 'Target Net Income (Cr)', val: targetNi, set: setTargetNi },
              { label: 'Target Debt (Cr)', val: targetDebt, set: setTargetDebt },
              { label: 'Target Cash (Cr)', val: targetCash, set: setTargetCash },
              { label: 'Pre-Tax Synergies (Cr)', val: synergiesPreTax, set: setSynergiesPreTax },
              { label: 'Acquirer NI (Cr)', val: acquirerNi, set: setAcquirerNi },
              { label: 'Acquirer Shares (Cr)', val: acquirerShares, set: setAcquirerShares },
              { label: 'Acquirer Share Price (₹)', val: acquirerSharePrice, set: setAcquirerSharePrice },
              { label: 'Debt Financing (%)', val: debtPctOfDeal, set: (v: number) => setDebtPctOfDeal(Math.min(100 - stockPctOfDeal, Math.max(0, v))) },
              { label: 'Stock Financing (%)', val: stockPctOfDeal, set: (v: number) => setStockPctOfDeal(Math.min(100 - debtPctOfDeal, Math.max(0, v))) },
              { label: 'New Debt Rate (%)', val: debtInterestPct, set: setDebtInterestPct },
            ].map((f) => (
              <div key={f.label}>
                <label className="block text-slate-500 mb-1">{f.label}</label>
                <input
                  type="number"
                  step="any"
                  value={f.val}
                  onChange={(e) => f.set(Number(e.target.value))}
                  className="w-full px-2.5 py-1.5 border border-slate-200 dark:border-slate-700 rounded-lg font-mono-num bg-slate-50 dark:bg-slate-950"
                />
              </div>
            ))}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-3 border-t border-slate-200 dark:border-slate-800">
            <div>
              <p className="text-xs text-slate-500">Enterprise Value</p>
              <p className="text-base font-bold font-mono-num">₹{targetEnterpriseValue.toFixed(0)} Cr</p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Equity Purchase Price</p>
              <p className="text-base font-bold font-mono-num">₹{targetEquityPurchasePrice.toFixed(0)} Cr</p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Standalone → Pro-Forma EPS</p>
              <p className="text-base font-bold font-mono-num">
                ₹{standaloneEps.toFixed(2)} → ₹{proFormaEps.toFixed(2)}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Accretion / (Dilution)</p>
              <p className={`text-base font-bold font-mono-num ${accretionPct >= 0 ? 'text-emerald-700 dark:text-emerald-400' : 'text-red-700 dark:text-red-400'}`}>
                {accretionPct >= 0 ? `+${accretionPct.toFixed(2)}% Accretive` : `${accretionPct.toFixed(2)}% Dilutive`}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Pro-Forma Net Debt / EBITDA</p>
              <p className={`text-base font-bold font-mono-num ${proFormaNetDebtToEbitda <= 3.5 ? 'text-slate-900 dark:text-white' : 'text-amber-700 dark:text-amber-400'}`}>
                {proFormaNetDebtToEbitda.toFixed(2)}x
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500">DSCR Covenant (&ge; 1.5x)</p>
              <p className={`text-base font-bold font-mono-num ${dscrRatio >= 1.5 ? 'text-emerald-700 dark:text-emerald-400' : 'text-red-700 dark:text-red-400'}`}>
                {dscrRatio.toFixed(2)}x ({dscrRatio >= 1.5 ? 'Pass' : 'Tight'})
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              setMemoSaved(true);
              awardXP(40);
              saveSimulationSnapshot('ib_ma', cashUsed, targetEquityPurchasePrice, 1, { accretionPct });
              showToast('M&A Investment Memo finalized (+40 XP)');
            }}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg cursor-pointer"
          >
            <CheckCircle2 className="w-4 h-4" />
            Generate Executive Investment Memo (+40 XP)
          </button>

          {memoSaved && (
            <div className="p-4 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-xs space-y-1">
              <p className="font-bold text-slate-900 dark:text-white">INVESTMENT BANKING DEAL RECOMMENDATION</p>
              <p>
                Valuation: Target valued at ₹{targetEnterpriseValue.toFixed(0)} Cr EV ({offerMultiple}x EBITDA), implying Equity Value of ₹{targetEquityPurchasePrice.toFixed(0)} Cr.
              </p>
              <p>
                Financing Mix: {debtPctOfDeal}% Debt (₹{debtUsed.toFixed(0)} Cr @ {debtInterestPct}%), {stockPctOfDeal}% Stock (₹{stockUsed.toFixed(0)} Cr), {cashPct}% Cash (₹{cashUsed.toFixed(0)} Cr).
              </p>
              <p>
                Verdict: With ₹{synergiesPreTax} Cr pre-tax synergies, the transaction is{' '}
                <strong>{accretionPct >= 0 ? 'EPS ACCRETIVE' : 'EPS DILUTIVE'} ({accretionPct.toFixed(2)}%)</strong>.
              </p>
            </div>
          )}
        </div>

        {/* 5-Year LBO Returns Simulator */}
        <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
          <h2 className="text-base font-semibold">5-Year LBO Sponsor Returns Calculator</h2>
          <div className="space-y-3 text-xs">
            <div className="flex justify-between items-center">
              <span>Entry Enterprise Value (₹ Cr)</span>
              <input
                type="number"
                value={lboEntryEv}
                onChange={(e) => setLboEntryEv(Number(e.target.value))}
                className="w-28 px-2.5 py-1.5 border border-slate-200 dark:border-slate-700 rounded-lg font-mono-num text-right bg-slate-50 dark:bg-slate-950"
              />
            </div>
            <div className="flex justify-between items-center">
              <span>Initial Leverage (% Debt)</span>
              <input
                type="number"
                value={lboDebtPct}
                onChange={(e) => setLboDebtPct(Math.min(85, Math.max(0, Number(e.target.value))))}
                className="w-28 px-2.5 py-1.5 border border-slate-200 dark:border-slate-700 rounded-lg font-mono-num text-right bg-slate-50 dark:bg-slate-950"
              />
            </div>
            <div className="flex justify-between items-center">
              <span>Year 5 Exit Enterprise Value (₹ Cr)</span>
              <input
                type="number"
                value={lboExitEv}
                onChange={(e) => setLboExitEv(Number(e.target.value))}
                className="w-28 px-2.5 py-1.5 border border-slate-200 dark:border-slate-700 rounded-lg font-mono-num text-right bg-slate-50 dark:bg-slate-950"
              />
            </div>
            <div className="flex justify-between items-center">
              <span>Cumulative Debt Paid Down from FCF (₹ Cr)</span>
              <input
                type="number"
                value={lboDebtPaidDown}
                onChange={(e) => setLboDebtPaidDown(Number(e.target.value))}
                className="w-28 px-2.5 py-1.5 border border-slate-200 dark:border-slate-700 rounded-lg font-mono-num text-right bg-slate-50 dark:bg-slate-950"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 pt-4 border-t border-slate-200 dark:border-slate-800">
            <div className="p-3 bg-slate-50 dark:bg-slate-950 rounded-lg border border-slate-200 dark:border-slate-800">
              <p className="text-xs text-slate-500">Sponsor Equity Check</p>
              <p className="text-base font-bold font-mono-num">₹{entrySponsorEquity.toFixed(0)} Cr</p>
            </div>
            <div className="p-3 bg-slate-50 dark:bg-slate-950 rounded-lg border border-slate-200 dark:border-slate-800">
              <p className="text-xs text-slate-500">Exit Equity Value</p>
              <p className="text-base font-bold font-mono-num">₹{exitEquity.toFixed(0)} Cr</p>
            </div>
            <div className="p-3 bg-slate-50 dark:bg-slate-950 rounded-lg border border-slate-200 dark:border-slate-800">
              <p className="text-xs text-slate-500">Cash Multiple (MOIC)</p>
              <p className="text-base font-bold font-mono-num text-blue-700 dark:text-blue-400">{moic.toFixed(2)}x</p>
            </div>
            <div className="p-3 bg-slate-50 dark:bg-slate-950 rounded-lg border border-slate-200 dark:border-slate-800">
              <p className="text-xs text-slate-500">5-Year Sponsor IRR</p>
              <p className="text-base font-bold font-mono-num text-emerald-700 dark:text-emerald-400">{lboIrr.toFixed(1)}%</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
