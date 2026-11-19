import { NismChapter, NismFormulaItem, NismResourcePdf } from './types';

export const NISM15_EXAM_BLUEPRINT = {
  code: 'NISM-Series-XV',
  title: 'NISM-Series-XV: Research Analyst Certification Examination',
  workbookVersion: 'November 2025 (Effective from January 20, 2026)',
  totalMarks: 100,
  mcqCount: 80,
  caseStudyCount: 5,
  questionsPerCaseStudy: 4,
  totalQuestions: 100,
  durationMinutes: 120,
  passingPercentage: 60,
  passingMarks: 60,
  negativeMarkingPct: 25,
  negativeMarkValue: 0.25,
  certificateValidityYears: 3,
  workstationTools: 'Microsoft Excel / LibreOffice Calc spreadsheet available on exam terminal',
};

export const NISM15_OFFICIAL_PDFS: NismResourcePdf[] = [
  {
    id: 'pdf-workbook',
    title: 'Official NISM-Series-XV Workbook (Nov 2025)',
    category: 'Official Workbook',
    href: '/assets/aistudio/NISM-Series-XV_Research_Analyst_Certification_Examination_November-2025_88d6dc18.pdf',
    description: 'Complete 15-chapter official NISM workbook effective Jan 20, 2026 including Annexures 1–3 and blueprint.',
  },
  {
    id: 'pdf-formula-full',
    title: 'NISM XV Full 40-Formula Master Sheet',
    category: 'Formula & Exam Docs',
    href: '/assets/aistudio/NISM_XV_Formula_Sheet_Full_9b2d1139.pdf',
    description: 'All 40 core formulas across Valuation, Ratios, Bonds, Risk-Return, Commodities & Technicals.',
  },
  {
    id: 'pdf-formula-compact',
    title: 'NISM Series-15 Quick Formula Compendium',
    category: 'Formula & Exam Docs',
    href: '/assets/aistudio/___________-____________c9664f42.pdf',
    description: 'Compact last-day revision formula digest.',
  },
  {
    id: 'pdf-admit-card',
    title: 'Sample NISM Exam Admit Card & Centre Rules',
    category: 'Formula & Exam Docs',
    href: '/assets/aistudio/Exam_AdmitCard_dabf8b32.pdf',
    description: 'Official exam-day reporting rules, prohibited items, ID requirements, and CBT instructions.',
  },
  {
    id: 'pdf-score-card',
    title: 'Sample NISM Temporary Score Card',
    category: 'Formula & Exam Docs',
    href: '/assets/aistudio/TemporaryScoreCard_e15bf40a.pdf',
    description: 'Format of the instant post-exam Temporary Score Card valid for 30 days.',
  },
  {
    id: 'pdf-mock-1',
    title: 'NISM XV Revision Sheet – Mock Test 1',
    category: 'Revision Mocks',
    href: '/assets/aistudio/NISM_XV_Revision_Shee_Mock_test_1_271d22cd.pdf',
    description: 'High-yield revision questions and answers set 1.',
  },
  {
    id: 'pdf-mock-2',
    title: 'NISM XV Revision Sheet – Mock Test 2',
    category: 'Revision Mocks',
    href: '/assets/aistudio/NISM_XV_Revision_Shee_Mock_test_2_0119a145.pdf',
    description: 'High-yield revision questions and answers set 2.',
  },
  {
    id: 'pdf-mock-3',
    title: 'NISM XV Revision Sheet – Mock Test 3',
    category: 'Revision Mocks',
    href: '/assets/aistudio/NISM_XV_Revision_Shee_Mock_test_3_f167f369.pdf',
    description: 'High-yield revision questions and answers set 3.',
  },
  {
    id: 'pdf-mock-4',
    title: 'NISM XV Revision Sheet – Mock Test 4',
    category: 'Revision Mocks',
    href: '/assets/aistudio/NISM_XV_Revision_Shee_Mock_test_4_07ff4de5.pdf',
    description: 'High-yield revision questions and answers set 4.',
  },
  {
    id: 'pdf-mock-5',
    title: 'NISM XV Revision Sheet – Mock Test 5',
    category: 'Revision Mocks',
    href: '/assets/aistudio/NISM_XV_Revision_Shee_Mock_test_5_f2d65566.pdf',
    description: 'High-yield revision questions and answers set 5.',
  },
  {
    id: 'pdf-mock-6',
    title: 'NISM XV Revision Sheet – Mock Test 6',
    category: 'Revision Mocks',
    href: '/assets/aistudio/NISM_XV_Revision_Shee_Mock_test_6_885b14d6.pdf',
    description: 'High-yield revision questions and answers set 6.',
  },
  {
    id: 'pdf-ch1',
    title: 'Chapter 1 Detailed Notes – Research Analyst Profession',
    category: 'Chapter Notes',
    href: '/assets/aistudio/CHAPTER_1_-_INTRODUCTION_TO_RESEARCH_ANALYST_PROFESSION_00a2a1c7.pdf',
    description: 'Structured chapter notes covering sell-side, buy-side, independent RAs and analyst qualities.',
  },
  {
    id: 'pdf-ch2',
    title: 'Chapter 2 Detailed Notes – Securities Market',
    category: 'Chapter Notes',
    href: '/assets/aistudio/CHAPTER_2_INTRODUCTION_TO__SECURITIES_MARKET_f47a9c8c.pdf',
    description: 'Primary/secondary markets, products, intermediaries, and SCRA 1956.',
  },
  {
    id: 'pdf-ch3',
    title: 'Chapter 3 Detailed Notes – Equity & Debt Terminology',
    category: 'Chapter Notes',
    href: '/assets/aistudio/CHAPTER_3_TERMINOLOGY_IN_EQUITY_AND_DEBT_MARKETS_59157d67.pdf',
    description: 'Enterprise value, EPS, bond yields, duration, AT1 bonds, contango & backwardation.',
  },
  {
    id: 'pdf-ch4',
    title: 'Chapter 4 Detailed Notes – Fundamentals of Research',
    category: 'Chapter Notes',
    href: '/assets/aistudio/CHAPTER_4_FUNDAMENTALS_OF_RESEARCH_1fb6a6ed.pdf',
    description: 'Fundamental vs technical vs quant vs behavioral research, mosaic analysis, gold & crude oil.',
  },
  {
    id: 'pdf-ch5',
    title: 'Chapter 5 Detailed Notes – Economic Analysis',
    category: 'Chapter Notes',
    href: '/assets/aistudio/CHAPTER_5_ECONOMIC_ANALYSIS_6529718b.pdf',
    description: 'GDP/GNP, inflation, RBI monetary & fiscal policy, BOP BPM6, secular & cyclical trends.',
  },
  {
    id: 'pdf-ch6',
    title: 'Chapter 6 Detailed Notes – Industry Analysis',
    category: 'Chapter Notes',
    href: '/assets/aistudio/CHAPTER_6_INDUSTRY_ANALYSIS_32254b9a.pdf',
    description: 'GICS/NIC, Porter 5 Forces, PESTLE, BCG Matrix, SCP, industry KPIs & taxation.',
  },
  {
    id: 'pdf-ch7',
    title: 'Chapter 7 Detailed Notes – Company Business & Governance',
    category: 'Chapter Notes',
    href: '/assets/aistudio/CHAPTER_7_COMPANY_ANALYSIS_946f3b09.pdf',
    description: 'Business model, SWOT, SEBI Clause 49 governance, share pledging & ESG/BRSR.',
  },
  {
    id: 'pdf-ch8',
    title: 'Chapter 8 Detailed Notes – Financial Statement Analysis',
    category: 'Chapter Notes',
    href: '/assets/aistudio/CHAPTER_8_COMPANY_ANALYSIS___FINANCIAL_ANALYSIS_51f1bbdc.pdf',
    description: 'Schedule III, Ind AS, Ratios, DuPont ROE, Cash Flow analysis & forecasting.',
  },
  {
    id: 'pdf-ch9',
    title: 'Chapter 9 Detailed Notes – Corporate Actions',
    category: 'Chapter Notes',
    href: '/assets/aistudio/CHAPTER_9_CORPORATE_ACTIONS_121d1d29.pdf',
    description: 'Dividends, rights, bonus, split, consolidation, M&A, demerger, buyback & delisting.',
  },
  {
    id: 'pdf-ch10',
    title: 'Chapter 10 Detailed Notes – Valuation Principles',
    category: 'Chapter Notes',
    href: '/assets/aistudio/CHAPTER_10_Valuation_Principles_fb500a63.pdf',
    description: 'DCF (DDM, FCFF, FCFE, WACC, CAPM), relative multiples, SOTP & valuation pitfalls.',
  },
  {
    id: 'pdf-ch11',
    title: 'Chapter 11 Detailed Notes – Commodities Fundamental Analysis',
    category: 'Chapter Notes',
    href: '/assets/aistudio/Chapter_11_-_Fundamental_Analysis_of_Commodities_by_The_Valuation_School_d05bcc73.pdf',
    description: 'Global exchanges, DXY inverse link, weather/geopolitics & hedge ratio calculations.',
  },
  {
    id: 'pdf-ch12',
    title: 'Chapter 12 Detailed Notes – Fundamentals of Risk & Return',
    category: 'Chapter Notes',
    href: '/assets/aistudio/Chapter_12_-_Fundamentals_of_Risk_and_Return_by_The_Valuation_School_775017c1.pdf',
    description: 'HPR, CAGR, XIRR, systematic vs unsystematic risk, Sharpe/Treynor/Alpha & biases.',
  },
  {
    id: 'pdf-ch13',
    title: 'Chapter 13 Detailed Notes – Qualities of a Good Research Report',
    category: 'Chapter Notes',
    href: '/assets/aistudio/Chapter_13_-_Qualities_of_a_Good_Research_Report_by_The_Valuation_School_2bbda7a6.pdf',
    description: 'Fact vs view sections, SEBI exclusions, rating conventions & 30-point checklist.',
  },
];

export const NISM15_CHAPTERS: NismChapter[] = [
  {
    chapterNumber: 1,
    title: 'Introduction to Research Analyst Profession',
    shortTitle: 'Ch 1: RA Profession',
    weightageMarks: 1,
    difficultyTier: 'Beginner',
    estimatedMinutes: 25,
    overview:
      'Defines the role of Research Analysts across sell-side, buy-side, and independent research, core data collection methods, company management interaction principles, and essential analyst traits.',
    learningObjectives: [
      'Differentiate primary roles of Sell-Side, Buy-Side, and Independent Research Analysts',
      'Apply ethical and practical principles for interacting with company management and clients',
      'Identify core quantitative, analytical, and communication qualities of a strong Research Analyst',
    ],
    subTopics: [
      {
        code: '1.1–1.2',
        title: 'Primary Role & Responsibilities of Research Analysts',
        summary:
          'Research Analysts collect, organize, analyze, and interpret economic, industry, and company-level data to deliver objective investment recommendations (Buy / Hold / Sell).',
        keyPoints: [
          'Core workflow: Data collection (public filings, annual reports, industry surveys) → Quantitative & Qualitative analysis → Valuation → Actionable Research Report.',
          'Bridges information asymmetry between issuers and investors without acting as a guarantor of returns.',
          'Must maintain strict objectivity, integrity, and independence from investment banking or brokerage pressures.',
        ],
      },
      {
        code: '1.3',
        title: 'Sell-Side vs Buy-Side vs Independent Analysts',
        summary:
          'Analysts are categorized based on who consumes their research and how they are compensated.',
        keyPoints: [
          'Sell-Side Analysts: Work at brokerage houses/investment banks; publish reports widely to institutional/retail clients to generate brokerage commissions or corporate advisory fees; higher potential conflict of interest.',
          'Buy-Side Analysts: Work exclusively for Mutual Funds, Pension Funds, Hedge Funds, AIFs, PMS, or Insurance companies; reports are strictly proprietary and confidential for internal fund managers.',
          'Independent Analysts: Paid directly by subscribers/clients (fee-based); do not have investment banking or broking conflicts.',
        ],
        examNote: 'Buy-side reports are strictly for internal use and are NEVER distributed to the general public.',
      },
      {
        code: '1.4–1.6',
        title: 'Management Interaction Principles & Qualities of a Good RA',
        summary:
          'Effective analysts combine rigorous pre-meeting preparation with skepticism, clarity, and continuous learning.',
        keyPoints: [
          'Four Principles of Company Interaction: (1) Thorough pre-meeting research (read annual reports & peer filings first), (2) Independence & neutrality of view (avoid management bias), (3) Building a wide network (competitors, distributors, suppliers, customers — scuttlebutt), (4) Clarity and specificity of questions.',
          'Essential Qualities: Comfort with numbers & Excel, understanding business models, skepticism toward overly optimistic claims, strong written/oral clarity, intellectual curiosity, and discipline.',
        ],
      },
    ],
    comparisonTable: {
      caption: 'Sell-Side vs Buy-Side vs Independent Research Analysts',
      headers: ['Dimension', 'Sell-Side RA', 'Buy-Side RA', 'Independent RA'],
      rows: [
        ['Employer', 'Brokerages / Investment Banks', 'MFs, AIFs, Hedge Funds, PMS', 'Independent Research Firms / Solo'],
        ['Target Audience', 'External retail & institutional clients', 'Internal Fund Managers / CIO only', 'Fee-paying subscribers / clients'],
        ['Revenue Source', 'Broking commissions / IB deals', 'Asset management fee (AUM-linked)', 'Direct research subscription fees'],
        ['Conflict Risk', 'Higher (IB / Broking bias)', 'Low (aligned with fund returns)', 'Lowest (pure research model)'],
      ],
    },
    examTraps: [
      'Do NOT confuse Buy-side analysts with Sell-side analysts: Buy-side analysts work for asset managers and do not publish reports to the public.',
      'Management meetings should NEVER be used to ask basic facts already disclosed in the annual report.',
    ],
    keyFormulas: ['None (pure conceptual chapter — 1 mark weightage)'],
    pdfNoteUrl: '/assets/aistudio/CHAPTER_1_-_INTRODUCTION_TO_RESEARCH_ANALYST_PROFESSION_00a2a1c7.pdf',
  },
  {
    chapterNumber: 2,
    title: 'Introduction to Securities Market',
    shortTitle: 'Ch 2: Securities Market',
    weightageMarks: 2,
    difficultyTier: 'Beginner',
    estimatedMinutes: 45,
    overview:
      'Covers the statutory definition of securities under SCRA 1956, equity/debt/hybrid/commodity products, primary & secondary market architecture, clearing & settlement margins, market intermediaries, and investor types.',
    learningObjectives: [
      'Recall what is included and excluded under SCRA 1956 Section 2(h) (including EGRs and ULIP exclusion)',
      'Distinguish primary market issuances (IPO, FPO, QIP, Private Placement, OFS, Rights, Bonus, ESOP, Sweat Equity)',
      'Explain roles of key market intermediaries, clearing corporation novation, and settlement cycles',
    ],
    subTopics: [
      {
        code: '2.1–2.2',
        title: 'Securities Definition (SCRA 1956) & Market Products',
        summary:
          'Securities Act (SCRA) 1956 Section 2(h) defines marketable securities traded in Indian capital markets.',
        keyPoints: [
          'Includes shares, scrips, stocks, bonds, debentures, derivatives, MF units, government securities, security receipts, REIT/InvIT units, and Electronic Gold Receipts (EGRs — notified Dec 24, 2021).',
          'Explicitly EXCLUDES Unit Linked Insurance Policies (ULIPs) — regulated by IRDAI.',
          'Debt types: Domestic bonds, Foreign bonds (e.g., Yankee/Samurai), Eurobonds, and Masala Bonds (INR-denominated bonds issued overseas; first issued by IFC on London Stock Exchange in Nov 2014).',
          'Hybrids & Structured: Convertible debentures (FCD/PCD/NCD), Warrants, Preference shares, ADR/GDR/IDR (IDR has 1-year lock-in for conversion; issued to resident Indians), FCCB, ELD, CLD, MBS/ABS.',
          'REITs: Must invest >=80% in completed rent-generating real estate and distribute >=90% of net distributable cash flow. InvITs: >=90% in infrastructure assets and >=90% cash flow distribution.',
        ],
        examNote: 'Masala bonds shift currency depreciation risk onto the foreign investor, not the Indian issuer!',
      },
      {
        code: '2.3–2.4',
        title: 'Primary Market Issuance Routes & Secondary Market',
        summary:
          'Primary market raises fresh capital; Secondary market provides liquidity and price discovery.',
        keyPoints: [
          'IPO Book Building allocation (SEBI ICDR): Retail Individual Investors (<=₹2 Lakh) >=35%, NII >=15%, QIB <=50%. Anchor Investors (min ₹10 Cr) can get up to 60% of the QIB portion, bidding 1 working day prior to issue open.',
          'Private Placement: Offered to <=50 identified persons (up to 200 in a financial year under Companies Act 2013 excluding QIBs/ESOP). QIP is private placement exclusively to QIBs.',
          'Offer for Sale (OFS): Existing promoters/shareholders sell shares through exchange window — company receives NO fresh funds.',
          'Sweat Equity (Sec 54): Issued to directors/employees at discount or for IP/know-how. ESOP: Option to buy shares at pre-determined exercise price after vesting.',
          'Secondary Market Clearing Corporation acts as Central Counterparty (Novation — buyer to every seller, seller to every buyer), collecting Initial (VaR), Extreme Loss, Peak, and Mark-to-Market (MTM) margins.',
        ],
      },
      {
        code: '2.5–2.7',
        title: 'Intermediaries, Settlement Cycles & Market Participants',
        summary:
          'Key institutional ecosystem and trade settlement mechanics.',
        keyPoints: [
          'Depositories: NSDL & CDSL hold securities in demat form via Depository Participants (DPs). Demat = physical to electronic; Remat = electronic back to physical.',
          'Sub-brokers were abolished by SEBI effective April 1, 2019 — migrated to Authorized Persons (APs).',
          'Underwriting: Hard underwriting (firm commitment to buy unsubscribed shares) vs Soft underwriting (best-efforts / conditional).',
          'AIF Categories: Cat I (VC, SME, Infra, Social), Cat II (PE, Debt funds — no leverage except operational), Cat III (Hedge funds — complex trading & leverage allowed).',
          'Commodity Ecosystem: Warehouse Service Providers (WSPs) regulated by WDRA issue Negotiable Warehouse Receipts (NWRs); Quality Assayers certify physical grades.',
          'Settlement terminology: Cash (T+0), Tom (T+1), Spot (T+2). Indian equities operate on T+1 rolling settlement (with optional T+0).',
          'Arbitrage = risk-free simultaneous buy/sell across markets for price differential. Hedging = reducing price risk. Speculating = taking directional risk.',
        ],
      },
    ],
    examTraps: [
      'ULIPs are explicitly EXCLUDED from the definition of securities under SCRA 1956.',
      'OFS (Offer for Sale) does NOT increase the company’s share capital or bring fresh cash to the company.',
      'Sub-brokers no longer exist in India (discontinued April 1, 2019); Authorized Persons (APs) replaced them.',
    ],
    keyFormulas: ['REIT minimum real-estate investment: 80% | Distribution: 90%', 'InvIT minimum infra investment: 90% | Distribution: 90%'],
    pdfNoteUrl: '/assets/aistudio/CHAPTER_2_INTRODUCTION_TO__SECURITIES_MARKET_f47a9c8c.pdf',
  },
  {
    chapterNumber: 3,
    title: 'Terminology in Equity and Debt Markets',
    shortTitle: 'Ch 3: Equity & Debt Terms',
    weightageMarks: 2,
    difficultyTier: 'Beginner',
    estimatedMinutes: 45,
    overview:
      'Establishes core vocabulary and calculations for Equity valuation (FV, BV, MV, Intrinsic Value, EV, EPS, DVR), Fixed Income (Current Yield, YTM, Realised Yield, Duration, AT1 Bonds, IIBs), and Commodity Basis/Contango/Backwardation.',
    learningObjectives: [
      'Compute Enterprise Value (standalone & consolidated), Book Value per share, EPS, P/E, P/S, and P/BV',
      'Explain bond price–yield inverse relationship, Current Yield, YTM, Macaulay & Modified Duration',
      'Distinguish Zero-Coupon bonds, T-Bills, Floating Rate Notes, IIBs, AT1 Perpetual Bonds, and Commodity Basis',
    ],
    subTopics: [
      {
        code: '3.1',
        title: 'Equity Market Terminology & Value Metrics',
        summary:
          'Understanding the five types of value and core equity multiples.',
        keyPoints: [
          'Face Value (Par Value): Nominal value in company charter; dividends declared as % of FV (though SEBI mandates quoting in ₹/share).',
          'Book Value = Net Worth / Total Shares = (Share Capital + Reserves & Surplus) / Shares.',
          'Market Cap = Current Market Price × Total Shares Outstanding.',
          'Enterprise Value (EV) = Market Cap + Total Debt + Minority Interest + Preferred Stock − Cash & Cash Equivalents (short-term marketable securities).',
          'Differential Voting Rights (DVR) shares: Company must have distributable profits for 3 preceding years, paid >=10% dividend, and DVR shares cannot exceed 25% of post-issue paid-up equity share capital.',
          'TTM Earnings = Trailing Twelve Months (sum of last 4 reported quarters). Forward Earnings = consensus estimated next 12 months.',
        ],
      },
      {
        code: '3.2',
        title: 'Debt Market Terminology, Yields & Special Bonds',
        summary:
          'Bond math, duration sensitivity, and Indian debt market instruments.',
        keyPoints: [
          'Inverse Price–Yield Rule: When market interest rates RISE, existing fixed-coupon bond prices FALL (and vice versa).',
          'Current Yield = Annual Coupon / Current Market Price (ignores capital gain/loss to maturity).',
          'YTM (Yield to Maturity): Internal Rate of Return (XIRR) assuming bond held to maturity AND coupons reinvested at YTM.',
          'Modified Duration = Macaulay Duration / (1 + YTM/k). Measures % change in bond price for a 1% (100 bps) change in yield: ΔPrice% ≈ −Modified Duration × ΔYield.',
          'Treasury Bills (T-Bills): Issued by RBI for GoI at a discount (zero-coupon) for 91, 182, and 364 days.',
          'Inflation-Indexed Bonds (IIBs): Principal indexed to WPI; IINSS-C (2013) offered 1.5% fixed spread over CPI.',
          'AT1 (Additional Tier-1) Perpetual Bonds: Issued by banks under Basel III; NO maturity date (call option only), subordinate to senior debt, coupon paid only from distributable profits (non-cumulative — skipped coupons are lost forever), and carry write-down/equity conversion triggers if bank CET1 falls below threshold.',
        ],
        examNote: 'AT1 Perpetual bonds are NON-CUMULATIVE: if a bank skips a coupon due to insufficient profits, investors cannot claim it later.',
      },
      {
        code: '3.3',
        title: 'Commodity Market Terminology: Spot, Basis, Contango & Backwardation',
        summary:
          'Pricing relationship between spot and futures commodity contracts.',
        keyPoints: [
          'Basis = Spot Price − Futures Price (memorize exact order!).',
          'Contango (Normal Market): Futures Price > Spot Price (Basis is NEGATIVE); reflects positive Cost of Carry (storage + interest + insurance > convenience yield).',
          'Backwardation (Inverted Market): Spot Price > Futures Price (Basis is POSITIVE); occurs during tight immediate physical supply when convenience yield is high.',
          'Cost of Carry = Storage Cost + Financing Cost (Interest) + Insurance − Convenience Yield.',
        ],
      },
    ],
    comparisonTable: {
      caption: 'Contango vs Backwardation in Commodity Futures',
      headers: ['Feature', 'Contango', 'Backwardation'],
      rows: [
        ['Price Relationship', 'Futures Price > Spot Price', 'Spot Price > Futures Price'],
        ['Basis (Spot − Futures)', 'Negative (< 0)', 'Positive (> 0)'],
        ['Market Signal', 'Ample immediate supply; storage costs dominate', 'Tight spot shortage; high convenience yield'],
        ['Curve Slope', 'Upward sloping forward curve', 'Downward sloping forward curve'],
      ],
    },
    examTraps: [
      'EV SUBTRACTS Cash & Cash Equivalents and ADDS Debt, Preferred Stock, and Minority Interest.',
      'Current Yield ignores capital appreciation/loss at redemption; YTM captures coupon + capital gain/loss + reinvestment.',
      'Basis = Spot − Futures (NOT Futures − Spot). Contango means Negative Basis!',
    ],
    keyFormulas: [
      'EV = Market Cap + Debt + Minority Interest + Pref Stock − Cash',
      'Current Yield = Annual Coupon / Market Price',
      'Modified Duration = Macaulay Duration / (1 + YTM)',
      'Basis = Spot Price − Futures Price',
    ],
    pdfNoteUrl: '/assets/aistudio/CHAPTER_3_TERMINOLOGY_IN_EQUITY_AND_DEBT_MARKETS_59157d67.pdf',
  },
  {
    chapterNumber: 4,
    title: 'Fundamentals of Research',
    shortTitle: 'Ch 4: Research Fundamentals',
    weightageMarks: 5,
    difficultyTier: 'Beginner',
    estimatedMinutes: 50,
    overview:
      'Explores investing vs speculation, active vs passive investing, Mosaic Theory vs insider trading, the four research schools (Fundamental, Technical, Quantitative, Behavioral), and global fundamentals of Gold and Crude Oil.',
    learningObjectives: [
      'Distinguish Mosaic Analysis (permissible) from Material Non-Public / Insider Information (prohibited)',
      'Contrast Fundamental, Technical, Quantitative, and Behavioral approaches against EMH',
      'Analyze global Gold and Crude Oil (WTI vs Brent, OPEC+) supply-demand dynamics and equity linkages',
    ],
    subTopics: [
      {
        code: '4.1–4.3',
        title: 'Investing vs Speculation & Mosaic Analysis',
        summary:
          'Understanding disciplined research versus short-term speculation and ethical information synthesis.',
        keyPoints: [
          'Investing: Long-term focus on business fundamentals, intrinsic value, and margin of safety. Trading/Speculation: Short-term focus on price momentum and volatility.',
          'Active Investing aims to beat a benchmark (generate Alpha); Passive Investing tracks an index (ETFs/Index funds) at low cost.',
          'Mosaic Theory (Acceptable & Ethical): Combining public information + non-material non-public pieces (channel checks, plant visits, customer surveys) to arrive at a material conclusion.',
          'Insider Information (Illegal): Trading or publishing research based on Unpublished Price Sensitive Information (UPSI) obtained from corporate insiders.',
        ],
        examNote: 'Mosaic Analysis is 100% LEGAL and encouraged by SEBI/CFA; using UPSI is strictly prohibited under SEBI PIT 2015.',
      },
      {
        code: '4.4',
        title: 'Four Approaches to Market Research',
        summary:
          'Each approach rests on distinct market assumptions and tools.',
        keyPoints: [
          'Fundamental Analysis: Evaluates intrinsic value via Economy → Industry → Company (Top-Down) or Company → Industry → Economy (Bottom-Up). Directly contradicts Strong & Semi-Strong Efficient Market Hypothesis (EMH).',
          'Technical Analysis: Studies historical price, volume, and time patterns; assumes market discounts everything and history repeats.',
          'Quantitative / Econometric Analysis: Uses mathematical/statistical models (regression, factor models); limited by regime shifts, overfitting, and inability to capture qualitative management shifts.',
          'Behavioral Finance: Studies psychological biases (herding, overconfidence, loss aversion) causing market mispricing.',
        ],
      },
      {
        code: '4.5–4.7',
        title: 'Fundamental Analysis of Gold & Crude Oil + Equity Linkages',
        summary:
          'High-yield global commodity facts tested directly in NISM XV exams.',
        keyPoints: [
          'Gold Demand Split: Jewellery (~47%), Investment (~24%), Central Bank Buying (~23%), Technology (~6%).',
          'Top Gold Producers: China, Australia, Russia, USA, Canada. Top Gold Consumers: China, India, USA, Germany, Saudi Arabia.',
          'Crude Oil Benchmarks: WTI (NYMEX — light sweet, API gravity ~39.6°, Sulfur ~0.24%) vs Brent (ICE — North Sea, API ~38°, Sulfur ~0.40%). Higher API = lighter crude; lower sulfur = sweeter crude.',
          'Middle East holds ~48% of global proven oil reserves. OPEC accounts for ~40% of global output, ~75% of reserves, and ~55% of global oil exports.',
          'Top Crude Producers: USA, Russia, Saudi Arabia, Canada, China. Top Consumers: USA, China, India, Germany, Japan.',
          'Historic Milestones: 1973 OPEC Embargo spiked crude to $12/bbl; April 20, 2020 WTI front-month futures plunged to NEGATIVE (-$37.63/bbl) due to Cushing, Oklahoma storage exhaustion during COVID lockdowns.',
          'Commodity-to-Equity Impact: Rising crude hurts airlines, paints, tyres, and OMCs (margin compression), while benefiting upstream oil explorers (ONGC/Oil India).',
        ],
      },
    ],
    examTraps: [
      'Fundamental Analysis CONTRADICTS the Efficient Market Hypothesis (EMH), which claims no one can consistently find mispriced securities.',
      'WTI is slightly lighter and sweeter than Brent (WTI API ~39.6 / 0.24% S vs Brent API ~38 / 0.40% S).',
      'Negative crude oil pricing happened on April 20, 2020 in WTI (Cushing delivery bottleneck), NOT Brent.',
    ],
    keyFormulas: ['Top-Down EIC: Economy → Industry → Company', 'Bottom-Up: Company → Industry → Economy'],
    pdfNoteUrl: '/assets/aistudio/CHAPTER_4_FUNDAMENTALS_OF_RESEARCH_1fb6a6ed.pdf',
  },
  {
    chapterNumber: 5,
    title: 'Economic Analysis',
    shortTitle: 'Ch 5: Economic Analysis',
    weightageMarks: 5,
    difficultyTier: 'Intermediate',
    estimatedMinutes: 55,
    overview:
      'Covers Micro vs Macro economics, GDP/GNP computation methods, inflation (WPI vs CPI), FDI vs FPI, Fiscal & Monetary policy tools (RBI), Balance of Payments (IMF BPM6), and Secular vs Cyclical vs Seasonal economic trends.',
    learningObjectives: [
      'Calculate and distinguish GDP vs GNP across Product, Income, and Expenditure methods',
      'Analyze RBI Monetary Policy tools (Repo, Reverse Repo, Bank Rate, CRR, SLR) and Fiscal Policy stances',
      'Interpret Balance of Payments (Current, Capital, Financial Accounts) and business/inventory cycles',
    ],
    subTopics: [
      {
        code: '5.1–5.3',
        title: 'National Income (GDP vs GNP), Savings, Inflation & Unemployment',
        summary:
          'Measuring macroeconomic output, price stability, and living standards.',
        keyPoints: [
          'Microeconomics studies individual consumers/firms; Macroeconomics (founded by John Maynard Keynes, General Theory) studies aggregate economy.',
          'GDP = Domestic geographic output. GNP = GDP + Net Factor Income from Abroad (NFIA). Per Capita Income = National Income / Population (indicator of standard of living).',
          '3 GDP Methods: Expenditure (C + I + G + X − M), Income (Wages + Rent + Interest + Profit), Product/Value-Added.',
          'Inflation: Demand-Pull (too much money chasing too few goods) vs Cost-Push (rising raw material/wage costs). CPI measures retail/consumer inflation (RBI’s primary inflation target anchor); WPI measures wholesale/producer prices (excludes services).',
          'Unemployment falls during economic expansions and rises during slowdowns/recessions.',
        ],
      },
      {
        code: '5.4–5.6',
        title: 'FDI vs FPI, Fiscal Policy & RBI Monetary Policy',
        summary:
          'Capital flows and the two levers of macroeconomic management.',
        keyPoints: [
          'FDI (Foreign Direct Investment): Long-term, sticky investment involving management control/technology transfer. FPI (Foreign Portfolio Investment): Short-term, liquid "hot money" into stocks/bonds that can exit rapidly.',
          'Fiscal Policy (Government / Ministry of Finance): Neutral (G = T), Expansionary (G > T, cuts taxes/raises spending to boost growth), Contractionary (G < T, cools inflation). Fiscal Deficit is primarily financed through short-term and long-term market borrowings.',
          'Monetary Policy (RBI): Repo Rate (rate at which banks borrow short-term from RBI against G-Secs), Reverse Repo / SDF (rate RBI absorbs liquidity), Bank Rate (long-term rediscount/penalty rate), CRR (Cash Reserve Ratio — cash parked with RBI earning 0% interest), SLR (Statutory Liquidity Ratio — liquid G-Secs/gold held by banks).',
          'Raising Repo/CRR/SLR = Hawkish/Contractionary (fights inflation, slows credit). Cutting Repo/CRR = Dovish/Expansionary (stimulates growth).',
        ],
      },
      {
        code: '5.7–5.9',
        title: 'Balance of Payments (IMF BPM6), CAD & Economic Cycles',
        summary:
          'External sector accounting and distinguishing long-term vs short-term economic movements.',
        keyPoints: [
          'IMF BPM6 BOP Structure: (1) Current Account (Goods, Services, Primary/Secondary Income/Remittances), (2) Capital Account (capital transfers, non-produced assets), (3) Financial Account (FDI, FPI, external debt, FX reserves), (4) Errors & Omissions.',
          'Current Account Deficit (CAD): Imports > Exports; puts downward pressure on INR and depletes FX reserves unless financed by Capital/Financial inflows.',
          'Secular Trends: Long-term structural shifts lasting 7–10+ years (e.g., demographics, digitalization, clean energy).',
          'Cyclical Trends: Business cycles lasting 2–6 years (Boom → Slowdown → Recession → Recovery). Note: Inventory Cycle is a critical driver of near-term commodity price swings.',
          'Seasonal Trends: Recurring annual calendar patterns (festivals, monsoons); analysts use Year-on-Year (YoY) comparison to strip out seasonality.',
        ],
        examNote: 'To analyze seasonal businesses accurately, ALWAYS compare YoY (Year-on-Year) rather than QoQ (Quarter-on-Quarter).',
      },
    ],
    comparisonTable: {
      caption: 'Key RBI Monetary Policy Tools & Economic Effect',
      headers: ['Tool', 'Action (Tightening)', 'Impact on System Liquidity', 'Impact on Interest Rates'],
      rows: [
        ['Repo Rate', 'Increase (+25 bps)', 'Costlier borrowing from RBI', 'Lending & bond yields rise'],
        ['CRR', 'Increase (+50 bps)', 'Immediately drains lendable cash', 'Credit supply shrinks; rates rise'],
        ['SLR', 'Increase', 'More funds locked in G-Secs', 'Less private credit available'],
        ['OMO Sale', 'RBI sells G-Secs', 'Absorbs surplus rupee liquidity', 'Short-term yields firm up'],
      ],
    },
    examTraps: [
      'WPI in India does NOT include services; CPI includes both goods and services and is RBI’s inflation targeting benchmark.',
      'FPI (not FDI) is referred to as "hot money" due to sudden reversal risk.',
      'Banks earn ZERO interest on CRR balances parked with RBI, whereas SLR holdings (G-Secs) earn coupon interest.',
    ],
    keyFormulas: [
      'GDP (Expenditure) = C + I + G + (X − M)',
      'GNP = GDP + Net Factor Income from Abroad (NFIA)',
      'Fiscal Deficit = Total Expenditure − (Revenue Receipts + Non-Debt Capital Receipts)',
    ],
    pdfNoteUrl: '/assets/aistudio/CHAPTER_5_ECONOMIC_ANALYSIS_6529718b.pdf',
  },
  {
    chapterNumber: 6,
    title: 'Industry Analysis',
    shortTitle: 'Ch 6: Industry Analysis',
    weightageMarks: 8,
    difficultyTier: 'Intermediate',
    estimatedMinutes: 65,
    overview:
      'High-weightage (8 marks) chapter covering industry classification (NIC, GICS, NAICS), cyclicality, market sizing, value migration, Business Life Cycle, Porter’s Five Forces, PESTLE, BCG Matrix, SCP framework, sector-specific KPIs, and corporate/indirect taxation.',
    learningObjectives: [
      'Apply Porter’s Five Forces, PESTLE/STEEPLED, BCG Matrix, and SCP Analysis to evaluate industry attractiveness',
      'Perform Top-Down vs Bottom-Up Market Sizing and identify Business Life Cycle stages',
      'Recall key operating KPIs across Banks, IT, Retail, Telecom, Airlines, Auto, Media, and Hotels, plus Direct/Indirect tax mechanics',
    ],
    subTopics: [
      {
        code: '6.1–6.5',
        title: 'Industry Classification, Cyclicality, Market Sizing & Life Cycle',
        summary:
          'Categorizing businesses and sizing addressable markets.',
        keyPoints: [
          'GICS (Global Industry Classification Standard — MSCI/S&P): 4-tier hierarchy — 11 Sectors → 25 Industry Groups → 74 Industries → 163 Sub-Industries. India also uses NIC (National Industrial Classification); North America uses NAICS.',
          'Cyclicality: Defensive (FMCG, Pharma, Utilities — stable across cycles), Semi-Cyclical (Auto, Retail), Deep Cyclical (Metals, Airlines, Real Estate, Shipping).',
          'Market Sizing: Top-Down (start with macro total market & apply share — e.g., if organized players are 80% of tyre market with ₹24,000 Cr revenue, Total Market = 24,000 / 0.80 = ₹30,000 Cr) vs Bottom-Up (unit volume × average price across segments).',
          'Value Migration: Shift of profit pools across geographies, industries, value-chain stages, or business models (e.g., physical retail → e-commerce).',
          'Business Life Cycle: Pioneering (high R&D, high failure) → Growth (rapid sales, rising margins) → Maturity (slower growth, consolidation, strong cash flows) → Decline (shrinking demand) → Reinvention.',
        ],
      },
      {
        code: '6.6–6.9',
        title: 'Strategic Frameworks: Porter’s 5 Forces, PESTLE, BCG & SCP',
        summary:
          'Analytical toolkits to assess competitive moats and structural profitability.',
        keyPoints: [
          'Porter’s Five Forces: 3 Horizontal threats (Threat of New Entrants, Threat of Substitutes, Competitive Rivalry) + 2 Vertical forces (Bargaining Power of Suppliers, Bargaining Power of Buyers).',
          'PESTLE / STEEPLED: Political (govt stability, fiscal policy, healthy public finances, trade policy), Economic (GDP, inflation, forex, RBI rates), Social, Technological, Legal, Environmental (+ Ethical & Demographic in STEEPLED).',
          'BCG Growth-Share Matrix: Stars (High Growth, High Share — heavy investment), Cash Cows (Low Growth, High Share — milk cash to fund others), Question Marks (High Growth, Low Share — decide build or exit), Dogs (Low Growth, Low Share — divest/harvest).',
          'SCP Analysis: Structure (market concentration, entry barriers) → Conduct (pricing, R&D, advertising) → Performance (ROCE, margins, innovation).',
        ],
        examNote: 'In PESTLE, "Healthy Public Finances / Fiscal Policy" falls under POLITICAL, whereas FX rates & interest rates fall under ECONOMIC.',
      },
      {
        code: '6.10–6.11',
        title: 'Sector-Specific KPIs & Taxation Environment',
        summary:
          'Must-know industry metrics and Indian direct/indirect tax rates tested in NISM XV.',
        keyPoints: [
          'Banks: NIM (Net Interest Margin), CAR/CRAR (Capital Adequacy), Gross/Net NPA, CASA Ratio, Credit-Deposit Ratio.',
          'IT Services: FTE (Full-Time Equivalents), Utilization Rate, Bench %, Attrition %, Constant Currency Growth, $1M+ / $10M+ active clients.',
          'Retail: Same-Store Sales Growth (SSSG), Revenue per sq. ft., Store count, Inventory turns.',
          'Telecom: ARPU (Average Revenue Per User), Subscriber Churn Rate, Subscriber Acquisition Cost (SAC).',
          'Airlines: Load Factor / Occupancy %, Revenue per Available Seat Km (RASK), Cost per ASK (CASK). Hotels: ARR (Average Room Rate/Tariff), RevPAR, Occupancy.',
          'Direct Taxes: Corporate tax 30% (25% if turnover <=₹400 Cr; 22% u/s 115BAA), MAT 15% of book profits, Surcharge 7% (income ₹1–10 Cr) / 12% (>₹10 Cr), Health & Education Cess 4%. Deferred Tax Asset (DTA) / Liability (DTL) arise from temporary timing differences between book profit and taxable income.',
          'Indirect Taxes: GST (0%, 5%, 12%, 18%, 28% with Input Tax Credit); Alcohol for human consumption, Petrol, Diesel, ATF remain outside GST (subject to Excise/VAT). STT applies to exchange equity trades.',
        ],
      },
    ],
    comparisonTable: {
      caption: 'BCG Matrix Strategic Positioning',
      headers: ['Quadrant', 'Market Growth', 'Market Share', 'Cash Flow Profile & Strategy'],
      rows: [
        ['Stars', 'High', 'High', 'Cash neutral/absorbing; invest to defend leadership'],
        ['Cash Cows', 'Low', 'High', 'Strong positive cash flow; milk to fund Stars/Question Marks'],
        ['Question Marks', 'High', 'Low', 'Cash negative; evaluate whether to scale up or exit'],
        ['Dogs', 'Low', 'Low', 'Low return; divest, liquidate, or harvest'],
      ],
    },
    examTraps: [
      'In Porter’s 5 Forces, Rivalry, New Entrants, and Substitutes are HORIZONTAL; Suppliers and Buyers are VERTICAL.',
      'Cash Cows have LOW market growth and HIGH market share (do not confuse with Stars!).',
      'Petrol, Diesel, and Liquor for human consumption are currently OUTSIDE GST.',
    ],
    keyFormulas: [
      'Total Market Size (Top-Down) = Organized Revenue / Organized Share %',
      'Effective Tax Rate = Base Rate × (1 + Surcharge%) × (1 + 4% Cess)',
    ],
    pdfNoteUrl: '/assets/aistudio/CHAPTER_6_INDUSTRY_ANALYSIS_32254b9a.pdf',
  },
  {
    chapterNumber: 7,
    title: 'Company Analysis – Business & Governance',
    shortTitle: 'Ch 7: Business & Governance',
    weightageMarks: 6,
    difficultyTier: 'Intermediate',
    estimatedMinutes: 55,
    overview:
      'Focuses on qualitative company analysis: business models, competitive differentiation, SWOT, management evaluation, SEBI Clause 49 / LODR Corporate Governance standards, promoter share pledging, credit ratings, and ESG / SEBI BRSR.',
    learningObjectives: [
      'Evaluate business models, pricing power, differentiation sources, and SWOT frameworks',
      'Audit Corporate Governance parameters under SEBI LODR / Clause 49 (board independence, committees, auditor rotation, RPTs)',
      'Assess promoter share pledging risks, credit ratings, and ESG / BRSR reporting mandates',
    ],
    subTopics: [
      {
        code: '7.1–7.4',
        title: 'Business Model, Pricing Power, Differentiation & SWOT',
        summary:
          'Qualitative moat assessment before touching spreadsheets.',
        keyPoints: [
          'Three sources of competitive differentiation: (1) Product/Technology superiority, (2) Low-cost pricing leadership, (3) Execution excellence.',
          'Pricing Power: Ability to raise prices without losing unit volume (strongest inflation hedge).',
          'SWOT Analysis: Strengths & Weaknesses are INTERNAL to the company; Opportunities & Threats are EXTERNAL environment factors. External-first SWOT aligns naturally with top-down EIC analysis.',
          'Key Man Risk: Excessive dependence on a single founder/CEO without robust succession planning.',
        ],
      },
      {
        code: '7.5–7.7',
        title: 'Corporate Governance (SEBI Clause 49 / LODR) & Promoter Pledging',
        summary:
          'Exact governance thresholds heavily tested in NISM XV regulatory & caselet questions.',
        keyPoints: [
          'Board Independence: >=50% Independent Directors if Chairman is Executive (or promoter-related); >=1/3rd (33.3%) Independent Directors if Chairman is Non-Executive non-promoter.',
          'Chairman & MD/CEO Separation: Recommended/applicable for Top 1,000 listed entities (non-executive Chairman unrelated to MD/CEO).',
          'Audit Committee: Minimum 3 directors, >=2/3rd MUST be Independent Directors; Chairman must be an Independent Director; all members financially literate.',
          'Nomination & Remuneration Committee: All members must be Non-Executive Directors, at least 50% Independent, and Chairman must be Independent.',
          'Auditor Independence & Rotation: Statutory auditor fees from a single client should ideally be <10% of the audit firm’s total income; mandatory rotation once every 5 years (individual) / two 5-year terms (firm).',
          'Related Party Transactions (RPTs): Must be placed before the Audit Committee with arm’s-length pricing justification; material RPTs need minority shareholder approval.',
          'Promoter Share Pledging: High % of pledged promoter shares creates severe forced-liquidation risk (margin calls) during market downturns, triggering cascading stock crashes.',
        ],
        examNote: 'Memorize exact ratios: Executive Chairman → >=50% Independent; Non-Executive Chairman → >=1/3rd Independent; Audit Committee → >=2/3rd Independent.',
      },
      {
        code: '7.8–7.10',
        title: 'Business Risks, Credit Ratings & ESG / BRSR',
        summary:
          'Evaluating downside risks and sustainability disclosures.',
        keyPoints: [
          'Credit Rating Agencies (CRISIL, ICRA, CARE, India Ratings) rate debt repayment capacity (AAA highest safety to D default), NOT equity return attractiveness!',
          'ESG Pillars: Environmental (carbon footprint, water, waste), Social (labor safety, diversity, community), Governance (board ethics, minority rights).',
          'SEBI BRSR (Business Responsibility and Sustainability Reporting): Mandatory for the Top 1,000 listed companies by market capitalization in India from FY 2022-23 onwards.',
        ],
      },
    ],
    examTraps: [
      'Strengths & Weaknesses are INTERNAL; Opportunities & Threats are EXTERNAL.',
      'A high credit rating (AAA) indicates low DEFAULT risk on debt, NOT that the equity stock is undervalued.',
      'SEBI BRSR is mandatory for the Top 1,000 listed companies (not Top 100 or Top 500).',
    ],
    keyFormulas: [
      'Independent Directors (Executive Chair) >= 50% | (Non-Exec Chair) >= 33.3%',
      'Audit Committee Independent Directors >= 66.7% (2/3rd)',
    ],
    pdfNoteUrl: '/assets/aistudio/CHAPTER_7_COMPANY_ANALYSIS_946f3b09.pdf',
  },
  {
    chapterNumber: 8,
    title: 'Company Analysis – Financial Analysis',
    shortTitle: 'Ch 8: Financial Analysis',
    weightageMarks: 12,
    difficultyTier: 'Advanced',
    estimatedMinutes: 85,
    overview:
      'Second-highest weightage (12 marks) chapter! Masters Schedule III & Ind AS financial statements, Standalone vs Consolidated reporting, Cash Flows, Auditor Reports, comprehensive Ratio Analysis (Profitability, Return, Leverage, Liquidity, Efficiency), 3-Factor DuPont ROE, and financial forecasting.',
    learningObjectives: [
      'Dissect Schedule III Balance Sheet, P&L, Statement of Changes in Equity, Cash Flows, and Contingent Liabilities',
      'Compute and interpret Profitability, Return (ROE/ROCE), Leverage (D/E, ICR), Liquidity, Efficiency, and DuPont ratios',
      'Spot accounting red flags (negative CFO vs positive PAT, qualified audits, off-balance-sheet liabilities)',
    ],
    subTopics: [
      {
        code: '8.1–8.4',
        title: 'Schedule III, Ind AS Statements, Standalone vs Consolidated',
        summary:
          'Reading statutory financial reports and understanding consolidation rules.',
        keyPoints: [
          'Complete set under Ind AS 1: Balance Sheet, Statement of P&L (including Other Comprehensive Income — OCI), Statement of Changes in Equity, Cash Flow Statement, and Notes to Accounts.',
          'Standalone shows parent company alone; Consolidated (Ind AS 110) combines parent + subsidiaries (>50% voting power or de-facto control), eliminating inter-company transactions. JVs & Associates (20–50% stake) use Equity Method.',
          'Goodwill arises when Purchase Price > Fair Value of Net Identifiable Assets (tested annually for impairment, NOT amortized under Ind AS). Bargain purchase creates Capital Reserve.',
          'Inventory is valued at LOWER of Cost or Net Realizable Value (NRV).',
          'Core Working Capital = Inventory + Trade Receivables − Trade Payables (excludes cash & short-term debt).',
        ],
      },
      {
        code: '8.5–8.7',
        title: 'Cash Flow Statement, Audit Reports & Contingent Liabilities',
        summary:
          'Separating accounting profit from real cash generation.',
        keyPoints: [
          'Three Cash Flow Activities: Operating (CFO — core business cash), Investing (CFI — CapEx, acquisitions, investments), Financing (CFF — debt raised/repaid, dividends, buybacks).',
          'Classic Red Flag (e.g., Kingfisher Airlines): Consistently positive reported PAT paired with negative Cash Flow from Operations (CFO).',
          'Audit Opinions: Clean/Unqualified (true & fair), Qualified (except for specific material issue), Adverse (misstated), Disclaimer (insufficient audit evidence).',
          'Contingent Liabilities (e.g., disputed tax claims, corporate guarantees) appear in Notes to Accounts (off-balance-sheet) until probable.',
        ],
      },
      {
        code: '8.8–8.11',
        title: 'Ratio Analysis, DuPont 3-Factor ROE & ROCE vs ROE Spread',
        summary:
          'Core mathematical backbone for both MCQs and Financial Statement Case Studies.',
        keyPoints: [
          'Profitability: EBITDA Margin = EBITDA/Sales; PAT Margin = PAT/Sales.',
          'Return Ratios: ROE = PAT / Shareholders’ Equity; ROCE = EBIT / Capital Employed (Equity + Total Debt).',
          'Golden Leverage Rule: If ROCE > Post-tax Cost of Debt, financial leverage BOOSTS ROE above ROCE. If Cost of Debt > ROCE, leverage DESTROYS ROE (ROE < ROCE).',
          'DuPont 3-Factor ROE = Net Profit Margin (PAT/Sales) × Asset Turnover (Sales/Assets) × Equity Multiplier (Assets/Equity).',
          'Leverage: Debt/Equity (<=1 conservative), Interest Coverage Ratio (ICR) = EBIT / Interest Expense (>3 comfortable).',
          'Liquidity: Current Ratio = CA / CL; Quick (Acid-Test) Ratio = (CA − Inventory) / CL.',
          'Efficiency: Inventory Turnover = COGS / Avg Inventory; Receivables Turnover = Credit Sales / Avg Receivables; Payables Turnover = Purchases / Avg Payables; Asset Turnover = Sales / Total Assets.',
          'Cash Conversion Cycle = Inventory Days + Receivable Days − Payable Days.',
        ],
        examNote: 'Always check DuPont components: High ROE driven purely by excessive Equity Multiplier (leverage) is much riskier than ROE driven by Margin or Asset Turnover!',
      },
    ],
    comparisonTable: {
      caption: 'Core Financial Ratio Formulas & Benchmarks',
      headers: ['Category', 'Ratio', 'Formula', 'Healthy Signal'],
      rows: [
        ['Return', 'ROE', 'PAT / Net Worth', '> 15% consistently'],
        ['Return', 'ROCE', 'EBIT / (Equity + Debt)', '> WACC & > 15%'],
        ['Leverage', 'Interest Coverage', 'EBIT / Interest Expense', '> 3.0x'],
        ['Liquidity', 'Quick Ratio', '(Current Assets − Inventory) / CL', '>= 1.0x'],
        ['DuPont', '3-Factor ROE', 'NPM × Asset Turnover × Equity Multiplier', 'Balanced margin & turn'],
      ],
    },
    examTraps: [
      'Goodwill is NOT amortized under Ind AS — it is tested for impairment.',
      'Quick Ratio subtracts INVENTORY (and prepaid expenses) from Current Assets — NOT receivables.',
      'Inventory Turnover uses COGS (not Sales) in the numerator for accuracy; Receivables Turnover uses Credit Sales.',
      'If Cost of Debt exceeds ROCE, adding debt LOWERS ROE.',
    ],
    keyFormulas: [
      'ROE = (PAT / Sales) × (Sales / Assets) × (Assets / Equity)',
      'ROCE = EBIT / Capital Employed',
      'Core Working Capital = Inventory + Receivables − Payables',
      'ICR = EBIT / Interest Expense',
    ],
    pdfNoteUrl: '/assets/aistudio/CHAPTER_8_COMPANY_ANALYSIS___FINANCIAL_ANALYSIS_51f1bbdc.pdf',
  },
  {
    chapterNumber: 9,
    title: 'Corporate Actions',
    shortTitle: 'Ch 9: Corporate Actions',
    weightageMarks: 5,
    difficultyTier: 'Intermediate',
    estimatedMinutes: 45,
    overview:
      'Explains statutory rules and valuation impacts of corporate actions: Dividends, Rights Issues, Bonus Issues, Stock Splits, Share Consolidation, M&A, Demergers, Loan Restructuring, Buybacks, Delisting (Reverse Book Building), and Share Swaps.',
    learningObjectives: [
      'Calculate post-action share prices and share counts for Bonus Issues, Stock Splits, Consolidations, and Rights Issues (TERP)',
      'Analyze EPS and wealth impacts of Buybacks, Dividends (tax/TDS), M&A, and Demergers',
      'Recall SEBI Delisting thresholds (90% promoter holding, 25% public participation, relisting wait periods)',
    ],
    subTopics: [
      {
        code: '9.1–9.4',
        title: 'Dividends, Rights Issue, Bonus Issue & Stock Split / Consolidation',
        summary:
          'Capital distribution and share-count adjustments.',
        keyPoints: [
          'Record Date / Book Closure determines eligible shareholders; stock trades Ex-Date prior to record date.',
          'Dividends: Interim (board declared) & Final (AGM approved); must be paid within 30 days of declaration; SEBI mandates declaring in ₹/share (not just % of FV); taxable in shareholder’s hands with 10% TDS u/s 194 if >₹5,000/yr.',
          'Rights Issue: Offered first to existing shareholders; choices = Subscribe, Renounce (sell RE on exchange), or Lapse (causes dilution). Abridged Letter of Offer sent >=3 days prior; issue open 15–30 days. TERP = (Old Shares × Cum-Price + New Shares × Issue Price) / Total Shares.',
          'Bonus Issue ("Equity Dividend"): Capitalization of Free Reserves (NEVER Revaluation Reserves); no default on debt/statutory dues; increases share count, reduces price proportionately, Face Value UNCHANGED, Total Net Worth UNCHANGED.',
          'Stock Split: Reduces Face Value (e.g., ₹10 → ₹2 in 5:1 split), increases share count & liquidity, reserves unchanged. Share Consolidation (Reverse Split): Increases Face Value, reduces share count.',
        ],
        examNote: 'Bonus Issue leaves Face Value UNCHANGED and converts Free Reserves into Equity Capital. Stock Split REDUCES Face Value and leaves Reserves unchanged!',
      },
      {
        code: '9.5–9.9',
        title: 'M&A, Demerger, Buyback, Delisting & Share Swap',
        summary:
          'Corporate restructuring and exit mechanisms.',
        keyPoints: [
          'Demerger / Spin-off: Splitting a business division into a separate listed entity to unlock value (e.g., Adani demergers); approved via Scheme of Arrangement u/s 230 Companies Act by NCLT.',
          'Share Buyback: Funded from Free Reserves / Securities Premium; requires Special Resolution (if >10% of paid-up cap+reserves); bought-back shares MUST be extinguished; reduces share count → boosts EPS & ROE if bought below intrinsic value. Routes: Tender Offer, Open Market, Odd Lot.',
          'Delisting: Compulsory (by exchange for non-compliance) vs Voluntary (Reverse Book Building — RBB). Voluntary delisting succeeds only if promoter post-offer holding reaches >=90% AND at least 25% of public shareholders (holding demat shares) participate (where applicable). Remaining shareholders get a 1-year exit window at the discovered price.',
          'Relisting Cooling-Off Period: 5 years after Voluntary Delisting; 10 years after Compulsory Delisting.',
        ],
      },
    ],
    comparisonTable: {
      caption: 'Bonus Issue vs Stock Split vs Share Consolidation',
      headers: ['Attribute', 'Bonus Issue', 'Stock Split', 'Share Consolidation'],
      rows: [
        ['Face Value (FV)', 'Unchanged', 'Decreases proportionately', 'Increases proportionately'],
        ['Share Count', 'Increases', 'Increases', 'Decreases'],
        ['Reserves & Surplus', 'Decreases (capitalized)', 'Unchanged', 'Unchanged'],
        ['Total Net Worth / Wealth', 'Unchanged', 'Unchanged', 'Unchanged'],
      ],
    },
    examTraps: [
      'Bonus shares CANNOT be issued out of Revaluation Reserves.',
      'Shares bought back in a Buyback MUST be extinguished (cannot be held as treasury stock in India).',
      'Relisting wait: 5 years for Voluntary Delisting vs 10 years for Compulsory Delisting.',
    ],
    keyFormulas: [
      'TERP (Rights) = [(Old Shares × Cum-Rights Price) + (New Shares × Rights Price)] / (Old + New Shares)',
      'Post-Bonus Price = Cum-Bonus Price / (1 + Bonus Ratio)',
      'Post-Split Price = Pre-Split Price / Split Factor',
    ],
    pdfNoteUrl: '/assets/aistudio/CHAPTER_9_CORPORATE_ACTIONS_121d1d29.pdf',
  },
  {
    chapterNumber: 10,
    title: 'Valuation Principles',
    shortTitle: 'Ch 10: Valuation Principles',
    weightageMarks: 12,
    difficultyTier: 'Advanced',
    estimatedMinutes: 85,
    overview:
      'Tied for 2nd-highest weightage (12 marks)! Deeply covers Price vs Value, Intrinsic Valuation (DDM, Gordon Growth, FCFF, FCFE, CAPM, WACC, Terminal Value), Relative Valuation (P/E, PEG, EV/EBITDA, EV/Sales, P/B, P/EV, NAV), Sum-of-the-Parts (SOTP), and valuation pitfalls.',
    learningObjectives: [
      'Build DCF valuations using Gordon Growth DDM, FCFF, FCFE, CAPM Cost of Equity, and WACC',
      'Select the exact Relative Valuation multiple matching each sector (Banks, Insurance, Loss-making Tech, Capital-Intensive Mfg, Real Estate)',
      'Identify companion variables, PEG mispricing signals, SOTP conglomerate discounts, and key DCF pitfalls',
    ],
    subTopics: [
      {
        code: '10.1–10.3',
        title: 'Price vs Value & Discounted Cash Flow (DCF) Valuation',
        summary:
          'Intrinsic value equals the Present Value of future expected cash flows.',
        keyPoints: [
          'Warren Buffett: "Price is what you pay; Value is what you get." Sources of value: Earnings power & Net Assets.',
          'Gordon Growth DDM: P0 = D1 / (Ke − g) = D0(1 + g) / (Ke − g). Valid ONLY when perpetual growth g < Ke and company pays stable dividends.',
          'CAPM Cost of Equity: Ke = Rf + β × (Rm − Rf).',
          'WACC = Ke × (E / [E+D]) + Kd × (1 − Tax Rate) × (D / [E+D]). Interest is tax-deductible, creating a tax shield.',
          'FCFF (Free Cash Flow to Firm — discounted at WACC → gives Enterprise Value): FCFF = EBIT(1 − T) + D&A − CapEx − ΔNon-Cash Working Capital.',
          'FCFE (Free Cash Flow to Equity — discounted at Ke → gives Equity Value): FCFE = CFO − CapEx − Net Debt Repaid (+ Net Borrowing).',
          'Terminal Value: TV_n = FCF_(n+1) / (WACC − g). Perpetual growth g should NEVER exceed long-term nominal GDP growth!',
        ],
        examNote: 'Discount FCFF by WACC to get Enterprise Value (then subtract Net Debt for Equity Value). Discount FCFE by Ke directly to get Equity Value!',
      },
      {
        code: '10.4–10.6',
        title: 'Relative Valuation Multiples, Sector Mapping & Companion Variables',
        summary:
          'Choosing the right valuation multiple for every business type.',
        keyPoints: [
          'P/E Ratio = Price / EPS. Companion variable = Expected EPS Growth & ROE. Earnings Yield = EPS / Price = 1 / (P/E).',
          'PEG Ratio = (P/E) / Expected Annual EPS Growth %. Popularized by Peter Lynch: PEG < 1 indicates potential undervaluation; PEG > 1 indicates expensive relative to growth.',
          'EV/EBITDA: Capital-structure neutral & depreciation-policy neutral — BEST for capital-intensive industries (Steel, Cement, Telecom, Utilities, Hotels).',
          'EV/Sales (P/S): Used for early-stage, cyclical, or loss-making companies with negative EBITDA/PAT.',
          'P/BV (Price to Book Value) & P/ABV (Adjusted Book Value): BEST for Banks and NBFCs (whose assets/liabilities are financial and marked close to market). Companion variable = ROE!',
          'NAV (Net Asset Value): Used for Real Estate, Shipping, Aviation, Mutual Funds.',
          'Price / Embedded Value (P/EV): Standard metric for Life Insurance companies.',
          'Sum-of-the-Parts (SOTP): Values each distinct business vertical separately (e.g., ITC: FMCG + Cigarettes + Hotels + Paperboards; L&T) using sector-appropriate multiples.',
        ],
      },
      {
        code: '10.7–10.8',
        title: 'Trading vs Transaction Multiples & Objectivity Safeguards',
        summary:
          'Preventing valuation bias and matching numerator to denominator.',
        keyPoints: [
          'Consistency Rule: Never mix Equity numerator with Firm denominator (e.g., Market Cap/EBITDA is WRONG; EV/PAT is WRONG).',
          'Transaction Multiples (M&A deals) are generally higher than Trading Multiples because acquirers pay a Control Premium + Synergy value.',
          'Valuation is part science, part art — avoid anchoring to current market price or reversing assumptions to justify a target price.',
        ],
      },
    ],
    comparisonTable: {
      caption: 'Sector-to-Valuation Multiple Cheat Sheet',
      headers: ['Sector / Company Type', 'Preferred Multiple', 'Key Companion Variable'],
      rows: [
        ['Banks / NBFCs', 'P/BV or P/ABV', 'ROE & Asset Quality (GNPA)'],
        ['Capital-Intensive Mfg / Telecom', 'EV / EBITDA', 'ROCE & EBITDA Margin'],
        ['Loss-Making / High-Growth Tech', 'EV / Sales or P/S', 'Operating Margin & Revenue Growth'],
        ['Life Insurance', 'Price / Embedded Value', 'VNB Margin & RoEV'],
        ['Real Estate / Shipping', 'Discount to NAV', 'Asset Appreciation & Debt'],
        ['Conglomerates (ITC, L&T)', 'Sum-of-the-Parts (SOTP)', 'Vertical-wise peers'],
      ],
    },
    examTraps: [
      'In Gordon Growth DDM, the numerator is D1 (NEXT year’s dividend = D0 × (1+g)), NOT D0!',
      'PEG < 1 suggests undervaluation relative to growth; EV/EBITDA is preferred over P/E for high-debt capital-intensive peers.',
      'Debt interest gets a tax shield in WACC: multiply Kd by (1 − Tax Rate).',
    ],
    keyFormulas: [
      'P0 = D1 / (Ke − g)',
      'Ke = Rf + β(Rm − Rf)',
      'WACC = Ke·We + Kd(1 − T)·Wd',
      'PEG = (P/E) / Growth%',
      'FCFF = EBIT(1−T) + D&A − CapEx − ΔNWC',
    ],
    pdfNoteUrl: '/assets/aistudio/CHAPTER_10_Valuation_Principles_fb500a63.pdf',
  },
  {
    chapterNumber: 11,
    title: 'Fundamental Analysis of Commodities',
    shortTitle: 'Ch 11: Commodities Analysis',
    weightageMarks: 5,
    difficultyTier: 'Intermediate',
    estimatedMinutes: 45,
    overview:
      'Examines global commodity supply-demand drivers, Dollar Index (DXY) inverse dynamics, global benchmark exchanges, weather/geopolitical shocks, and optimal commodity hedging using Hedge Ratio and contract sizing.',
    learningObjectives: [
      'Identify major global commodity exchanges (CBOT, COMEX, NYMEX, LME, MCX) and producer/consumer hubs',
      'Explain the inverse relationship between US Dollar Index (DXY) and dollar-denominated commodity prices',
      'Calculate Optimal Hedge Ratio and exact number of futures contracts required to hedge physical exposure',
    ],
    subTopics: [
      {
        code: '11.1–11.4',
        title: 'Supply-Demand Drivers, Global Exchanges & DXY Relationship',
        summary:
          'Unlike equities, commodities have no cash flows/dividends — prices are governed by physical supply, demand, inventories, and currency.',
        keyPoints: [
          'Global Benchmark Exchanges: CBOT (Agri — Corn, Soy, Wheat), COMEX (Precious Metals — Gold, Silver, Copper), NYMEX (Energy — WTI Crude, Natural Gas), LME (Industrial/Base Metals — Aluminium, Zinc, Copper, Nickel), ICE (Brent Crude, Coffee, Sugar), MCX/NCDEX (India).',
          'Geographic Concentration Risks: Chile & Peru dominate global Copper mining; OPEC+ & Middle East dominate Crude; Brazil dominates Coffee/Soybeans; Australia/China dominate Gold/Iron Ore.',
          'US Dollar Index (DXY): Measures USD against 6 major currencies — Euro (EUR, largest weight ~57.6%), Japanese Yen (JPY), British Pound (GBP), Canadian Dollar (CAD), Swedish Krona (SEK), Swiss Franc (CHF).',
          'Inverse DXY Rule: Because global commodities are priced in USD, a STRONGER US Dollar makes commodities costlier for non-US buyers, typically pushing commodity prices DOWN (and vice versa).',
        ],
      },
      {
        code: '11.5–11.7',
        title: 'Weather, Inventories, Geopolitics & Hedging Math',
        summary:
          'Practical price-risk management via futures hedging.',
        keyPoints: [
          'Crop & Weather: El Niño (drought in India/Australia → hurts agri output, spikes sugar/rice/palm oil) vs La Niña; Indian Monsoon drives kharif/rabi output and rural inflation.',
          'Inventory-to-Consumption Ratio: Shrinking warehouse inventories tighten spot markets (pushing into Backwardation) and amplify price spikes.',
          'Hedging Principle: Take an OPPOSITE position in futures/options to offset spot exposure (Producer/Inventory holder = Short Hedge; Raw-material Buyer = Long Hedge).',
          'Optimal Minimum-Variance Hedge Ratio (h*): h* = ρ × (σ_spot / σ_futures), where ρ = correlation between spot and futures price changes.',
          'Number of Contracts (N) = (h* × Exposure Quantity) / Contract Lot Size. (Official Workbook Example: 100 MT Copper exposure, ρ=0.9853, σ_s=9.02, σ_f=9.71 → h*=0.915 → Hedge Qty = 91.5 MT → at 2.5 MT MCX lot size = 36.6 ≈ 37 contracts).',
        ],
        examNote: 'Memorize the 6 currencies in DXY: EUR, JPY, GBP, CAD, SEK, CHF (NO Indian Rupee, NO Chinese Yuan!).',
      },
    ],
    examTraps: [
      'DXY has 6 currencies (EUR, JPY, GBP, CAD, SEK, CHF) — INR and CNY are NOT in DXY.',
      'Hedge Ratio has σ_spot in the NUMERATOR and σ_futures in the DENOMINATOR: h* = ρ × (σ_s / σ_f).',
      'A metal consumer (buyer) worried about rising prices initiates a LONG hedge (buys futures); a miner/producer initiates a SHORT hedge (sells futures).',
    ],
    keyFormulas: [
      'Optimal Hedge Ratio (h*) = ρ × (σ_spot / σ_futures)',
      'Contracts Needed = (h* × Physical Exposure) / Futures Lot Size',
    ],
    pdfNoteUrl: '/assets/aistudio/Chapter_11_-_Fundamental_Analysis_of_Commodities_by_The_Valuation_School_d05bcc73.pdf',
  },
  {
    chapterNumber: 12,
    title: 'Fundamentals of Risk and Return',
    shortTitle: 'Ch 12: Risk & Return',
    weightageMarks: 7,
    difficultyTier: 'Intermediate',
    estimatedMinutes: 60,
    overview:
      'Covers return measurement (HPR, Simple Annualized, CAGR, XIRR), taxonomy of Systematic vs Unsystematic risks, risk measures (SD, Beta, VaR), Margin of Safety, Risk-Adjusted Ratios (Sharpe, Treynor, Jensen’s Alpha), 8 Behavioral Biases, Market Gurus, and Liquidity ratios.',
    learningObjectives: [
      'Calculate HPR, Simple Annualized Return, CAGR, Sharpe Ratio, Treynor Ratio, Jensen’s Alpha, and Stock Turnover',
      'Classify Systematic (undiversifiable) vs Unsystematic (diversifiable) risks and interpret Beta & VaR',
      'Recognize all 8 classic Behavioral Finance biases and iconic investing principles from Market Gurus',
    ],
    subTopics: [
      {
        code: '12.1–12.2',
        title: 'Return Measures & Risk Classification',
        summary:
          'Measuring performance accurately across single, multi-year, and irregular cash flows.',
        keyPoints: [
          'HPR (Holding Period Return) = [(End Value − Start Value) + Cash Income] / Start Value.',
          'Simple Annualized Return = (HPR / Months) × 12 (used for periods < 1 year).',
          'CAGR = (Ending Value / Beginning Value)^(1/n) − 1 (standard for >= 1 year; smooths interim volatility).',
          'Multiple irregular cash flows (e.g., SIPs or partial redemptions): Use Excel XIRR.',
          'Systematic Risk (Undiversifiable — affects whole market): Market Risk, Inflation/Purchasing Power Risk, Interest Rate Risk, Exchange Rate Risk, Reinvestment Risk (rises when interest rates fall).',
          'Unsystematic Risk (Diversifiable — company/sector specific): Business Risk (SD of EBIT/EBITDA), Credit/Default Risk (local-currency sovereign debt has ~zero default risk), Liquidity Risk, Call Risk (issuer calls bond when rates fall).',
        ],
      },
      {
        code: '12.3–12.5',
        title: 'Measuring Risk, Margin of Safety & Risk-Adjusted Returns',
        summary:
          'Quantifying volatility, sensitivity, downside loss, and excess return per unit of risk.',
        keyPoints: [
          'Standard Deviation (SD): Measures total risk (systematic + unsystematic).',
          'Sensitivity Measures: Beta (equity vs market: β=1 market, β<1 defensive, β>1 aggressive), Modified Duration (bonds), Delta (options).',
          'Value at Risk (VaR): Maximum expected loss over a given time horizon at a stated confidence level (Confidence Level = 1 − Significance Level).',
          'Margin of Safety (Benjamin Graham): Buying at a meaningful discount to intrinsic value to cushion against estimation errors.',
          'Sharpe Ratio = (Rp − Rf) / σ_p — uses Total Risk (SD); best for UNDIVERSIFIED portfolios.',
          'Treynor Ratio = (Rp − Rf) / β_p — uses Systematic Risk (Beta); best for WELL-DIVERSIFIED portfolios.',
          'Jensen’s Alpha = Rp − [Rf + β_p × (Rm − Rf)] — excess return over CAPM expectation.',
        ],
        examNote: 'Sharpe uses Standard Deviation (undiversified portfolio); Treynor uses Beta (well-diversified portfolio)!',
      },
      {
        code: '12.6–12.8',
        title: '8 Behavioral Biases, Market Gurus & Liquidity Ratios',
        summary:
          'Why rational models fail in real markets and how to measure stock liquidity.',
        keyPoints: [
          '8 Behavioral Biases: (1) Loss Aversion (pain of loss feels ~2× stronger than joy of equal gain), (2) Confirmation/My-Side Bias, (3) Ownership/Endowment Bias, (4) Gambler’s Fallacy (believing past random flips alter next probability), (5) Winner’s Curse (overpaying in competitive bidding), (6) Herd Mentality, (7) Anchoring (fixating on purchase price or 52-week high), (8) Projection Bias.',
          'Market Gurus: Benjamin Graham ("Mr. Market": short-run voting machine, long-run weighing machine; Margin of Safety), Warren Buffett (circle of competence, economic moats), Charlie Munger (mental models, quality at fair price), Peter Lynch (invest in what you know, PEG, insider buying), John Templeton (buy at maximum pessimism), David Dreman (contrarian), Walter Schloss (deep value diversified).',
          'Liquidity Metrics: Stock Turnover Ratio = Shares Traded / Free Float Shares; Traded Value Turnover = Traded Value / Market Cap.',
        ],
      },
    ],
    examTraps: [
      'CAGR is preferred for holding periods >= 1 year; XIRR is required when there are multiple uneven cash flows.',
      'Reinvestment Risk INCREASES when market interest rates FALL (coupons must be reinvested at lower yields).',
      'Loss Aversion: investors feel losses roughly TWICE as intensely as equivalent gains.',
    ],
    keyFormulas: [
      'CAGR = (End / Start)^(1/n) − 1',
      'Sharpe = (Rp − Rf) / SD | Treynor = (Rp − Rf) / Beta',
      'Jensen’s Alpha = Rp − [Rf + Beta × (Rm − Rf)]',
      'Stock Turnover = Shares Traded / Free Float Shares',
    ],
    pdfNoteUrl: '/assets/aistudio/Chapter_12_-_Fundamentals_of_Risk_and_Return_by_The_Valuation_School_775017c1.pdf',
  },
  {
    chapterNumber: 13,
    title: 'Qualities of a Good Research Report',
    shortTitle: 'Ch 13: Research Report Quality',
    weightageMarks: 5,
    difficultyTier: 'Beginner',
    estimatedMinutes: 40,
    overview:
      'Covers the anatomy of an institutional equity research report, the 5 core writing qualities, 3 report stages, Fact-based vs View-based sections, 9 SEBI regulatory exclusions from "Research Report", rating conventions, and Dr. Atul Gawande’s Checklist Approach.',
    learningObjectives: [
      'Distinguish Fact-Based sections from View-Based sections in a Research Report',
      'Identify the 9 communications explicitly EXCLUDED from the SEBI definition of "Research Report"',
      'Apply Dr. Atul Gawande’s Checklist approach (Errors of Ignorance vs Errors of Ineptitude) and 30-point analyst checklist',
    ],
    subTopics: [
      {
        code: '13.1–13.3',
        title: '5 Qualities, 3 Writing Stages & Fact vs View Structure',
        summary:
          'Turning complex financial analysis into clear, persuasive decision documents.',
        keyPoints: [
          '5 Qualities of a Good Report: (1) Clarity of idea, (2) Simplicity of delivery, (3) Presenting the argument clearly, (4) Narrative structure, (5) Customized to the reader.',
          '3 Stages of Report Writing: Planning → Drafting → Editing.',
          'Fact-Based Sections: Company overview, historical financial tables, industry statistics, shareholding pattern, corporate actions, regulatory disclosures.',
          'View-Based Sections: Investment thesis, financial forecasts/estimates, valuation target price, Buy/Hold/Sell recommendation, risk assessment.',
          '5 Reasons Reports Fail: Unnecessary detail overload, overly long complex sentences, lack of logical structure, inconsistent views/numbers, dense jargon.',
        ],
      },
      {
        code: '13.4–13.5',
        title: 'SEBI Exclusions from "Research Report" & Rating Conventions',
        summary:
          'Knowing what does and does not legally constitute a Research Report under SEBI RA Regulations.',
        keyPoints: [
          '9 Items EXCLUDED from SEBI "Research Report" definition: (1) Comments on general market trends, (2) Discussions on broad-based indices, (3) Commentaries on economic/political/market conditions, (4) Periodic reports/other comms prepared for MF/AIF/PMS/IA unitholders, (5) Internal communications not given to current/prospective clients, (6) Offer documents / Prospectus / Information Memoranda, (7) Statistical summaries of financial data without commentary/recommendation, (8) Technical analysis relating to demand & supply in a sector or broad index, (9) Any other communication specified by SEBI.',
          'Rating Conventions (must be explicitly defined in every report): Buy / Hold / Sell; Accumulate / Reduce; Outperformer / Neutral / Underperformer; Overweight / Equal Weight / Underweight.',
        ],
        examNote: 'Broad-based index commentary, statistical data summaries, and MF periodic unitholder reports are NOT "Research Reports" under SEBI RA Regulations!',
      },
      {
        code: '13.6',
        title: 'The Checklist Approach (Dr. Atul Gawande) & Indicative Checklist',
        summary:
          'Systematic guardrails against preventable analytical blind spots.',
        keyPoints: [
          'Dr. Atul Gawande (*The Checklist Manifesto*): Two types of mistakes — Errors of Ignorance (we don’t know enough) and Errors of Ineptitude (we know what to do, but fail to apply it consistently). Checklists eliminate Errors of Ineptitude!',
          'Indicative Quantitative Benchmarks in Workbook: Net Profit Margin > 10%, Debt/Equity < 1, Interest Coverage > 3, ROE > 15%, ROCE > 15%, Positive Operating Cash Flow & Free Cash Flow over 5 years, Consistent 5-year Dividend record.',
        ],
      },
    ],
    examTraps: [
      'Checklists eliminate "Errors of Ineptitude" (forgetting known steps), NOT "Errors of Ignorance".',
      'Statistical summaries of financial data WITHOUT recommendations are EXCLUDED from the definition of Research Report.',
      'Historical financial statements belong to Fact-Based sections; Target Price & Forecasts belong to View-Based sections.',
    ],
    keyFormulas: [
      'Workbook Quality Checklist: NPM > 10% | D/E < 1 | ICR > 3 | ROE > 15% | ROCE > 15%',
    ],
    pdfNoteUrl: '/assets/aistudio/Chapter_13_-_Qualities_of_a_Good_Research_Report_by_The_Valuation_School_2bbda7a6.pdf',
  },
  {
    chapterNumber: 14,
    title: 'Legal and Regulatory Environment',
    shortTitle: 'Ch 14: Legal & SEBI Regulations',
    weightageMarks: 10,
    difficultyTier: 'Advanced',
    estimatedMinutes: 80,
    overview:
      'High-weightage (10 marks) regulatory pillar! Covers Ministry of Finance, MCA, RBI, SEBI, IRDAI, PFRDA, IBBI, SCRA 1956, SEBI PIT 2015, SEBI PFUTP 2003, SEBI (Research Analysts) Regulations 2014 (Amended 2025), Third Schedule Code of Conduct, IBC 2016, GSM/ASM Surveillance, SEBI Advertisement Code (incl. PaRRVA), Investor Charter, and CSCRF.',
    learningObjectives: [
      'Master every numeric timeline & threshold in SEBI (Research Analysts) Regulations 2014 (Amended 2025)',
      'Apply SEBI PIT 2015, PFUTP 2003, IBC 2016, GSM vs ASM surveillance triggers, and Advertisement Code rules',
      'Recall roles of Indian financial regulators, RAASB (BSE Ltd), SCORES 2.0, SMARTODR, and CSCRF cyber resilience',
    ],
    subTopics: [
      {
        code: '14.1–14.3',
        title: 'Indian Regulatory Architecture, PIT 2015 & PFUTP 2003',
        summary:
          'Jurisdiction of India’s financial regulators and market abuse laws.',
        keyPoints: [
          'Ministry of Finance (5 Depts): DEA (macro policy, Union Budget), Expenditure (state grants), Revenue (CBDT/CBIC taxes), Financial Services (Banks/Insurance/Jan Dhan Yojana), DIPAM (Disinvestment).',
          'MCA administers Companies Act 2013, Competition Act 2002, ROC, and professional bodies (ICAI, ICSI, ICMAI).',
          'RBI: Monetary authority, banking regulator, FEMA 1999, currency issuer, govt debt manager. SEBI (SEBI Act 1992; FMC merged Sept 28, 2015): Securities & commodities derivatives regulator (NOTE: SEBI is NOT empowered to appoint FIU directors). IRDAI (1999): Insurance. PFRDA (2013): NPS/Pensions. IBBI: IBC 2016 & registered valuers.',
          'SEBI PIT Regulations 2015: Connected person lookback = 6 months; 16 UPSI items (updated 2025); Reg 3 prohibits communicating UPSI; Reg 4 prohibits trading while in possession of UPSI; Initial disclosure within 7 days; Chinese Wall separates research from IB/broking.',
          'SEBI PFUTP Regulations 2003: Prohibits fraudulent/manipulative practices (front-running, circular trading, pump-and-dump); excludes information already generally available to the public.',
        ],
      },
      {
        code: '14.4–14.5',
        title: 'SEBI (Research Analysts) Regulations 2014 (Amended 2025)',
        summary:
          'The single highest-yield regulatory regulation in the entire NISM Series XV exam.',
        keyPoints: [
          'Registration & Enlistment (Reg 3, 6, 8, 9, 10, 12): Mandatory SEBI registration + enlistment with RAASB (BSE Ltd). Certificate valid perpetually unless suspended/cancelled. Refusal communicated within 30 days. Deposit requirement (Reg 8 amended 2025) maintained in scheduled bank/liquid/overnight MF marked as lien to RAASB (historical net tangible asset exam refs: ₹1L individual/partnership, ₹25L body corporate). Part-time RA registered under Form C.',
          'Trading Restrictions (Reg 16): RAs / associates CANNOT trade in covered securities 30 DAYS BEFORE and 5 DAYS AFTER publishing a research report; NO trading contrary to own recommendation; NO buying pre-IPO shares of companies in covered sector.',
          'Compensation (Reg 17): RA compensation must NEVER be linked directly/indirectly to specific Investment Banking, Merchant Banking, or Brokerage transactions.',
          'Quiet Periods (Reg 18): Cannot publish research report for 40 DAYS after IPO (if manager/co-manager), 10 DAYS after FPO, 25 DAYS after IPO (if underwriter/dealer), and 15 DAYS before & 15 DAYS after expiry of lock-up agreements.',
          'Disclosures (Reg 19 & 20): Disclose >=1% actual/beneficial ownership as of end of preceding month; disclose any compensation received from subject company in past 12 MONTHS; disclose extent of AI tool usage; include rating definitions and 1–3 year daily closing price chart of subject stock.',
          'Public Media (Reg 21) & Selective Distribution (Reg 22): Disclose conflicts in TV/media appearances; NEVER selectively distribute reports to favored clients before general release.',
          'Proxy Advisors (Reg 23): Share report simultaneously with clients & company; notify factual errors within 24 HOURS; publish addendum/revision within 72 HOURS.',
          'Records, Audit & Grievances (Reg 25–26C): Preserve records for 5 YEARS; Annual compliance audit by CA/CS/CMA; Redress investor grievances within 21 CALENDAR DAYS (SCORES 2.0 2-level review: RAASB → SEBI, plus SMARTODR); Client-level segregation between Research & Distribution services.',
        ],
        examNote: 'MEMORIZE THESE NUMBERS: 30d before / 5d after blackout | 40d IPO / 10d FPO / 25d Underwriter / 15d Lock-up quiet periods | >=1% ownership | 12m compensation | 5 yrs records | 21 days grievance | 24h/72h Proxy Advisor!',
      },
      {
        code: '14.6–14.9',
        title: 'IBC 2016, GSM vs ASM, Advertisement Code, PaRRVA & CSCRF',
        summary:
          'Insolvency, exchange surveillance, marketing compliance, and cybersecurity.',
        keyPoints: [
          'IBC 2016: Insolvency Resolution Professional (IRP) takes over & suspends board; Committee of Creditors (CoC) consists of Financial Creditors only; CIRP timeline 180 days (+90d extension).',
          'GSM (Graded Surveillance Measure): Targets penny/shell companies with weak fundamentals (Net worth <=₹10 Cr & Net fixed assets <=₹25 Cr, or MCap <₹25 Cr with P/E >2× benchmark or negative); actions include T2T, 100% margin, Additional Surveillance Deposit (ASD).',
          'ASM (Additional Surveillance Measure): Targets abnormal price-volume volatility & top-25 client concentration (margins up to 100%); explicitly EXCLUDES GSM stocks, T2T stocks, F&O stocks, and PSUs.',
          'SEBI Advertisement Code: Standard warning must be in >=10pt font (or 10-second voiceover in AV ads); STRICTLY PROHIBITS guaranteed/assured returns, superlatives ("Best", "No. 1", "Top"), and SEBI Logo usage; Past performance claims require PaRRVA enrolment (effective Oct 30, 2025); retain ads for 5 years; obtain prior approval from RAASB.',
          'CSCRF (Cybersecurity & Cyber Resilience Framework): 5 Core Goals — Anticipate, Withstand, Contain, Recover, Evolve; 5 Regulated Entity categories.',
        ],
      },
    ],
    comparisonTable: {
      caption: 'SEBI RA Regulations 2014 — Must-Know Exam Timelines',
      headers: ['Rule / Regulation', 'Exact Numeric Limit / Timeline'],
      rows: [
        ['Reg 16: Personal Trading Blackout', '30 days BEFORE & 5 days AFTER report publication'],
        ['Reg 18: Quiet Period (IPO Manager / Co-Manager)', '40 days immediately following IPO'],
        ['Reg 18: Quiet Period (FPO / Underwriter / Lock-up)', '10 days FPO | 25 days Underwriter | 15d pre/post Lock-up'],
        ['Reg 19: Ownership & Compensation Disclosure', '>= 1% ownership (end of prior month) | Past 12 months comp'],
        ['Reg 23: Proxy Advisor Alerts', '24 hours error alert | 72 hours revision/addendum'],
        ['Reg 25 & 26B: Record Retention & Grievance Redressal', '5 years records & ads | 21 calendar days grievance'],
      ],
    },
    examTraps: [
      'Blackout is 30 days BEFORE and 5 days AFTER (do not swap them!).',
      'ASM excludes PSUs, F&O stocks, and stocks already under GSM.',
      'SEBI Logo CANNOT be used in advertisements; words like "Best", "No. 1", or "Guaranteed" are strictly prohibited.',
      'SEBI is NOT empowered to appoint directors of FIU-IND.',
    ],
    keyFormulas: ['30d / 5d Blackout | 40d / 10d / 25d / 15d Quiet Periods | 1% Ownership | 5 Yr Records | 21d Grievance'],
  },
  {
    chapterNumber: 15,
    title: 'Technical Analysis',
    shortTitle: 'Ch 15: Technical Analysis',
    weightageMarks: 15,
    difficultyTier: 'Advanced',
    estimatedMinutes: 90,
    overview:
      'HIGHEST WEIGHTAGE CHAPTER (15 Marks — 15% of the entire NISM XV Exam)! Covers TA assumptions, Chart types (Line, OHLC, Candlestick, Point & Figure, Renko, Heikin-Ashi), Dow Theory 6 Tenets, Reversal Candlesticks, Consolidation Patterns, Support/Resistance & Role Reversal, VWAP/Order Blocks, Moving Averages (13/21/34 EMA), MACD, RSI, ADX, RSC, and OBV.',
    learningObjectives: [
      'Apply all 6 Tenets of Dow Theory (including Primary, Secondary, and Tertiary trends) and identify chart types',
      'Recognize bullish/bearish Candlestick Reversals (Hammer, Hanging Man, Engulfing, Dark Cloud, Piercing, Morning/Evening Star) and Triangles/Flags/Pennants',
      'Interpret Moving Averages (13/21/34 EMA), MACD (12/26/9), RSI (30/70 & Divergences), ADX (>25), RSC, and OBV on live charts',
    ],
    subTopics: [
      {
        code: '15.1–15.3',
        title: 'TA Assumptions, Chart Types & Dow Theory (6 Tenets)',
        summary:
          'Foundational architecture of price-volume market behavior.',
        keyPoints: [
          'Core Assumptions: Market discounts everything; Prices move in trends; History tends to repeat itself; Volume confirms price action.',
          'Chart Types: Line (closing prices only), Bar/OHLC, Candlestick (Open-High-Low-Close body & wicks), Point & Figure (X and O — IGNORES time and volume!), Renko (fixed-size bricks — ignores time), Heikin-Ashi (averaged OHLC candles to smooth noise).',
          'Dow Theory — 6 Tenets: (1) Market discounts everything, (2) Market has THREE trends (Primary >1 yr, Secondary 3 weeks–3 months retracing 1/3rd–2/3rd, Tertiary/Minor <3 weeks — NOT four trends!), (3) Primary trends have 3 phases (Accumulation, Public Participation, Distribution), (4) Indices must confirm each other (e.g., Nifty & Sensex / Industrials & Transports), (5) Volume must confirm the trend, (6) Trends persist until a clear reversal signal occurs.',
        ],
        examNote: 'Point & Figure charts IGNORE both time and volume! Dow Theory defines THREE trends (Primary, Secondary, Tertiary), NEVER four.',
      },
      {
        code: '15.4–15.6',
        title: 'Reversal Candlesticks, Consolidation Patterns & Support/Resistance',
        summary:
          'Visual price-action patterns heavily tested in MCQs and the Nifty Chart Case Study.',
        keyPoints: [
          'Hammer (Bullish Reversal): Appears AFTER a downtrend; small real body near top, long lower shadow >= 2× real body.',
          'Hanging Man (Bearish Reversal): Identical shape to Hammer, but appears AFTER an uptrend (warns of distribution/top).',
          'Bullish Engulfing: Large green candle completely engulfs prior small red candle after a downtrend. Bearish Engulfing: Large red engulfs prior green after uptrend.',
          'Dark Cloud Cover (Bearish): Appears at top of uptrend/congestion; opens above prior high and closes BELOW the midpoint (>50%) of prior green candle.',
          'Piercing Pattern (Bullish): Appears at bottom; opens lower and closes ABOVE midpoint (>=50%) of prior red candle.',
          'Morning Star (3-candle Bullish reversal at bottom) vs Evening Star (3-candle Bearish reversal at top).',
          'Consolidation/Continuation Patterns: Symmetrical Triangle (converging highs & lows), Ascending Triangle (flat resistance + rising lows — bullish bias), Descending Triangle (flat support + falling highs — bearish bias), Flags (parallel rectangle after sharp flagpole) & Pennants (small converging triangle after flagpole).',
          'Support & Resistance: Horizontal zones, Trendlines (>=2 points to draw, >=3 points for confirmation), MAs, Fibonacci retracements (23.6%, 38.2%, 50%, 61.8%), Pivot Points, Psychological levels. Role Reversal: Broken Resistance turns into Support; Broken Support turns into Resistance! VWAP & Anchored VWAP gauge institutional average cost; Order Blocks & Liquidity Pools mark institutional zones.',
        ],
      },
      {
        code: '15.7–15.9',
        title: 'Technical Indicators: EMA (13/21/34), MACD, RSI, ADX, RSC & OBV',
        summary:
          'Exact indicator parameters and trading rules from the NISM XV Nov 2025 workbook.',
        keyPoints: [
          'Moving Averages (Workbook uses Fibonacci 13, 21, 34 EMAs): In a strong Uptrend, Price > 13 EMA > 21 EMA > 34 EMA (stacked bullishly), with 34 EMA acting as dynamic pullback support. In a Downtrend, Price < 13 < 21 < 34 EMA.',
          'MACD: Fast MACD Line = 12 EMA − 26 EMA; Slow Signal Line = 9 EMA of MACD Line; Zero line separates bullish (+ve) vs bearish (−ve) regimes. Workbook Warning: Do NOT trade MACD zero-line crossover alone without trend/price confirmation; watch for Bullish/Bearish Divergences!',
          'RSI (Relative Strength Index, 0–100 bounded oscillator): >70 Overbought, <30 Oversold. In strong BULL markets, RSI rarely drops below 44–45 (finds support there); in BEAR markets, RSI rarely rises above 50–55 (resistance). Bearish Divergence: Price makes Higher High while RSI makes Lower High → warns of reversal!',
          'ADX (Average Directional Index, 14-period, 0–100): Measures TREND STRENGTH ONLY (NOT direction!). ADX < 25 = weak/sideways market; Rising ADX > 25 = strong trend. Direction comes from +DMI vs −DMI (+DMI > −DMI with rising ADX = strong uptrend).',
          'RSC (Relative Strength Comparative): Ratio of Stock Price to Benchmark (Nifty 50) normalized to 100 over 5–6 years; >100 = outperforming benchmark.',
          'OBV (On-Balance Volume): Cumulative running total — adds day’s volume on an up-close, subtracts on a down-close; read alongside its 20-period MA (OBV 20) to detect institutional accumulation/distribution.',
        ],
        examNote: 'ADX measures TREND STRENGTH ONLY — a rising ADX > 25 can occur in BOTH a strong uptrend AND a strong downtrend!',
      },
    ],
    comparisonTable: {
      caption: 'Technical Indicators Quick Reference (NISM XV Workbook)',
      headers: ['Indicator', 'Default Setting', 'What It Measures', 'Key Signal / Rule'],
      rows: [
        ['EMA Ribbon', '13 / 21 / 34 EMA', 'Trend direction & dynamic S/R', 'Uptrend: Price > 13 > 21 > 34 EMA'],
        ['MACD', '12, 26, 9', 'Trend momentum', '12 EMA − 26 EMA vs 9 EMA signal; Divergence'],
        ['RSI', '14-period (0–100)', 'Overbought / Oversold momentum', '>70 OB, <30 OS; Bull support ~44–45'],
        ['ADX / DMI', '14-period (0–100)', 'Trend STRENGTH (not direction)', '<25 weak; >25 strong; +DMI/-DMI gives direction'],
        ['OBV', 'Cumulative + OBV 20', 'Volume accumulation/distribution', '+Vol on up close, −Vol on down close'],
        ['RSC', 'Normalized = 100', 'Relative strength vs Nifty 50', '>100 outperforming benchmark'],
      ],
    },
    examTraps: [
      'ADX does NOT tell you whether the trend is up or down — it ONLY measures trend strength (>25 strong, <25 weak).',
      'Hanging Man appears at the TOP of an uptrend (bearish); Hammer appears at the BOTTOM of a downtrend (bullish).',
      'Point & Figure charts ignore BOTH time and volume.',
      'MACD Fast Line = 12 EMA − 26 EMA (NOT 26 − 12!).',
    ],
    keyFormulas: [
      'MACD Line = 12-Period EMA − 26-Period EMA | Signal Line = 9-Period EMA of MACD',
      'RSI = 100 − [100 / (1 + Avg Gain / Avg Loss)]',
      'OBV_t = OBV_(t−1) + Vol (if Close_t > Close_(t−1)), else −Vol',
    ],
  },
];

export const NISM15_ANNEXURES = [
  {
    id: 'annex-1',
    title: 'Annexure 1: Investor Charter for Research Analysts',
    summary:
      'Outlines investor rights, expectations from SEBI-registered RAs, fee transparency, and multi-tier grievance redressal.',
    highlights: [
      'Grievance Escalation: First contact RA directly (redressal within 21 calendar days) → SCORES 2.0 Portal (2-level review: RAASB / BSE Ltd first, then SEBI) → SMARTODR (Online Dispute Resolution via conciliation/arbitration).',
      'Fee Protection: Investors can utilize CeFCoM (Centralized Fee Collection Mechanism) to ensure fees are paid only to legitimate registered RAs.',
      'Do’s & Don’ts: Always verify SEBI Registration Number & RAASB enlistment; never share demat/trading credentials or expect guaranteed returns.',
    ],
  },
  {
    id: 'annex-2',
    title: 'Annexure 2: Monthly & Annual Complaint Data Disclosure',
    summary:
      'Mandatory transparency table published on every RA’s website by the 7th of each succeeding month.',
    highlights: [
      'Discloses complaints pending at start of month, received during month, resolved, pending at end of month, pending >3 months, and average resolution time (days).',
      'Separate rolling monthly trend and annual historical summary required for retail investor visibility.',
    ],
  },
  {
    id: 'annex-3',
    title: 'Annexure 3: Landmark Global & Indian Financial Scandals',
    summary:
      'Historical cautionary cases illustrating why corporate governance, risk controls, and independent research matter.',
    highlights: [
      'Barings Bank (1995 — Nick Leeson): Rogue Singapore derivatives trader hid £827M Nikkei futures losses in error account "88888", collapsing a 233-year-old bank.',
      'Enron (2001): Used off-balance-sheet Special Purpose Vehicles (SPVs) and mark-to-market accounting abuse to hide billions in debt.',
      'WorldCom (2002): Capitalized $3.8B of routine operating line costs as CapEx to inflate EBITDA and net profit.',
      '2008 Global Financial Crisis: Subprime mortgage securitization (MBS/CDOs), excess leverage, and AAA rating failures collapsed Lehman Brothers.',
      'Satyam Computer Services (2009 — India): Inflated cash balances (~₹7,000 Cr fictitious cash/FDs) and forged revenue invoices — led to major Companies Act 2013 & SEBI governance reforms.',
      'Bernie Madoff ($65B Ponzi Scheme), Michael Milken (Junk Bond insider abuses), Raj Rajaratnam (Galleon Group insider trading).',
    ],
  },
];

export const NISM15_FORMULAS: NismFormulaItem[] = [
  // Valuation
  { id: 'f-01', chapterNumber: 3, category: 'Valuation', name: 'Market Capitalization', expression: 'Current Share Price × Total Shares Outstanding', meaning: 'Total market value of a company’s equity.', workedExample: '₹450 × 2 Cr shares = ₹900 Cr' },
  { id: 'f-02', chapterNumber: 3, category: 'Valuation', name: 'Enterprise Value (EV)', expression: 'Market Cap + Total Debt + Minority Interest + Preferred Stock − Cash & Equivalents', meaning: 'Theoretical takeover value attributable to all capital providers.', workedExample: '₹1,000 Cr + ₹300 Cr − ₹120 Cr = ₹1,180 Cr' },
  { id: 'f-03', chapterNumber: 3, category: 'Valuation', name: 'Book Value per Share (BVPS)', expression: '(Share Capital + Reserves & Surplus) / Total Shares', meaning: 'Accounting net worth attributable to each equity share.', workedExample: '₹400 Cr / 2 Cr shares = ₹200/share' },
  { id: 'f-04', chapterNumber: 3, category: 'Valuation', name: 'Earnings Per Share (EPS)', expression: '(Net Profit − Preference Dividend) / Weighted Avg Equity Shares', meaning: 'Net earnings available to each equity share.', workedExample: '₹120 Cr / 4 Cr shares = ₹30/share' },
  { id: 'f-05', chapterNumber: 3, category: 'Valuation', name: 'Price-to-Earnings (P/E)', expression: 'Market Price per Share / EPS', meaning: 'Rupees investors pay per ₹1 of annual earnings.', workedExample: '₹600 / ₹30 = 20.0x' },
  { id: 'f-06', chapterNumber: 10, category: 'Valuation', name: 'Earnings Yield', expression: '(EPS / Market Price) × 100 = 1 / (P/E)', meaning: 'Inverse of P/E; comparable directly with bond yields.', workedExample: '1 / 20 = 5.0%' },
  { id: 'f-07', chapterNumber: 10, category: 'Valuation', name: 'PEG Ratio', expression: 'P/E Ratio / Expected Annual EPS Growth Rate (%)', meaning: 'Growth-adjusted P/E; <1 suggests potential undervaluation.', workedExample: 'P/E 24 / Growth 30% = 0.80' },
  { id: 'f-08', chapterNumber: 3, category: 'Valuation', name: 'Price-to-Book Value (P/BV)', expression: 'Market Price per Share / Book Value per Share', meaning: 'Primary valuation multiple for Banks & NBFCs.', workedExample: '₹500 / ₹200 = 2.5x' },
  { id: 'f-09', chapterNumber: 3, category: 'Valuation', name: 'Price-to-Sales (P/S)', expression: 'Market Cap / Annual Revenue', meaning: 'Used for high-growth or temporarily loss-making firms.', workedExample: '₹1,500 Cr / ₹500 Cr = 3.0x' },
  { id: 'f-10', chapterNumber: 10, category: 'Valuation', name: 'EV / EBITDA', expression: 'Enterprise Value / EBITDA', meaning: 'Capital-structure neutral multiple for capital-intensive firms.', workedExample: '₹1,200 Cr / ₹150 Cr = 8.0x' },
  { id: 'f-11', chapterNumber: 10, category: 'Valuation', name: 'Dividend Yield', expression: '(Annual Dividend per Share / Current Share Price) × 100', meaning: 'Annual cash dividend return relative to share price.', workedExample: '(₹15 / ₹500) × 100 = 3.0%' },
  { id: 'f-12', chapterNumber: 10, category: 'Valuation', name: 'Gordon Growth Model (DDM)', expression: 'P0 = D1 / (Ke − g) = D0(1 + g) / (Ke − g)', meaning: 'Intrinsic share value assuming constant perpetual dividend growth (g < Ke).', workedExample: 'D0=₹10, g=6%, Ke=12% → 10.6 / 0.06 = ₹176.67' },
  { id: 'f-13', chapterNumber: 10, category: 'Valuation', name: 'CAPM Cost of Equity (Ke)', expression: 'Ke = Rf + β × (Rm − Rf)', meaning: 'Required return on equity compensating for time value & systematic risk.', workedExample: '7% + 1.2 × (13% − 7%) = 14.2%' },
  { id: 'f-14', chapterNumber: 10, category: 'Valuation', name: 'After-Tax Cost of Debt', expression: 'Kd(after-tax) = Kd × (1 − Tax Rate)', meaning: 'Effective cost of debt incorporating interest tax shield.', workedExample: '10% × (1 − 0.25) = 7.5%' },
  { id: 'f-15', chapterNumber: 10, category: 'Valuation', name: 'WACC', expression: 'Ke × [E/(E+D)] + Kd(1 − T) × [D/(E+D)]', meaning: 'Blended discount rate used to discount FCFF to Enterprise Value.', workedExample: '14%×0.6 + 7.5%×0.4 = 11.4%' },
  { id: 'f-16', chapterNumber: 10, category: 'Valuation', name: 'Free Cash Flow to Firm (FCFF)', expression: 'EBIT(1 − T) + D&A − CapEx − ΔNon-Cash Working Capital', meaning: 'Cash available to both debt and equity holders.', workedExample: '150 + 30 − 50 − 10 = ₹120 Cr' },
  { id: 'f-17', chapterNumber: 10, category: 'Valuation', name: 'Free Cash Flow to Equity (FCFE)', expression: 'CFO − CapEx + Net Borrowing (Debt Issued − Debt Repaid)', meaning: 'Cash available exclusively to equity shareholders.', workedExample: '180 − 60 − 20 = ₹100 Cr' },
  { id: 'f-18', chapterNumber: 10, category: 'Valuation', name: 'Terminal Value (Perpetuity)', expression: 'TV_n = FCF_(n+1) / (WACC − g)', meaning: 'Value of all cash flows beyond the explicit forecast period.', workedExample: '₹125 Cr / (11% − 4%) = ₹1,785.7 Cr' },

  // Financial Ratios
  { id: 'f-19', chapterNumber: 8, category: 'Financial Ratios', name: 'EBITDA & PAT Margin', expression: 'EBITDA Margin = EBITDA/Sales | PAT Margin = PAT/Sales', meaning: 'Operating and bottom-line profitability per rupee of sales.', workedExample: 'EBITDA ₹220 / Sales ₹1,000 = 22%' },
  { id: 'f-20', chapterNumber: 8, category: 'Financial Ratios', name: 'Return on Equity (ROE)', expression: '(PAT / Shareholders’ Equity) × 100', meaning: 'Profit earned per rupee of equity capital.', workedExample: '₹90 Cr / ₹450 Cr = 20%' },
  { id: 'f-21', chapterNumber: 8, category: 'Financial Ratios', name: 'Return on Capital Employed (ROCE)', expression: 'EBIT / (Shareholders’ Equity + Total Debt)', meaning: 'Pre-tax operating return on all long-term capital.', workedExample: '₹180 Cr / ₹900 Cr = 20%' },
  { id: 'f-22', chapterNumber: 8, category: 'Financial Ratios', name: 'DuPont 3-Factor ROE', expression: 'ROE = (PAT / Sales) × (Sales / Assets) × (Assets / Equity)', meaning: 'Decomposes ROE into Margin × Efficiency × Leverage.', workedExample: '10% × 1.2 × 1.5 = 18.0%' },
  { id: 'f-23', chapterNumber: 8, category: 'Financial Ratios', name: 'Debt-to-Equity (D/E)', expression: 'Total Debt / Shareholders’ Equity', meaning: 'Financial leverage ratio; <=1 is conservative.', workedExample: '₹240 Cr / ₹400 Cr = 0.60x' },
  { id: 'f-24', chapterNumber: 8, category: 'Financial Ratios', name: 'Interest Coverage Ratio (ICR)', expression: 'EBIT / Interest Expense', meaning: 'Ability to service debt interest from operating profit (>3x safe).', workedExample: '₹180 Cr / ₹30 Cr = 6.0x' },
  { id: 'f-25', chapterNumber: 8, category: 'Financial Ratios', name: 'Current & Quick Ratio', expression: 'Current = CA / CL | Quick = (CA − Inventory) / CL', meaning: 'Short-term liquidity buffers against near-term obligations.', workedExample: 'CA 300, Inv 100, CL 150 → CR 2.0x, QR 1.33x' },
  { id: 'f-26', chapterNumber: 8, category: 'Financial Ratios', name: 'Core Working Capital', expression: 'Inventory + Trade Receivables − Trade Payables', meaning: 'Operating cash tied up in the day-to-day business cycle.', workedExample: '120 + 90 − 70 = ₹140 Cr' },
  { id: 'f-27', chapterNumber: 8, category: 'Financial Ratios', name: 'Inventory & Receivables Turnover', expression: 'Inv Turn = COGS / Avg Inv | Rec Turn = Credit Sales / Avg Rec', meaning: 'Speed of converting stock to sales and receivables to cash.', workedExample: 'COGS 600 / Inv 100 = 6.0x (61 days)' },
  { id: 'f-28', chapterNumber: 8, category: 'Financial Ratios', name: 'Asset Turnover', expression: 'Net Sales / Total Assets', meaning: 'Revenue generated per rupee of balance sheet assets.', workedExample: '₹1,200 Cr / ₹800 Cr = 1.5x' },

  // Debt & Fixed Income
  { id: 'f-29', chapterNumber: 3, category: 'Debt & Fixed Income', name: 'Bond Current Yield', expression: '(Annual Coupon / Current Market Price) × 100', meaning: 'Immediate coupon income yield (ignores maturity gain/loss).', workedExample: '₹80 / ₹950 = 8.42%' },
  { id: 'f-30', chapterNumber: 3, category: 'Debt & Fixed Income', name: 'Approximate YTM', expression: '[C + (FV − P)/n] / [(FV + P)/2]', meaning: 'Total annualized yield if held to maturity.', workedExample: 'C=80, FV=1000, P=950, n=5 → 90/975 = 9.23%' },
  { id: 'f-31', chapterNumber: 3, category: 'Debt & Fixed Income', name: 'Modified Duration', expression: 'Macaulay Duration / (1 + YTM / k)', meaning: 'Exact % price sensitivity for a 100 bps change in yield.', workedExample: 'MacDur 4.32 / 1.08 = 4.00 years' },
  { id: 'f-32', chapterNumber: 3, category: 'Debt & Fixed Income', name: 'Duration Price Change Estimate', expression: 'ΔPrice (%) ≈ −Modified Duration × ΔYield (%)', meaning: 'Estimates bond capital gain/loss from interest rate shifts.', workedExample: 'ModDur 5, Yield +0.5% → Price ≈ −2.5%' },

  // Risk & Return
  { id: 'f-33', chapterNumber: 12, category: 'Risk & Return', name: 'Holding Period Return (HPR)', expression: '[(End Price − Start Price) + Dividends] / Start Price', meaning: 'Total unannualized percentage return over holding window.', workedExample: '(115 − 100 + 5) / 100 = 20%' },
  { id: 'f-34', chapterNumber: 12, category: 'Risk & Return', name: 'CAGR', expression: '(Ending Value / Beginning Value)^(1 / n) − 1', meaning: 'Compounded annualized growth rate for >=1 year.', workedExample: '(200 / 100)^(1/5) − 1 = 14.87%' },
  { id: 'f-35', chapterNumber: 12, category: 'Risk & Return', name: 'Sharpe Ratio', expression: '(Rp − Rf) / Standard Deviation (σ_p)', meaning: 'Excess return per unit of TOTAL risk (for undiversified portfolios).', workedExample: '(15% − 6%) / 12% = 0.75' },
  { id: 'f-36', chapterNumber: 12, category: 'Risk & Return', name: 'Treynor Ratio', expression: '(Rp − Rf) / Portfolio Beta (β_p)', meaning: 'Excess return per unit of SYSTEMATIC risk (well-diversified).', workedExample: '(15% − 6%) / 1.2 = 7.5%' },
  { id: 'f-37', chapterNumber: 12, category: 'Risk & Return', name: 'Jensen’s Alpha (α)', expression: 'Rp − [Rf + β_p × (Rm − Rf)]', meaning: 'Risk-adjusted outperformance above CAPM benchmark.', workedExample: '16% − [6% + 1.2×(13%−6%)] = +1.6%' },

  // Commodities & Corporate Actions
  { id: 'f-38', chapterNumber: 11, category: 'Commodities & Corporate Actions', name: 'Commodity Basis & Optimal Hedge Ratio', expression: 'Basis = Spot − Futures | h* = ρ × (σ_spot / σ_futures)', meaning: 'Basis signals Contango (−) or Backwardation (+); h* optimizes futures hedge.', workedExample: 'ρ=0.9853, σs=9.02, σf=9.71 → h* = 0.915' },
  { id: 'f-39', chapterNumber: 9, category: 'Commodities & Corporate Actions', name: 'Rights Issue TERP', expression: '[(Old Shares × Cum-Price) + (New Shares × Rights Price)] / Total Shares', meaning: 'Theoretical Ex-Rights Price assuming full subscription.', workedExample: '4:1 rights @ ₹100, CMP ₹150 → (4×150+100)/5 = ₹140' },

  // Liquidity & Technical
  { id: 'f-40', chapterNumber: 15, category: 'Liquidity & Technical', name: 'Stock Turnover & MACD Line', expression: 'Stock Turnover = Shares Traded / Free Float | MACD = 12 EMA − 26 EMA', meaning: 'Measures free-float equity liquidity and EMA trend momentum.', workedExample: '5L traded / 50L free float = 10% turnover' },
];
