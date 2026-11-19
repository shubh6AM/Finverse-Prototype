export interface SimulatedAsset {
  symbol: string;
  name: string;
  assetClass: 'Equity' | 'ETF' | 'Mutual Fund' | 'Bond';
  sector: string;
  marketCapClass: 'Large Cap' | 'Mid Cap' | 'Small Cap' | 'Fixed Income';
  price: number;
  dayChangePct: number;
  peRatio: number | null;
  pbRatio: number | null;
  dividendYieldPct: number;
  beta: number;
  expectedAnnualReturnPct: number;
  annualVolatilityPct: number;
  summary: string;
  priceHistory: number[];
}

export const SIMULATED_MARKET_ASSETS: SimulatedAsset[] = [
  {
    symbol: 'BHARATMOT',
    name: 'Bharat Precision Motors Ltd.',
    assetClass: 'Equity',
    sector: 'Automobiles & EV',
    marketCapClass: 'Large Cap',
    price: 1245.5,
    dayChangePct: 1.84,
    peRatio: 19.4,
    pbRatio: 3.1,
    dividendYieldPct: 1.2,
    beta: 1.12,
    expectedAnnualReturnPct: 13.5,
    annualVolatilityPct: 22.0,
    summary: 'Simulated auto-ancillary & EV powertrain leader with 17% EBITDA margin and net-cash balance sheet.',
    priceHistory: [1120, 1145, 1132, 1178, 1190, 1212, 1205, 1223, 1245.5],
  },
  {
    symbol: 'VANGUARDIT',
    name: 'Vanguard Cloud Systems Ltd.',
    assetClass: 'Equity',
    sector: 'Information Technology',
    marketCapClass: 'Large Cap',
    price: 3420.0,
    dayChangePct: -0.65,
    peRatio: 26.8,
    pbRatio: 6.4,
    dividendYieldPct: 2.1,
    beta: 0.88,
    expectedAnnualReturnPct: 12.2,
    annualVolatilityPct: 18.0,
    summary: 'Simulated enterprise SaaS and cloud transformation exporter with 28% ROE and strong dollar cash generation.',
    priceHistory: [3380, 3410, 3455, 3490, 3460, 3440, 3450, 3442, 3420],
  },
  {
    symbol: 'SAHYADRI',
    name: 'Sahyadri Consumer Brands Ltd.',
    assetClass: 'Equity',
    sector: 'FMCG & Staples',
    marketCapClass: 'Mid Cap',
    price: 685.2,
    dayChangePct: 0.92,
    peRatio: 34.5,
    pbRatio: 8.2,
    dividendYieldPct: 1.5,
    beta: 0.72,
    expectedAnnualReturnPct: 11.5,
    annualVolatilityPct: 15.0,
    summary: 'Simulated defensive rural & urban consumer staples brand with negative working capital cycle.',
    priceHistory: [640, 648, 652, 661, 668, 675, 672, 679, 685.2],
  },
  {
    symbol: 'SURYAENRG',
    name: 'Surya Grid Renewables Ltd.',
    assetClass: 'Equity',
    sector: 'Clean Energy',
    marketCapClass: 'Small Cap',
    price: 412.75,
    dayChangePct: 3.15,
    peRatio: 14.2,
    pbRatio: 1.9,
    dividendYieldPct: 0.4,
    beta: 1.38,
    expectedAnnualReturnPct: 16.0,
    annualVolatilityPct: 31.0,
    summary: 'Simulated solar EPC and utility developer — undervalued on P/E relative to 24% orderbook growth, higher leverage.',
    priceHistory: [365, 372, 388, 381, 395, 390, 402, 400, 412.75],
  },
  {
    symbol: 'IND50ETF',
    name: 'FINVERSE Broad Large-Cap 50 ETF',
    assetClass: 'ETF',
    sector: 'Index Basket',
    marketCapClass: 'Large Cap',
    price: 254.4,
    dayChangePct: 0.75,
    peRatio: 21.8,
    pbRatio: 3.4,
    dividendYieldPct: 1.3,
    beta: 1.0,
    expectedAnnualReturnPct: 12.0,
    annualVolatilityPct: 14.5,
    summary: 'Simulated low-cost diversified large-cap equity index ETF mirroring top 50 companies.',
    priceHistory: [242, 244, 245, 248, 249, 251, 250, 252.5, 254.4],
  },
  {
    symbol: 'FLEXICAPMF',
    name: 'FINVERSE Flexi-Cap Growth Fund',
    assetClass: 'Mutual Fund',
    sector: 'Diversified Equity',
    marketCapClass: 'Mid Cap',
    price: 118.6,
    dayChangePct: 1.05,
    peRatio: 23.1,
    pbRatio: 3.8,
    dividendYieldPct: 0.0,
    beta: 0.96,
    expectedAnnualReturnPct: 13.0,
    annualVolatilityPct: 16.5,
    summary: 'Simulated actively managed flexi-cap mutual fund investing across large, mid, and small caps.',
    priceHistory: [110, 111.5, 112.2, 114, 115.1, 116.4, 116.9, 117.4, 118.6],
  },
  {
    symbol: 'GOI2034BOND',
    name: 'Simulated Sovereign 10Y G-Sec Bond',
    assetClass: 'Bond',
    sector: 'Government Debt',
    marketCapClass: 'Fixed Income',
    price: 1012.0,
    dayChangePct: 0.12,
    peRatio: null,
    pbRatio: null,
    dividendYieldPct: 7.05,
    beta: 0.1,
    expectedAnnualReturnPct: 7.05,
    annualVolatilityPct: 4.5,
    summary: 'Simulated 7.05% coupon sovereign bond providing portfolio stability and downside cushion.',
    priceHistory: [1004, 1005, 1007, 1006, 1008, 1009, 1010, 1010.8, 1012],
  },
];

export const STOCK_MARKET_MISSIONS = [
  { id: 'm1', title: 'Mission 1: Build Your First Portfolio', target: 'Execute your first virtual buy order in any equity or ETF.' },
  { id: 'm2', title: 'Mission 2: Understand Market Capitalization', target: 'Hold at least one Large Cap and one Mid/Small Cap asset.' },
  { id: 'm3', title: 'Mission 3: Identify Undervalued Companies', target: 'Buy a stock trading at P/E < 20x (e.g. BHARATMOT or SURYAENRG).' },
  { id: 'm4', title: 'Mission 4: Build a Diversified Portfolio', target: 'Hold 3 or more distinct sectors/asset classes simultaneously.' },
  { id: 'm5', title: 'Mission 5: Manage a Market Downturn', target: 'Trigger a simulated Market Correction scenario and protect drawdown with Bonds/ETFs.' },
  { id: 'm6', title: 'Mission 6: Compare Two Companies', target: 'Inspect fundamentals in Company Analysis Lab before placing a trade.' },
  { id: 'm7', title: 'Mission 7: Understand Risk-Adjusted Returns', target: 'Keep at least 15% allocation in Fixed Income (GOI2034BOND) to lower portfolio Beta.' },
];

export interface CompanyFinancialProfile {
  id: string;
  name: string;
  ticker: string;
  sector: string;
  overview: string;
  businessModel: string;
  revenueSegments: { name: string; sharePct: number }[];
  sharePrice: number;
  sharesCr: number;
  marketCapCr: number;
  yearlyData: {
    year: string;
    revenue: number;
    opex: number;
    ebitda: number;
    ebit: number;
    pat: number;
    assets: number;
    liabilities: number;
    equity: number;
    debt: number;
    cash: number;
    ocf: number;
    icf: number;
    fcfFlow: number;
    capex: number;
  }[];
  annualReportExcerpt: string;
  readingQuestion: string;
  readingAnswerGuide: string;
}

export const COMPANY_ANALYSIS_DATASET: CompanyFinancialProfile[] = [
  {
    id: 'bharat-motors',
    name: 'Bharat Precision Motors Ltd.',
    ticker: 'BHARATMOT',
    sector: 'Automobiles & EV Components',
    overview: 'Leading Tier-1 powertrain and EV drivetrain manufacturer supplying domestic OEMs and European exports.',
    businessModel: 'Long-term OEM supply contracts with raw material pass-through clauses and high-margin aftermarket spares.',
    revenueSegments: [
      { name: 'EV Powertrain Systems', sharePct: 38 },
      { name: 'ICE Precision Gears', sharePct: 44 },
      { name: 'Aftermarket & Exports', sharePct: 18 },
    ],
    sharePrice: 1245.5,
    sharesCr: 15,
    marketCapCr: 18682.5,
    yearlyData: [
      { year: 'FY22', revenue: 4200, opex: 3570, ebitda: 630, ebit: 470, pat: 310, assets: 3400, liabilities: 1500, equity: 1900, debt: 620, cash: 380, ocf: 490, icf: -310, fcfFlow: -120, capex: 290 },
      { year: 'FY23', revenue: 5150, opex: 4326, ebitda: 824, ebit: 644, pat: 445, assets: 3950, liabilities: 1620, equity: 2330, debt: 540, cash: 510, ocf: 650, icf: -360, fcfFlow: -150, capex: 340 },
      { year: 'FY24', revenue: 6380, opex: 5295, ebitda: 1085, ebit: 875, pat: 625, assets: 4680, liabilities: 1780, equity: 2900, debt: 410, cash: 790, ocf: 880, icf: -420, fcfFlow: -190, capex: 390 },
      { year: 'FY25', revenue: 7820, opex: 6412, ebitda: 1408, ebit: 1168, pat: 845, assets: 5540, liabilities: 1890, equity: 3650, debt: 280, cash: 1140, ocf: 1120, icf: -480, fcfFlow: -210, capex: 440 },
    ],
    annualReportExcerpt:
      'Management Note (FY25): "EV drivetrain revenue crossed 38% of total sales with capacity utilization at 84%. Gross debt reduced by ₹130 Cr via internal accruals while R&D spend rose to 3.4% of turnover."',
    readingQuestion: 'Why did PAT grow faster (+172% over 4 years) than Revenue (+86%)?',
    readingAnswerGuide:
      'Two drivers: (1) Operating leverage expanded EBITDA margin from 15.0% to 18.0%; (2) Debt reduction lowered interest expense while cash reserves boosted other income.',
  },
  {
    id: 'vanguard-cloud',
    name: 'Vanguard Cloud Systems Ltd.',
    ticker: 'VANGUARDIT',
    sector: 'Enterprise Software & IT',
    overview: 'Global digital engineering and cloud migration provider serving BFSI, healthcare, and retail enterprises.',
    businessModel: 'Recurring multi-year managed cloud contracts (72% annuity revenue) with asset-light delivery centers.',
    revenueSegments: [
      { name: 'Cloud & Data Engineering', sharePct: 54 },
      { name: 'BFSI Core Modernization', sharePct: 31 },
      { name: 'Cybersecurity Services', sharePct: 15 },
    ],
    sharePrice: 3420,
    sharesCr: 10,
    marketCapCr: 34200,
    yearlyData: [
      { year: 'FY22', revenue: 3900, opex: 2964, ebitda: 936, ebit: 820, pat: 615, assets: 2800, liabilities: 750, equity: 2050, debt: 90, cash: 860, ocf: 740, icf: -140, fcfFlow: -420, capex: 110 },
      { year: 'FY23', revenue: 4520, opex: 3412, ebitda: 1108, ebit: 978, pat: 740, assets: 3240, liabilities: 810, equity: 2430, debt: 70, cash: 1120, ocf: 890, icf: -160, fcfFlow: -480, capex: 130 },
      { year: 'FY24', revenue: 5180, opex: 3885, ebitda: 1295, ebit: 1150, pat: 875, assets: 3720, liabilities: 890, equity: 2830, debt: 50, cash: 1410, ocf: 1040, icf: -180, fcfFlow: -550, capex: 140 },
      { year: 'FY25', revenue: 5940, opex: 4425, ebitda: 1515, ebit: 1355, pat: 1040, assets: 4310, liabilities: 960, equity: 3350, debt: 40, cash: 1780, ocf: 1230, icf: -210, fcfFlow: -610, capex: 160 },
    ],
    annualReportExcerpt:
      'Management Note (FY25): "Free Cash Flow conversion stood at 103% of Net Profit. Attrition normalized to 11.8% and top-20 client concentration declined from 34% to 27%."',
    readingQuestion: 'How does Vanguard Cloud sustain >30% ROE with near-zero Debt?',
    readingAnswerGuide:
      'High net profit margins (~17.5%) combined with an asset-light business model requiring minimal CapEx allow strong ROE without financial leverage.',
  },
  {
    id: 'sahyadri-consumer',
    name: 'Sahyadri Consumer Brands Ltd.',
    ticker: 'SAHYADRI',
    sector: 'Consumer Staples & Personal Care',
    overview: 'Pan-India packaged foods and natural personal care brand reaching 2.4 million retail outlets.',
    businessModel: 'High-velocity distribution, strong brand pricing power, and negative working capital cycle.',
    revenueSegments: [
      { name: 'Packaged Foods & Beverages', sharePct: 62 },
      { name: 'Personal Care', sharePct: 28 },
      { name: 'Direct-to-Consumer Online', sharePct: 10 },
    ],
    sharePrice: 685.2,
    sharesCr: 22,
    marketCapCr: 15074.4,
    yearlyData: [
      { year: 'FY22', revenue: 2400, opex: 1968, ebitda: 432, ebit: 375, pat: 270, assets: 1750, liabilities: 680, equity: 1070, debt: 160, cash: 290, ocf: 340, icf: -120, fcfFlow: -140, capex: 110 },
      { year: 'FY23', revenue: 2780, opex: 2265, ebitda: 515, ebit: 452, pat: 330, assets: 1980, liabilities: 740, equity: 1240, debt: 120, cash: 390, ocf: 420, icf: -135, fcfFlow: -165, capex: 120 },
      { year: 'FY24', revenue: 3190, opex: 2584, ebitda: 606, ebit: 536, pat: 395, assets: 2240, liabilities: 790, equity: 1450, debt: 80, cash: 510, ocf: 495, icf: -150, fcfFlow: -195, capex: 135 },
      { year: 'FY25', revenue: 3650, opex: 2938, ebitda: 712, ebit: 632, pat: 472, assets: 2560, liabilities: 840, equity: 1720, debt: 45, cash: 670, ocf: 590, icf: -165, fcfFlow: -230, capex: 145 },
    ],
    annualReportExcerpt:
      'Management Note (FY25): "Rural volume growth rebounded to 9.5% YoY. Digital commerce reached 10% of revenue with gross margins expanding 140 bps due to benign input costs."',
    readingQuestion: 'Why does Sahyadri trade at a higher P/E (~32x) compared to Bharat Precision Motors (~22x)?',
    readingAnswerGuide:
      'Consumer staples enjoy predictable recession-resistant cash flows, higher asset turns, and lower cyclicality than automotive manufacturing.',
  },
];

export const CASE_STUDIES_DATA = [
  {
    id: 'case-wc-crisis',
    title: 'The Working Capital Trap at Deccan Auto Forgings',
    domain: 'Corporate Finance & Credit Analysis',
    difficulty: 'Intermediate',
    summary:
      'Revenue jumped 65% in 18 months, yet the company missed an ₹8 Cr vendor payment. Diagnose the Cash Conversion Cycle breakdown.',
    exhibits: [
      'FY24 Revenue: ₹120 Cr → FY25 Revenue: ₹198 Cr (+65%)',
      'Debtor Days rose from 42 days to 108 days after onboarding two large OEMs on relaxed credit.',
      'Inventory Days climbed from 35 to 74 days due to raw steel stockpiling.',
      'Payable Days remained tight at 30 days.',
    ],
    analysisPrompt: 'Calculate the Cash Conversion Cycle (CCC) change and propose 3 immediate CFO actions to unlock ₹25+ Cr cash without raising expensive equity.',
    modelSolution:
      'CCC expanded from (42 + 35 - 30 = 47 days) to (108 + 74 - 30 = 152 days) — tying up ~₹57 Cr extra working capital! CFO actions: (1) Bill discounting / TReDS factoring for AAA OEM receivables, (2) Vendor-managed steel inventory to cut stock days to 45, (3) Negotiate 45–60 day supplier credit aligned to OEM billing milestones.',
  },
  {
    id: 'case-saas-unit-econ',
    title: 'Series B Burn Rate vs Unit Economics at FinStack SaaS',
    domain: 'Venture Capital & FP&A',
    difficulty: 'Advanced',
    summary:
      'A B2B fintech startup grows ARR 90% YoY but burns ₹4.5 Cr/month with 11 months of cash runway. Should it double down on marketing or optimize CAC?',
    exhibits: [
      'ARR: ₹36 Cr | Gross Margin: 76% | Monthly Burn: ₹4.5 Cr | Cash: ₹49.5 Cr',
      'Enterprise segment: CAC ₹3.2 L, ACV ₹8.5 L, Annual Churn 4% (LTV/CAC = 16.8x)',
      'SMB segment: CAC ₹1.1 L, ACV ₹1.4 L, Annual Churn 28% (LTV/CAC = 3.4x, Payback 12+ months)',
    ],
    analysisPrompt: 'Identify which segment destroys cash runway and calculate the new runway if SMB paid acquisition is paused.',
    modelSolution:
      'SMB churn (28%) makes payback too slow, consuming ~₹2.1 Cr/month in net burn. Pausing low-efficiency SMB paid ads cuts burn from ₹4.5 Cr to ₹2.4 Cr/month, extending runway from 11 months to 20.6 months while focusing on 16.8x LTV/CAC Enterprise accounts.',
  },
  {
    id: 'case-bond-duration',
    title: 'Interest Rate Shock on a Bank Treasury Portfolio',
    domain: 'Fixed Income & Risk Management (FRM / CFA)',
    difficulty: 'Advanced',
    summary:
      'A regional treasury desk holds ₹500 Cr in 10-year G-Secs with Modified Duration of 7.2 years. Yields spike +125 bps in two quarters.',
    exhibits: [
      'Portfolio Market Value: ₹500 Cr | Coupon: 7.0% | Modified Duration: 7.20 years',
      'Yield Shift: +1.25% (+125 bps)',
      'Tier-1 Capital Buffer: ₹62 Cr',
    ],
    analysisPrompt: 'Estimate the approximate mark-to-market loss using Duration and explain how Convexity affects the actual price drop.',
    modelSolution:
      'Approx Price Change ≈ -Duration × ΔYield = -7.2 × (+1.25%) = -9.0% → ~₹45 Cr mark-to-market loss (eroding 72% of Tier-1 buffer!). Positive convexity slightly cushions the drop compared to linear duration, making actual loss ~₹43–44 Cr.',
  },
];

export const CAREER_ROLES_DATA = [
  {
    role: 'Financial Analyst',
    track: 'Corporate & Analytics',
    skills: ['3-Statement Financial Analysis', 'Excel & Variance Modelling', 'Ratio & Trend Diagnostics', 'SQL / BI Dashboards'],
    prerequisites: 'Accounting fundamentals, TVM, basic statistics',
    project: 'Build a 3-statement historical & 3-year forecast model for a listed Indian manufacturing company.',
    interviewQAs: [
      { q: 'Walk me through how ₹100 of Depreciation flows through the 3 financial statements.', a: 'Income Statement: EBIT & EBT drop by ₹100; at 25% tax, Net Income drops ₹75. Cash Flow Statement: Start with NI (-₹75), add back non-cash Depreciation (+₹100) → Cash rises +₹25 (the tax shield). Balance Sheet: Cash +₹25, Net PP&E -₹100 (Total Assets -₹75); Retained Earnings -₹75 (Balances!).' },
      { q: 'When is a profitable company forced into bankruptcy?', a: 'When cash outflows (debt principal repayments, ballooning receivables, heavy CapEx) exceed available liquidity and credit lines — Profit is accounting accrual, Cash pays bills.' },
    ],
  },
  {
    role: 'Investment Banking Analyst',
    track: 'Deals & Capital Markets',
    skills: ['DCF & Trading Comps', 'M&A Accretion/Dilution', 'LBO Debt Waterfalls', 'Pitchbook Storytelling'],
    prerequisites: 'Corporate Finance, Valuation, Accounting mastery',
    project: 'Prepare an M&A Pitchbook & Accretion/Dilution Memo for a ₹2,000 Cr mid-market acquisition.',
    interviewQAs: [
      { q: 'Which valuation methodology usually gives the highest valuation: DCF, Comps, or Precedent Transactions?', a: 'Typically Precedent Transactions because buyers pay a Control Premium and price in synergies; DCF depends on assumptions; Trading Comps reflect minority public pricing.' },
      { q: 'Why do we subtract Cash in Enterprise Value (EV = Market Cap + Debt - Cash)?', a: 'An acquirer buying 100% of the company effectively inherits the target’s cash on day one, which can immediately offset part of the purchase price or pay down debt.' },
    ],
  },
  {
    role: 'Equity Research Analyst',
    track: 'Public Markets',
    skills: ['Industry Value-Chain Mapping', 'Unit Economics & Channel Checks', 'DCF & Relative Valuation', 'Thesis Writing'],
    prerequisites: 'Financial Statement Analysis, Valuation, Macroeconomics',
    project: 'Write a 2-page Initiating Coverage Investment Thesis (Buy/Hold/Sell) with Bull/Base/Bear target prices.',
    interviewQAs: [
      { q: 'How do you spot aggressive revenue recognition in an annual report?', a: 'Compare Revenue growth against Trade Receivables growth and Operating Cash Flow conversion; check footnote changes in deferred revenue or unbilled revenue.' },
    ],
  },
  {
    role: 'FP&A Analyst',
    track: 'Corporate Strategy',
    skills: ['Annual Operating Budgets', 'Driver-Based Forecasting', 'Price-Volume-Mix Variance', 'Management Reporting'],
    prerequisites: 'Cost & Management Accounting, Excel modelling',
    project: 'Create a Price-Volume-Mix (PVM) variance bridge explaining why Gross Margin shifted 180 bps.',
    interviewQAs: [
      { q: 'How is FP&A different from Accounting?', a: 'Accounting looks backward accurately to ensure statutory compliance; FP&A looks forward using operational drivers to guide pricing, hiring, and capital allocation.' },
    ],
  },
  {
    role: 'Credit & Risk Analyst',
    track: 'Banking & Risk',
    skills: ['DSCR & Debt Sizing', 'Altman Z-Score & PD/LGD', 'VaR & Stress Testing', 'Covenant Design'],
    prerequisites: 'Financial Ratios, Fixed Income, Statistics',
    project: 'Underwrite a ₹50 Cr working capital & term loan proposal with downside cash-flow stress testing.',
    interviewQAs: [
      { q: 'What is a healthy DSCR for a project finance term loan?', a: 'Debt Service Coverage Ratio = Cash Available for Debt Service / (Principal + Interest). Lenders typically look for minimum 1.25x–1.50x depending on cash flow stability.' },
    ],
  },
  {
    role: 'CFO & Finance Manager',
    track: 'Executive Leadership',
    skills: ['Capital Structure Optimization', 'Board & Investor Storytelling', 'M&A Integration', 'Treasury & Tax Strategy'],
    prerequisites: 'Multi-domain mastery across Accounting, FP&A, Treasury, and Strategy',
    project: 'Design a 3-year Capital Allocation Plan balancing growth CapEx, debt paydown, and shareholder payouts.',
    interviewQAs: [
      { q: 'How do you decide between raising debt vs equity for a major expansion?', a: 'Evaluate current leverage & DSCR headroom, tax-shielded cost of debt vs dilution cost of equity, interest coverage under a 30% EBITDA downturn, and strategic flexibility.' },
    ],
  },
];
