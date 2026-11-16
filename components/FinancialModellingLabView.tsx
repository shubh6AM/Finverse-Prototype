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
import { Download, Info } from 'lucide-react';
import {
  calculateDCFModel,
  calculateIRR,
  calculateNPV,
  formatCompactINR,
  formatINR,
} from '@/lib/finance-math';
import { useFinverse } from './FinverseProvider';

export default function FinancialModellingLabView() {
  const { saveSimulationSnapshot, showToast } = useFinverse();
  const [moduleTab, setModuleTab] = useState<'dcf' | 'capital_budgeting' | 'breakeven'>('dcf');
  const [scenario, setScenario] = useState<'Bear' | 'Base' | 'Bull'>('Base');

  // CAPM & WACC Builder inputs
  const [rfPct, setRfPct] = useState(6.8);
  const [equityBeta, setEquityBeta] = useState(1.15);
  const [erpPct, setErpPct] = useState(6.5);
  const [costOfDebtPct, setCostOfDebtPct] = useState(8.5);
  const [debtWeightPct, setDebtWeightPct] = useState(25);

  // DCF Editable Model Inputs (₹ Crores)
  const [baseRevenue, setBaseRevenue] = useState(1200);
  const [revenueGrowthPct, setRevenueGrowthPct] = useState(14);
  const [ebitdaMarginPct, setEbitdaMarginPct] = useState(22);
  const [daPctOfRev, setDaPctOfRev] = useState(3.5);
  const [taxRatePct, setTaxRatePct] = useState(25);
  const [capexPctOfRev, setCapexPctOfRev] = useState(5.0);
  const [nwcPctOfRev, setNwcPctOfRev] = useState(4.0);
  const [waccPct, setWaccPct] = useState(11.5);
  const [terminalGrowthPct, setTerminalGrowthPct] = useState(4.5);
  const [netDebt, setNetDebt] = useState(180);
  const [sharesCr, setSharesCr] = useState(20);
  const [inspectedFormula, setInspectedFormula] = useState<string>(
    'FCFF = EBIT × (1 - Tax Rate) + D&A - CapEx - ΔNet Working Capital'
  );

  // Capital Budgeting NPV / IRR state
  const [initialOutflow, setInitialOutflow] = useState(2500000);
  const [hurdleRate, setHurdleRate] = useState(12);
  const [cashFlows, setCashFlows] = useState([750000, 850000, 950000, 1050000, 1100000]);

  // Break-Even CVP state
  const [fixedCost, setFixedCost] = useState(1200000);
  const [unitPrice, setUnitPrice] = useState(500);
  const [variableCost, setVariableCost] = useState(300);

  const costOfEquityPct = rfPct + equityBeta * erpPct;
  const afterTaxKdPct = costOfDebtPct * (1 - taxRatePct / 100);
  const calculatedWaccPct = Number(
    (
      ((100 - debtWeightPct) / 100) * costOfEquityPct +
      (debtWeightPct / 100) * afterTaxKdPct
    ).toFixed(2)
  );

  const applyScenario = (mode: 'Bear' | 'Base' | 'Bull') => {
    setScenario(mode);
    if (mode === 'Bear') {
      setRevenueGrowthPct(8);
      setEbitdaMarginPct(18);
      setTerminalGrowthPct(3.5);
      showToast('Applied Bear Case preset (8% growth, 18% EBITDA margin)');
    } else if (mode === 'Base') {
      setRevenueGrowthPct(14);
      setEbitdaMarginPct(22);
      setTerminalGrowthPct(4.5);
      showToast('Applied Base Case preset (14% growth, 22% EBITDA margin)');
    } else {
      setRevenueGrowthPct(20);
      setEbitdaMarginPct(26);
      setTerminalGrowthPct(5.5);
      showToast('Applied Bull Case preset (20% growth, 26% EBITDA margin)');
    }
  };

  const dcf = calculateDCFModel({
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
    sharesOutstanding: sharesCr,
  });

  const y5Row = dcf.rows[dcf.rows.length - 1];
  const fcfConversionPct = y5Row && y5Row.ebitda > 0 ? (y5Row.fcff / y5Row.ebitda) * 100 : 0;
  const tvSharePct = dcf.enterpriseValue > 0 ? (dcf.pvTerminalValue / dcf.enterpriseValue) * 100 : 0;
  const netDebtToEbitda = y5Row && y5Row.ebitda > 0 ? netDebt / y5Row.ebitda : 0;

  // 2D Sensitivity Matrix: WACC (rows) vs Terminal Growth (cols)
  const waccGrid = [waccPct - 1.5, waccPct - 0.75, waccPct, waccPct + 0.75, waccPct + 1.5].map(
    (w) => Number(Math.max(5, w).toFixed(2))
  );
  const termGrid = [terminalGrowthPct - 1, terminalGrowthPct - 0.5, terminalGrowthPct, terminalGrowthPct + 0.5, terminalGrowthPct + 1].map(
    (g) => Number(Math.max(1, g).toFixed(2))
  );

  const npvValue = calculateNPV(hurdleRate, initialOutflow, cashFlows);
  const irrValue = calculateIRR(initialOutflow, cashFlows);

  const contributionMargin = Math.max(0, unitPrice - variableCost);
  const breakEvenUnits = contributionMargin > 0 ? Math.ceil(fixedCost / contributionMargin) : Infinity;
  const breakEvenRevenue = Number.isFinite(breakEvenUnits) ? breakEvenUnits * unitPrice : Infinity;

  const exportDCFToCSV = () => {
    const header = ['Year', 'Revenue (Cr)', 'EBITDA (Cr)', 'EBIT (Cr)', 'NOPAT (Cr)', 'CapEx (Cr)', 'NWC Change (Cr)', 'FCFF (Cr)', 'PV of FCFF (Cr)'];
    const lines = dcf.rows.map((r) => [
      `Year ${r.year}`,
      r.revenue.toFixed(2),
      r.ebitda.toFixed(2),
      r.ebit.toFixed(2),
      r.nopat.toFixed(2),
      r.capex.toFixed(2),
      r.nwcChange.toFixed(2),
      r.fcff.toFixed(2),
      r.pvFcff.toFixed(2),
    ]);
    lines.push(['Enterprise Value', dcf.enterpriseValue.toFixed(2), '', 'Equity Value', dcf.equityValue.toFixed(2), '', 'Implied Share Price', dcf.impliedSharePrice.toFixed(2), '']);
    const csv = [header, ...lines].map((row) => row.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'finverse_dcf_model.csv';
    a.click();
    URL.revokeObjectURL(url);
    saveSimulationSnapshot('modelling', 0, dcf.equityValue, 1, {
      enterpriseValue: dcf.enterpriseValue,
      impliedSharePrice: dcf.impliedSharePrice,
    });
    showToast('DCF Financial Model exported to CSV');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-5 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            Financial Modelling Studio
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            CAPM &amp; WACC builder, Bear/Base/Bull DCF Valuation, Sensitivity Matrix, NPV/IRR, and Break-Even CVP.
          </p>
        </div>

        <div className="flex flex-wrap gap-1 p-1 bg-slate-100 dark:bg-slate-900 rounded-lg">
          {[
            { id: 'dcf', label: '3-Statement & DCF' },
            { id: 'capital_budgeting', label: 'NPV & IRR Model' },
            { id: 'breakeven', label: 'Break-Even & CVP' },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setModuleTab(t.id as typeof moduleTab)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                moduleTab === t.id
                  ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {moduleTab === 'dcf' && (
        <div className="space-y-6">
          {/* Scenario Switcher & Formula Inspector Bar */}
          <div className="bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs">
              <Info className="w-4 h-4 text-blue-700 dark:text-blue-400 shrink-0" />
              <span className="font-semibold text-slate-700 dark:text-slate-300">Formula:</span>
              <code className="font-mono-num text-blue-700 dark:text-blue-400">{inspectedFormula}</code>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center gap-1 p-0.5 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg">
                {(['Bear', 'Base', 'Bull'] as const).map((sc) => (
                  <button
                    key={sc}
                    type="button"
                    onClick={() => applyScenario(sc)}
                    className={`px-2.5 py-1 text-xs font-semibold rounded-md cursor-pointer ${
                      scenario === sc
                        ? sc === 'Bear'
                          ? 'bg-red-700 text-white'
                          : sc === 'Bull'
                          ? 'bg-emerald-700 text-white'
                          : 'bg-blue-700 text-white'
                        : 'text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {sc}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={exportDCFToCSV}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                Export CSV
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Editable Assumptions + CAPM WACC Calculator */}
            <div className="lg:col-span-4 space-y-5">
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-3">
                <h2 className="text-sm font-semibold text-slate-900 dark:text-white pb-2 border-b border-slate-200 dark:border-slate-800">
                  Editable Model Drivers (₹ Crores)
                </h2>
                {[
                  { label: 'Base Year Revenue (₹ Cr)', val: baseRevenue, set: setBaseRevenue, step: 50 },
                  { label: 'Revenue Growth (%)', val: revenueGrowthPct, set: setRevenueGrowthPct, step: 1 },
                  { label: 'EBITDA Margin (%)', val: ebitdaMarginPct, set: setEbitdaMarginPct, step: 1 },
                  { label: 'D&A (% of Revenue)', val: daPctOfRev, set: setDaPctOfRev, step: 0.5 },
                  { label: 'Effective Tax Rate (%)', val: taxRatePct, set: setTaxRatePct, step: 1 },
                  { label: 'CapEx (% of Revenue)', val: capexPctOfRev, set: setCapexPctOfRev, step: 0.5 },
                  { label: 'Incremental NWC (% ΔRev)', val: nwcPctOfRev, set: setNwcPctOfRev, step: 0.5 },
                  { label: 'Discount Rate WACC (%)', val: waccPct, set: setWaccPct, step: 0.5 },
                  { label: 'Terminal Growth Rate (%)', val: terminalGrowthPct, set: setTerminalGrowthPct, step: 0.5 },
                  { label: 'Net Debt (₹ Cr)', val: netDebt, set: setNetDebt, step: 20 },
                  { label: 'Shares Outstanding (Cr)', val: sharesCr, set: setSharesCr, step: 1 },
                ].map((item) => (
                  <div key={item.label} className="flex items-center justify-between gap-3 text-xs">
                    <span className="text-slate-600 dark:text-slate-300">{item.label}</span>
                    <input
                      type="number"
                      step={item.step}
                      value={item.val}
                      onChange={(e) => item.set(Number(e.target.value))}
                      className="w-24 px-2 py-1 text-right font-mono-num border border-slate-200 dark:border-slate-700 rounded-md bg-slate-50 dark:bg-slate-950"
                    />
                  </div>
                ))}
              </div>

              {/* CAPM & WACC Widget */}
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-3">
                <div className="flex items-center justify-between pb-2 border-b border-slate-200 dark:border-slate-800">
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                    CAPM &amp; WACC Builder
                  </h3>
                  <span className="text-xs font-mono-num font-bold text-blue-700 dark:text-blue-400">
                    {calculatedWaccPct}%
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2.5 text-xs">
                  <div>
                    <label className="text-[11px] text-slate-500">Risk-Free Rf (%)</label>
                    <input
                      type="number"
                      step={0.1}
                      value={rfPct}
                      onChange={(e) => setRfPct(Number(e.target.value))}
                      className="w-full px-2 py-1 mt-0.5 font-mono-num border border-slate-200 dark:border-slate-700 rounded bg-slate-50 dark:bg-slate-950"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] text-slate-500">Equity Beta</label>
                    <input
                      type="number"
                      step={0.05}
                      value={equityBeta}
                      onChange={(e) => setEquityBeta(Number(e.target.value))}
                      className="w-full px-2 py-1 mt-0.5 font-mono-num border border-slate-200 dark:border-slate-700 rounded bg-slate-50 dark:bg-slate-950"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] text-slate-500">Equity Risk Prem (%)</label>
                    <input
                      type="number"
                      step={0.25}
                      value={erpPct}
                      onChange={(e) => setErpPct(Number(e.target.value))}
                      className="w-full px-2 py-1 mt-0.5 font-mono-num border border-slate-200 dark:border-slate-700 rounded bg-slate-50 dark:bg-slate-950"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] text-slate-500">Debt Weight (%)</label>
                    <input
                      type="number"
                      step={5}
                      min={0}
                      max={80}
                      value={debtWeightPct}
                      onChange={(e) => setDebtWeightPct(Math.min(80, Math.max(0, Number(e.target.value))))}
                      className="w-full px-2 py-1 mt-0.5 font-mono-num border border-slate-200 dark:border-slate-700 rounded bg-slate-50 dark:bg-slate-950"
                    />
                  </div>
                </div>
                <div className="flex items-center justify-between text-[11px] text-slate-500 pt-1">
                  <span>Ke = {costOfEquityPct.toFixed(2)}% | Kd(AT) = {afterTaxKdPct.toFixed(2)}%</span>
                  <button
                    type="button"
                    onClick={() => {
                      setWaccPct(calculatedWaccPct);
                      showToast(`Applied calculated WACC (${calculatedWaccPct}%) to DCF model`);
                    }}
                    className="font-semibold text-blue-700 dark:text-blue-400 hover:underline cursor-pointer"
                  >
                    Apply to DCF
                  </button>
                </div>
              </div>
            </div>

            {/* Projected Spreadsheet Grid + Output Summary */}
            <div className="lg:col-span-8 space-y-6">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4">
                  <p className="text-xs text-slate-500">PV of 5Y FCFF</p>
                  <p className="text-lg font-bold font-mono-num mt-1">₹{dcf.sumPvFcff.toFixed(1)} Cr</p>
                </div>
                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4">
                  <p className="text-xs text-slate-500">PV Terminal Value</p>
                  <p className="text-lg font-bold font-mono-num mt-1">₹{dcf.pvTerminalValue.toFixed(1)} Cr</p>
                </div>
                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4">
                  <p className="text-xs text-slate-500">Enterprise Value</p>
                  <p className="text-lg font-bold font-mono-num text-blue-700 dark:text-blue-400 mt-1">
                    ₹{dcf.enterpriseValue.toFixed(1)} Cr
                  </p>
                </div>
                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4">
                  <p className="text-xs text-slate-500">Implied Share Price</p>
                  <p className="text-lg font-bold font-mono-num text-emerald-700 dark:text-emerald-400 mt-1">
                    ₹{dcf.impliedSharePrice.toFixed(2)}
                  </p>
                </div>
              </div>

              {/* Quality Guardrails & Debt Coverage Strip */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <div className="bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-3.5">
                  <p className="text-slate-500">FCF / EBITDA Conversion</p>
                  <p className="font-bold font-mono-num text-sm mt-0.5 text-slate-900 dark:text-white">
                    {fcfConversionPct.toFixed(1)}%
                  </p>
                </div>
                <div className="bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-3.5">
                  <p className="text-slate-500">Terminal Value % of EV</p>
                  <p className={`font-bold font-mono-num text-sm mt-0.5 ${tvSharePct > 78 ? 'text-amber-700 dark:text-amber-400' : 'text-emerald-700 dark:text-emerald-400'}`}>
                    {tvSharePct.toFixed(1)}% {tvSharePct > 78 ? '(High TV Weight)' : '(Healthy)'}
                  </p>
                </div>
                <div className="bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-3.5">
                  <p className="text-slate-500">Net Debt / Y5 EBITDA</p>
                  <p className="font-bold font-mono-num text-sm mt-0.5 text-slate-900 dark:text-white">
                    {netDebtToEbitda.toFixed(2)}x ({netDebtToEbitda <= 2.5 ? 'Conservative' : 'Leveraged'})
                  </p>
                </div>
              </div>

              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 overflow-x-auto">
                <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-3">
                  5-Year Free Cash Flow Projection Grid (Click any row to inspect formula)
                </h3>
                <table className="w-full text-xs text-right">
                  <thead className="bg-slate-50 dark:bg-slate-950 text-slate-500 border-b border-slate-200 dark:border-slate-800">
                    <tr>
                      <th className="px-3 py-2 text-left">Line Item (₹ Cr)</th>
                      {dcf.rows.map((r) => (
                        <th key={r.year} className="px-3 py-2">Year {r.year}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-800 font-mono-num">
                    <tr
                      onClick={() => setInspectedFormula('Revenue(t) = Revenue(t-1) × (1 + Revenue Growth %)')}
                      className="hover:bg-slate-50 dark:hover:bg-slate-800/50 cursor-pointer"
                    >
                      <td className="px-3 py-2 text-left font-sans font-medium">Revenue</td>
                      {dcf.rows.map((r) => <td key={r.year} className="px-3 py-2">{r.revenue.toFixed(1)}</td>)}
                    </tr>
                    <tr
                      onClick={() => setInspectedFormula('EBITDA = Revenue × EBITDA Margin %')}
                      className="hover:bg-slate-50 dark:hover:bg-slate-800/50 cursor-pointer"
                    >
                      <td className="px-3 py-2 text-left font-sans">EBITDA</td>
                      {dcf.rows.map((r) => <td key={r.year} className="px-3 py-2">{r.ebitda.toFixed(1)}</td>)}
                    </tr>
                    <tr
                      onClick={() => setInspectedFormula('NOPAT = (EBITDA - D&A) × (1 - Tax Rate)')}
                      className="hover:bg-slate-50 dark:hover:bg-slate-800/50 cursor-pointer"
                    >
                      <td className="px-3 py-2 text-left font-sans">NOPAT</td>
                      {dcf.rows.map((r) => <td key={r.year} className="px-3 py-2">{r.nopat.toFixed(1)}</td>)}
                    </tr>
                    <tr
                      onClick={() => setInspectedFormula('CapEx = Revenue × CapEx %')}
                      className="hover:bg-slate-50 dark:hover:bg-slate-800/50 cursor-pointer"
                    >
                      <td className="px-3 py-2 text-left font-sans text-red-700 dark:text-red-400">Less: CapEx</td>
                      {dcf.rows.map((r) => <td key={r.year} className="px-3 py-2">({r.capex.toFixed(1)})</td>)}
                    </tr>
                    <tr
                      onClick={() => setInspectedFormula('ΔNWC = (Revenue(t) - Revenue(t-1)) × NWC %')}
                      className="hover:bg-slate-50 dark:hover:bg-slate-800/50 cursor-pointer"
                    >
                      <td className="px-3 py-2 text-left font-sans text-red-700 dark:text-red-400">Less: ΔNWC</td>
                      {dcf.rows.map((r) => <td key={r.year} className="px-3 py-2">({r.nwcChange.toFixed(1)})</td>)}
                    </tr>
                    <tr
                      onClick={() => setInspectedFormula('FCFF = NOPAT + D&A - CapEx - ΔNWC')}
                      className="bg-slate-50 dark:bg-slate-950 font-bold hover:bg-blue-50 dark:hover:bg-blue-950/30 cursor-pointer"
                    >
                      <td className="px-3 py-2 text-left font-sans">Free Cash Flow (FCFF)</td>
                      {dcf.rows.map((r) => <td key={r.year} className="px-3 py-2">{r.fcff.toFixed(1)}</td>)}
                    </tr>
                    <tr
                      onClick={() => setInspectedFormula('PV of FCFF = FCFF / (1 + WACC)^Year')}
                      className="hover:bg-slate-50 dark:hover:bg-slate-800/50 cursor-pointer"
                    >
                      <td className="px-3 py-2 text-left font-sans text-blue-700 dark:text-blue-400">PV of FCFF</td>
                      {dcf.rows.map((r) => <td key={r.year} className="px-3 py-2 text-blue-700 dark:text-blue-400">{r.pvFcff.toFixed(1)}</td>)}
                    </tr>
                  </tbody>
                </table>
              </div>

              {/* 2D Sensitivity Matrix */}
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 overflow-x-auto">
                <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-3">
                  2D Sensitivity Table: Implied Share Price (₹) — WACC vs Terminal Growth
                </h3>
                <table className="w-full text-xs text-right font-mono-num">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                      <th className="px-3 py-2 text-left font-sans">WACC \ Term g</th>
                      {termGrid.map((g) => (
                        <th key={g} className="px-3 py-2">{g.toFixed(1)}%</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                    {waccGrid.map((w) => (
                      <tr key={w}>
                        <td className="px-3 py-2 text-left font-semibold text-slate-700 dark:text-slate-300">
                          {w.toFixed(2)}%
                        </td>
                        {termGrid.map((g) => {
                          const sim = calculateDCFModel({
                            baseRevenue,
                            revenueGrowthPct,
                            ebitdaMarginPct,
                            daPctOfRev,
                            taxRatePct,
                            capexPctOfRev,
                            nwcPctOfRev,
                            waccPct: w,
                            terminalGrowthPct: g,
                            netDebt,
                            sharesOutstanding: sharesCr,
                          });
                          const isCenter = Math.abs(w - waccPct) < 0.01 && Math.abs(g - terminalGrowthPct) < 0.01;
                          return (
                            <td
                              key={`${w}-${g}`}
                              className={`px-3 py-2 ${
                                isCenter ? 'bg-blue-50 dark:bg-blue-950/60 font-bold text-blue-700 dark:text-blue-300' : ''
                              }`}
                            >
                              ₹{sim.impliedSharePrice.toFixed(0)}
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}

      {moduleTab === 'capital_budgeting' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              Capital Budgeting Cash Flow Inputs
            </h2>
            <div className="grid grid-cols-2 gap-4 text-xs">
              <div>
                <label className="block text-slate-500 mb-1">Initial Outlay (Year 0 ₹)</label>
                <input
                  type="number"
                  value={initialOutflow}
                  onChange={(e) => setInitialOutflow(Math.max(0, Number(e.target.value)))}
                  className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 rounded-lg font-mono-num bg-slate-50 dark:bg-slate-950"
                />
              </div>
              <div>
                <label className="block text-slate-500 mb-1">Hurdle Rate / WACC (%)</label>
                <input
                  type="number"
                  step={0.5}
                  value={hurdleRate}
                  onChange={(e) => setHurdleRate(Number(e.target.value))}
                  className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 rounded-lg font-mono-num bg-slate-50 dark:bg-slate-950"
                />
              </div>
            </div>
            <div className="space-y-2.5 pt-2">
              {cashFlows.map((cf, idx) => (
                <div key={idx} className="flex items-center justify-between gap-4 text-xs">
                  <span className="font-medium">Year {idx + 1} Cash Inflow (₹)</span>
                  <input
                    type="number"
                    value={cf}
                    onChange={(e) => {
                      const next = [...cashFlows];
                      next[idx] = Number(e.target.value);
                      setCashFlows(next);
                    }}
                    className="w-40 px-3 py-1.5 border border-slate-200 dark:border-slate-700 rounded-lg font-mono-num text-right bg-slate-50 dark:bg-slate-950"
                  />
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-5">
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">NPV &amp; IRR Valuation Output</h2>
            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg">
                <p className="text-xs text-slate-500">Net Present Value (NPV)</p>
                <p className={`text-xl font-bold font-mono-num mt-1 ${npvValue >= 0 ? 'text-emerald-700 dark:text-emerald-400' : 'text-red-700 dark:text-red-400'}`}>
                  {formatINR(npvValue)}
                </p>
                <p className="text-xs text-slate-500 mt-1">{npvValue >= 0 ? 'Value Accretive (Accept)' : 'Below Hurdle (Reject)'}</p>
              </div>
              <div className="p-4 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg">
                <p className="text-xs text-slate-500">Internal Rate of Return (IRR)</p>
                <p className="text-xl font-bold font-mono-num text-blue-700 dark:text-blue-400 mt-1">
                  {irrValue !== null ? `${irrValue.toFixed(2)}%` : 'N/A'}
                </p>
                <p className="text-xs text-slate-500 mt-1">vs {hurdleRate}% Hurdle Rate</p>
              </div>
            </div>
            <div className="h-52">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={cashFlows.map((cf, i) => ({ year: `Y${i + 1}`, cf }))}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                  <XAxis dataKey="year" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 11 }} tickFormatter={(v) => formatCompactINR(v)} />
                  <Tooltip formatter={(v: unknown) => [formatINR(Number(v)), 'Cash Flow']} />
                  <Bar dataKey="cf" fill="#1d4ed8" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {moduleTab === 'breakeven' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">Cost-Volume-Profit Inputs</h2>
            <div className="space-y-3 text-xs">
              <div className="flex items-center justify-between gap-4">
                <span>Annual Fixed Costs (₹)</span>
                <input
                  type="number"
                  value={fixedCost}
                  onChange={(e) => setFixedCost(Math.max(0, Number(e.target.value)))}
                  className="w-36 px-3 py-1.5 border border-slate-200 dark:border-slate-700 rounded-lg font-mono-num text-right bg-slate-50 dark:bg-slate-950"
                />
              </div>
              <div className="flex items-center justify-between gap-4">
                <span>Selling Price per Unit (₹)</span>
                <input
                  type="number"
                  value={unitPrice}
                  onChange={(e) => setUnitPrice(Math.max(0, Number(e.target.value)))}
                  className="w-36 px-3 py-1.5 border border-slate-200 dark:border-slate-700 rounded-lg font-mono-num text-right bg-slate-50 dark:bg-slate-950"
                />
              </div>
              <div className="flex items-center justify-between gap-4">
                <span>Variable Cost per Unit (₹)</span>
                <input
                  type="number"
                  value={variableCost}
                  onChange={(e) => setVariableCost(Math.max(0, Number(e.target.value)))}
                  className="w-36 px-3 py-1.5 border border-slate-200 dark:border-slate-700 rounded-lg font-mono-num text-right bg-slate-50 dark:bg-slate-950"
                />
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">Break-Even Point Results</h2>
            <div className="grid grid-cols-3 gap-3">
              <div className="p-3 bg-slate-50 dark:bg-slate-950 rounded-lg border border-slate-200 dark:border-slate-800">
                <p className="text-xs text-slate-500">Contribution/Unit</p>
                <p className="text-base font-bold font-mono-num mt-1">{formatINR(contributionMargin)}</p>
              </div>
              <div className="p-3 bg-slate-50 dark:bg-slate-950 rounded-lg border border-slate-200 dark:border-slate-800">
                <p className="text-xs text-slate-500">BEP Units</p>
                <p className="text-base font-bold font-mono-num text-blue-700 dark:text-blue-400 mt-1">
                  {Number.isFinite(breakEvenUnits) ? breakEvenUnits.toLocaleString('en-IN') : 'N/A'}
                </p>
              </div>
              <div className="p-3 bg-slate-50 dark:bg-slate-950 rounded-lg border border-slate-200 dark:border-slate-800">
                <p className="text-xs text-slate-500">BEP Revenue</p>
                <p className="text-base font-bold font-mono-num text-emerald-700 dark:text-emerald-400 mt-1">
                  {Number.isFinite(breakEvenRevenue) ? formatCompactINR(breakEvenRevenue) : 'N/A'}
                </p>
              </div>
            </div>
            <p className="text-xs text-slate-500">
              Formula: Break-Even Units = Fixed Costs / (Selling Price - Variable Cost per Unit)
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
