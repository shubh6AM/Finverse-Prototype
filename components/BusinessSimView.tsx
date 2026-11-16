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
import { RotateCcw, Play, AlertTriangle, TrendingUp } from 'lucide-react';
import { formatCompactINR, formatINR } from '@/lib/finance-math';
import { useFinverse } from './FinverseProvider';

interface QuarterHistory {
  quarter: number;
  revenue: number;
  grossProfit: number;
  ebitda: number;
  netProfit: number;
  cash: number;
  receivables: number;
  debt: number;
  valuation: number;
  creditRating: string;
  eventNote: string;
}

const BUSINESS_MODELS = [
  { id: 'd2c', name: 'D2C Consumer Brand', basePrice: 1200, unitCost: 520, baseDemand: 2800 },
  { id: 'saas', name: 'B2B Cloud SaaS', basePrice: 4500, unitCost: 900, baseDemand: 850 },
  { id: 'mfg', name: 'Precision Auto Components', basePrice: 2400, unitCost: 1380, baseDemand: 1650 },
];

const RANDOM_EVENTS = [
  { title: 'Raw Material Price Spike (+12% Unit Cost)', costMult: 1.12, demandMult: 1.0, rateDelta: 0, extraExpense: 0 },
  { title: 'New Competitor Enters Market (-15% Demand)', costMult: 1.0, demandMult: 0.85, rateDelta: 0, extraExpense: 0 },
  { title: 'Enterprise Customer Default (-₹2.5L Bad Debt)', costMult: 1.0, demandMult: 0.96, rateDelta: 0, extraExpense: 250000 },
  { title: 'RBI Policy Rate Hike (+2% Loan Interest)', costMult: 1.0, demandMult: 0.95, rateDelta: 2, extraExpense: 0 },
  { title: 'Viral Enterprise Referral (+22% Organic Demand)', costMult: 1.0, demandMult: 1.22, rateDelta: 0, extraExpense: 0 },
  { title: 'Unexpected Compliance & Equipment Repair (-₹1.8L)', costMult: 1.0, demandMult: 1.0, rateDelta: 0, extraExpense: 180000 },
  { title: 'Stable Macro Quarter (No External Shock)', costMult: 1.0, demandMult: 1.04, rateDelta: 0, extraExpense: 0 },
];

export default function BusinessSimView() {
  const { awardXP, saveSimulationSnapshot, showToast } = useFinverse();
  const [difficulty, setDifficulty] = useState<'Standard' | 'Competitive' | 'Crisis'>('Standard');
  const [modelId, setModelId] = useState('d2c');
  const model = BUSINESS_MODELS.find((m) => m.id === modelId) || BUSINESS_MODELS[0];

  const [quarter, setQuarter] = useState(1);
  const [cash, setCash] = useState(5000000);
  const [receivables, setReceivables] = useState(0);
  const [debt, setDebt] = useState(0);
  const [founderEquityPct, setFounderEquityPct] = useState(100);
  const [teamSize, setTeamSize] = useState(6);
  const [pricePctDelta, setPricePctDelta] = useState(0);
  const [marketingSpend, setMarketingSpend] = useState(350000);
  const [rdSpend, setRdSpend] = useState(150000);
  const [dsoDays, setDsoDays] = useState<0 | 30 | 60>(30);
  const [productQualityScore, setProductQualityScore] = useState(100);
  const [moraleScore, setMoraleScore] = useState(86);
  const [creditRating, setCreditRating] = useState('AA');
  const [newHires, setNewHires] = useState(1);
  const [productionUnits, setProductionUnits] = useState(model.baseDemand);
  const [loanAction, setLoanAction] = useState(0);
  const [raiseEquityAmount, setRaiseEquityAmount] = useState(0);
  const [interestRatePct, setInterestRatePct] = useState(10);
  const [history, setHistory] = useState<QuarterHistory[]>([]);
  const [strategyArchive, setStrategyArchive] = useState<{ label: string; finalValuation: number; finalCash: number }[]>([]);

  const maxQuarters = 8;
  const isFinished = quarter > maxQuarters || cash < 0;

  const runQuarter = async () => {
    if (isFinished) return;

    const diffMultiplier = difficulty === 'Standard' ? 1.0 : difficulty === 'Competitive' ? 0.9 : 0.8;
    const event = RANDOM_EVENTS[Math.floor(Math.random() * RANDOM_EVENTS.length)];

    const nextTeam = Math.max(2, teamSize + newHires);
    const nextMorale = Math.min(100, Math.max(45, moraleScore + (newHires < 0 ? -7 : newHires > 0 ? 3 : 1)));
    const nextQuality = Math.min(145, Math.round(productQualityScore + rdSpend / 65000));

    const avgSalaryPerQuarter = 165000;
    const payrollCost = nextTeam * avgSalaryPerQuarter;

    // Elasticity + R&D quality + DSO customer credit incentive
    const effectivePrice = model.basePrice * (1 + pricePctDelta / 100);
    const priceElasticityFactor = Math.max(0.45, 1 - (pricePctDelta / 100) * 1.15);
    const marketingLift = 1 + Math.min(0.6, (marketingSpend / 500000) * 0.25);
    const qualityLift = nextQuality / 100;
    const creditTermLift = dsoDays === 0 ? 1.0 : dsoDays === 30 ? 1.12 : 1.24;
    const capacityCap = Math.round(nextTeam * 480 * (0.65 + (nextMorale / 100) * 0.45));

    const marketDemand = Math.round(
      model.baseDemand * priceElasticityFactor * marketingLift * qualityLift * creditTermLift * diffMultiplier * event.demandMult
    );
    const unitsSold = Math.min(productionUnits, marketDemand, capacityCap);

    const revenue = unitsSold * effectivePrice;
    const cogs = productionUnits * (model.unitCost * event.costMult);
    const grossProfit = revenue - cogs;
    const opex = payrollCost + marketingSpend + rdSpend + event.extraExpense;
    const ebitda = grossProfit - opex;

    const nextDebt = Math.max(0, debt + loanAction);
    const leverageRatio = ebitda > 0 ? nextDebt / (ebitda * 4) : nextDebt > 0 ? 6 : 0;
    const nextRating =
      nextDebt === 0 || (cash > 4000000 && leverageRatio < 1.2)
        ? 'AA'
        : leverageRatio < 2.5
        ? 'A'
        : leverageRatio < 4.0
        ? 'BBB'
        : 'BB';
    const spreadAdjustment = nextRating === 'AA' ? -0.5 : nextRating === 'A' ? 0 : nextRating === 'BBB' ? 1.5 : 3.5;
    const nextRate = Math.max(7, Number((interestRatePct + event.rateDelta + spreadAdjustment * 0.35).toFixed(2)));

    const quarterlyInterest = (nextDebt * (nextRate / 100)) / 4;
    const ebt = ebitda - quarterlyInterest;
    const tax = ebt > 0 ? ebt * 0.25 : 0;
    const netProfit = ebt - tax;

    // Working Capital Collection Timing (DSO)
    const collectedFromPriorAr = receivables;
    const uncollectedShare = dsoDays === 0 ? 0 : dsoDays === 30 ? 0.28 : 0.55;
    const nextReceivables = Math.round(revenue * uncollectedShare);
    const cashWorkingCapitalDelta = collectedFromPriorAr - nextReceivables;

    let dilutionPct = 0;
    if (raiseEquityAmount > 0) {
      const preMoney = Math.max(5000000, Math.max(1, ebitda * 4) * 6 + cash);
      dilutionPct = (raiseEquityAmount / (preMoney + raiseEquityAmount)) * 100;
    }

    const nextCash = cash + netProfit + cashWorkingCapitalDelta + loanAction + raiseEquityAmount;
    const annualizedEbitda = Math.max(0, ebitda * 4);
    const enterpriseVal = Math.max(2000000, annualizedEbitda * (6.2 + (nextQuality - 100) * 0.03) + revenue * 0.8);
    const companyValuation = Math.max(0, enterpriseVal - nextDebt + nextCash * 0.5 + nextReceivables * 0.4);

    const record: QuarterHistory = {
      quarter,
      revenue,
      grossProfit,
      ebitda,
      netProfit,
      cash: nextCash,
      receivables: nextReceivables,
      debt: nextDebt,
      valuation: companyValuation,
      creditRating: nextRating,
      eventNote: event.title,
    };

    const nextHistory = [...history, record];
    setHistory(nextHistory);
    setCash(nextCash);
    setReceivables(nextReceivables);
    setDebt(nextDebt);
    setTeamSize(nextTeam);
    setMoraleScore(nextMorale);
    setProductQualityScore(nextQuality);
    setCreditRating(nextRating);
    setInterestRatePct(nextRate);
    setFounderEquityPct((p) => Math.max(10, Number((p * (1 - dilutionPct / 100)).toFixed(1))));
    setLoanAction(0);
    setRaiseEquityAmount(0);
    setNewHires(0);
    setQuarter((q) => q + 1);

    await awardXP(35);
    await saveSimulationSnapshot('business_game', nextCash, companyValuation, quarter, {
      model: model.name,
      ebitda,
      debt: nextDebt,
      creditRating: nextRating,
    });
    showToast(`Quarter ${quarter} closed (${nextRating} Rating): ${event.title}`);
  };

  const resetGame = (archiveCurrent = false) => {
    if (archiveCurrent && history.length > 0) {
      const last = history[history.length - 1];
      setStrategyArchive((prev) => [
        ...prev,
        {
          label: `${model.name} (${difficulty})`,
          finalValuation: last.valuation,
          finalCash: last.cash,
        },
      ]);
    }
    setQuarter(1);
    setCash(5000000);
    setReceivables(0);
    setDebt(0);
    setFounderEquityPct(100);
    setTeamSize(6);
    setPricePctDelta(0);
    setMarketingSpend(350000);
    setRdSpend(150000);
    setDsoDays(30);
    setProductQualityScore(100);
    setMoraleScore(86);
    setCreditRating('AA');
    setNewHires(1);
    setProductionUnits(model.baseDemand);
    setLoanAction(0);
    setRaiseEquityAmount(0);
    setInterestRatePct(10);
    setHistory([]);
  };

  const latest = history[history.length - 1];

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-5 border-b border-slate-200 dark:border-slate-800">
        <div>
          <p className="text-xs font-medium text-blue-700 dark:text-blue-400">
            Interactive CEO Strategy Simulation
          </p>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white mt-0.5">
            BUILD YOUR COMPANY
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Manage ₹50,00,000 initial capital across 8 quarters. Every pricing, hiring, inventory, and financing decision hits your statements.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={difficulty}
            disabled={history.length > 0}
            onChange={(e) => setDifficulty(e.target.value as typeof difficulty)}
            className="px-3 py-2 text-xs border border-slate-200 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-900 disabled:opacity-60"
          >
            <option value="Standard">Difficulty: Standard</option>
            <option value="Competitive">Difficulty: Competitive</option>
            <option value="Crisis">Difficulty: Crisis Stress</option>
          </select>
          <button
            type="button"
            onClick={() => resetGame(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium border border-slate-200 dark:border-slate-700 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Save &amp; Restart
          </button>
        </div>
      </div>

      {/* Top Financial Status */}
      <div className="grid grid-cols-2 lg:grid-cols-6 gap-3">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4">
          <p className="text-xs text-slate-500">Quarter · Rating</p>
          <p className="text-base font-bold font-mono-num mt-1">
            {isFinished ? 'Done' : `Q${quarter}/${maxQuarters}`} · {creditRating}
          </p>
        </div>
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4">
          <p className="text-xs text-slate-500">Cash · Receivables</p>
          <p className={`text-sm font-bold font-mono-num mt-1 ${cash >= 0 ? 'text-emerald-700 dark:text-emerald-400' : 'text-red-700 dark:text-red-400'}`}>
            {formatCompactINR(cash)} / {formatCompactINR(receivables)}
          </p>
        </div>
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4">
          <p className="text-xs text-slate-500">Last Q Revenue</p>
          <p className="text-base font-bold font-mono-num mt-1">
            {latest ? formatCompactINR(latest.revenue) : '—'}
          </p>
        </div>
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4">
          <p className="text-xs text-slate-500">Quality · Morale</p>
          <p className="text-base font-bold font-mono-num mt-1">
            {productQualityScore} · {moraleScore}%
          </p>
        </div>
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4">
          <p className="text-xs text-slate-500">Debt / Founder %</p>
          <p className="text-sm font-bold font-mono-num mt-1">
            {formatCompactINR(debt)} · {founderEquityPct}%
          </p>
        </div>
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4">
          <p className="text-xs text-slate-500">Est. Valuation</p>
          <p className="text-base font-bold font-mono-num text-blue-700 dark:text-blue-400 mt-1">
            {latest ? formatCompactINR(latest.valuation) : '₹50.00 L'}
          </p>
        </div>
      </div>

      {isFinished ? (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
          <div className="flex items-center gap-2">
            {cash < 0 ? (
              <AlertTriangle className="w-5 h-5 text-red-700 dark:text-red-400" />
            ) : (
              <TrendingUp className="w-5 h-5 text-emerald-700 dark:text-emerald-400" />
            )}
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">
              {cash < 0 ? 'Cash Flow Insolvency Report' : 'Final 8-Quarter CEO Performance Report'}
            </h2>
          </div>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Business Model: <strong>{model.name}</strong> · Credit Rating: <strong>{creditRating}</strong> · Final Cash: <strong className="font-mono-num">{formatINR(cash)}</strong> · Final Valuation: <strong className="font-mono-num">{formatINR(latest?.valuation || 0)}</strong> · Founder Stake Value: <strong className="font-mono-num">{formatCompactINR(((latest?.valuation || 0) * founderEquityPct) / 100)}</strong>
          </p>
          <button
            type="button"
            onClick={() => resetGame(true)}
            className="px-4 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg cursor-pointer"
          >
            Archive Run &amp; Try New Strategy
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* CEO Quarterly Decision Deck */}
          <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              Quarter {quarter} Executive Decisions
            </h2>

            {history.length === 0 && (
              <div>
                <label className="block text-xs font-medium text-slate-500 mb-1.5">Select Business Model</label>
                <div className="grid grid-cols-1 gap-2">
                  {BUSINESS_MODELS.map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => {
                        setModelId(m.id);
                        setProductionUnits(m.baseDemand);
                      }}
                      className={`p-2.5 text-left rounded-lg border text-xs cursor-pointer ${
                        modelId === m.id
                          ? 'bg-blue-50 dark:bg-blue-950/40 border-blue-600 font-semibold'
                          : 'border-slate-200 dark:border-slate-800'
                      }`}
                    >
                      {m.name} (Base Price ₹{m.basePrice}, Unit Cost ₹{m.unitCost})
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="space-y-3 text-xs">
              <div>
                <div className="flex justify-between mb-1">
                  <span>Pricing Adjustment vs Market</span>
                  <span className="font-mono-num font-semibold">{pricePctDelta >= 0 ? `+${pricePctDelta}%` : `${pricePctDelta}%`}</span>
                </div>
                <input
                  type="range"
                  min={-20}
                  max={25}
                  step={5}
                  value={pricePctDelta}
                  onChange={(e) => setPricePctDelta(Number(e.target.value))}
                  className="w-full accent-blue-700"
                />
              </div>

              <div>
                <div className="flex justify-between mb-1">
                  <span>Production / Inventory Commitment (Units)</span>
                  <span className="font-mono-num font-semibold">{productionUnits.toLocaleString('en-IN')}</span>
                </div>
                <input
                  type="range"
                  min={400}
                  max={5000}
                  step={100}
                  value={productionUnits}
                  onChange={(e) => setProductionUnits(Number(e.target.value))}
                  className="w-full accent-blue-700"
                />
              </div>

              <div>
                <div className="flex justify-between mb-1">
                  <span>Marketing Budget</span>
                  <span className="font-mono-num font-semibold">{formatINR(marketingSpend)}</span>
                </div>
                <input
                  type="range"
                  min={100000}
                  max={1500000}
                  step={50000}
                  value={marketingSpend}
                  onChange={(e) => setMarketingSpend(Number(e.target.value))}
                  className="w-full accent-blue-700"
                />
              </div>

              <div>
                <div className="flex justify-between mb-1">
                  <span>R&amp;D &amp; Product Quality Investment</span>
                  <span className="font-mono-num font-semibold">{formatINR(rdSpend)}</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={600000}
                  step={50000}
                  value={rdSpend}
                  onChange={(e) => setRdSpend(Number(e.target.value))}
                  className="w-full accent-blue-700"
                />
              </div>

              <div>
                <label className="block text-slate-500 mb-1">Customer Credit Terms (DSO vs Cash Flow)</label>
                <div className="grid grid-cols-3 gap-1.5">
                  {([
                    { days: 0 as const, label: 'COD (0d)' },
                    { days: 30 as const, label: 'Net 30d (+12% Vol)' },
                    { days: 60 as const, label: 'Net 60d (+24% Vol)' },
                  ]).map((t) => (
                    <button
                      key={t.days}
                      type="button"
                      onClick={() => setDsoDays(t.days)}
                      className={`px-2 py-1.5 rounded-lg border text-[11px] font-medium cursor-pointer ${
                        dsoDays === t.days
                          ? 'bg-blue-700 text-white border-blue-700'
                          : 'border-slate-200 dark:border-slate-700'
                      }`}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2 pt-1">
                <div>
                  <label className="block text-slate-500 mb-1">Hire / Trim ({teamSize})</label>
                  <select
                    value={newHires}
                    onChange={(e) => setNewHires(Number(e.target.value))}
                    className="w-full px-2 py-1.5 border border-slate-200 dark:border-slate-700 rounded-lg bg-slate-50 dark:bg-slate-950 font-mono-num"
                  >
                    <option value={-2}>-2 Staff</option>
                    <option value={0}>0 Keep</option>
                    <option value={1}>+1 Hire</option>
                    <option value={3}>+3 Scale</option>
                  </select>
                </div>
                <div>
                  <label className="block text-slate-500 mb-1">Bank Loan ({interestRatePct}%)</label>
                  <select
                    value={loanAction}
                    onChange={(e) => setLoanAction(Number(e.target.value))}
                    className="w-full px-2 py-1.5 border border-slate-200 dark:border-slate-700 rounded-lg bg-slate-50 dark:bg-slate-950 font-mono-num"
                  >
                    {debt >= 500000 && <option value={-500000}>Repay ₹5L</option>}
                    <option value={0}>No Change</option>
                    <option value={1000000}>Borrow ₹10L</option>
                    <option value={2500000}>Borrow ₹25L</option>
                  </select>
                </div>
                <div>
                  <label className="block text-slate-500 mb-1">Equity Funding</label>
                  <select
                    value={raiseEquityAmount}
                    onChange={(e) => setRaiseEquityAmount(Number(e.target.value))}
                    className="w-full px-2 py-1.5 border border-slate-200 dark:border-slate-700 rounded-lg bg-slate-50 dark:bg-slate-950 font-mono-num"
                  >
                    <option value={0}>None</option>
                    <option value={2000000}>Raise ₹20L</option>
                    <option value={5000000}>Raise ₹50L</option>
                  </select>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={runQuarter}
              className="w-full py-2.5 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <Play className="w-3.5 h-3.5" />
              Execute Quarter {quarter} (+35 XP)
            </button>
          </div>

          {/* Financial Trajectory & Quarterly Log */}
          <div className="lg:col-span-7 space-y-5">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-3">
                Revenue, Cash &amp; Company Valuation Trajectory
              </h3>
              {history.length === 0 ? (
                <p className="text-xs text-slate-500 py-14 text-center">
                  Execute Quarter 1 to generate your company&apos;s financial statement trajectory.
                </p>
              ) : (
                <div className="h-56">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={history.map((h) => ({ ...h, q: `Q${h.quarter}` }))}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                      <XAxis dataKey="q" tick={{ fontSize: 12 }} />
                      <YAxis tick={{ fontSize: 11 }} tickFormatter={(v) => formatCompactINR(v)} />
                      <Tooltip formatter={(v: unknown) => [formatINR(Number(v)), '']} />
                      <Area type="monotone" dataKey="valuation" name="Valuation" stroke="#1d4ed8" fill="#dbeafe" />
                      <Area type="monotone" dataKey="cash" name="Cash" stroke="#059669" fill="#d1fae5" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>

            {history.length > 0 && (
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 overflow-x-auto">
                <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-2">Quarterly Financial Log</h3>
                <table className="w-full text-xs text-right">
                  <thead className="bg-slate-50 dark:bg-slate-950 text-slate-500">
                    <tr>
                      <th className="px-2.5 py-2 text-left">Qtr</th>
                      <th className="px-2.5 py-2 text-left">Market Scenario</th>
                      <th className="px-2.5 py-2">Revenue</th>
                      <th className="px-2.5 py-2">EBITDA</th>
                      <th className="px-2.5 py-2">Net Profit</th>
                      <th className="px-2.5 py-2">Cash</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-800 font-mono-num">
                    {history.map((h) => (
                      <tr key={h.quarter}>
                        <td className="px-2.5 py-2 text-left font-semibold">Q{h.quarter}</td>
                        <td className="px-2.5 py-2 text-left font-sans text-slate-600 dark:text-slate-300">{h.eventNote}</td>
                        <td className="px-2.5 py-2">{formatCompactINR(h.revenue)}</td>
                        <td className="px-2.5 py-2">{formatCompactINR(h.ebitda)}</td>
                        <td className={`px-2.5 py-2 ${h.netProfit >= 0 ? 'text-emerald-700 dark:text-emerald-400' : 'text-red-700 dark:text-red-400'}`}>
                          {formatCompactINR(h.netProfit)}
                        </td>
                        <td className="px-2.5 py-2">{formatCompactINR(h.cash)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {strategyArchive.length > 0 && (
              <div className="bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 text-xs">
                <p className="font-semibold mb-1.5">Archived Strategy Comparison</p>
                {strategyArchive.map((s, i) => (
                  <p key={i} className="font-mono-num text-slate-600 dark:text-slate-300">
                    Run #{i + 1} ({s.label}): Final Valuation {formatCompactINR(s.finalValuation)} | Cash {formatCompactINR(s.finalCash)}
                  </p>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
