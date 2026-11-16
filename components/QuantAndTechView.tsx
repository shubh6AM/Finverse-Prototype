'use client';

import React, { useMemo, useState } from 'react';
import {
  Calculator,
  FileSpreadsheet,
  Database,
  Code2,
  Play,
  RotateCcw,
  CheckCircle2,
  XCircle,
  Zap,
  Award,
} from 'lucide-react';
import {
  QUANT_SPEED_RULES,
  QUANT_PRACTICE_PAPERS,
  EXCEL_FINANCE_FORMULAS,
  SQL_FINANCE_MODULES,
  PYTHON_FINANCE_MODULES,
  QuantPracticePaper,
} from '@/lib/quant-tech-library-data';
import { formatINR } from '@/lib/finance-math';
import { useFinverse } from './FinverseProvider';

interface QuantAndTechViewProps {
  mode: 'quant-lab' | 'tech-finance';
}

interface SpeedDrillProblem {
  prompt: string;
  options: number[];
  correctIdx: number;
  unit: string;
  hint: string;
}

const EXTRA_QUANT_PAPERS: QuantPracticePaper[] = [
  {
    id: 'quant-paper-4',
    title: 'Quant Paper 4: Corporate Valuation, EV Bridges & LBO Multiples',
    level: 'Intermediate',
    durationMinutes: 20,
    topics: ['EV Bridge', 'Terminal Value', 'MOIC', 'Tax Shield'],
    questions: [
      {
        id: 'qp4-1',
        prompt: 'Market Cap = ₹1,200 Cr, Total Debt = ₹350 Cr, Cash = ₹150 Cr. EV/EBITDA is 10x. Compute EBITDA (₹ Cr):',
        options: ['₹110 Cr', '₹140 Cr', '₹155 Cr', '₹170 Cr'],
        correctIndex: 1,
        trickOrFormula: 'EV = Market Cap + Debt - Cash',
        solution: 'EV = 1,200 + 350 - 150 = ₹1,400 Cr. EBITDA = 1,400 / 10 = ₹140 Cr.',
      },
      {
        id: 'qp4-2',
        prompt: 'An LBO sponsor invests ₹400 Cr equity and exits with ₹1,600 Cr equity after 6 years. Approximate Sponsor IRR using Rule of 144:',
        options: ['16%', '20%', '24%', '28%'],
        correctIndex: 2,
        trickOrFormula: '4x Money = Rule of 144 / Years',
        solution: '4x MOIC in 6 years: 144 / 6 = 24% approximate IRR (Exact: 4^(1/6)-1 = 25.99%).',
      },
      {
        id: 'qp4-3',
        prompt: 'A firm has ₹500 Cr perpetual debt at 8% interest and 25% corporate tax rate. Present Value of Interest Tax Shield (Tax × Debt) is:',
        options: ['₹100 Cr', '₹125 Cr', '₹150 Cr', '₹40 Cr'],
        correctIndex: 1,
        trickOrFormula: 'PV(Tax Shield) = Tax Rate × Perpetual Debt',
        solution: '0.25 × ₹500 Cr = ₹125 Cr.',
      },
      {
        id: 'qp4-4',
        prompt: 'Year 5 FCFF = ₹90 Cr, Terminal growth = 5%, WACC = 14%. Compute Year-5 Gordon Terminal Value (₹ Cr):',
        options: ['₹950 Cr', '₹1,000 Cr', '₹1,050 Cr', '₹1,200 Cr'],
        correctIndex: 2,
        trickOrFormula: 'TV₅ = FCFF₅(1+g)/(WACC-g)',
        solution: '90 × 1.05 = 94.5. Divide by (0.14 - 0.05 = 0.09) = ₹1,050 Cr.',
      },
    ],
  },
  {
    id: 'quant-paper-5',
    title: 'Quant Paper 5: Statistics, Regression Beta & Risk-Adjusted Alpha',
    level: 'Advanced Quant',
    durationMinutes: 25,
    topics: ['CAPM', 'Jensen Alpha', 'Information Ratio', 'Z-Score'],
    questions: [
      {
        id: 'qp5-1',
        prompt: 'Cov(Stock, Nifty) = 0.036, Variance(Nifty) = 0.030. Compute Stock Equity Beta:',
        options: ['0.83', '1.08', '1.20', '1.50'],
        correctIndex: 2,
        trickOrFormula: 'β = Cov(R_i, R_m) / Var(R_m)',
        solution: '0.036 / 0.030 = 36 / 30 = 1.20.',
      },
      {
        id: 'qp5-2',
        prompt: 'Risk-free = 6.5%, Market Return = 12.5%, Beta = 1.25. Actual Fund Return = 16.0%. Compute Jensen’s Alpha:',
        options: ['+1.5%', '+2.0%', '+3.5%', '+4.0%'],
        correctIndex: 1,
        trickOrFormula: 'α = R_p - [R_f + β(R_m - R_f)]',
        solution: 'CAPM Expected = 6.5% + 1.25 × 6% = 14.0%. Alpha = 16.0% - 14.0% = +2.0%.',
      },
      {
        id: 'qp5-3',
        prompt: 'Active Fund Return exceeds Benchmark by +3.6% with Tracking Error of 4.5%. Information Ratio is:',
        options: ['0.60', '0.80', '1.25', '0.90'],
        correctIndex: 1,
        trickOrFormula: 'IR = Active Return / Tracking Error',
        solution: '3.6% / 4.5% = 36 / 45 = 0.80.',
      },
      {
        id: 'qp5-4',
        prompt: 'Fisher Real Return when FD pays 7.25% nominal and CPI inflation runs at 5.0%:',
        options: ['2.25%', '2.14%', '1.95%', '2.50%'],
        correctIndex: 1,
        trickOrFormula: 'r_real = (1.0725 / 1.05) - 1',
        solution: '1.0725 / 1.05 = 1.02143 → +2.14%.',
      },
    ],
  },
];

const ALL_QUANT_PAPERS = [...QUANT_PRACTICE_PAPERS, ...EXTRA_QUANT_PAPERS];

const SQL_SANDBOX_TABLE = [
  { ticker: 'TCS', sector: 'IT Services', fy: 2026, revenue_cr: 262400, ebitda_cr: 69500, roe_pct: 48.5, debt_to_equity: 0.04, ev_ebitda: 21.4 },
  { ticker: 'INFY', sector: 'IT Services', fy: 2026, revenue_cr: 168900, ebitda_cr: 41200, roe_pct: 31.2, debt_to_equity: 0.08, ev_ebitda: 18.7 },
  { ticker: 'HDFCBANK', sector: 'Banking', fy: 2026, revenue_cr: 289000, ebitda_cr: 108400, roe_pct: 16.8, debt_to_equity: 6.2, ev_ebitda: 11.2 },
  { ticker: 'SUNPHARMA', sector: 'Pharma', fy: 2026, revenue_cr: 54200, ebitda_cr: 15100, roe_pct: 19.4, debt_to_equity: 0.12, ev_ebitda: 23.1 },
  { ticker: 'MARUTI', sector: 'Auto', fy: 2026, revenue_cr: 151600, ebitda_cr: 19700, roe_pct: 18.2, debt_to_equity: 0.02, ev_ebitda: 16.5 },
  { ticker: 'TATAMOTORS', sector: 'Auto', fy: 2026, revenue_cr: 448000, ebitda_cr: 61500, roe_pct: 22.8, debt_to_equity: 0.78, ev_ebitda: 6.9 },
  { ticker: 'ITC', sector: 'FMCG', fy: 2026, revenue_cr: 74900, ebitda_cr: 27100, roe_pct: 28.6, debt_to_equity: 0.01, ev_ebitda: 20.3 },
  { ticker: 'NTPC', sector: 'Energy', fy: 2026, revenue_cr: 182000, ebitda_cr: 53400, roe_pct: 13.4, debt_to_equity: 1.42, ev_ebitda: 9.8 },
];

const TECH_PRACTICE_QUESTIONS = [
  {
    tool: 'Excel',
    q: 'Why does =NPV(10%, C2:G2) produce a wrong valuation when C2 holds Year 0 initial outlay?',
    opts: [
      'Excel NPV() discounts the first cell C2 as Year 1 instead of Year 0',
      'Excel NPV() only works for monthly rates',
      'Excel NPV() ignores negative cash flows',
      'NPV() automatically adds Terminal Value',
    ],
    ans: 0,
    exp: 'Always exclude Year 0 from =NPV() and add it outside: =Year0 + NPV(WACC, Year1:Year5).',
  },
  {
    tool: 'SQL',
    q: 'Which SQL clause filters AGGREGATED metrics such as SUM(debit - credit) != 0 after GROUP BY?',
    opts: ['WHERE', 'HAVING', 'ORDER BY', 'PARTITION BY'],
    ans: 1,
    exp: 'WHERE filters individual rows BEFORE grouping; HAVING filters aggregated group totals AFTER GROUP BY.',
  },
  {
    tool: 'Python',
    q: 'Given daily stock returns in pandas Series `r`, what multiplies `r.std()` to yield annualized volatility?',
    opts: ['252', 'np.sqrt(252)', '12', 'np.log(252)'],
    ans: 1,
    exp: 'Standard deviation scales with the square root of time: σ_annual = σ_daily × √252 trading days.',
  },
];

function buildSpeedDrillProblem(seed: number): SpeedDrillProblem {
  const kind = seed % 4;
  if (kind === 0) {
    // Fraction to % EBITDA math
    const fracs = [
      { label: '16.67%', den: 6 },
      { label: '14.28%', den: 7 },
      { label: '12.50%', den: 8 },
      { label: '11.11%', den: 9 },
      { label: '9.09%', den: 11 },
    ];
    const picked = fracs[seed % fracs.length];
    const baseMult = 200 + (seed % 7) * 150;
    const rev = picked.den * baseMult;
    const ans = baseMult;
    return {
      prompt: `Instant Margin: ${picked.label} EBITDA margin on ₹${rev.toLocaleString('en-IN')} Cr revenue = ? (₹ Cr)`,
      options: [ans, ans + 50, Math.max(50, ans - 50), ans + 120],
      correctIdx: 0,
      unit: 'Cr',
      hint: `${picked.label} = 1/${picked.den}. Simply divide ${rev} by ${picked.den}.`,
    };
  }
  if (kind === 1) {
    // Rule of 72
    const rates = [6, 8, 9, 12, 18, 24];
    const r = rates[seed % rates.length];
    const yrs = 72 / r;
    return {
      prompt: `Rule of 72: How many years to DOUBLE capital at ${r}% annual compounding?`,
      options: [yrs + 2, yrs, Math.max(1, yrs - 1), yrs + 4],
      correctIdx: 1,
      unit: 'yrs',
      hint: `Years ≈ 72 / ${r} = ${yrs} years.`,
    };
  }
  if (kind === 2) {
    // Basis points on loan/bond
    const bpsList = [25, 50, 75, 100, 150];
    const bps = bpsList[seed % bpsList.length];
    const loanCr = 400 + (seed % 4) * 400;
    const saved = (loanCr * bps) / 10000;
    return {
      prompt: `Rates drop ${bps} bps on ₹${loanCr} Cr debt. Annual interest saved (₹ Cr)?`,
      options: [saved * 2, Number((saved / 2).toFixed(1)), saved, saved + 3],
      correctIdx: 2,
      unit: 'Cr',
      hint: `${bps} bps = ${(bps / 100).toFixed(2)}%. Multiply ${loanCr} × ${(bps / 10000).toFixed(4)}.`,
    };
  }
  // Fisher Real return approximation / exact
  const nom = 10 + (seed % 5) * 2;
  const inf = 4 + (seed % 3);
  const exact = Number((((1 + nom / 100) / (1 + inf / 100) - 1) * 100).toFixed(2));
  return {
    prompt: `Fisher Real Return: Nominal = ${nom}%, Inflation = ${inf}%. Exact Real Return (%)?`,
    options: [exact, Number((exact + 1.1).toFixed(2)), Number((exact - 0.8).toFixed(2)), nom - inf + 1],
    correctIdx: 0,
    unit: '%',
    hint: `((1 + ${nom / 100}) / (1 + ${inf / 100}) - 1) × 100 = ${exact}%.`,
  };
}

export default function QuantAndTechView({ mode }: QuantAndTechViewProps) {
  const { awardXP, showToast } = useFinverse();

  // QUANT LAB STATES
  const [drillSeed, setDrillSeed] = useState(1);
  const [drillSelected, setDrillSelected] = useState<number | null>(null);
  const [drillStreak, setDrillStreak] = useState(0);
  const [drillCorrectCount, setDrillCorrectCount] = useState(0);

  const [activePaperId, setActivePaperId] = useState(ALL_QUANT_PAPERS[0].id);
  const [paperAnswers, setPaperAnswers] = useState<Record<string, number>>({});
  const [paperSubmitted, setPaperSubmitted] = useState(false);

  // TECH FINANCE STATES
  const [techTab, setTechTab] = useState<'excel' | 'sql' | 'python' | 'practice'>('excel');

  // Excel live sandbox
  const [excelFormulaType, setExcelFormulaType] = useState<'PMT' | 'FV' | 'NPV' | 'CAGR'>('PMT');
  const [exRate, setExRate] = useState(9.0);
  const [exPeriods, setExPeriods] = useState(20);
  const [exPrincipal, setExPrincipal] = useState(5000000);
  const [exSecondary, setExSecondary] = useState(15000);

  // SQL live query filter state
  const [sqlSector, setSqlSector] = useState<string>('All');
  const [sqlMinRoe, setSqlMinRoe] = useState<number>(15);
  const [sqlMaxDe, setSqlMaxDe] = useState<number>(2.0);
  const [sqlOrderBy, setSqlOrderBy] = useState<'roe_pct' | 'ev_ebitda' | 'ebitda_cr'>('ev_ebitda');

  // Python live simulator state
  const [pySpot, setPySpot] = useState(1500);
  const [pyDrift, setPyDrift] = useState(12);
  const [pyVol, setPyVol] = useState(22);
  const [pyPortfolioVal, setPyPortfolioVal] = useState(1000000);
  const [pySelectedModuleIdx, setPySelectedModuleIdx] = useState(0);

  // Tech practice answers
  const [techPracticeAns, setTechPracticeAns] = useState<Record<number, number>>({});

  const currentDrill = useMemo(() => buildSpeedDrillProblem(drillSeed), [drillSeed]);
  const activePaper = ALL_QUANT_PAPERS.find((p) => p.id === activePaperId) || ALL_QUANT_PAPERS[0];

  const handleAnswerDrill = async (optIdx: number) => {
    if (drillSelected !== null) return;
    setDrillSelected(optIdx);
    if (optIdx === currentDrill.correctIdx) {
      const nextStreak = drillStreak + 1;
      setDrillStreak(nextStreak);
      setDrillCorrectCount((c) => c + 1);
      if (nextStreak % 3 === 0) {
        await awardXP(25);
        showToast(`Quant Streak ${nextStreak}! +25 XP earned`);
      }
    } else {
      setDrillStreak(0);
    }
  };

  // Excel computed result
  const excelResult = useMemo(() => {
    const r = exRate / 100;
    if (excelFormulaType === 'PMT') {
      const monthlyR = r / 12;
      const nMo = exPeriods * 12;
      const emi =
        monthlyR > 0
          ? (exPrincipal * monthlyR * Math.pow(1 + monthlyR, nMo)) / (Math.pow(1 + monthlyR, nMo) - 1)
          : exPrincipal / Math.max(1, nMo);
      return {
        syntax: `=PMT(${exRate}%/12, ${exPeriods}*12, -${exPrincipal})`,
        value: `${formatINR(emi, 2)} / month`,
        note: `Total repayment: ${formatINR(emi * nMo, 0)}`,
      };
    }
    if (excelFormulaType === 'FV') {
      const monthlyR = r / 12;
      const nMo = exPeriods * 12;
      const fv =
        monthlyR > 0
          ? exSecondary * ((Math.pow(1 + monthlyR, nMo) - 1) / monthlyR) * (1 + monthlyR)
          : exSecondary * nMo;
      return {
        syntax: `=FV(${exRate}%/12, ${exPeriods}*12, -${exSecondary}, 0, 1)`,
        value: formatINR(fv, 0),
        note: `Monthly investment of ${formatINR(exSecondary)} over ${exPeriods}y`,
      };
    }
    if (excelFormulaType === 'NPV') {
      const annualCf = exPrincipal * 0.28;
      const pvSum = Array.from({ length: Math.min(10, Math.max(1, exPeriods)) }, (_, i) =>
        annualCf / Math.pow(1 + r, i + 1)
      ).reduce((s, x) => s + x, 0);
      const net = pvSum - exPrincipal;
      return {
        syntax: `=-${exPrincipal} + NPV(${exRate}%, Y1:Y${Math.min(10, exPeriods)})`,
        value: formatINR(net, 0),
        note: `Year 0 kept OUTSIDE =NPV() · Annual Inflow = ${formatINR(annualCf)}`,
      };
    }
    const cagr = exPrincipal > 0 && exPeriods > 0 ? (Math.pow(exSecondary / exPrincipal, 1 / exPeriods) - 1) * 100 : 0;
    return {
      syntax: `=(${exSecondary}/${exPrincipal})^(1/${exPeriods}) - 1`,
      value: `${cagr.toFixed(2)}% p.a.`,
      note: 'Compound Annual Growth Rate',
    };
  }, [excelFormulaType, exRate, exPeriods, exPrincipal, exSecondary]);

  // SQL filtered result
  const sqlQueryText = `SELECT ticker, sector, ebitda_cr, roe_pct, debt_to_equity, ev_ebitda\nFROM company_financials\nWHERE fy = 2026${
    sqlSector !== 'All' ? `\n  AND sector = '${sqlSector}'` : ''
  }\n  AND roe_pct >= ${sqlMinRoe}\n  AND debt_to_equity <= ${sqlMaxDe}\nORDER BY ${sqlOrderBy} ${
    sqlOrderBy === 'ev_ebitda' ? 'ASC' : 'DESC'
  };`;

  const sqlRows = useMemo(() => {
    return SQL_SANDBOX_TABLE.filter(
      (r) =>
        (sqlSector === 'All' || r.sector === sqlSector) &&
        r.roe_pct >= sqlMinRoe &&
        r.debt_to_equity <= sqlMaxDe
    ).sort((a, b) =>
      sqlOrderBy === 'ev_ebitda' ? a.ev_ebitda - b.ev_ebitda : b[sqlOrderBy] - a[sqlOrderBy]
    );
  }, [sqlSector, sqlMinRoe, sqlMaxDe, sqlOrderBy]);

  // Python deterministic simulation readout
  const pythonOutput = useMemo(() => {
    const dailySigma = pyVol / Math.sqrt(252) / 100;
    const var99 = pyPortfolioVal * 2.3263 * dailySigma;
    const sharpe = (pyDrift - 6.8) / Math.max(1, pyVol);
    const median1Y = pySpot * Math.exp((pyDrift / 100 - 0.5 * Math.pow(pyVol / 100, 2)) * 1);
    const p95 = pySpot * Math.exp((pyDrift / 100 - 0.5 * Math.pow(pyVol / 100, 2)) + 1.645 * (pyVol / 100));
    const p05 = pySpot * Math.exp((pyDrift / 100 - 0.5 * Math.pow(pyVol / 100, 2)) - 1.645 * (pyVol / 100));
    return {
      dailySigmaPct: (dailySigma * 100).toFixed(2),
      var99: formatINR(var99, 0),
      sharpe: sharpe.toFixed(2),
      median1Y: formatINR(median1Y, 2),
      p95: formatINR(p95, 2),
      p05: formatINR(p05, 2),
    };
  }, [pySpot, pyDrift, pyVol, pyPortfolioVal]);

  if (mode === 'quant-lab') {
    const paperCorrect = activePaper.questions.filter(
      (q) => paperAnswers[q.id] === q.correctIndex
    ).length;

    return (
      <div className="space-y-6">
        <div className="pb-5 border-b border-slate-200 dark:border-slate-800">
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Zap className="w-6 h-6 text-blue-700 dark:text-blue-400" />
            Quant Aptitude, Speed Math &amp; Question Papers
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Sharpen mental finance calculation speed with Wall Street fraction rules, live infinite speed drills, and 5 structured Quant Question Papers.
          </p>
        </div>

        {/* Interactive Speed Math Generator + Quant Formulas */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-6 glass-surface rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                  Live Mental Finance Speed Drill
                </h2>
                <p className="text-xs text-slate-500">
                  Solved: <span className="font-mono-num font-semibold">{drillCorrectCount}</span> · Streak:{' '}
                  <span className="font-mono-num font-semibold text-emerald-700 dark:text-emerald-400">{drillStreak}</span>
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setDrillSeed((s) => s + 1);
                  setDrillSelected(null);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Next Problem
              </button>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
              <p className="text-sm font-semibold text-slate-900 dark:text-white leading-relaxed">
                {currentDrill.prompt}
              </p>
              <div className="mt-4 grid grid-cols-2 gap-2.5">
                {currentDrill.options.map((opt, idx) => {
                  const chosen = drillSelected === idx;
                  const isCorrect = idx === currentDrill.correctIdx;
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => handleAnswerDrill(idx)}
                      className={`px-3 py-2.5 text-xs font-mono-num font-semibold rounded-lg border text-left transition-colors cursor-pointer ${
                        drillSelected === null
                          ? 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 hover:border-blue-600'
                          : isCorrect
                            ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-600 text-emerald-900 dark:text-emerald-200'
                            : chosen
                              ? 'bg-red-50 dark:bg-red-950/40 border-red-600 text-red-900 dark:text-red-200'
                              : 'opacity-50 border-slate-200 dark:border-slate-800'
                      }`}
                    >
                      {opt} {currentDrill.unit}
                    </button>
                  );
                })}
              </div>
              {drillSelected !== null && (
                <p className="mt-3 text-xs text-blue-700 dark:text-blue-400">
                  Shortcut: {currentDrill.hint}
                </p>
              )}
            </div>
          </div>

          <div className="lg:col-span-6 glass-surface rounded-2xl p-6 space-y-3">
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              Wall Street Speed Math &amp; Quant Rules
            </h2>
            <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
              {QUANT_SPEED_RULES.map((rule) => (
                <div
                  key={rule.name}
                  className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs"
                >
                  <p className="font-semibold text-slate-900 dark:text-white">{rule.name}</p>
                  <p className="font-mono-num text-blue-700 dark:text-blue-400 mt-0.5">{rule.formula}</p>
                  <p className="text-slate-600 dark:text-slate-400 mt-0.5">{rule.example}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* 5 Quant Practice Papers */}
        <div className="glass-surface rounded-2xl p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200 dark:border-slate-800">
            <div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                Quant Practice Question Papers ({ALL_QUANT_PAPERS.length} Papers)
              </h2>
              <p className="text-xs text-slate-500">
                Select any paper below, solve without a calculator, and verify step-by-step mental math tricks.
              </p>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {ALL_QUANT_PAPERS.map((p, idx) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => {
                    setActivePaperId(p.id);
                    setPaperAnswers({});
                    setPaperSubmitted(false);
                  }}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-lg border cursor-pointer ${
                    activePaperId === p.id
                      ? 'bg-blue-700 text-white border-blue-700'
                      : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700'
                  }`}
                >
                  Paper {idx + 1} ({p.level})
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">{activePaper.title}</h3>
              <p className="text-xs text-slate-500">
                {activePaper.topics.join(' · ')} · {activePaper.durationMinutes} min suggested
              </p>
            </div>
            {paperSubmitted && (
              <span className="inline-flex items-center gap-1.5 text-sm font-bold font-mono-num text-emerald-700 dark:text-emerald-400">
                <Award className="w-4 h-4" /> Score: {paperCorrect} / {activePaper.questions.length}
              </span>
            )}
          </div>

          <div className="space-y-4">
            {activePaper.questions.map((q, qIdx) => {
              const picked = paperAnswers[q.id];
              return (
                <div
                  key={q.id}
                  className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-3"
                >
                  <p className="text-sm font-medium text-slate-900 dark:text-white">
                    Q{qIdx + 1}. {q.prompt}
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {q.options.map((opt, oIdx) => {
                      const isSel = picked === oIdx;
                      const isRight = oIdx === q.correctIndex;
                      return (
                        <button
                          key={oIdx}
                          type="button"
                          disabled={paperSubmitted}
                          onClick={() => setPaperAnswers((prev) => ({ ...prev, [q.id]: oIdx }))}
                          className={`px-3 py-2 text-xs font-medium rounded-lg border text-left cursor-pointer ${
                            !paperSubmitted
                              ? isSel
                                ? 'bg-blue-50 dark:bg-blue-950/40 border-blue-600 text-blue-900 dark:text-blue-200'
                                : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700'
                              : isRight
                                ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-600 text-emerald-900 dark:text-emerald-200'
                                : isSel
                                  ? 'bg-red-50 dark:bg-red-950/40 border-red-600 text-red-900 dark:text-red-200'
                                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 opacity-60'
                          }`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                  {paperSubmitted && (
                    <div className="text-xs text-slate-600 dark:text-slate-300 pt-1">
                      <p className="font-mono-num text-blue-700 dark:text-blue-400">
                        Formula / Shortcut: {q.trickOrFormula}
                      </p>
                      <p className="mt-0.5">{q.solution}</p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="flex justify-end gap-3">
            {paperSubmitted ? (
              <button
                type="button"
                onClick={() => {
                  setPaperAnswers({});
                  setPaperSubmitted(false);
                }}
                className="px-4 py-2 text-xs font-semibold border border-slate-200 dark:border-slate-700 rounded-lg cursor-pointer"
              >
                Reset Paper
              </button>
            ) : (
              <button
                type="button"
                onClick={async () => {
                  setPaperSubmitted(true);
                  await awardXP(35);
                  showToast('Quant Paper graded! +35 XP earned');
                }}
                className="px-5 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg cursor-pointer"
              >
                Grade Quant Paper (+35 XP)
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  // TECH FINANCE SUITE: EXCEL, SQL, PYTHON
  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-5 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Code2 className="w-6 h-6 text-blue-700 dark:text-blue-400" />
            Excel, SQL &amp; Python for Finance Lab
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Step-by-step financial formulas, live interactive formula/SQL/Python sandboxes, and technical interview practice.
          </p>
        </div>

        <div className="flex flex-wrap gap-1 p-1 bg-slate-100 dark:bg-slate-900 rounded-lg">
          {[
            { id: 'excel', label: 'Excel for Finance', icon: FileSpreadsheet },
            { id: 'sql', label: 'SQL for Finance', icon: Database },
            { id: 'python', label: 'Python for Finance', icon: Code2 },
            { id: 'practice', label: 'Tech Practice Quiz', icon: Calculator },
          ].map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setTechTab(tab.id as typeof techTab)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                  techTab === tab.id
                    ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {techTab === 'excel' && (
        <div className="space-y-6">
          {/* Interactive Excel Formula Evaluator */}
          <div className="glass-surface rounded-2xl p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                Interactive Excel Finance Formula Tester
              </h2>
              <div className="flex gap-1.5">
                {(['PMT', 'FV', 'NPV', 'CAGR'] as const).map((f) => (
                  <button
                    key={f}
                    type="button"
                    onClick={() => setExcelFormulaType(f)}
                    className={`px-3 py-1 text-xs font-mono-num font-semibold rounded-lg border cursor-pointer ${
                      excelFormulaType === f
                        ? 'bg-emerald-700 text-white border-emerald-700'
                        : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    ={f}()
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div>
                <label className="block text-slate-500 mb-1">Annual Rate (%)</label>
                <input
                  type="number"
                  step="0.25"
                  value={exRate}
                  onChange={(e) => setExRate(Number(e.target.value))}
                  className="w-full px-3 py-2 font-mono-num border border-slate-200 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-950"
                />
              </div>
              <div>
                <label className="block text-slate-500 mb-1">Years (Nper)</label>
                <input
                  type="number"
                  value={exPeriods}
                  onChange={(e) => setExPeriods(Math.max(1, Number(e.target.value)))}
                  className="w-full px-3 py-2 font-mono-num border border-slate-200 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-950"
                />
              </div>
              <div>
                <label className="block text-slate-500 mb-1">
                  {excelFormulaType === 'CAGR' ? 'Start Value (₹)' : 'Principal / Outlay (₹)'}
                </label>
                <input
                  type="number"
                  value={exPrincipal}
                  onChange={(e) => setExPrincipal(Number(e.target.value))}
                  className="w-full px-3 py-2 font-mono-num border border-slate-200 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-950"
                />
              </div>
              <div>
                <label className="block text-slate-500 mb-1">
                  {excelFormulaType === 'CAGR' ? 'End Value (₹)' : 'Monthly PMT (₹)'}
                </label>
                <input
                  type="number"
                  value={exSecondary}
                  onChange={(e) => setExSecondary(Number(e.target.value))}
                  className="w-full px-3 py-2 font-mono-num border border-slate-200 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-950"
                />
              </div>
            </div>

            <div className="p-4 rounded-xl bg-slate-950 text-white border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <p className="text-[11px] text-slate-400">Formula Bar Output</p>
                <code className="text-xs font-mono-num text-emerald-400">{excelResult.syntax}</code>
                <p className="text-[11px] text-slate-400 mt-1">{excelResult.note}</p>
              </div>
              <div className="text-right">
                <p className="text-[11px] text-slate-400">Computed Cell Value</p>
                <p className="text-lg font-bold font-mono-num text-white">{excelResult.value}</p>
              </div>
            </div>
          </div>

          {/* Comprehensive Excel Finance Reference */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {EXCEL_FINANCE_FORMULAS.map((item) => (
              <div key={item.formula} className="glass-surface rounded-2xl p-5 space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">{item.formula}</h3>
                  <span className="text-[11px] text-blue-700 dark:text-blue-400 font-medium">{item.category}</span>
                </div>
                <code className="block p-2 rounded-lg bg-slate-950 text-emerald-400 font-mono-num">
                  {item.syntax}
                </code>
                <p className="text-slate-700 dark:text-slate-300 leading-relaxed">{item.financeUse}</p>
                <p className="text-slate-500 dark:text-slate-400">
                  <strong>How to Use:</strong> {item.stepByStep}
                </p>
                <p className="font-mono-num text-slate-700 dark:text-slate-300 bg-slate-50 dark:bg-slate-950 p-2 rounded border border-slate-200 dark:border-slate-800">
                  {item.example}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {techTab === 'sql' && (
        <div className="space-y-6">
          {/* Live Interactive SQL Query Sandbox */}
          <div className="glass-surface rounded-2xl p-6 space-y-4">
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              Interactive SQL Screener Sandbox (`company_financials` FY26 Table)
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div>
                <label className="block text-slate-500 mb-1">WHERE sector =</label>
                <select
                  value={sqlSector}
                  onChange={(e) => setSqlSector(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-950"
                >
                  {['All', 'IT Services', 'Auto', 'FMCG', 'Pharma', 'Banking', 'Energy'].map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-slate-500 mb-1">AND roe_pct &gt;= ({sqlMinRoe}%)</label>
                <input
                  type="range"
                  min={0}
                  max={40}
                  step={2}
                  value={sqlMinRoe}
                  onChange={(e) => setSqlMinRoe(Number(e.target.value))}
                  className="w-full accent-blue-700 mt-2"
                />
              </div>
              <div>
                <label className="block text-slate-500 mb-1">AND debt_to_equity &lt;= ({sqlMaxDe}x)</label>
                <input
                  type="range"
                  min={0.1}
                  max={7}
                  step={0.1}
                  value={sqlMaxDe}
                  onChange={(e) => setSqlMaxDe(Number(e.target.value))}
                  className="w-full accent-blue-700 mt-2"
                />
              </div>
              <div>
                <label className="block text-slate-500 mb-1">ORDER BY</label>
                <select
                  value={sqlOrderBy}
                  onChange={(e) => setSqlOrderBy(e.target.value as typeof sqlOrderBy)}
                  className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-950"
                >
                  <option value="ev_ebitda">ev_ebitda ASC</option>
                  <option value="roe_pct">roe_pct DESC</option>
                  <option value="ebitda_cr">ebitda_cr DESC</option>
                </select>
              </div>
            </div>

            <pre className="p-4 rounded-xl bg-slate-950 text-sky-300 text-xs font-mono-num overflow-x-auto border border-slate-800">
              {sqlQueryText}
            </pre>

            <div className="overflow-x-auto border border-slate-200 dark:border-slate-800 rounded-xl">
              <table className="w-full text-xs text-left">
                <thead className="bg-slate-50 dark:bg-slate-950 text-slate-500">
                  <tr>
                    <th className="px-3 py-2">ticker</th>
                    <th className="px-3 py-2">sector</th>
                    <th className="px-3 py-2 text-right">ebitda_cr</th>
                    <th className="px-3 py-2 text-right">roe_pct</th>
                    <th className="px-3 py-2 text-right">debt_to_equity</th>
                    <th className="px-3 py-2 text-right">ev_ebitda</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800 font-mono-num">
                  {sqlRows.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-3 py-6 text-center font-sans text-slate-500">
                        0 rows matched filter criteria. Relax ROE or Debt-to-Equity threshold above.
                      </td>
                    </tr>
                  ) : (
                    sqlRows.map((r) => (
                      <tr key={r.ticker} className="bg-white dark:bg-slate-900">
                        <td className="px-3 py-2 font-bold text-blue-700 dark:text-blue-400">{r.ticker}</td>
                        <td className="px-3 py-2 font-sans">{r.sector}</td>
                        <td className="px-3 py-2 text-right">{r.ebitda_cr.toLocaleString('en-IN')}</td>
                        <td className="px-3 py-2 text-right text-emerald-700 dark:text-emerald-400">{r.roe_pct}%</td>
                        <td className="px-3 py-2 text-right">{r.debt_to_equity}x</td>
                        <td className="px-3 py-2 text-right font-semibold">{r.ev_ebitda}x</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {SQL_FINANCE_MODULES.map((m) => (
              <div key={m.title} className="glass-surface rounded-2xl p-5 space-y-2.5 text-xs">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">{m.title}</h3>
                <pre className="p-3 rounded-lg bg-slate-950 text-sky-300 font-mono-num overflow-x-auto">
                  {m.syntax}
                </pre>
                <p className="text-slate-600 dark:text-slate-300 leading-relaxed">{m.explanation}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {techTab === 'python' && (
        <div className="space-y-6">
          {/* Interactive Python Risk & Monte Carlo Runner */}
          <div className="glass-surface rounded-2xl p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                Interactive Python Quant &amp; Monte Carlo Parameter Runner
              </h2>
              <span className="inline-flex items-center gap-1.5 text-xs font-mono-num text-emerald-700 dark:text-emerald-400 font-semibold">
                <Play className="w-3.5 h-3.5" /> pandas + numpy Engine
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div>
                <label className="block text-slate-500 mb-1">Spot Price S₀ (₹)</label>
                <input
                  type="number"
                  value={pySpot}
                  onChange={(e) => setPySpot(Math.max(10, Number(e.target.value)))}
                  className="w-full px-3 py-2 font-mono-num border border-slate-200 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-950"
                />
              </div>
              <div>
                <label className="block text-slate-500 mb-1">Expected Return μ (%)</label>
                <input
                  type="number"
                  value={pyDrift}
                  onChange={(e) => setPyDrift(Number(e.target.value))}
                  className="w-full px-3 py-2 font-mono-num border border-slate-200 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-950"
                />
              </div>
              <div>
                <label className="block text-slate-500 mb-1">Annual Vol σ (%)</label>
                <input
                  type="number"
                  value={pyVol}
                  onChange={(e) => setPyVol(Math.max(1, Number(e.target.value)))}
                  className="w-full px-3 py-2 font-mono-num border border-slate-200 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-950"
                />
              </div>
              <div>
                <label className="block text-slate-500 mb-1">Book Size (₹)</label>
                <input
                  type="number"
                  value={pyPortfolioVal}
                  onChange={(e) => setPyPortfolioVal(Math.max(1000, Number(e.target.value)))}
                  className="w-full px-3 py-2 font-mono-num border border-slate-200 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-950"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 p-4 rounded-xl bg-slate-950 text-white border border-slate-800 text-xs font-mono-num">
              <div>
                <p className="text-[11px] text-slate-400">Daily Volatility</p>
                <p className="text-base font-bold">{pythonOutput.dailySigmaPct}%</p>
              </div>
              <div>
                <p className="text-[11px] text-slate-400">Sharpe (Rf=6.8%)</p>
                <p className="text-base font-bold text-blue-400">{pythonOutput.sharpe}</p>
              </div>
              <div>
                <p className="text-[11px] text-slate-400">1-Day 99% VaR</p>
                <p className="text-base font-bold text-red-400">{pythonOutput.var99}</p>
              </div>
              <div>
                <p className="text-[11px] text-slate-400">1Y GBM Median</p>
                <p className="text-base font-bold text-emerald-400">{pythonOutput.median1Y}</p>
              </div>
              <div>
                <p className="text-[11px] text-slate-400">5% – 95% Band</p>
                <p className="text-xs font-bold mt-1">{pythonOutput.p05} – {pythonOutput.p95}</p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-4 space-y-2">
              {PYTHON_FINANCE_MODULES.map((m, idx) => (
                <button
                  key={m.title}
                  type="button"
                  onClick={() => setPySelectedModuleIdx(idx)}
                  className={`w-full p-3.5 text-left rounded-xl border text-xs cursor-pointer ${
                    pySelectedModuleIdx === idx
                      ? 'bg-blue-700 text-white border-blue-700 font-semibold'
                      : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800'
                  }`}
                >
                  {m.title}
                </button>
              ))}
            </div>
            <div className="lg:col-span-8 glass-surface rounded-2xl p-6 space-y-3">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                {PYTHON_FINANCE_MODULES[pySelectedModuleIdx].title}
              </h3>
              <pre className="p-4 rounded-xl bg-slate-950 text-amber-300 text-xs font-mono-num overflow-x-auto border border-slate-800">
                {PYTHON_FINANCE_MODULES[pySelectedModuleIdx].code}
              </pre>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                {PYTHON_FINANCE_MODULES[pySelectedModuleIdx].explanation}
              </p>
            </div>
          </div>
        </div>
      )}

      {techTab === 'practice' && (
        <div className="glass-surface rounded-2xl p-6 space-y-4">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            Excel, SQL &amp; Python Interview Practice Questions
          </h2>
          <div className="space-y-4">
            {TECH_PRACTICE_QUESTIONS.map((item, idx) => {
              const chosen = techPracticeAns[idx];
              const answered = chosen !== undefined;
              return (
                <div
                  key={idx}
                  className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-3"
                >
                  <p className="text-xs font-semibold text-blue-700 dark:text-blue-400">
                    {item.tool} Finance Check
                  </p>
                  <p className="text-sm font-medium text-slate-900 dark:text-white">{item.q}</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {item.opts.map((opt, oIdx) => {
                      const isRight = oIdx === item.ans;
                      const isSel = chosen === oIdx;
                      return (
                        <button
                          key={oIdx}
                          type="button"
                          onClick={() => setTechPracticeAns((p) => ({ ...p, [idx]: oIdx }))}
                          className={`px-3 py-2 text-xs rounded-lg border text-left cursor-pointer ${
                            !answered
                              ? 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 hover:border-blue-600'
                              : isRight
                                ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-600 text-emerald-900 dark:text-emerald-200'
                                : isSel
                                  ? 'bg-red-50 dark:bg-red-950/40 border-red-600 text-red-900 dark:text-red-200'
                                  : 'opacity-50 border-slate-200 dark:border-slate-800'
                          }`}
                        >
                          <span className="inline-flex items-center gap-1.5">
                            {answered && isRight && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />}
                            {answered && isSel && !isRight && <XCircle className="w-3.5 h-3.5 text-red-600 shrink-0" />}
                            <span>{opt}</span>
                          </span>
                        </button>
                      );
                    })}
                  </div>
                  {answered && (
                    <p className="text-xs text-slate-600 dark:text-slate-300">{item.exp}</p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
