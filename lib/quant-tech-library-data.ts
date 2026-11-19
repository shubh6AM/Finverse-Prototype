import { FinanceHistoryFact, FinanceNewsArticle, LibraryBookItem } from './types';

export interface QuantPracticePaper {
  id: string;
  title: string;
  level: 'Foundation' | 'Intermediate' | 'Advanced Quant';
  durationMinutes: number;
  topics: string[];
  questions: {
    id: string;
    prompt: string;
    options: string[];
    correctIndex: number;
    trickOrFormula: string;
    solution: string;
  }[];
}

export const QUANT_SPEED_RULES = [
  {
    name: 'Rule of 72 (Doubling Time)',
    formula: 'Years to Double ≈ 72 / Annual Interest Rate (%)',
    example: 'At 12% p.a., ₹1L doubles in 72 / 12 = 6 years (at 8%, 9 years; at 18%, 4 years).',
  },
  {
    name: 'Rule of 114 & 144 (Tripling & Quadrupling)',
    formula: 'Triple ≈ 114 / r%  |  Quadruple ≈ 144 / r%',
    example: 'At 12% p.a., money triples in ~9.5 years and quadruples in ~12 years.',
  },
  {
    name: 'Fraction-to-Percentage Wall Street Shortcuts',
    formula: '1/6 = 16.67% | 1/7 = 14.28% | 1/8 = 12.5% | 1/9 = 11.11% | 1/11 = 9.09% | 1/12 = 8.33%',
    example: 'Instant margin math: 14.28% EBITDA margin on ₹3,500 Cr revenue = ₹3,500 / 7 = ₹500 Cr!',
  },
  {
    name: 'Basis Points (bps) Instant Conversion',
    formula: '100 bps = 1.00% = 0.01  |  25 bps = 0.25% = 0.0025',
    example: 'Bond Modified Duration 8 × 50 bps rate cut = +4.00% immediate bond price jump.',
  },
  {
    name: 'Fisher Exact Real Return',
    formula: 'Real Return = [(1 + Nominal) / (1 + Inflation)] - 1',
    example: '11% equity return with 6% inflation: (1.11 / 1.06) - 1 = +4.72% true purchasing power growth.',
  },
  {
    name: 'Continuous & Multi-Year CAGR Approximation',
    formula: 'CAGR = (Ending / Beginning)^(1/n) - 1',
    example: '₹100 → ₹200 in 5 years = 2^(1/5) - 1 ≈ 14.87% (Rule of 72 check: 72/5 = 14.4%!).',
  },
];

export const QUANT_PRACTICE_PAPERS: QuantPracticePaper[] = [
  {
    id: 'quant-paper-1',
    title: 'Quant Paper 1: Speed Margins, Percentages & Financial Ratios',
    level: 'Foundation',
    durationMinutes: 15,
    topics: ['Fraction-to-%', 'Successive Margins', 'Basis Points', 'CAGR'],
    questions: [
      {
        id: 'qp1-1',
        prompt: 'A company earns 16.67% net margin on ₹4,800 Cr revenue. Compute Net Profit without a calculator:',
        options: ['₹720 Cr', '₹800 Cr', '₹840 Cr', '₹960 Cr'],
        correctIndex: 1,
        trickOrFormula: '16.67% = exactly 1/6',
        solution: '4,800 × (1/6) = ₹800 Cr.',
      },
      {
        id: 'qp1-2',
        prompt: 'A stock falls 20% on Monday and rises 25% on Tuesday. What is the net cumulative return?',
        options: ['+5.0%', '+2.5%', '0.0% (Breakeven)', '-5.0%'],
        correctIndex: 2,
        trickOrFormula: '(1 - 0.20) × (1 + 0.25) = 0.80 × 1.25 = 1.00',
        solution: '₹100 → ₹80 (-20%) → ₹80 × 1.25 = ₹100 (0% net return).',
      },
      {
        id: 'qp1-3',
        prompt: 'A company’s sales rise from ₹250 Cr to ₹1,000 Cr in 12 years. Approximate the annual CAGR using Rule of 144:',
        options: ['8%', '10%', '12%', '16%'],
        correctIndex: 2,
        trickOrFormula: '4x growth = Rule of 144 / Years',
        solution: '₹250 Cr → ₹1,000 Cr is 4x. 144 / 12 years = 12% p.a. (Exact: 4^(1/12)-1 = 12.25%).',
      },
      {
        id: 'qp1-4',
        prompt: 'EBITDA is ₹630 Cr on Revenue of ₹4,410 Cr. Which EBITDA margin is closest?',
        options: ['11.11%', '12.50%', '14.28%', '16.67%'],
        correctIndex: 2,
        trickOrFormula: '630 / 4410 = 1 / 7 = 14.28%',
        solution: '630 × 7 = 4,410 → exactly 1/7 = 14.28%.',
      },
      {
        id: 'qp1-5',
        prompt: 'Corporate borrowing spreads tighten by 75 bps on a ₹800 Cr term loan. Annual pre-tax interest saved is:',
        options: ['₹4.5 Cr', '₹6.0 Cr', '₹7.5 Cr', '₹8.0 Cr'],
        correctIndex: 1,
        trickOrFormula: '75 bps = 0.75% = 3/4 of 1%',
        solution: '1% of 800 = ₹8 Cr; 0.75% of 800 = ₹6.0 Cr saved annually.',
      },
    ],
  },
  {
    id: 'quant-paper-2',
    title: 'Quant Paper 2: Probability, Bayes Theorem & Portfolio Risk',
    level: 'Intermediate',
    durationMinutes: 20,
    topics: ['Expected Value', 'Conditional Probability', 'Portfolio Variance', 'Sharpe'],
    questions: [
      {
        id: 'qp2-1',
        prompt: 'Stock A has 40% probability of +25% return and 60% probability of -5% return. Expected Return is:',
        options: ['+5%', '+7%', '+10%', '+12%'],
        correctIndex: 1,
        trickOrFormula: 'E(R) = Σ pᵢ · Rᵢ',
        solution: '(0.40 × 25%) + (0.60 × -5%) = 10% - 3% = +7%.',
      },
      {
        id: 'qp2-2',
        prompt: 'Two assets (50% weight each) both have 20% standard deviation and correlation ρ = 0. Compute Portfolio Standard Deviation:',
        options: ['20.0%', '14.14%', '10.0%', '17.32%'],
        correctIndex: 1,
        trickOrFormula: 'σ_p = √(w₁²σ₁² + w₂²σ₂²) when ρ = 0',
        solution: '√(0.25×400 + 0.25×400) = √200 ≈ 14.14%.',
      },
      {
        id: 'qp2-3',
        prompt: 'Portfolio Return = 15%, Risk-Free Rate = 6%, Portfolio Volatility = 12%. Compute Sharpe Ratio:',
        options: ['0.50', '0.75', '1.00', '1.25'],
        correctIndex: 1,
        trickOrFormula: 'Sharpe = (R_p - R_f) / σ_p',
        solution: '(15% - 6%) / 12% = 9% / 12% = 0.75.',
      },
      {
        id: 'qp2-4',
        prompt: 'Historical odds of an earnings beat are 30%. Analysts predict "Beat" accurately 80% of the time when beat occurs, and falsely predict "Beat" 10% when miss occurs. Given a "Beat" call, what is posterior P(Actual Beat)?',
        options: ['77.4%', '60.0%', '80.0%', '30.0%'],
        correctIndex: 0,
        trickOrFormula: 'Bayes Theorem: P(A|B) = [P(B|A)P(A)] / P(B)',
        solution: 'P(B) = (0.80×0.30) + (0.10×0.70) = 0.24 + 0.07 = 0.31. Posterior = 0.24 / 0.31 = 77.4%.',
      },
    ],
  },
  {
    id: 'quant-paper-3',
    title: 'Quant Paper 3: Fixed Income Duration, Derivatives Greeks & VaR',
    level: 'Advanced Quant',
    durationMinutes: 25,
    topics: ['ModDur + Convexity', 'Parametric VaR', 'Delta-Gamma', 'Forward Parity'],
    questions: [
      {
        id: 'qp3-1',
        prompt: 'Daily portfolio volatility is 1.2% on ₹10 Cr equity book. Using 99% 1-day Parametric VaR (z = 2.33), what is 1-day VaR?',
        options: ['₹1.20 Lakh', '₹19.80 Lakh', '₹27.96 Lakh', '₹35.00 Lakh'],
        correctIndex: 2,
        trickOrFormula: 'VaR = Portfolio Value × z × σ',
        solution: '₹1,000 Lakh × 2.33 × 0.012 = ₹27.96 Lakh.',
      },
      {
        id: 'qp3-2',
        prompt: 'An ATM Call has Delta 0.52 and Gamma 0.04 per ₹10 move. If underlying rises by ₹10, new Delta is:',
        options: ['0.48', '0.56', '0.92', '0.52'],
        correctIndex: 1,
        trickOrFormula: 'Δ_new ≈ Δ_old + Gamma × ΔS',
        solution: '0.52 + 0.04 = 0.56.',
      },
      {
        id: 'qp3-3',
        prompt: 'Bond Macaulay Duration = 6.30 yrs, semiannual YTM = 10% (5% per period). Modified Duration is:',
        options: ['6.30', '6.00', '5.73', '6.62'],
        correctIndex: 1,
        trickOrFormula: 'ModDur = MacDur / (1 + YTM/k)',
        solution: '6.30 / (1 + 0.10/2) = 6.30 / 1.05 = 6.00 years.',
      },
      {
        id: 'qp3-4',
        prompt: 'USD/INR Spot = 84.00, INR 1Y rate = 7%, USD 1Y rate = 4%. Approximate 1-Year Covered Interest Parity Forward Rate:',
        options: ['₹81.55', '₹84.00', '₹86.42', '₹89.88'],
        correctIndex: 2,
        trickOrFormula: 'F = S × (1 + r_INR) / (1 + r_USD)',
        solution: '84.00 × (1.07 / 1.04) = ₹86.42.',
      },
    ],
  },
];

export interface ExcelFormulaGuide {
  formula: string;
  category: 'Valuation & TVM' | 'Lookup & Dynamic Modelling' | 'Risk & Statistics' | 'Date & Period';
  syntax: string;
  financeUse: string;
  stepByStep: string;
  example: string;
}

export const EXCEL_FINANCE_FORMULAS: ExcelFormulaGuide[] = [
  {
    formula: 'XIRR',
    category: 'Valuation & TVM',
    syntax: '=XIRR(values, dates, [guess])',
    financeUse: 'Computes exact annualized IRR for irregular cash flow dates (PE funds, SIP tracking, real estate).',
    stepByStep: '1. Column A: Dates (first outflow negative). 2. Column B: Cash flows (include final current NAV as positive). 3. Apply =XIRR(B2:B10, A2:A10).',
    example: 'Outflows on 01-Jan-24 (-100,000), 15-Jul-24 (-50,000), Redemption 01-Jan-26 (+195,000) → XIRR = 16.4%.',
  },
  {
    formula: 'XNPV',
    category: 'Valuation & TVM',
    syntax: '=XNPV(rate, values, dates)',
    financeUse: 'Discounts irregular project or mid-year stub-period DCF cash flows back to valuation date.',
    stepByStep: '1. Ensure WACC rate is in annual decimal. 2. Reference cash flow range starting at date 0. 3. Never omit the initial outflow.',
    example: '=XNPV(0.115, C5:G5, C4:G4) values stub-year acquisitions cleanly.',
  },
  {
    formula: 'NPV (Mid/End Period Trap)',
    category: 'Valuation & TVM',
    syntax: '=C5 + NPV(WACC, D5:H5)',
    financeUse: 'CRITICAL Excel Trap: Excel NPV() assumes the FIRST argument starts at Year 1, NOT Year 0!',
    stepByStep: '1. Keep Year 0 outflow OUTSIDE =NPV(). 2. Pass only Year 1..Year N inside NPV(rate, Y1:YN). 3. Add Year 0 outflow separately.',
    example: '=-1000000 + NPV(12%, 400000, 450000, 500000) = +₹71,691.',
  },
  {
    formula: 'PMT / IPMT / PPMT',
    category: 'Valuation & TVM',
    syntax: '=PMT(rate/12, years*12, -loan_amount)',
    financeUse: 'Builds dynamic bank loan amortization schedules separating monthly Interest (IPMT) and Principal (PPMT).',
    stepByStep: '1. Divide annual rate by 12. 2. Multiply years by 12. 3. Put negative Loan Principal so EMI reads positive.',
    example: '=PMT(8.75%/12, 240, -4000000) returns ₹35,348/mo.',
  },
  {
    formula: 'INDEX + MATCH',
    category: 'Lookup & Dynamic Modelling',
    syntax: '=INDEX(return_range, MATCH(lookup_val, lookup_col, 0))',
    financeUse: '2-way dynamic lookup across 3-Statement Financial Models & Trading Comps (immune to column insertions).',
    stepByStep: '1. Pass full matrix to INDEX. 2. First MATCH locates row ticker/metric. 3. Second MATCH locates FY column.',
    example: '=INDEX($B$4:$G$20, MATCH("EBITDA", $A$4:$A$20, 0), MATCH("FY27E", $B$3:$G$3, 0))',
  },
  {
    formula: 'CHOOSE',
    category: 'Lookup & Dynamic Modelling',
    syntax: '=CHOOSE(scenario_switch, Bear_Cell, Base_Cell, Bull_Cell)',
    financeUse: 'Drives instant Bear / Base / Bull scenario switching across DCF & LBO models.',
    stepByStep: '1. Place Scenario Switch cell (1, 2, or 3) at top of Assumptions sheet. 2. Wrap growth/margin assumptions in =CHOOSE().',
    example: '=CHOOSE($C$2, 8%, 14%, 21%) switches revenue CAGR instantly.',
  },
  {
    formula: 'SUMIFS',
    category: 'Lookup & Dynamic Modelling',
    syntax: '=SUMIFS(sum_range, criteria_range1, criteria1, ...)',
    financeUse: 'Aggregates general ledger expenses by Cost Center, Month, and Department without PivotTable lag.',
    stepByStep: '1. Put numeric amount column FIRST. 2. Pair each filter column with its exact cell criterion.',
    example: '=SUMIFS(GL_Amt, GL_Acct, "Marketing", GL_Quarter, "Q4")',
  },
  {
    formula: 'STDEV.S & CORREL',
    category: 'Risk & Statistics',
    syntax: '=STDEV.S(returns) * SQRT(252)   |   =CORREL(stockA, stockB)',
    financeUse: 'Annualizes daily stock volatility (252 trading days) and computes portfolio diversification correlation.',
    stepByStep: '1. Calculate daily log/pct returns. 2. Multiply daily STDEV.S by SQRT(252) (or SQRT(12) for monthly).',
    example: 'Daily σ = 1.1% → Annual Volatility = 1.1% × √252 = 17.46%.',
  },
  {
    formula: 'SLOPE (Equity Beta)',
    category: 'Risk & Statistics',
    syntax: '=SLOPE(stock_returns, nifty_returns)',
    financeUse: 'Computes empirical Equity Beta directly from historical monthly excess returns for CAPM Cost of Equity.',
    stepByStep: '1. Align 36 or 60 monthly returns of Stock (Y) and NIFTY 50 (X). 2. Run =SLOPE(Y, X).',
    example: '=SLOPE(B2:B61, C2:C61) returns Beta = 1.18.',
  },
  {
    formula: 'EOMONTH & EDATE',
    category: 'Date & Period',
    syntax: '=EOMONTH(start_date, months_ahead)',
    financeUse: 'Automates monthly SaaS cohort headers, bond coupon dates, and fiscal quarter ends cleanly.',
    stepByStep: '1. Enter anchor date (e.g. 31-Mar-2026). 2. Next column =EOMONTH(B2, 3) for next quarter end.',
    example: '=EOMONTH("2026-03-31", 12) outputs 31-Mar-2027.',
  },
];

export const SQL_FINANCE_MODULES = [
  {
    title: '1. Aggregation & Ledger Trial Balance (GROUP BY + HAVING)',
    syntax: `SELECT account_name, SUM(debit) AS total_dr, SUM(credit) AS total_cr,\n       SUM(debit - credit) AS net_balance\nFROM ledger_entries\nWHERE fiscal_year = 'FY26'\nGROUP BY account_name\nHAVING ABS(SUM(debit - credit)) > 0\nORDER BY net_balance DESC;`,
    explanation: 'Aggregates raw double-entry ledger lines into a clean Trial Balance, filtering out zero-balance settled accounts.',
  },
  {
    title: '2. YoY Revenue & Margin Growth with Window Functions (LAG)',
    syntax: `SELECT ticker, fiscal_year, revenue_cr,\n       LAG(revenue_cr) OVER (PARTITION BY ticker ORDER BY fiscal_year) AS prev_rev,\n       ROUND((revenue_cr - LAG(revenue_cr) OVER (PARTITION BY ticker ORDER BY fiscal_year)) * 100.0\n             / LAG(revenue_cr) OVER (PARTITION BY ticker ORDER BY fiscal_year), 2) AS yoy_growth_pct\nFROM company_financials;`,
    explanation: 'Uses SQL LAG() partitioned by company ticker to calculate year-over-year revenue growth without slow self-joins.',
  },
  {
    title: '3. Portfolio Running Cash Balance & Cumulative PnL',
    syntax: `SELECT trade_date, symbol, side, net_amount,\n       SUM(net_amount) OVER (ORDER BY trade_date, trade_id) AS running_cash_balance\nFROM equity_trades\nORDER BY trade_date;`,
    explanation: 'Tracks intraday/daily account cash waterfall across every buy/sell execution.',
  },
  {
    title: '4. Multi-Table CTE for High-ROE Low-Debt Equity Screener',
    syntax: `WITH latest_ratios AS (\n  SELECT ticker, sector, roe_pct, debt_to_equity, ev_ebitda\n  FROM company_financials\n  WHERE fiscal_year = 2026\n)\nSELECT ticker, sector, roe_pct, ev_ebitda\nFROM latest_ratios\nWHERE roe_pct >= 18 AND debt_to_equity <= 0.5\nORDER BY ev_ebitda ASC;`,
    explanation: 'Uses a Common Table Expression (WITH CTE) to screen quality compounders (ROE ≥ 18%, D/E ≤ 0.5x) ranked cheapest by EV/EBITDA.',
  },
];

export const PYTHON_FINANCE_MODULES = [
  {
    title: '1. Stock Returns, Annual Volatility & Sharpe Ratio (pandas + numpy)',
    code: `import numpy as np\nimport pandas as pd\n\n# Daily closing prices Series\nprices = pd.Series([1000, 1018, 1009, 1032, 1045, 1040, 1068])\ndaily_ret = prices.pct_change().dropna()\n\nann_return = daily_ret.mean() * 252\nann_vol = daily_ret.std() * np.sqrt(252)\nrf = 0.068\nsharpe = (ann_return - rf) / ann_vol\nprint(f"Ann Return: {ann_return:.2%}, Vol: {ann_vol:.2%}, Sharpe: {sharpe:.2f}")`,
    explanation: 'Standard quant workflow converting raw prices into arithmetic/log returns, annualized volatility (√252), and Sharpe Ratio.',
  },
  {
    title: '2. Value at Risk (Historical & Parametric VaR)',
    code: `import numpy as np\n\nportfolio_val = 10_00_000\nmu, sigma = 0.0005, 0.012\nz_99 = 2.3263\n\nparametric_var_99 = portfolio_val * (z_99 * sigma - mu)\nprint(f"1-Day 99% VaR: ₹{parametric_var_99:,.0f}")`,
    explanation: 'Estimates 1-day worst expected loss at the 99% confidence threshold used by bank market-risk desks.',
  },
  {
    title: '3. Geometric Brownian Motion (Monte Carlo Stock Simulation)',
    code: `import numpy as np\n\nS0, mu, sigma, T, steps, sims = 1500, 0.12, 0.22, 1.0, 252, 5000\ndt = T / steps\nZ = np.random.standard_normal((steps, sims))\npaths = S0 * np.exp(np.cumsum((mu - 0.5 * sigma**2) * dt + sigma * np.sqrt(dt) * Z, axis=0))\nmedian_price = np.median(paths[-1])\nprint(f"1-Year Simulated Median Target: ₹{median_price:,.2f}")`,
    explanation: 'Simulates 5,000 correlated stochastic future price paths for option pricing and risk stress-testing.',
  },
  {
    title: '4. DCF Valuation & WACC Sensitivity Grid in Python',
    code: `fcff = [120, 138, 159, 182, 208]\nfor wacc in [0.10, 0.115, 0.13]:\n    pv_cfs = sum(cf / ((1 + wacc) ** (i + 1)) for i, cf in enumerate(fcff))\n    tv = (fcff[-1] * 1.04) / (wacc - 0.04)\n    ev = pv_cfs + tv / ((1 + wacc) ** 5)\n    print(f"WACC {wacc:.1%} -> Enterprise Value: ₹{ev:,.1f} Cr")`,
    explanation: 'Replaces manual spreadsheet loops with instantaneous automated sensitivity sweeps across WACC assumptions.',
  },
];

export const FINANCE_HISTORY_FACTS: FinanceHistoryFact[] = [
  {
    id: 'hf-1',
    yearLabel: 'c. 1750 BCE',
    era: 'Ancient & Medieval',
    personOrEntity: 'King Hammurabi (Babylon) & Kautilya (India, 300 BCE)',
    region: 'Global',
    title: 'Earliest Written Interest Caps & Kautilya’s Arthashastra Treasury Audits',
    whatHappened: 'The Code of Hammurabi codified legal grain/silver loan interest limits (20% on silver, 33.3% on grain) on clay tablets, while Kautilya’s Arthashastra detailed double-check state revenue ledgers and anti-embezzlement audits.',
    funFact: 'Mesopotamian clay promissory tablets were literally baked in kilns and sealed inside clay envelopes so borrowers could not tamper with loan amounts!',
    modernImpact: 'Established contract enforceability, interest-rate caps, and audit trails — the bedrock of banking.',
  },
  {
    id: 'hf-2',
    yearLabel: '1494',
    era: 'Ancient & Medieval',
    personOrEntity: 'Luca Pacioli (Venice, Italy)',
    region: 'Global',
    title: 'Father of Double-Entry Accounting Publishes "Summa de Arithmetica"',
    whatHappened: 'Franciscan friar and Leonardo da Vinci’s math collaborator Luca Pacioli published the first printed treatise describing Venetian Debit/Credit journals, ledgers, and Trial Balances.',
    funFact: 'Pacioli warned merchants: "Never go to sleep until your Debits equal your Credits!"',
    modernImpact: 'Every modern ERP (SAP, Tally, Oracle) and every Ind AS / IFRS Balance Sheet still runs on Pacioli’s exact 1494 logic.',
  },
  {
    id: 'hf-3',
    yearLabel: '1602',
    era: 'Early Exchanges (1600–1900)',
    personOrEntity: 'Dutch East India Company (VOC) & Amsterdam Stock Exchange',
    region: 'Global',
    title: 'World’s First Publicly Traded Company, IPO & Dividend Stock',
    whatHappened: 'To fund risky spice voyages without single-ship ruin, VOC issued permanent tradable shares on the Amsterdam Beurs, inventing modern equity liquidity and short-selling debates.',
    funFact: 'VOC shares paid an average ~18% annual dividend for almost 200 years and at peak adjusted value became the largest corporation in recorded history.',
    modernImpact: 'Created Limited Liability Joint-Stock Corporations and continuous secondary stock exchanges.',
  },
  {
    id: 'hf-4',
    yearLabel: '1792',
    era: 'Early Exchanges (1600–1900)',
    personOrEntity: '24 Stockbrokers at Wall Street (Buttonwood Agreement)',
    region: 'Global',
    title: 'Birth of the New York Stock Exchange (NYSE) Under a Buttonwood Tree',
    whatHappened: 'Twenty-four merchants signed a two-sentence contract beneath a buttonwood tree at 68 Wall Street agreeing to trade securities primarily with each other at transparent commissions.',
    funFact: 'Before Wall Street’s buttonwood tree, "Wall Street" literally got its name from a 12-foot wooden palisade wall built in 1653!',
    modernImpact: 'Laid the institutional foundation for the world’s largest capital market.',
  },
  {
    id: 'hf-5',
    yearLabel: '1875',
    era: 'Early Exchanges (1600–1900)',
    personOrEntity: 'Premchand Roychand & Native Share and Stock Brokers’ Association',
    region: 'India',
    title: 'Founding of Bombay Stock Exchange (BSE) — Asia’s Oldest Stock Exchange',
    whatHappened: 'Cotton & share brokers who originally gathered under banyan trees near Town Hall Mumbai formalised the Native Share & Stock Brokers’ Association in 1875 with ₹1 membership fee.',
    funFact: 'Premchand Roychand ("The Cotton King") financed Mumbai’s iconic Rajabai Clock Tower at Bombay University!',
    modernImpact: 'Built India’s formal equity market infrastructure over 150 years ago.',
  },
  {
    id: 'hf-6',
    yearLabel: '1934',
    era: 'Modern Markets (1900–1999)',
    personOrEntity: 'Benjamin Graham & David Dodd (Columbia Business School)',
    region: 'Global',
    title: '"Security Analysis" & Value Investing / Margin of Safety',
    whatHappened: 'After losing heavily in the 1929 crash, Graham and Dodd codified fundamental financial statement analysis, intrinsic value, and Margin of Safety.',
    funFact: 'A 20-year-old Warren Buffett begged to work for Graham’s partnership for FREE after reading "The Intelligent Investor"!',
    modernImpact: 'Defined Equity Research, P/E & P/B screening, and institutional value investing.',
  },
  {
    id: 'hf-7',
    yearLabel: '1952',
    era: 'Modern Markets (1900–1999)',
    personOrEntity: 'Harry Markowitz (Nobel Laureate)',
    region: 'Global',
    title: 'Modern Portfolio Theory (MPT) & The Efficient Frontier',
    whatHappened: 'Markowitz proved mathematically that diversification works not just by holding many stocks, but by combining assets with low or negative correlation.',
    funFact: 'During his PhD defense, economist Milton Friedman joked that Markowitz’s thesis wasn’t even economics — decades later it won the Nobel Prize in Economics!',
    modernImpact: 'Powers multi-asset mutual funds, robo-advisors, and our Investment Lab Sharpe optimizer.',
  },
  {
    id: 'hf-8',
    yearLabel: '1973',
    era: 'Modern Markets (1900–1999)',
    personOrEntity: 'Fischer Black, Myron Scholes & Robert Merton',
    region: 'Global',
    title: 'The Black-Scholes-Merton Option Pricing Formula',
    whatHappened: 'Published the closed-form stochastic calculus equation pricing European Call & Put options using Spot, Strike, Rate, Time, and Volatility.',
    funFact: 'The Chicago Board Options Exchange launched the same year, and floor traders carried printed Black-Scholes cheat sheets in their pockets!',
    modernImpact: 'Created the multi-trillion-dollar global derivatives, hedging, and volatility trading ecosystem.',
  },
  {
    id: 'hf-9',
    yearLabel: '1992–1996',
    era: 'Modern Markets (1900–1999)',
    personOrEntity: 'SEBI Statutory Powers, NSE Screen Trading & NSDL Demat',
    region: 'India',
    title: 'India’s Electronic Market Revolution (End of Paper Share Certificates)',
    whatHappened: 'Following the 1992 securities scam, SEBI gained statutory teeth, NSE launched satellite-based anonymous screen trading (1994), and NSDL introduced Demat shares (1996).',
    funFact: 'Before Demat in 1996, physical share transfer deeds frequently got lost in postal mail or rejected for "signature mismatch"!',
    modernImpact: 'Transformed India into one of the fastest, T+1 settled digital stock markets globally.',
  },
  {
    id: 'hf-10',
    yearLabel: '2016–Present',
    era: 'Digital & Quant Era (2000–Now)',
    personOrEntity: 'NPCI (UPI), Quant Funds & AI Risk Analytics',
    region: 'India',
    title: 'Real-Time Digital Payments (UPI), Demat Surge & Algorithmic Finance',
    whatHappened: 'India’s Unified Payments Interface (UPI) turned instant bank-to-bank settlement into free public infrastructure (>14 billion transactions/month), while retail SIP accounts crossed 9 Crore+.',
    funFact: 'Today India processes roughly half of all real-time instant digital retail payments on Earth via UPI!',
    modernImpact: 'Democratized mutual fund investing, instant MSME credit underwriting, and T+1 retail settlement.',
  },
];

export const CURATED_FINANCE_LIBRARY: LibraryBookItem[] = [
  {
    id: 'lib-book-1',
    authorId: 'finverse-editorial',
    authorName: 'FINVERSE Editorial Desk',
    itemType: 'book',
    title: 'The Balance Sheet Detective: Reading Annual Reports Like an Analyst',
    bookAuthor: 'R. Subramanian (FINVERSE Monograph)',
    category: 'Financial Accounting & Analysis',
    durationMinutes: 45,
    summary:
      'A practical guide to dissecting Schedule III statements, Auditor Notes, Cash Conversion Ratios, Related-Party disclosures, and subtle earnings manipulation red flags.',
    contentText: `CHAPTER 1: START AT THE BACK OF THE ANNUAL REPORT\nInstitutional analysts rarely begin with the CEO’s glossy Chairman Letter. Start with the Independent Auditor’s Report (look for Emphasis of Matter, Key Audit Matters, or Qualified Opinions), followed by Note 36 (Related-Party Transactions) and Contingent Liabilities.\n\nCHAPTER 2: THE CFO / EBITDA TRUTH TEST\nCompare Cash Flow from Operations (before tax) divided by EBITDA over 5 consecutive years. Healthy manufacturing & consumer businesses convert 70%–95% of EBITDA into operating cash. Persistent gaps below 50% signal either ballooning Trade Receivables (uncollected credit sales) or stale inventory.\n\nCHAPTER 3: WORKING CAPITAL & CAPITAL ALLOCATION\nTrack Return on Capital Employed (ROCE = EBIT / [Equity + Debt - Cash]). When ROCE exceeds WACC consistently, reinvesting retained earnings compounds shareholder wealth exponentially.`,
    upvotes: 142,
    isCurated: true,
  },
  {
    id: 'lib-book-2',
    authorId: 'finverse-editorial',
    authorName: 'FINVERSE Editorial Desk',
    itemType: 'book',
    title: 'Valuation Blueprint: DCF, Trading Comps & M&A Deal Math',
    bookAuthor: 'Ananya Deshmukh, CFA',
    category: 'Valuation & Investment Banking',
    durationMinutes: 60,
    summary:
      'Complete handbook covering FCFF vs FCFE bridges, Terminal Growth guardrails, EV/EBITDA peer normalization, and EPS Accretion/Dilution math.',
    contentText: `CHAPTER 1: ENTERPRISE VALUE VS EQUITY VALUE\nNever divide Enterprise Value by Net Profit (PAT), and never divide Market Cap by EBITDA! Keep numerator and denominator aligned to the same capital providers.\n\nCHAPTER 2: AVOIDING THE TERMINAL VALUE TRAP\nIf Terminal Value exceeds 75% of total Enterprise Value, sanity-check your Reinvestment Rate = g / ROIC. High perpetual growth without matching CapEx + Working Capital violates capital economics.`,
    upvotes: 118,
    isCurated: true,
  },
  {
    id: 'lib-audio-1',
    authorId: 'finverse-audio',
    authorName: 'FINVERSE Audio Studio',
    itemType: 'audiobook',
    title: '60-Minute Master Audiobook: From Double-Entry Bookkeeping to CFO Capital Allocation',
    bookAuthor: 'Narrated by FINVERSE Faculty',
    category: 'Corporate Finance & Accounting',
    durationMinutes: 60,
    summary:
      'Full 60-minute structured 5-chapter audio masterclass covering Accounting Foundations, Cash Flow Truths, WACC & Capital Structure, DCF Valuation, and M&A Strategy.',
    chapters: [
      {
        title: 'Chapter 1: Why Assets Always Equal Liabilities Plus Equity (00:00 – 12:00)',
        timestampMin: 0,
        narrationText:
          'Welcome to Chapter 1 of the FINVERSE 60-Minute Finance Master Audiobook. Every enterprise, from a corner pharmacy to a multinational conglomerate, operates inside one unbreakable mirror: Assets equal Liabilities plus Owner Equity. Whenever cash leaves the bank to purchase equipment, one asset transforms into another. Whenever inventory arrives on thirty-day supplier credit, Assets and Liabilities expand in lockstep. Remember that Profit is not Cash: Revenue belongs to the period goods are delivered, regardless of when the customer wire lands in the bank.',
      },
      {
        title: 'Chapter 2: Reading Cash Flows & Spotting Working Capital Traps (12:00 – 24:00)',
        timestampMin: 12,
        narrationText:
          'Chapter 2 examines why profitable companies still go bankrupt. Cash Flow from Operations reconciles Accrual Net Profit back to actual rupees collected. Watch Trade Receivables Days and Inventory Days carefully: every extra ten days of uncollected customer credit locks up precious working capital that must be funded by expensive overdrafts.',
      },
      {
        title: 'Chapter 3: Cost of Capital, Debt Shields & WACC (24:00 – 36:00)',
        timestampMin: 24,
        narrationText:
          'Chapter 3 explores how CFOs blend Debt and Equity. Because bond interest is tax-deductible, moderate debt lowers the Weighted Average Cost of Capital. Yet piling on excessive debt spikes bankruptcy risk and raises both credit spreads and Equity Beta. Optimal capital structure balances the interest tax shield against financial distress.',
      },
      {
        title: 'Chapter 4: Discounted Cash Flow & Margin of Safety (36:00 – 48:00)',
        timestampMin: 36,
        narrationText:
          'Chapter 4 builds intrinsic value from the ground up. Unlevered Free Cash Flow equals NOPAT plus Depreciation minus CapEx minus Change in Working Capital. Discount each future year back by WACC, add the Present Value of Terminal Value, subtract Net Debt, and divide by diluted shares. Always test a two-dimensional sensitivity matrix before writing an investment memo.',
      },
      {
        title: 'Chapter 5: M&A Synergies, LBO Deleveraging & Personal Compounding (48:00 – 60:00)',
        timestampMin: 48,
        narrationText:
          'In our final chapter, we connect corporate deal-making to long-term wealth creation. Whether you are evaluating an LBO debt waterfall or compounding monthly Step-Up SIP investments over twenty-five years, three principles unite all great financiers: protect downside risk first, demand cash flow above accounting optics, and let patient compounding work uninterrupted.',
      },
    ],
    upvotes: 205,
    isCurated: true,
  },
  {
    id: 'lib-audio-2',
    authorId: 'finverse-audio',
    authorName: 'FINVERSE Audio Studio',
    itemType: 'audiobook',
    title: '60-Minute Audio Guide: Indian Stock Markets, Macro Cycles & Wealth Compounding',
    bookAuthor: 'Narrated by FINVERSE Macro Desk',
    category: 'Investing & Personal Wealth',
    durationMinutes: 60,
    summary:
      'Complete 60-minute audio series on RBI Monetary Policy, Equity Valuation Multiples, Index ETFs, Behavioral Finance Biases, and Tax-Efficient Wealth Architecture.',
    chapters: [
      {
        title: 'Chapter 1: How RBI Repo Rates Ripple Across Markets (00:00 – 15:00)',
        timestampMin: 0,
        narrationText:
          'Chapter 1 explores monetary transmission. When inflation rises above target, central banks raise policy Repo Rates. Commercial bank Marginal Cost of Funds rises, slowing leveraged credit while lifting short-term Treasury yields.',
      },
      {
        title: 'Chapter 2: Quality Compounders vs Value Traps (15:00 – 30:00)',
        timestampMin: 15,
        narrationText:
          'A low Price-to-Earnings ratio alone does not make a stock cheap. Businesses with declining Return on Capital Employed destroy equity value even at six times earnings. Focus on cash conversion, competitive moats, and honest capital allocation.',
      },
      {
        title: 'Chapter 3: Mastering Market Volatility & Behavioral Biases (30:00 – 45:00)',
        timestampMin: 30,
        narrationText:
          'Loss aversion makes a twenty percent drawdown feel twice as painful as a twenty percent gain feels rewarding. Pre-committed monthly Step-Up SIPs convert market panics into lower average unit purchase costs automatically.',
      },
      {
        title: 'Chapter 4: Building a Resilient Personal Balance Sheet (45:00 – 60:00)',
        timestampMin: 45,
        narrationText:
          'Before chasing high returns, fortify your household balance sheet: six months of liquid emergency reserves, pure term insurance sized at ten to fifteen times annual income, comprehensive health cover, and zero high-APR credit card revolving debt.',
      },
    ],
    upvotes: 176,
    isCurated: true,
  },
];

export const FALLBACK_FINANCE_NEWS: FinanceNewsArticle[] = [
  {
    id: 'news-1',
    title: 'RBI Liquidity & Sovereign Yield Curve Positioning Stay in Focus Ahead of Macro Prints',
    source: 'Mint / RBI Bulletin Briefing',
    category: 'Indian Markets & RBI',
    publishedLabel: 'Daily Market Desk',
    summary:
      'Fixed-income desks are tracking banking system liquidity, CPI food inflation prints, and 10-year G-Sec yields around the 6.8%–7.0% band following steady foreign debt index inflows.',
    keyTakeaway: 'Connect to Fixed Income Lab: Watch how a 25 bps shift in 10Y G-Sec yield alters long-duration bond prices and corporate borrowing spreads.',
  },
  {
    id: 'news-2',
    title: 'Global Central Banks Balance Disinflation Progress Against Sovereign Fiscal Deficits',
    source: 'Reuters / Financial Times Summary',
    category: 'Global Macro & Fed',
    publishedLabel: 'Global Macro Desk',
    summary:
      'US Treasury yields and Dollar Index (DXY) movements continue to steer emerging-market equity FPI flows, corporate hedging costs, and global M&A financing spreads.',
    keyTakeaway: 'Connect to Macroeconomics Lesson: Higher US real yields strengthen the Dollar and lift required hurdle rates (WACC) globally.',
  },
  {
    id: 'news-3',
    title: 'Domestic Institutional SIP Flows & Corporate CapEx Cycle Drive Industrial Earnings',
    source: 'Economic Times / NSE Market Review',
    category: 'Corporate & M&A',
    publishedLabel: 'Equity Research Desk',
    summary:
      'Monthly Indian mutual fund SIP inflows remain resilient while manufacturing, power grid, and logistics firms accelerate balance-sheet CapEx funded largely by internal Operating Cash Flows.',
    keyTakeaway: 'Connect to Company Analysis Lab: Check Net Debt/EBITDA and CFO/EBITDA conversion before valuing cyclical CapEx winners.',
  },
  {
    id: 'news-4',
    title: 'Household Wealth Shift: Term Protection, Emergency Buffers & Tax-Regime Planning',
    source: 'FINVERSE Personal Finance Digest',
    category: 'Personal Finance & Tax',
    publishedLabel: 'Wealth Desk',
    summary:
      'Financial planners emphasize separating pure Term Insurance from long-term Index/Flexi-Cap SIP investments and auditing floating-rate home loan amortization via early principal prepayments.',
    keyTakeaway: 'Connect to Personal Finance Lab: Compare Step-Up SIP real inflation-adjusted corpus vs flat-rate vs reducing-balance debt costs.',
  },
];
