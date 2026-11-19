'use client';

import React, { useMemo, useState } from 'react';
import {
  ResponsiveContainer,
  ComposedChart,
  Line,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ReferenceLine,
  LineChart,
} from 'recharts';
import {
  FlaskConical,
  Sigma,
  TrendingUp,
  ShieldAlert,
  Building2,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Sparkles,
} from 'lucide-react';

interface TechScenario {
  id: string;
  name: string;
  badge: string;
  summary: string;
  adx: number;
  plusDi: number;
  minusDi: number;
  question: string;
  options: string[];
  correctIdx: number;
  rationale: string;
  data: {
    bar: string;
    price: number;
    ema13: number;
    ema21: number;
    ema34: number;
    rsi: number;
    volume: number;
  }[];
}

const TECH_SCENARIOS: TechScenario[] = [
  {
    id: 'ema-pullback',
    name: '13/21/34 EMA Bullish Ribbon Pullback',
    badge: 'Bullish Trend Continuation',
    summary:
      'Official NISM XV Workbook pattern: Price > 13 EMA > 21 EMA > 34 EMA during an uptrend; pullback finds support near 21 EMA while RSI holds the 44–45 bull-market floor.',
    adx: 31,
    plusDi: 29,
    minusDi: 13,
    question: 'Based on the NISM workbook EMA ribbon & RSI regime, what is the primary technical signal at bar W10?',
    options: [
      'Bullish trend continuation pullback (buy-on-dip near 21 EMA with RSI holding 44–45 floor)',
      'Confirmed Death Cross bear market reversal',
      'Non-trending choppy sideways market (ADX < 15)',
    ],
    correctIdx: 0,
    rationale:
      'All three EMAs (13 > 21 > 34) slope upward, ADX > 25 with +DI > −DI confirms strong uptrend, and RSI rebounding at ~45 reflects bull-market support.',
    data: [
      { bar: 'W1', price: 210, ema13: 205, ema21: 201, ema34: 196, rsi: 56, volume: 42 },
      { bar: 'W2', price: 218, ema13: 210, ema21: 205, ema34: 199, rsi: 61, volume: 48 },
      { bar: 'W3', price: 229, ema13: 216, ema21: 210, ema34: 203, rsi: 67, volume: 58 },
      { bar: 'W4', price: 238, ema13: 222, ema21: 215, ema34: 207, rsi: 71, volume: 64 },
      { bar: 'W5', price: 231, ema13: 225, ema21: 218, ema34: 210, rsi: 58, volume: 36 },
      { bar: 'W6', price: 224, ema13: 224, ema21: 219, ema34: 212, rsi: 46, volume: 31 },
      { bar: 'W7', price: 222, ema13: 224, ema21: 220, ema34: 214, rsi: 44, volume: 29 },
      { bar: 'W8', price: 234, ema13: 227, ema21: 222, ema34: 216, rsi: 57, volume: 62 },
      { bar: 'W9', price: 246, ema13: 232, ema21: 226, ema34: 219, rsi: 64, volume: 74 },
      { bar: 'W10', price: 256, ema13: 239, ema21: 231, ema34: 223, rsi: 69, volume: 81 },
    ],
  },
  {
    id: 'bearish-div',
    name: 'Bearish RSI Divergence at Rally Peak',
    badge: 'Bearish Reversal Warning',
    summary:
      'Price pushes to a marginal Higher High (₹545 vs ₹525), but 14-period RSI prints a distinct Lower High (63 vs 77) on declining breakout volume.',
    adx: 24,
    plusDi: 21,
    minusDi: 19,
    question: 'What does Higher High in Price paired with Lower High in RSI warn an analyst to expect?',
    options: [
      'Waning upward momentum (Bearish Divergence) — tighten trailing stop or avoid chasing breakout',
      'Accelerating institutional buying strength',
      'Mandatory bullish continuation for next 24 months',
    ],
    correctIdx: 0,
    rationale:
      'Negative/Bearish RSI divergence reveals buyers are losing internal momentum despite optically higher prices, frequently preceding sharp corrections.',
    data: [
      { bar: 'D1', price: 450, ema13: 440, ema21: 432, ema34: 422, rsi: 58, volume: 55 },
      { bar: 'D2', price: 472, ema13: 452, ema21: 441, ema34: 429, rsi: 66, volume: 70 },
      { bar: 'D3', price: 505, ema13: 468, ema21: 453, ema34: 438, rsi: 74, volume: 88 },
      { bar: 'D4', price: 525, ema13: 484, ema21: 466, ema34: 448, rsi: 77, volume: 92 },
      { bar: 'D5', price: 502, ema13: 490, ema21: 474, ema34: 455, rsi: 61, volume: 49 },
      { bar: 'D6', price: 518, ema13: 497, ema21: 482, ema34: 462, rsi: 64, volume: 52 },
      { bar: 'D7', price: 536, ema13: 507, ema21: 490, ema34: 470, rsi: 65, volume: 44 },
      { bar: 'D8', price: 545, ema13: 516, ema21: 498, ema34: 478, rsi: 63, volume: 36 },
      { bar: 'D9', price: 519, ema13: 517, ema21: 502, ema34: 483, rsi: 51, volume: 78 },
      { bar: 'D10', price: 492, ema13: 511, ema21: 501, ema34: 485, rsi: 42, volume: 95 },
    ],
  },
  {
    id: 'adx-downtrend',
    name: 'ADX > 25 Strong Bearish Downtrend Trap',
    badge: 'Classic NISM Exam Trap',
    summary:
      'ADX surges to 39 while −DI (36) dominates +DI (11), Price stays below downward-sloping 13 < 21 < 34 EMAs, and RSI stalls below the 50–55 bear-market resistance zone.',
    adx: 39,
    plusDi: 11,
    minusDi: 36,
    question: 'A candidate sees ADX = 39 and calls it a "strong bull run." What is the correct NISM Series-XV diagnosis?',
    options: [
      'Incorrect — ADX measures trend STRENGTH only; with −DI (36) > +DI (11), ADX = 39 confirms a STRONG DOWNTREND',
      'Correct — ADX > 25 always signals a bullish market',
      'Neutral — ADX is only used for bond duration',
    ],
    correctIdx: 0,
    rationale:
      'ADX is non-directional! Always pair ADX with +DI vs −DI and EMA stacking (34 > 21 > 13 > Price confirms bearish trend).',
    data: [
      { bar: 'W1', price: 420, ema13: 426, ema21: 432, ema34: 440, rsi: 48, volume: 45 },
      { bar: 'W2', price: 405, ema13: 418, ema21: 426, ema34: 435, rsi: 41, volume: 58 },
      { bar: 'W3', price: 392, ema13: 409, ema21: 419, ema34: 429, rsi: 36, volume: 65 },
      { bar: 'W4', price: 404, ema13: 407, ema21: 416, ema34: 425, rsi: 49, volume: 40 },
      { bar: 'W5', price: 388, ema13: 401, ema21: 411, ema34: 420, rsi: 39, volume: 72 },
      { bar: 'W6', price: 370, ema13: 391, ema21: 403, ema34: 413, rsi: 32, volume: 84 },
      { bar: 'W7', price: 378, ema13: 387, ema21: 398, ema34: 408, rsi: 44, volume: 38 },
      { bar: 'W8', price: 356, ema13: 377, ema21: 390, ema34: 401, rsi: 31, volume: 90 },
      { bar: 'W9', price: 342, ema13: 366, ema21: 381, ema34: 393, rsi: 28, volume: 96 },
      { bar: 'W10', price: 330, ema13: 355, ema21: 371, ema34: 384, rsi: 26, volume: 102 },
    ],
  },
  {
    id: 'asc-triangle',
    name: 'Ascending Triangle Breakout & Polarity',
    badge: 'Bullish Breakout + Volume',
    summary:
      'Flat horizontal resistance at ₹300 tested three times while buyers form rising higher lows (₹260 → ₹274 → ₹288), culminating in a 2.5× volume breakout above ₹300.',
    adx: 28,
    plusDi: 31,
    minusDi: 14,
    question: 'If ₹300 resistance breaks decisively on 2.5× volume (base height ₹40 from ₹260 to ₹300), what are the classical measured target and role of ₹300 on pullback?',
    options: [
      'Target ₹340, and broken resistance ₹300 turns into new Support (Principle of Polarity)',
      'Target ₹260, and ₹300 remains permanent resistance',
      'Target ₹600 with zero stop-loss risk',
    ],
    correctIdx: 0,
    rationale:
      'Measured move = Breakout (₹300) + Pattern Height (₹300 − ₹260 = ₹40) = ₹340; per Polarity Principle, broken resistance becomes support.',
    data: [
      { bar: 'D1', price: 298, ema13: 284, ema21: 279, ema34: 274, rsi: 59, volume: 45 },
      { bar: 'D2', price: 262, ema13: 278, ema21: 276, ema34: 272, rsi: 43, volume: 38 },
      { bar: 'D3', price: 299, ema13: 284, ema21: 280, ema34: 275, rsi: 58, volume: 47 },
      { bar: 'D4', price: 274, ema13: 282, ema21: 279, ema34: 275, rsi: 48, volume: 34 },
      { bar: 'D5', price: 300, ema13: 287, ema21: 282, ema34: 278, rsi: 60, volume: 51 },
      { bar: 'D6', price: 288, ema13: 288, ema21: 284, ema34: 280, rsi: 53, volume: 32 },
      { bar: 'D7', price: 312, ema13: 294, ema21: 288, ema34: 283, rsi: 68, volume: 112 },
      { bar: 'D8', price: 303, ema13: 297, ema21: 290, ema34: 285, rsi: 61, volume: 56 },
      { bar: 'D9', price: 324, ema13: 304, ema21: 295, ema34: 289, rsi: 70, volume: 98 },
      { bar: 'D10', price: 342, ema13: 314, ema21: 303, ema34: 295, rsi: 74, volume: 108 },
    ],
  },
];

const DEFAULT_AUDIT_TEXT = `SEBI Registration No: INH000012345 | ABC Equity Research
Company: Apex Industrial Pumps Ltd (NSE: APEXIND) | Rating: BUY | CMP: ₹480 | 12M Target: ₹590 (+22.9%)

[FACT SECTION]
- FY25 Revenue: ₹2,400 Cr (+16% YoY), EBITDA Margin: 21.5%, Net Debt/Equity: 0.15x.
- 3-Year Daily Closing Price Chart included on Page 2.

[ANALYST VIEW & VALUATION]
- We value APEXIND at 18x FY27E EPS using DCF & EV/EBITDA cross-check.
- Risks: Copper price volatility and municipal capex delays.

[MANDATORY DISCLOSURES]
- Financial Interest: Research Analyst & associates hold 0% (<1% ownership) in APEXIND.
- AI Tool Disclosure: AI tools were used strictly for transcript summarization; all financial models & ratings are independently verified by the RA.
- Standard Warning: Investment in securities market are subject to market risks. Read all the related documents carefully before investing. Registration granted by SEBI and certification from NISM in no way guarantee performance of the intermediary or provide any assurance of returns to investors.`;

const VIOLATION_SAMPLE_TEXT = `BEST NO. 1 RESEARCH ANALYST IN INDIA!
Guaranteed 100% Assured Multibagger Returns on Apex Pumps — Zero Risk Jackpot Call!
We display the SEBI Logo as proof of 99% accuracy. Pay 20% profit sharing fee on your gains!
CMP: ₹480 → Target: ₹1,500 in 30 days!`;

export default function NismAnalystLabView() {
  const [activeLab, setActiveLab] = useState<'formulas' | 'technical' | 'compliance' | 'corpactions'>(
    'formulas'
  );

  // =========================================================================
  // LAB 1 STATE: 40-Formula Workbench
  // =========================================================================
  const [ddmD0, setDdmD0] = useState(12);
  const [ddmG, setDdmG] = useState(6.0);
  const [rf, setRf] = useState(7.0);
  const [beta, setBeta] = useState(1.15);
  const [rm, setRm] = useState(12.5);
  const [bondMacDur, setBondMacDur] = useState(6.0);
  const [bondYtm, setBondYtm] = useState(8.0);
  const [yieldShockBps, setYieldShockBps] = useState(50);
  const [hedgeRho, setHedgeRho] = useState(0.92);
  const [hedgeSigS, setHedgeSigS] = useState(16);
  const [hedgeSigF, setHedgeSigF] = useState(20);
  const [copperQtyKg, setCopperQtyKg] = useState(50000);

  const capmKe = rf + beta * (rm - rf);
  const ddmValid = capmKe > ddmG;
  const ddmValue = ddmValid ? (ddmD0 * (1 + ddmG / 100)) / ((capmKe - ddmG) / 100) : 0;
  const modDuration = bondMacDur / (1 + bondYtm / 100);
  const bondPctShock = -modDuration * (yieldShockBps / 100);
  const optHedgeRatio = hedgeRho * (hedgeSigS / hedgeSigF);
  const mcxCopperLots = Math.round((optHedgeRatio * copperQtyKg) / 2500);

  const ddmCurveData = useMemo(() => {
    const pts: { growth: string; fairValue: number }[] = [];
    for (let g = 2; g <= 10; g += 1) {
      if (capmKe > g + 0.5) {
        const val = (ddmD0 * (1 + g / 100)) / ((capmKe - g) / 100);
        pts.push({ growth: `${g}%`, fairValue: Number(val.toFixed(1)) });
      }
    }
    return pts;
  }, [ddmD0, capmKe]);

  // =========================================================================
  // LAB 2 STATE: Technical Analysis Chart Lab
  // =========================================================================
  const [scenarioId, setScenarioId] = useState(TECH_SCENARIOS[0].id);
  const [showEmas, setShowEmas] = useState(true);
  const [showRsi, setShowRsi] = useState(true);
  const [techPick, setTechPick] = useState<number | null>(null);

  const activeScenario =
    TECH_SCENARIOS.find((s) => s.id === scenarioId) || TECH_SCENARIOS[0];

  // =========================================================================
  // LAB 3 STATE: SEBI Compliance & Report Auditor
  // =========================================================================
  const [auditText, setAuditText] = useState(DEFAULT_AUDIT_TEXT);

  const complianceAudit = useMemo(() => {
    const lower = auditText.toLowerCase();
    const redFlags: { rule: string; detail: string }[] = [];
    const prohibitedChecks: [RegExp, string, string][] = [
      [/(guaranteed|assured|risk-free|zero risk)/i, 'SEBI Ad Code Violation', 'Prohibits any claim of guaranteed, assured, or risk-free returns.'],
      [/(best|no\.?\s*1|number one|topmost|99% accuracy)/i, 'Superlative Claim Violation', 'SEBI Advertisement Code bans unverified superlatives ("Best", "No. 1", accuracy boasts).'],
      [/sebi\s*logo/i, 'SEBI Logo Misuse', 'Using SEBI logo in advertisements or reports is strictly prohibited.'],
      [/(profit\s*sharing|performance\s*fee|20%\s*profit)/i, 'Illegal Fee Structure', 'SEBI RA Regulations prohibit profit-sharing or performance-linked fees (cap ₹1.51L/yr per family).'],
      [/(jackpot|multibagger|sure\s*shot)/i, 'Promotional Hype Language', 'Sensational/promotional stock-tip wording violates SEBI RA Code of Conduct.'],
    ];
    prohibitedChecks.forEach(([regex, rule, detail]) => {
      if (regex.test(lower)) redFlags.push({ rule, detail });
    });

    const mandatoryChecks: { label: string; passed: boolean }[] = [
      { label: 'SEBI Registration No. disclosed (INH...)', passed: /inh\d{6,}|sebi registration/i.test(auditText) },
      { label: 'Fact vs Analyst View clearly separated', passed: /fact/i.test(auditText) && /view|valuation/i.test(auditText) },
      { label: '1% Ownership / Financial Interest disclosure (Reg 19)', passed: /1%|ownership|financial interest/i.test(auditText) },
      { label: 'Standard Market Risk & No-Guarantee Warning', passed: /subject to market risks/i.test(auditText) },
      { label: '3-Year Historical Price Chart reference', passed: /price chart|closing price/i.test(auditText) },
      { label: 'AI Tool Usage & Responsibility Disclosure', passed: /ai tool|artificial intelligence/i.test(auditText) },
    ];

    const passedMandatory = mandatoryChecks.filter((c) => c.passed).length;
    const isCompliant = redFlags.length === 0 && passedMandatory === mandatoryChecks.length;
    return { redFlags, mandatoryChecks, passedMandatory, isCompliant };
  }, [auditText]);

  // =========================================================================
  // LAB 4 STATE: Corporate Actions & GSM/ASM Simulator
  // =========================================================================
  const [cumPrice, setCumPrice] = useState(500);
  const [rightsSubPrice, setRightsSubPrice] = useState(350);
  const [rightsOld, setRightsOld] = useState(4);
  const [rightsNew, setRightsNew] = useState(1);
  const [buybackPe, setBuybackPe] = useState(14);
  const [cashYieldAfterTax, setCashYieldAfterTax] = useState(5.2);
  const [promoterPostDelistPct, setPromoterPostDelistPct] = useState(91.5);
  const [stock6mGainPct, setStock6mGainPct] = useState(210);
  const [stockNetWorthCr, setStockNetWorthCr] = useState(4.5);

  const terp = (rightsOld * cumPrice + rightsNew * rightsSubPrice) / (rightsOld + rightsNew);
  const rightValue = Math.max(0, terp - rightsSubPrice);
  const earningsYield = buybackPe > 0 ? (1 / buybackPe) * 100 : 0;
  const buybackAccretive = earningsYield > cashYieldAfterTax;
  const delistingSuccess = promoterPostDelistPct >= 90;
  const gsmRisk = stock6mGainPct > 150 && stockNetWorthCr < 10;

  return (
    <div className="space-y-6">
      {/* Header & Lab Switcher */}
      <div className="glass-surface rounded-2xl p-6 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-blue-700 dark:text-blue-400 flex items-center gap-1.5">
            <FlaskConical className="w-4 h-4" />
            NISM SERIES-XV INTERACTIVE RESEARCH ANALYST LAB
          </p>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white mt-0.5">
            Practical Valuation, Technical Charting, SEBI Compliance &amp; Corporate Actions Sandboxes
          </h1>
        </div>

        <div className="flex flex-wrap gap-1.5 bg-slate-100 dark:bg-slate-900 p-1 rounded-xl shrink-0">
          {[
            { id: 'formulas' as const, label: 'Valuation & Hedge Workbench', icon: Sigma },
            { id: 'technical' as const, label: 'Technical Chart Lab (15m)', icon: TrendingUp },
            { id: 'compliance' as const, label: 'SEBI Report Auditor', icon: ShieldAlert },
            { id: 'corpactions' as const, label: 'Corp Actions & GSM', icon: Building2 },
          ].map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveLab(tab.id)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                  activeLab === tab.id
                    ? 'bg-blue-700 text-white'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* ================================================================= */}
      {/* LAB 1: 40-FORMULA VALUATION, BOND DURATION & COMMODITY HEDGE      */}
      {/* ================================================================= */}
      {activeLab === 'formulas' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Parameter Controls */}
          <div className="lg:col-span-5 glass-surface rounded-2xl p-5 space-y-5">
            <div>
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                1. Equity CAPM &amp; Gordon Growth DDM Controls
              </h2>
              <div className="space-y-3 mt-3 text-xs">
                <label className="block">
                  <div className="flex justify-between mb-1">
                    <span>Current Dividend D0 (₹)</span>
                    <span className="font-mono-num font-bold">₹{ddmD0}</span>
                  </div>
                  <input
                    type="range"
                    min={2}
                    max={40}
                    step={1}
                    value={ddmD0}
                    onChange={(e) => setDdmD0(Number(e.target.value))}
                    className="w-full accent-blue-700"
                  />
                </label>

                <label className="block">
                  <div className="flex justify-between mb-1">
                    <span>Perpetual Growth Rate g (%)</span>
                    <span className="font-mono-num font-bold">{ddmG.toFixed(1)}%</span>
                  </div>
                  <input
                    type="range"
                    min={1}
                    max={11}
                    step={0.5}
                    value={ddmG}
                    onChange={(e) => setDdmG(Number(e.target.value))}
                    className="w-full accent-blue-700"
                  />
                </label>

                <label className="block">
                  <div className="flex justify-between mb-1">
                    <span>Risk-Free Rate Rf (%) · Market Rm (%)</span>
                    <span className="font-mono-num font-bold">
                      {rf.toFixed(1)}% / {rm.toFixed(1)}%
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="range"
                      min={4}
                      max={9}
                      step={0.2}
                      value={rf}
                      onChange={(e) => setRf(Number(e.target.value))}
                      className="w-full accent-blue-700"
                    />
                    <input
                      type="range"
                      min={9}
                      max={16}
                      step={0.5}
                      value={rm}
                      onChange={(e) => setRm(Number(e.target.value))}
                      className="w-full accent-blue-700"
                    />
                  </div>
                </label>

                <label className="block">
                  <div className="flex justify-between mb-1">
                    <span>Stock Beta (β)</span>
                    <span className="font-mono-num font-bold">{beta.toFixed(2)}</span>
                  </div>
                  <input
                    type="range"
                    min={0.5}
                    max={2.0}
                    step={0.05}
                    value={beta}
                    onChange={(e) => setBeta(Number(e.target.value))}
                    className="w-full accent-blue-700"
                  />
                </label>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-3 text-xs">
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                2. Bond Modified Duration Shock (Ch 3)
              </h2>
              <label className="block">
                <div className="flex justify-between mb-1">
                  <span>Macaulay Duration (Years) · YTM (%)</span>
                  <span className="font-mono-num font-bold">
                    {bondMacDur.toFixed(1)}y @ {bondYtm.toFixed(1)}%
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="range"
                    min={1}
                    max={12}
                    step={0.5}
                    value={bondMacDur}
                    onChange={(e) => setBondMacDur(Number(e.target.value))}
                    className="w-full accent-emerald-600"
                  />
                  <input
                    type="range"
                    min={5}
                    max={12}
                    step={0.5}
                    value={bondYtm}
                    onChange={(e) => setBondYtm(Number(e.target.value))}
                    className="w-full accent-emerald-600"
                  />
                </div>
              </label>
              <label className="block">
                <div className="flex justify-between mb-1">
                  <span>RBI Yield Shock Δy (bps)</span>
                  <span className="font-mono-num font-bold">
                    {yieldShockBps > 0 ? `+${yieldShockBps}` : yieldShockBps} bps
                  </span>
                </div>
                <input
                  type="range"
                  min={-150}
                  max={150}
                  step={25}
                  value={yieldShockBps}
                  onChange={(e) => setYieldShockBps(Number(e.target.value))}
                  className="w-full accent-emerald-600"
                />
              </label>
            </div>

            <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-3 text-xs">
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                3. MCX Copper Optimal Hedge Ratio (Ch 11)
              </h2>
              <label className="block">
                <div className="flex justify-between mb-1">
                  <span>Correlation ρ · Spot σS% · Futures σF%</span>
                  <span className="font-mono-num font-bold">
                    {hedgeRho.toFixed(2)} | {hedgeSigS}% / {hedgeSigF}%
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <input
                    type="range"
                    min={0.5}
                    max={1.0}
                    step={0.02}
                    value={hedgeRho}
                    onChange={(e) => setHedgeRho(Number(e.target.value))}
                    className="w-full accent-amber-600"
                  />
                  <input
                    type="range"
                    min={8}
                    max={30}
                    step={1}
                    value={hedgeSigS}
                    onChange={(e) => setHedgeSigS(Number(e.target.value))}
                    className="w-full accent-amber-600"
                  />
                  <input
                    type="range"
                    min={8}
                    max={30}
                    step={1}
                    value={hedgeSigF}
                    onChange={(e) => setHedgeSigF(Number(e.target.value))}
                    className="w-full accent-amber-600"
                  />
                </div>
              </label>
              <label className="block">
                <div className="flex justify-between mb-1">
                  <span>Physical Copper Exposure (kg · MCX lot = 2,500 kg)</span>
                  <span className="font-mono-num font-bold">{copperQtyKg.toLocaleString('en-IN')} kg</span>
                </div>
                <input
                  type="range"
                  min={10000}
                  max={200000}
                  step={5000}
                  value={copperQtyKg}
                  onChange={(e) => setCopperQtyKg(Number(e.target.value))}
                  className="w-full accent-amber-600"
                />
              </label>
            </div>
          </div>

          {/* Right Live Visual Stage */}
          <div className="lg:col-span-7 space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="glass-surface rounded-2xl p-4">
                <p className="text-[11px] text-slate-500">CAPM Cost of Equity (Ke)</p>
                <p className="text-2xl font-extrabold font-mono-num text-blue-700 dark:text-blue-400 mt-1">
                  {capmKe.toFixed(2)}%
                </p>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  DDM Fair Value:{' '}
                  <strong className="text-slate-900 dark:text-white">
                    {ddmValid ? `₹${ddmValue.toFixed(2)}` : 'Invalid (g ≥ Ke)'}
                  </strong>
                </p>
              </div>

              <div className="glass-surface rounded-2xl p-4">
                <p className="text-[11px] text-slate-500">Bond Modified Duration</p>
                <p className="text-2xl font-extrabold font-mono-num text-emerald-700 dark:text-emerald-400 mt-1">
                  {modDuration.toFixed(2)} yrs
                </p>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Price Impact:{' '}
                  <strong className={bondPctShock >= 0 ? 'text-emerald-700' : 'text-rose-700'}>
                    {bondPctShock >= 0 ? `+${bondPctShock.toFixed(2)}%` : `${bondPctShock.toFixed(2)}%`}
                  </strong>
                </p>
              </div>

              <div className="glass-surface rounded-2xl p-4">
                <p className="text-[11px] text-slate-500">Optimal Hedge h* &amp; Lots</p>
                <p className="text-2xl font-extrabold font-mono-num text-amber-700 dark:text-amber-400 mt-1">
                  {optHedgeRatio.toFixed(3)}
                </p>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  MCX Contracts: <strong className="text-slate-900 dark:text-white">{mcxCopperLots} lots</strong>
                </p>
              </div>
            </div>

            <div className="glass-surface rounded-2xl p-5 space-y-3">
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  Gordon Growth Sensitivity Curve (Intrinsic Value vs Terminal Growth g)
                </h3>
                <p className="text-xs text-slate-500">
                  Observe non-linear valuation convexity as g approaches Ke ({capmKe.toFixed(2)}%) — why NISM warns against aggressive terminal growth assumptions!
                </p>
              </div>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={ddmCurveData} margin={{ top: 10, right: 16, left: 0, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis dataKey="growth" tick={{ fontSize: 11, fill: '#64748b' }} />
                    <YAxis tick={{ fontSize: 11, fill: '#64748b' }} unit="₹" />
                    <Tooltip formatter={(v: unknown) => [`₹${Number(v).toFixed(2)}`, 'Fair Value P0']} />
                    <Line
                      type="monotone"
                      dataKey="fairValue"
                      stroke="#1d4ed8"
                      strokeWidth={2.5}
                      dot={{ r: 4 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* LAB 2: TECHNICAL ANALYSIS & DOW THEORY LIVE CHART LAB (15% WT)    */}
      {/* ================================================================= */}
      {activeLab === 'technical' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Controls & Scenario Picker */}
          <div className="lg:col-span-4 glass-surface rounded-2xl p-5 space-y-4">
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">
              Select NISM XV Technical Scenario
            </h2>
            <div className="space-y-2">
              {TECH_SCENARIOS.map((sc) => (
                <button
                  key={sc.id}
                  type="button"
                  onClick={() => {
                    setScenarioId(sc.id);
                    setTechPick(null);
                  }}
                  className={`w-full text-left p-3 rounded-xl border text-xs cursor-pointer transition-colors ${
                    sc.id === activeScenario.id
                      ? 'bg-blue-700 text-white border-blue-700'
                      : 'bg-white/80 dark:bg-slate-950/80 border-slate-200 dark:border-slate-800 hover:border-blue-400'
                  }`}
                >
                  <p className="font-bold">{sc.name}</p>
                  <p className={`text-[11px] mt-0.5 ${sc.id === activeScenario.id ? 'text-blue-100' : 'text-slate-500'}`}>
                    {sc.badge}
                  </p>
                </button>
              ))}
            </div>

            <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-2 text-xs">
              <p className="font-bold text-slate-900 dark:text-white">Indicator Overlays</p>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={showEmas}
                  onChange={(e) => setShowEmas(e.target.checked)}
                />
                Show 13 / 21 / 34 EMA Ribbon (Official Workbook)
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={showRsi}
                  onChange={(e) => setShowRsi(e.target.checked)}
                />
                Show 14-Period RSI Oscillator Panel
              </label>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-1.5 text-xs">
              <p className="font-bold text-slate-900 dark:text-white">ADX / DMI Telemetry</p>
              <div className="grid grid-cols-3 gap-2 font-mono-num text-center pt-1">
                <div className="p-2 rounded-lg bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                  <span className="text-[10px] text-slate-500 block">ADX</span>
                  <strong>{activeScenario.adx}</strong>
                </div>
                <div className="p-2 rounded-lg bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                  <span className="text-[10px] text-emerald-600 block">+DI</span>
                  <strong>{activeScenario.plusDi}</strong>
                </div>
                <div className="p-2 rounded-lg bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                  <span className="text-[10px] text-rose-600 block">−DI</span>
                  <strong>{activeScenario.minusDi}</strong>
                </div>
              </div>
              <p className="text-[11px] text-slate-600 dark:text-slate-400 pt-1">
                {activeScenario.summary}
              </p>
            </div>
          </div>

          {/* Interactive Chart + Diagnosis Quiz */}
          <div className="lg:col-span-8 space-y-4">
            <div className="glass-surface rounded-2xl p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  {activeScenario.name} — Price, Volume &amp; EMA 13/21/34
                </h3>
                <span className="text-[11px] font-mono-num text-slate-500">
                  Blue: Price · Green: 13 EMA · Amber: 21 EMA · Rose: 34 EMA
                </span>
              </div>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <ComposedChart data={activeScenario.data} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis dataKey="bar" tick={{ fontSize: 11, fill: '#64748b' }} />
                    <YAxis yAxisId="price" domain={['auto', 'auto']} tick={{ fontSize: 11, fill: '#64748b' }} />
                    <YAxis yAxisId="vol" orientation="right" hide domain={[0, 260]} />
                    <Tooltip />
                    <Bar yAxisId="vol" dataKey="volume" fill="#cbd5e1" opacity={0.45} name="Volume" />
                    <Line yAxisId="price" type="monotone" dataKey="price" stroke="#1d4ed8" strokeWidth={2.5} name="Close ₹" />
                    {showEmas && (
                      <>
                        <Line yAxisId="price" type="monotone" dataKey="ema13" stroke="#059669" strokeWidth={1.6} dot={false} name="13 EMA" />
                        <Line yAxisId="price" type="monotone" dataKey="ema21" stroke="#d97706" strokeWidth={1.6} dot={false} name="21 EMA" />
                        <Line yAxisId="price" type="monotone" dataKey="ema34" stroke="#e11d48" strokeWidth={1.6} dot={false} name="34 EMA" />
                      </>
                    )}
                  </ComposedChart>
                </ResponsiveContainer>
              </div>

              {showRsi && (
                <div className="pt-2 border-t border-slate-200 dark:border-slate-800">
                  <p className="text-[11px] font-semibold text-slate-500 mb-1">
                    14-Period RSI Oscillator (Bull Floor ~44–45 · Bear Ceiling ~55 · Overbought 70 · Oversold 30)
                  </p>
                  <div className="h-32 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={activeScenario.data} margin={{ top: 4, right: 12, left: -12, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                        <XAxis dataKey="bar" tick={{ fontSize: 10, fill: '#64748b' }} />
                        <YAxis domain={[15, 85]} tick={{ fontSize: 10, fill: '#64748b' }} />
                        <Tooltip />
                        <ReferenceLine y={70} stroke="#e11d48" strokeDasharray="3 3" />
                        <ReferenceLine y={45} stroke="#059669" strokeDasharray="3 3" />
                        <ReferenceLine y={30} stroke="#0ea5e9" strokeDasharray="3 3" />
                        <Line type="monotone" dataKey="rsi" stroke="#7c3aed" strokeWidth={2} name="RSI(14)" />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              )}
            </div>

            {/* Interactive Diagnosis Check */}
            <div className="glass-surface rounded-2xl p-5 space-y-3">
              <p className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-blue-600" />
                Live Technical Diagnosis Check
              </p>
              <p className="text-xs text-slate-700 dark:text-slate-300 font-medium">
                {activeScenario.question}
              </p>
              <div className="space-y-2">
                {activeScenario.options.map((opt, idx) => {
                  const picked = techPick === idx;
                  const right = idx === activeScenario.correctIdx;
                  let style =
                    'border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-950/70 hover:border-blue-500';
                  if (techPick !== null) {
                    if (right) style = 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40';
                    else if (picked) style = 'border-rose-500 bg-rose-50 dark:bg-rose-950/40';
                  }
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setTechPick(idx)}
                      className={`w-full text-left p-3 rounded-xl border text-xs cursor-pointer flex items-center justify-between gap-2 ${style}`}
                    >
                      <span>{opt}</span>
                      {techPick !== null && right && <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />}
                      {techPick !== null && picked && !right && <XCircle className="w-4 h-4 text-rose-600 shrink-0" />}
                    </button>
                  );
                })}
              </div>
              {techPick !== null && (
                <p className="text-xs text-slate-700 dark:text-slate-300 bg-slate-50 dark:bg-slate-900 p-3 rounded-xl border border-slate-200 dark:border-slate-800">
                  <strong>Workbook Rationale:</strong> {activeScenario.rationale}
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* LAB 3: SEBI RESEARCH REPORT & ADVERTISEMENT CODE AUDITOR          */}
      {/* ================================================================= */}
      {activeLab === 'compliance' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 glass-surface rounded-2xl p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                Draft Research Report / Marketing Copy Editor
              </h2>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setAuditText(DEFAULT_AUDIT_TEXT)}
                  className="px-2.5 py-1 text-[11px] font-semibold rounded-lg bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 cursor-pointer"
                >
                  Load Compliant Sample
                </button>
                <button
                  type="button"
                  onClick={() => setAuditText(VIOLATION_SAMPLE_TEXT)}
                  className="px-2.5 py-1 text-[11px] font-semibold rounded-lg bg-rose-50 dark:bg-rose-950/40 text-rose-800 dark:text-rose-300 border border-rose-200 dark:border-rose-800 cursor-pointer"
                >
                  Load Non-Compliant Ad Trap
                </button>
              </div>
            </div>
            <textarea
              value={auditText}
              onChange={(e) => setAuditText(e.target.value)}
              rows={15}
              className="w-full p-3.5 text-xs font-mono-num rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 focus:outline-none focus:border-blue-600 leading-relaxed"
            />
          </div>

          <div className="lg:col-span-5 glass-surface rounded-2xl p-5 space-y-4">
            <div
              className={`p-4 rounded-xl border-2 flex items-center justify-between ${
                complianceAudit.isCompliant
                  ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-500 text-emerald-900 dark:text-emerald-200'
                  : 'bg-rose-50 dark:bg-rose-950/40 border-rose-500 text-rose-900 dark:text-rose-200'
              }`}
            >
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider">
                  Live SEBI RA Reg 19 &amp; Ad Code Verdict
                </p>
                <p className="text-base font-extrabold mt-0.5">
                  {complianceAudit.isCompliant
                    ? 'COMPLIANT — READY FOR RAASB ARCHIVE'
                    : `NON-COMPLIANT (${complianceAudit.redFlags.length} Violations)`}
                </p>
              </div>
              {complianceAudit.isCompliant ? (
                <CheckCircle2 className="w-7 h-7 text-emerald-600 shrink-0" />
              ) : (
                <AlertTriangle className="w-7 h-7 text-rose-600 shrink-0" />
              )}
            </div>

            {complianceAudit.redFlags.length > 0 && (
              <div className="space-y-2">
                <p className="text-xs font-bold text-rose-700 dark:text-rose-400">
                  Detected Prohibited Violations:
                </p>
                {complianceAudit.redFlags.map((rfItem, idx) => (
                  <div
                    key={idx}
                    className="p-3 rounded-xl bg-rose-50/70 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900 text-xs"
                  >
                    <p className="font-bold text-rose-800 dark:text-rose-300">{rfItem.rule}</p>
                    <p className="text-slate-700 dark:text-slate-300 mt-0.5">{rfItem.detail}</p>
                  </div>
                ))}
              </div>
            )}

            <div className="space-y-2">
              <p className="text-xs font-bold text-slate-900 dark:text-white">
                Mandatory SEBI Checklist ({complianceAudit.passedMandatory}/
                {complianceAudit.mandatoryChecks.length})
              </p>
              {complianceAudit.mandatoryChecks.map((chk, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs"
                >
                  <span>{chk.label}</span>
                  {chk.passed ? (
                    <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400 font-bold shrink-0">
                      <CheckCircle2 className="w-3.5 h-3.5" /> PASS
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-rose-700 dark:text-rose-400 font-bold shrink-0">
                      <XCircle className="w-3.5 h-3.5" /> MISSING
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* LAB 4: CORPORATE ACTIONS & GSM/ASM SURVEILLANCE SIMULATOR         */}
      {/* ================================================================= */}
      {activeLab === 'corpactions' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Rights TERP & Buyback Accretion */}
          <div className="glass-surface rounded-2xl p-6 space-y-5">
            <div>
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                Rights Issue TERP &amp; Entitlement Value Simulator (Ch 9)
              </h2>
              <div className="grid grid-cols-2 gap-3 mt-3 text-xs">
                <label className="block">
                  <span className="text-slate-500">Cum-Rights Price (₹)</span>
                  <input
                    type="number"
                    value={cumPrice}
                    onChange={(e) => setCumPrice(Math.max(1, Number(e.target.value)))}
                    className="w-full mt-1 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 font-mono-num"
                  />
                </label>
                <label className="block">
                  <span className="text-slate-500">Subscription Price (₹)</span>
                  <input
                    type="number"
                    value={rightsSubPrice}
                    onChange={(e) => setRightsSubPrice(Math.max(1, Number(e.target.value)))}
                    className="w-full mt-1 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 font-mono-num"
                  />
                </label>
                <label className="block">
                  <span className="text-slate-500">Existing Shares Held</span>
                  <input
                    type="number"
                    value={rightsOld}
                    onChange={(e) => setRightsOld(Math.max(1, Number(e.target.value)))}
                    className="w-full mt-1 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 font-mono-num"
                  />
                </label>
                <label className="block">
                  <span className="text-slate-500">New Rights Shares Offered</span>
                  <input
                    type="number"
                    value={rightsNew}
                    onChange={(e) => setRightsNew(Math.max(1, Number(e.target.value)))}
                    className="w-full mt-1 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 font-mono-num"
                  />
                </label>
              </div>
              <div className="grid grid-cols-2 gap-3 mt-4">
                <div className="p-3.5 rounded-xl bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-900">
                  <p className="text-[11px] text-blue-700 dark:text-blue-400">Theoretical Ex-Rights Price (TERP)</p>
                  <p className="text-xl font-extrabold font-mono-num text-blue-900 dark:text-white mt-0.5">
                    ₹{terp.toFixed(2)}
                  </p>
                </div>
                <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900">
                  <p className="text-[11px] text-emerald-700 dark:text-emerald-400">Fair Value per Rights Entitlement</p>
                  <p className="text-xl font-extrabold font-mono-num text-emerald-900 dark:text-white mt-0.5">
                    ₹{rightValue.toFixed(2)}
                  </p>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-3 text-xs">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Cash-Funded Share Buyback EPS Accretion Check
              </h3>
              <label className="block">
                <div className="flex justify-between mb-1">
                  <span>Stock Buyback P/E Multiple</span>
                  <span className="font-mono-num font-bold">{buybackPe}x (Earnings Yield {earningsYield.toFixed(2)}%)</span>
                </div>
                <input
                  type="range"
                  min={5}
                  max={45}
                  step={1}
                  value={buybackPe}
                  onChange={(e) => setBuybackPe(Number(e.target.value))}
                  className="w-full accent-blue-700"
                />
              </label>
              <label className="block">
                <div className="flex justify-between mb-1">
                  <span>After-Tax Foregone Cash Yield (%)</span>
                  <span className="font-mono-num font-bold">{cashYieldAfterTax.toFixed(1)}%</span>
                </div>
                <input
                  type="range"
                  min={2}
                  max={10}
                  step={0.2}
                  value={cashYieldAfterTax}
                  onChange={(e) => setCashYieldAfterTax(Number(e.target.value))}
                  className="w-full accent-blue-700"
                />
              </label>
              <div
                className={`p-3 rounded-xl border font-semibold ${
                  buybackAccretive
                    ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-300 text-emerald-800 dark:text-emerald-300'
                    : 'bg-rose-50 dark:bg-rose-950/40 border-rose-300 text-rose-800 dark:text-rose-300'
                }`}
              >
                {buybackAccretive
                  ? `EPS ACCRETIVE: Earnings Yield (${earningsYield.toFixed(2)}%) > After-Tax Cash Yield (${cashYieldAfterTax.toFixed(1)}%).`
                  : `EPS DILUTIVE: Earnings Yield (${earningsYield.toFixed(2)}%) < After-Tax Cash Yield (${cashYieldAfterTax.toFixed(1)}%).`}
              </div>
            </div>
          </div>

          {/* Voluntary Delisting 90% RBB & GSM/ASM Surveillance */}
          <div className="glass-surface rounded-2xl p-6 space-y-5">
            <div className="space-y-3 text-xs">
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                Voluntary Delisting 90% Threshold Checker (SEBI Delisting Regs)
              </h2>
              <label className="block">
                <div className="flex justify-between mb-1">
                  <span>Post-Offer Promoter Holding (Existing + Tendered %)</span>
                  <span className="font-mono-num font-bold">{promoterPostDelistPct.toFixed(1)}%</span>
                </div>
                <input
                  type="range"
                  min={65}
                  max={99}
                  step={0.5}
                  value={promoterPostDelistPct}
                  onChange={(e) => setPromoterPostDelistPct(Number(e.target.value))}
                  className="w-full accent-blue-700"
                />
              </label>
              <div
                className={`p-3.5 rounded-xl border font-semibold ${
                  delistingSuccess
                    ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-300 text-emerald-800 dark:text-emerald-300'
                    : 'bg-rose-50 dark:bg-rose-950/40 border-rose-300 text-rose-800 dark:text-rose-300'
                }`}
              >
                {delistingSuccess
                  ? `DELISTING SUCCEEDS (≥90% threshold met at ${promoterPostDelistPct.toFixed(1)}%). Remaining minority gets 1-year exit window at discovered price.`
                  : `DELISTING FAILS (<90% threshold). All tendered shares returned to shareholders; stock stays listed.`}
              </div>
            </div>

            <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-3 text-xs">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                NSE / BSE GSM (Graded Surveillance Measure) Risk Screener (Ch 14)
              </h3>
              <label className="block">
                <div className="flex justify-between mb-1">
                  <span>6-Month Abnormal Price Surge (%)</span>
                  <span className="font-mono-num font-bold">+{stock6mGainPct}%</span>
                </div>
                <input
                  type="range"
                  min={20}
                  max={400}
                  step={10}
                  value={stock6mGainPct}
                  onChange={(e) => setStock6mGainPct(Number(e.target.value))}
                  className="w-full accent-rose-600"
                />
              </label>
              <label className="block">
                <div className="flex justify-between mb-1">
                  <span>Company Net Worth (₹ Crore)</span>
                  <span className="font-mono-num font-bold">₹{stockNetWorthCr.toFixed(1)} Cr</span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={50}
                  step={0.5}
                  value={stockNetWorthCr}
                  onChange={(e) => setStockNetWorthCr(Number(e.target.value))}
                  className="w-full accent-rose-600"
                />
              </label>
              <div
                className={`p-3.5 rounded-xl border ${
                  gsmRisk
                    ? 'bg-rose-50 dark:bg-rose-950/40 border-rose-300 text-rose-900 dark:text-rose-200'
                    : 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-300 text-emerald-900 dark:text-emerald-200'
                }`}
              >
                <p className="font-bold">
                  {gsmRisk
                    ? 'HIGH GSM SURVEILLANCE TRIGGER RISK (Stage I–IV)'
                    : 'NORMAL SURVEILLANCE BAND'}
                </p>
                <p className="mt-1">
                  {gsmRisk
                    ? 'Price surge disconnected from tiny Net Worth (<₹10 Cr) flags GSM: Trade-to-Trade (T2T) settlement, 100% margin, and Additional Surveillance Deposit (ASD) may apply.'
                    : 'Fundamentals are proportionate to price movement; standard ASM/exchange price bands apply.'}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
