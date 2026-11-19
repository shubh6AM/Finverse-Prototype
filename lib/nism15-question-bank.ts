import { NismCaseStudy, NismDifficulty, NismQuestion, NismQuestionType } from './types';
import { NISM15_CURATED_MCQS } from './nism15-curated-mcqs';
import { NISM15_CASE_STUDIES } from './nism15-case-studies';

export { NISM15_CASE_STUDIES };

// Deterministic PRNG (Mulberry32) so question IDs, option shuffling, and mock papers are stable & reshuffleable
function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function seededShuffle<T>(items: T[], seed: number): T[] {
  const arr = [...items];
  const rand = mulberry32(seed);
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function shuffleQuestionOptions(q: NismQuestion, seed: number): NismQuestion {
  const indexed = q.options.map((text, idx) => ({ text, isCorrect: idx === q.correctIndex }));
  const shuffled = seededShuffle(indexed, seed);
  const newCorrect = shuffled.findIndex((item) => item.isCorrect) as 0 | 1 | 2 | 3;
  return {
    ...q,
    options: [
      shuffled[0].text,
      shuffled[1].text,
      shuffled[2].text,
      shuffled[3].text,
    ],
    correctIndex: newCorrect,
  };
}

function buildOptions(
  correct: string,
  distractors: string[],
  seed: number
): { options: [string, string, string, string]; correctIndex: 0 | 1 | 2 | 3 } {
  const unique: string[] = [correct];
  for (const d of distractors) {
    if (d !== correct && !unique.includes(d)) {
      unique.push(d);
    }
    if (unique.length === 4) break;
  }
  let pad = 1;
  while (unique.length < 4) {
    const fallback = `${correct} (Alt ${pad++})`;
    if (!unique.includes(fallback)) unique.push(fallback);
  }
  const tagged = unique.map((text, i) => ({ text, isCorrect: i === 0 }));
  const mixed = seededShuffle(tagged, seed);
  const correctIndex = mixed.findIndex((t) => t.isCorrect) as 0 | 1 | 2 | 3;
  return {
    options: [mixed[0].text, mixed[1].text, mixed[2].text, mixed[3].text],
    correctIndex,
  };
}

function fmtNum(val: number, decimals = 2): string {
  return Number(val.toFixed(decimals)).toLocaleString('en-IN', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

function generateDeterministicBank(): NismQuestion[] {
  const generated: NismQuestion[] = [];
  let seq = 1000;
  const pushQ = (
    chapterNumber: number,
    topic: string,
    difficulty: NismDifficulty,
    questionType: NismQuestionType,
    prompt: string,
    correct: string,
    distractors: string[],
    explanation: string
  ) => {
    seq += 1;
    const { options, correctIndex } = buildOptions(correct, distractors, seq * 7919 + chapterNumber * 31);
    generated.push({
      id: `nism15-gen-${seq}`,
      chapterNumber,
      topic,
      difficulty,
      questionType,
      prompt,
      options,
      correctIndex,
      explanation,
    });
  };

  // =========================================================================
  // CHAPTER 1: Research Analyst Profession (16 generated)
  // =========================================================================
  const ch1Scenarios: [string, string, string[], string, NismDifficulty][] = [
    [
      'An analyst prepares a report exclusively for internal mutual fund portfolio managers and never distributes it to retail clients. Which side of the market does this analyst represent?',
      'Buy-side research analyst',
      ['Sell-side research analyst', 'Independent retail research entity', 'Credit rating committee member'],
      'Buy-side analysts work for asset managers, mutual funds, AIFs, and pension funds, producing proprietary research strictly for internal investment decisions.',
      'Beginner',
    ],
    [
      'A brokerage firm analyst publishes a public BUY report with a 12-month target price to help institutional and retail brokerage clients execute trades. This role is classified as:',
      'Sell-side research analyst',
      ['Buy-side research analyst', 'Depository participant analyst', 'Registrar and transfer agent'],
      'Sell-side analysts work at brokerage houses and investment banks, publishing reports to generate brokerage commissions and institutional advisory relationships.',
      'Beginner',
    ],
    [
      'Which primary source of information gives a research analyst first-hand insight into distributor inventory build-up and retail demand before quarterly earnings?',
      'Channel checks and dealer/supplier interviews',
      ['Delayed macro GDP print from 2 years ago', 'Social media rumors without verification', 'Only historical stock split announcements'],
      'Primary research includes management meetings, plant visits, and channel checks with dealers, suppliers, and customers.',
      'Beginner',
    ],
    [
      'Why does the NISM workbook emphasize distinguishing between "data" and "insight" in an analyst’s workflow?',
      'Raw financial numbers must be synthesized into an actionable thesis with risk-reward context',
      ['Data should never be included in research reports', 'Insight means ignoring balance sheets in favor of tips', 'SEBI prohibits printing historical data in reports'],
      'Collecting financial statements is data gathering; interpreting drivers, margins, moat, and valuation mispricing turns data into research insight.',
      'Intermediate',
    ],
    [
      'An independent research analyst charges a fixed annual subscription fee to clients and has zero brokerage or investment banking arm. What is the key structural advantage?',
      'Lower inherent conflict of interest compared to integrated sell-side IB firms',
      ['Exemption from SEBI registration', 'Guaranteed positive returns for subscribers', 'Exemption from maintaining research records'],
      'Independent RAs do not have IB/underwriting fee conflicts, though they are still fully regulated by SEBI (RA) Regulations, 2014.',
      'Intermediate',
    ],
    [
      'Which combination best describes the core qualities expected of an effective equity research analyst per Chapter 1?',
      'Analytical rigor, domain curiosity, communication clarity, and ethical objectivity',
      ['High-frequency coding only, ignoring corporate governance', 'Aggressive sales persuasion and guaranteed price calls', 'Relying solely on consensus target prices'],
      'A good analyst combines quantitative analysis, qualitative business understanding, clear communication, and strict ethical independence.',
      'Beginner',
    ],
    [
      'When attending an earnings conference call, a research analyst asks management about order-book execution delays and raw material pass-through clauses. This activity is:',
      'Primary qualitative & operational research',
      ['Insider trading violation', 'Front-running client orders', 'Purely technical chart analysis'],
      'Earnings calls open to all analysts are a legitimate primary research channel to understand business drivers and margin visibility.',
      'Beginner',
    ],
    [
      'Which of the following is a SECONDARY source of research data?',
      'Annual reports, RBI handbooks, and industry trade association publications',
      ['Factory floor visit by the analyst', 'One-on-one interview with a company’s regional distributor', 'Mystery shopping conducted by the analyst'],
      'Published documents such as annual reports, SEBI filings, RBI bulletins, and sector reports are secondary sources; direct visits/interviews are primary.',
      'Beginner',
    ],
    [
      'How do credit research analysts primarily differ from equity research analysts in focus?',
      'Credit analysts prioritize downside protection, cash-flow coverage, and default risk rather than unlimited upside',
      ['Credit analysts ignore interest coverage ratios', 'Equity analysts never analyze debt schedules', 'Credit analysts only track stock price momentum'],
      'Debt holders have capped upside (coupon + principal) and asymmetric downside, so credit research focuses heavily on solvency, liquidity, and covenants.',
      'Intermediate',
    ],
    [
      'In a structured investment process, where does the Research Analyst sit relative to the Portfolio Manager (PM) on the buy-side?',
      'Analyst generates deep fundamental ideas & risk assessments; PM decides portfolio sizing and allocation',
      ['Analyst executes trades without PM awareness', 'PM audits the company’s statutory accounts', 'Analyst sets SEBI margin rules'],
      'Buy-side analysts research sectors/companies and pitch recommendations; the Portfolio Manager integrates them into portfolio risk budgets and position weights.',
      'Intermediate',
    ],
    [
      'Why is "skepticism toward promotional management commentary" a vital trait for a research analyst?',
      'Management may emphasize optimistic metrics while understating working-capital stress or competitive threats',
      ['Management is legally prohibited from speaking to analysts', 'Financial statements are never audited', 'All Indian companies misstate cash flows'],
      'Healthy professional skepticism helps analysts cross-verify management claims against cash flows, receivables, and independent channel checks.',
      'Intermediate',
    ],
    [
      'An analyst covering 15 Indian IT companies updates earnings estimates after US banking clients cut discretionary tech budgets. Which step of research is this?',
      'Ongoing monitoring and thesis revision',
      ['Initial IPO underwriting', 'Depository settlement', 'Registrar dividend reconciliation'],
      'Coverage does not end at report publication; analysts continuously monitor macro/sector triggers and revise estimates and ratings.',
      'Beginner',
    ],
    [
      'Which ethical conflict is MOST common in an integrated investment bank with both corporate finance and sell-side equity research?',
      'Pressure on analysts to issue favorable ratings on companies that are potential IB/IPO fee clients',
      ['Lack of access to public annual reports', 'Excessive cash balance on the brokerage balance sheet', 'Inability to view NSE closing prices'],
      'Investment banking mandates create incentive conflicts, which SEBI mitigates via Chinese walls, compensation separation, and mandatory disclosures.',
      'Advanced',
    ],
    [
      'A quantitative research analyst builds multi-factor models using value, momentum, and quality signals across NIFTY 500 stocks. This approach is best described as:',
      'Systematic quantitative research',
      ['Purely qualitative scuttlebutt investing', 'Macroeconomic fiscal policy drafting', 'Credit agency sovereign rating'],
      'Quant analysts use statistical and algorithmic models on structured datasets to identify repeatable return factors.',
      'Intermediate',
    ],
    [
      'What is the primary economic role of research analysts in capital markets?',
      'Improving price discovery and market efficiency by reducing information asymmetry',
      ['Eliminating all stock price volatility permanently', 'Setting statutory corporate tax rates', 'Guaranteeing IPO listing gains'],
      'By analyzing public disclosures and publishing objective valuations, analysts help market prices converge toward intrinsic value.',
      'Beginner',
    ],
    [
      'Before initiating coverage on a mid-cap chemical company, which sequence of actions is most disciplined?',
      'Understand industry structure & regulations → analyze 5–10 yr financials & governance → conduct channel checks → build valuation model',
      ['Pick a target price first → fit growth assumptions to match it', 'Copy competitor brokerage target price → publish immediately', 'Check only 1-week candlestick chart → assign 5-year DCF'],
      'Institutional research follows a disciplined top-down/bottom-up framework culminating in an independent valuation rather than reverse-engineering a price.',
      'Advanced',
    ],
  ];
  ch1Scenarios.forEach(([prompt, correct, distractors, explanation, diff]) =>
    pushQ(1, 'Research Analyst Profession', diff, 'Conceptual', prompt, correct, distractors, explanation)
  );

  // =========================================================================
  // CHAPTER 2: Introduction to Securities Market (24 generated)
  // =========================================================================
  const ch2Concepts: [string, string, string[], string, NismDifficulty, NismQuestionType][] = [
    [
      'Which market segment enables corporations to raise fresh capital directly from investors via IPOs, FPOs, Rights Issues, or Private Placements?',
      'Primary market',
      ['Secondary market', 'Call money market only', 'Clearing corporation auction segment'],
      'In the primary market, securities are issued for the first time and proceeds flow to the issuer (except OFS component).',
      'Beginner',
      'Conceptual',
    ],
    [
      'In an Offer for Sale (OFS) component of an IPO, where do the issue proceeds go?',
      'To the existing selling shareholders (promoters or PE/VC investors), not the company treasury',
      ['Directly into the company’s capital expenditure reserve', 'To SEBI Investor Protection Fund', 'To the stock exchange clearing house'],
      'OFS transfers existing shares from selling shareholders to new investors; only a Fresh Issue injects new capital into the company.',
      'Intermediate',
      'Conceptual',
    ],
    [
      'Which regulatory authority oversees Indian securities markets, stock exchanges, depositories, mutual funds, and research analysts?',
      'SEBI (Securities and Exchange Board of India)',
      ['IRDAI', 'PFRDA', 'Competition Commission of India'],
      'SEBI is the statutory regulator for capital markets under the SEBI Act, 1992.',
      'Beginner',
      'Regulatory',
    ],
    [
      'What is the primary role of a Clearing Corporation (such as NCL or ICCL) in equity settlement?',
      'Acting as Central Counterparty (CCP) to guarantee trade settlement and eliminate counterparty default risk',
      ['Setting corporate dividend payout ratios', 'Publishing buy/sell research reports', 'Printing physical share certificates'],
      'Through novation, the clearing corporation becomes buyer to every seller and seller to every buyer, guaranteeing settlement.',
      'Intermediate',
      'Conceptual',
    ],
    [
      'Which institution regulates pension funds like the National Pension System (NPS) in India?',
      'PFRDA',
      ['SEBI', 'RBI', 'MCA'],
      'Pension Fund Regulatory and Development Authority (PFRDA) regulates pension products including NPS.',
      'Beginner',
      'Regulatory',
    ],
    [
      'In Indian equity markets, what is the standard mandatory settlement cycle for cash market trades currently?',
      'T+1 rolling settlement (with optional T+0 in select stocks)',
      ['T+5 rolling settlement', 'T+14 fortnightly badla settlement', 'T+30 monthly settlement'],
      'India transitioned to T+1 rolling settlement for cash equities and introduced optional T+0 settlement in phased manner.',
      'Beginner',
      'Regulatory',
    ],
    [
      'Which SEBI-registered intermediary manages the entire IPO process including due diligence, drafting the DRHP, pricing, and allotment coordination?',
      'Merchant Banker (Book Running Lead Manager - BRLM)',
      ['Custodian only', 'Credit Rating Agency', 'Depository Participant'],
      'Merchant Bankers / BRLMs handle issue structuring, due diligence, DRHP filing, roadshows, and book building.',
      'Beginner',
      'Conceptual',
    ],
    [
      'What is the key difference between a Preferential Allotment and a Qualified Institutional Placement (QIP)?',
      'QIP is restricted strictly to Qualified Institutional Buyers (QIBs) by listed companies with faster timelines, whereas preferential allotment can include promoters/non-QIBs',
      ['QIP is only for unlisted startups', 'Preferential allotment is exclusively for retail investors', 'QIP requires issuing physical bearer bonds'],
      'QIP allows listed companies to raise equity quickly from QIBs without lengthy pre-issue filings; preferential issues can go to select investors/promoters subject to lock-in.',
      'Intermediate',
      'Regulatory',
    ],
    [
      'Which of the following entities are India’s two registered securities depositories holding shares in dematerialized form?',
      'NSDL and CDSL',
      ['NSE and BSE', 'RBI and NABARD', 'CAMS and KFintech'],
      'National Securities Depository Limited (NSDL) and Central Depository Services Limited (CDSL) hold securities electronically via Depository Participants.',
      'Beginner',
      'Conceptual',
    ],
    [
      'Under SEBI ICDR rules, what is the maximum price band width (cap price vs floor price) in a book-built IPO?',
      'Cap price cannot exceed 120% of the floor price (at least 105% of floor price)',
      ['Cap price can be up to 300% of floor price', 'Cap and floor price must be identical', 'Cap price cannot exceed 101% of floor price'],
      'In Indian book-built IPOs, the price band cap must be at least 105% and at most 120% of the floor price.',
      'Intermediate',
      'Regulatory',
    ],
    [
      'What is the statutory role of a Registrar and Transfer Agent (RTA) in a public equity issue?',
      'Processing IPO applications, basis of allotment, refunds/ASBA unblocking, and maintaining shareholder registers',
      ['Guaranteeing minimum secondary market liquidity', 'Providing margin loans to intraday traders', 'Determining RBI repo rates'],
      'RTAs handle application reconciliation, allotment finalization, dividend disbursement records, and investor servicing.',
      'Beginner',
      'Conceptual',
    ],
    [
      'Which product represents units of a trust owning income-generating commercial real estate and is required to distribute at least 90% of Net Distributable Cash Flows (NDCF)?',
      'REIT (Real Estate Investment Trust)',
      ['Commercial Paper', 'Treasury Bill', 'Sovereign Gold Bond'],
      'SEBI REIT regulations mandate distributing at least 90% of NDCF to unitholders and holding at least 80% in completed, rent-generating properties.',
      'Intermediate',
      'Regulatory',
    ],
    [
      'What distinguishes an InvIT (Infrastructure Investment Trust) from a REIT?',
      'InvITs invest in operational/under-construction infrastructure assets like toll roads, power transmission, and pipelines rather than commercial buildings',
      ['InvITs can only invest in gold bullion', 'InvITs are unregulated by SEBI', 'InvITs cannot distribute cash flows to investors'],
      'InvITs pool capital for infrastructure projects (highways, power grids, telecom towers) while REITs focus on income-producing real estate.',
      'Beginner',
      'Conceptual',
    ],
    [
      'What does ASBA (Application Supported by Blocked Amount) ensure during an Indian IPO?',
      'Application funds remain blocked in the investor’s bank account and are debited only upon share allotment',
      ['Investors receive guaranteed 100% allotment', 'Brokers hold investor cash in personal accounts for 60 days', 'Retail investors can apply without a demat account'],
      'ASBA keeps funds in the applicant’s bank account earning interest until allotment, eliminating refund delays.',
      'Beginner',
      'Conceptual',
    ],
    [
      'Which category of Alternative Investment Fund (AIF) invests in start-ups, SMEs, and social ventures perceived to have positive economic spillover?',
      'Category I AIF',
      ['Category III AIF', 'Liquid Mutual Fund', 'Money Market T-Bill'],
      'Category I AIFs include Venture Capital, SME, Social Venture, and Infrastructure funds; Category III includes hedge funds employing leverage.',
      'Intermediate',
      'Regulatory',
    ],
    [
      'In a book-built IPO with a profitable track record (Reg 6(1)), what is the standard maximum allocation reserved for Qualified Institutional Buyers (QIBs) and minimum for Retail Individual Investors (RIIs)?',
      'Not more than 50% for QIBs, at least 35% for RIIs, and at least 15% for NIIs',
      ['90% for RIIs and 10% for QIBs', '100% for Anchor investors', '75% for employees and 25% for promoters'],
      'Under standard Reg 6(1) profitability route: QIB <= 50%, NII >= 15%, RII >= 35%. Under Reg 6(2) non-profitability route: QIB >= 75%, NII <= 15%, RII <= 10%.',
      'Advanced',
      'Regulatory',
    ],
    [
      'A company applies for an IPO under SEBI ICDR Regulation 6(2) because it does not meet the 3-year operating profit track record. What minimum percentage must be allotted to QIBs?',
      'At least 75% to QIBs (with RII capped at 10%)',
      ['At least 10% to QIBs', 'Exactly 50% to RIIs', 'Zero allocation to QIBs'],
      'For issuers without the 3-year profitability track record (Reg 6(2)), SEBI mandates at least 75% QIB participation to ensure institutional price discovery.',
      'Advanced',
      'Regulatory',
    ],
    [
      'Which market participant provides safekeeping of securities and corporate action settlement services primarily for institutional investors like FPIs and Mutual Funds?',
      'Custodian',
      ['Sub-broker', 'Stock Exchange Arbitrator', 'Credit Bureau'],
      'Custodians safeguard institutional assets, settle delivery-versus-payment (DVP) trades, and track corporate actions/taxation.',
      'Intermediate',
      'Conceptual',
    ],
    [
      'In Indian money markets, which short-term unsecured promissory note is issued by high-rated corporates for maturities between 7 days and 1 year?',
      'Commercial Paper (CP)',
      ['Certificate of Deposit (CD)', 'Sovereign G-Sec 10Y Bond', 'Preference Share'],
      'Commercial Papers (CPs) are issued by corporates/NBFCs/PDs, whereas Certificates of Deposit (CDs) are issued by scheduled commercial banks and AIFIs.',
      'Intermediate',
      'Conceptual',
    ],
    [
      'What is a Green Shoe Option (Over-Allotment Option) in an Indian IPO?',
      'A post-listing price stabilization mechanism allowing over-allotment of up to 15% of the issue size for 30 days',
      ['A mandatory ESG green bond clause for all IPOs', 'An option allowing promoters to cancel the IPO after listing', 'A 50% discount for foreign investors'],
      'The Stabilizing Agent uses the Green Shoe Option (max 15% over-allotment, max 30 days) to buy shares in the secondary market if price falls below issue price.',
      'Advanced',
      'Regulatory',
    ],
  ];
  ch2Concepts.forEach(([prompt, correct, distractors, explanation, diff, qtype]) =>
    pushQ(2, 'Securities Market Structure & Intermediaries', diff, qtype, prompt, correct, distractors, explanation)
  );

  // Ch 2 Numerical: IPO Retail & Anchor allocation sizing (6 numerical questions)
  const ipoCases = [
    { total: 1000, qibPct: 50, riiPct: 35, niiPct: 15, label: 'Reg 6(1) standard IPO' },
    { total: 2400, qibPct: 50, riiPct: 35, niiPct: 15, label: 'Reg 6(1) large-cap IPO' },
    { total: 1600, qibPct: 75, riiPct: 10, niiPct: 15, label: 'Reg 6(2) loss-making tech IPO' },
    { total: 800, qibPct: 50, riiPct: 35, niiPct: 15, label: 'Reg 6(1) mid-cap IPO' },
  ];
  ipoCases.forEach((c, idx) => {
    const qibAmt = (c.total * c.qibPct) / 100;
    const anchorMax = qibAmt * 0.6; // Up to 60% of QIB portion can be allocated to Anchor Investors
    pushQ(
      2,
      'IPO Book Building & Anchor Quota',
      'Advanced',
      'Numerical',
      `A ₹${c.total} crore ${c.label} allocates ${c.qibPct}% to QIBs. Under SEBI ICDR rules, up to 60% of the QIB portion can be allocated to Anchor Investors. What is the maximum Anchor Investor allocation?`,
      `₹${fmtNum(anchorMax, 0)} crore`,
      [
        `₹${fmtNum(qibAmt, 0)} crore`,
        `₹${fmtNum(c.total * 0.6, 0)} crore`,
        `₹${fmtNum(anchorMax * 0.5, 0)} crore`,
      ],
      `QIB portion = ${c.qibPct}% of ₹${c.total} cr = ₹${fmtNum(qibAmt, 0)} cr. Max Anchor allocation = 60% of QIB portion = ₹${fmtNum(anchorMax, 0)} cr.`
    );
    if (idx < 2) {
      const riiAmt = (c.total * c.riiPct) / 100;
      pushQ(
        2,
        'IPO Retail Quota Sizing',
        'Intermediate',
        'Numerical',
        `In a ₹${c.total} crore ${c.label} reserving ${c.riiPct}% for Retail Individual Investors (RIIs), if the maximum retail application is ₹2 lakh, approximately how many unique retail applicants can receive full ₹2 lakh allotments (ignoring minimum lot sizing)?`,
        `${Math.round((riiAmt * 100) / 2).toLocaleString('en-IN')} applicants`,
        [
          `${Math.round((c.total * 100) / 2).toLocaleString('en-IN')} applicants`,
          `${Math.round((riiAmt * 10) / 2).toLocaleString('en-IN')} applicants`,
          `${Math.round((riiAmt * 100) / 5).toLocaleString('en-IN')} applicants`,
        ],
        `RII pool = ₹${riiAmt} cr = ₹${riiAmt * 100} lakh. Divided by ₹2 lakh = ${Math.round((riiAmt * 100) / 2).toLocaleString('en-IN')} applicants.`
      );
    }
  });

  // =========================================================================
  // CHAPTER 3: Terminology in Equity and Debt Markets (36 generated)
  // =========================================================================
  const evCases = [
    { price: 420, shares: 50, debt: 4500, cash: 1200, pref: 0, mi: 0 },
    { price: 185, shares: 80, debt: 3200, cash: 900, pref: 400, mi: 200 },
    { price: 650, shares: 30, debt: 2800, cash: 3500, pref: 0, mi: 0 },
    { price: 240, shares: 100, debt: 8000, cash: 1500, pref: 500, mi: 0 },
    { price: 920, shares: 25, debt: 1800, cash: 2200, pref: 0, mi: 300 },
    { price: 150, shares: 120, debt: 6400, cash: 1000, pref: 600, mi: 400 },
  ];
  evCases.forEach((e) => {
    const mcap = e.price * e.shares;
    const ev = mcap + e.debt + e.pref + e.mi - e.cash;
    pushQ(
      3,
      'Enterprise Value & Market Cap',
      e.pref > 0 || e.mi > 0 ? 'Intermediate' : 'Beginner',
      'Numerical',
      `A company has ${e.shares} crore equity shares trading at ₹${e.price}, total debt of ₹${e.debt} crore, cash & equivalents of ₹${e.cash} crore${e.pref > 0 ? `, preference capital of ₹${e.pref} crore` : ''}${e.mi > 0 ? `, and minority interest of ₹${e.mi} crore` : ''}. Calculate its Enterprise Value (EV).`,
      `₹${ev.toLocaleString('en-IN')} crore`,
      [
        `₹${(mcap + e.debt + e.cash).toLocaleString('en-IN')} crore`,
        `₹${(mcap - e.debt + e.cash).toLocaleString('en-IN')} crore`,
        `₹${mcap.toLocaleString('en-IN')} crore`,
      ],
      `Market Cap = ${e.shares} × ₹${e.price} = ₹${mcap.toLocaleString('en-IN')} cr. EV = Market Cap + Debt${e.pref > 0 ? ' + Pref' : ''}${e.mi > 0 ? ' + MI' : ''} − Cash = ₹${ev.toLocaleString('en-IN')} cr.`
    );
  });

  // Debt Current Yield & Approx YTM (12 numerical questions)
  const bondCases = [
    { fv: 1000, couponPct: 8, price: 920, years: 5 },
    { fv: 1000, couponPct: 9, price: 1060, years: 6 },
    { fv: 1000, couponPct: 7.5, price: 950, years: 4 },
    { fv: 1000, couponPct: 10, price: 1120, years: 8 },
    { fv: 100, couponPct: 7.2, price: 96, years: 5 },
    { fv: 1000, couponPct: 8.5, price: 970, years: 10 },
  ];
  bondCases.forEach((b) => {
    const coupon = (b.fv * b.couponPct) / 100;
    const cy = (coupon / b.price) * 100;
    pushQ(
      3,
      'Debt Current Yield',
      'Beginner',
      'Numerical',
      `A bond with face value ₹${b.fv} carries an annual coupon of ${b.couponPct}% and currently trades at ₹${b.price}. What is its Current Yield?`,
      `${fmtNum(cy, 2)}%`,
      [
        `${fmtNum(b.couponPct, 2)}%`,
        `${fmtNum((coupon / b.fv) * 100 + 0.95, 2)}%`,
        `${fmtNum((b.price / coupon), 2)}%`,
      ],
      `Current Yield = Annual Coupon / Market Price = ₹${coupon} / ₹${b.price} = ${fmtNum(cy, 2)}%.`
    );

    const approxYtm = ((coupon + (b.fv - b.price) / b.years) / ((b.fv + b.price) / 2)) * 100;
    pushQ(
      3,
      'Approximate Yield to Maturity (YTM)',
      'Intermediate',
      'Numerical',
      `A ${b.years}-year bond (Face Value ₹${b.fv}, annual coupon ${b.couponPct}%) trades at ₹${b.price}. Using the NISM workbook approximation formula, compute its approximate YTM.`,
      `${fmtNum(approxYtm, 2)}%`,
      [
        `${fmtNum(cy, 2)}%`,
        `${fmtNum(b.couponPct, 2)}%`,
        `${fmtNum(approxYtm + 1.45, 2)}%`,
      ],
      `Approx YTM = [C + (FV − P)/n] / [(FV + P)/2] = [${coupon} + (${b.fv}−${b.price})/${b.years}] / [${(b.fv + b.price) / 2}] = ${fmtNum(approxYtm, 2)}%.`
    );
  });

  // Modified Duration & Bond Price Sensitivity (10 numerical questions)
  const durCases = [
    { macDur: 5.4, ytm: 8.0, shockBps: 50, dir: 'rises' as const },
    { macDur: 7.2, ytm: 7.5, shockBps: 100, dir: 'falls' as const },
    { macDur: 4.32, ytm: 8.0, shockBps: 75, dir: 'rises' as const },
    { macDur: 6.45, ytm: 7.5, shockBps: 50, dir: 'falls' as const },
    { macDur: 8.64, ytm: 8.0, shockBps: 25, dir: 'rises' as const },
  ];
  durCases.forEach((d) => {
    const modDur = d.macDur / (1 + d.ytm / 100);
    const pctChange = modDur * (d.shockBps / 100);
    const signedLabel = d.dir === 'rises' ? `Falls by ${fmtNum(pctChange, 2)}%` : `Rises by ${fmtNum(pctChange, 2)}%`;
    const oppLabel = d.dir === 'rises' ? `Rises by ${fmtNum(pctChange, 2)}%` : `Falls by ${fmtNum(pctChange, 2)}%`;

    pushQ(
      3,
      'Modified Duration',
      'Intermediate',
      'Numerical',
      `An annual-pay bond has a Macaulay Duration of ${d.macDur} years and a YTM of ${d.ytm}%. Calculate its Modified Duration.`,
      `${fmtNum(modDur, 2)} years`,
      [
        `${fmtNum(d.macDur * (1 + d.ytm / 100), 2)} years`,
        `${fmtNum(d.macDur, 2)} years`,
        `${fmtNum(modDur - 0.85, 2)} years`,
      ],
      `Modified Duration = Macaulay Duration / (1 + YTM) = ${d.macDur} / (1 + ${d.ytm / 100}) = ${fmtNum(modDur, 2)} years.`
    );

    pushQ(
      3,
      'Bond Price Sensitivity to Yield Shock',
      'Advanced',
      'Numerical',
      `If a bond has a Modified Duration of ${fmtNum(modDur, 2)} and market interest rates (yield) ${d.dir} by ${d.shockBps} basis points (${d.shockBps / 100}%), what is the approximate percentage change in bond price?`,
      signedLabel,
      [
        oppLabel,
        `${d.dir === 'rises' ? 'Falls' : 'Rises'} by ${fmtNum(pctChange * 2, 2)}%`,
        `${d.dir === 'rises' ? 'Falls' : 'Rises'} by ${fmtNum(d.shockBps / 100, 2)}%`,
      ],
      `ΔP/P ≈ −Modified Duration × Δy = −${fmtNum(modDur, 2)} × (${d.dir === 'rises' ? '+' : '−'}${d.shockBps / 100}%) → Price ${d.dir === 'rises' ? 'falls' : 'rises'} by ~${fmtNum(pctChange, 2)}%.`
    );
  });

  // Equity & Debt Terminology Conceptual Drills (8 questions)
  const ch3Terminology: [string, string, string[], string, NismDifficulty][] = [
    [
      'If a bond trades at a DISCOUNT to its face value (Market Price < Face Value), which relationship holds true?',
      'YTM > Current Yield > Coupon Rate',
      ['Coupon Rate > Current Yield > YTM', 'YTM = Current Yield = Coupon Rate', 'Current Yield > YTM > Coupon Rate'],
      'For a discount bond, the investor earns coupon plus capital gain to par at maturity, so YTM > Current Yield > Coupon Rate.',
      'Intermediate',
    ],
    [
      'If a bond trades at a PREMIUM to its face value (Market Price > Face Value), which relationship holds true?',
      'Coupon Rate > Current Yield > YTM',
      ['YTM > Current Yield > Coupon Rate', 'YTM > Coupon Rate > Current Yield', 'Current Yield = Coupon Rate'],
      'For a premium bond, capital loss to par reduces total return below coupon, so Coupon Rate > Current Yield > YTM.',
      'Intermediate',
    ],
    [
      'What is the key difference between a Callable Bond and a Puttable Bond?',
      'Callable gives the issuer the right to redeem early (reinvestment risk to investor); Puttable gives the investor the right to sell back early',
      ['Callable gives the investor extra upside; Puttable benefits only the issuer', 'Callable bonds never pay coupons', 'Puttable bonds trade at higher yields than otherwise identical straight bonds'],
      'Call options favor issuers (investors demand higher yield), while put options favor bondholders (investors accept lower yield).',
      'Intermediate',
    ],
    [
      'How does a Zero-Coupon Bond (Deep Discount Bond) compare with a coupon-paying bond of identical maturity in terms of Macaulay Duration?',
      'A zero-coupon bond’s Macaulay Duration equals its exact time to maturity, which is higher than any coupon bond of the same maturity',
      ['A zero-coupon bond has Macaulay Duration equal to zero', 'A zero-coupon bond has half the duration of a 10% coupon bond', 'Duration cannot be calculated for zero-coupon bonds'],
      'Because 100% of a zero-coupon bond’s cash flow occurs at maturity, its weighted average cash-flow time equals maturity exactly.',
      'Advanced',
    ],
    [
      'Which bond type protects investors against rising consumer prices by linking principal or coupon payouts to CPI/WPI?',
      'Inflation-Indexed Bond (IIB)',
      ['Perpetual Subordinated Bond', 'Junk Debenture', 'Convertible Warrant'],
      'Inflation-Indexed Bonds adjust principal (or coupon) for inflation, preserving real purchasing power.',
      'Beginner',
    ],
    [
      'What does "Dirty Price" of a bond include that "Clean Price" excludes?',
      'Accrued interest from the last coupon payment date up to the settlement date',
      ['Brokerage GST only', 'Future unrealized capital gain', 'Credit rating agency fee'],
      'Dirty Price = Clean Price + Accrued Interest. Bonds are typically quoted clean, but buyers settle at the dirty price.',
      'Intermediate',
    ],
    [
      'What is "Free-Float Market Capitalization" used by NIFTY 50 and SENSEX index methodologies?',
      'Market value of shares readily available for trading by public investors, excluding locked-in promoter/government holdings',
      ['Total market cap plus long-term debt', 'Only shares held by promoters', 'Book value of equity divided by total shares'],
      'Free-float market cap excludes strategic/promoter/locked-in holdings so index weights reflect true investable liquidity.',
      'Beginner',
    ],
    [
      'Which feature distinguishes Cumulative Preference Shares from Non-Cumulative Preference Shares?',
      'Unpaid preference dividends accumulate as arrears and must be paid before equity shareholders receive any dividend',
      ['Cumulative preference holders get voting rights on every board resolution', 'Cumulative shares convert automatically into G-Secs', 'Non-cumulative shares carry higher priority than senior secured debt'],
      'In cumulative preference shares, skipped dividends in loss years roll forward and must be cleared before common equity dividends.',
      'Beginner',
    ],
  ];
  ch3Terminology.forEach(([prompt, correct, distractors, explanation, diff]) =>
    pushQ(3, 'Equity & Debt Market Terminology', diff, 'Conceptual', prompt, correct, distractors, explanation)
  );

  // =========================================================================
  // CHAPTER 4: Fundamentals of Research (22 generated)
  // =========================================================================
  const ch4Scenarios: [string, string, string[], string, NismDifficulty, NismQuestionType][] = [
    [
      'Which valuation approach starts with global/domestic macro variables (GDP, RBI rates, inflation), narrows to attractive sectors, and finally picks individual stocks?',
      'Top-Down Fundamental Analysis',
      ['Bottom-Up Stock Picking', 'Pure Quantitative Scalping', 'Chart Pattern Day Trading'],
      'Top-down follows Economy → Industry → Company (EIC) order, whereas bottom-up starts with company fundamentals regardless of macro cycle.',
      'Beginner',
      'Conceptual',
    ],
    [
      'An analyst screens for high-ROCE, debt-free niche specialty chemical companies with strong promoter integrity even during a mild GDP slowdown. This approach is:',
      'Bottom-Up Fundamental Analysis',
      ['Top-Down Macro Allocation', 'Technical Momentum Trading', 'Passive Index Arbitrage'],
      'Bottom-up investing focuses first on company-specific fundamentals, moat, and valuation before considering broader macro noise.',
      'Beginner',
      'Conceptual',
    ],
    [
      'According to the Semi-Strong Form of the Efficient Market Hypothesis (EMH), which analysis CANNOT consistently generate excess risk-adjusted alpha?',
      'Both Technical Analysis and Fundamental Analysis using publicly available information',
      ['Only Technical Analysis; public financial ratios still beat the market easily', 'Insider non-public information', 'Passive low-cost index investing'],
      'Semi-strong EMH posits that prices instantly reflect all past price data AND all publicly available fundamental disclosures.',
      'Intermediate',
      'Conceptual',
    ],
    [
      'If a stock market follows only the Weak Form of EMH, which analytical discipline might still generate alpha?',
      'Fundamental Analysis of financial statements and qualitative moats',
      ['Chart patterns and past price trends alone', 'Moving average crossovers only', 'Random dart throwing'],
      'Weak-form EMH states past price/volume data is already reflected (negating pure technicals), leaving room for fundamental analysis.',
      'Intermediate',
      'Conceptual',
    ],
    [
      'When crude oil prices surge sharply by 30%, which pairing of Indian sectors experiences NEGATIVE vs POSITIVE margin impact respectively?',
      'Paints & Aviation (Negative); Upstream Oil Explorers like ONGC/Oil India (Positive)',
      ['Upstream Oil Explorers (Negative); Aviation & Tyres (Positive)', 'IT Services (Negative); Paints (Positive)', 'Both Aviation and Upstream Explorers suffer identically'],
      'Crude derivatives (solvents, ATF, carbon black) are major inputs for paints/aviation/tyres, while upstream producers earn higher realizations.',
      'Intermediate',
      'Scenario',
    ],
    [
      'If the Indian Rupee depreciates sharply from ₹82/$ to ₹88/$, which sectors typically gain vs lose in near-term operating margins?',
      'IT Services & Export Pharma (Gain); Crude-dependent Refining & Import-heavy Electronics (Lose)',
      ['Import-heavy Oil Refiners (Gain); IT Exporters (Lose)', 'Domestic FMCG with 100% USD raw materials (Gain); Pharma Exporters (Lose)', 'Banks with zero forex exposure (Gain); Software exporters (Lose)'],
      'Exporters billing in USD earn more INR per dollar, while import-heavy sectors face higher rupee landed costs.',
      'Intermediate',
      'Scenario',
    ],
    [
      'What is the core premise of Behavioral Finance that challenges classical Efficient Market Hypothesis?',
      'Investors exhibit systematic cognitive biases (anchoring, herding, loss aversion) that create temporary mispricings',
      ['All investors are perfectly rational utility maximizers', 'Stock prices never deviate from book value', 'Technical indicators always have 100% accuracy'],
      'Behavioral finance blends psychology and economics to explain bubbles, panics, and persistent valuation anomalies.',
      'Beginner',
      'Conceptual',
    ],
    [
      'Which research discipline relies primarily on price action, volume patterns, and crowd psychology without forecasting company earnings?',
      'Technical Analysis',
      ['Discounted Cash Flow Analysis', 'Forensic Accounting', 'Credit Rating Analysis'],
      'Technical analysis studies historical price and volume series assuming all market information is discounted in price.',
      'Beginner',
      'Conceptual',
    ],
    [
      'What does "Intrinsic Value" mean in fundamental equity research?',
      'The present value of expected future cash flows a business can generate over its remaining life',
      ['The face value printed on the share certificate', 'Yesterday’s 52-week high closing price', 'Total historical capital raised since incorporation'],
      'Intrinsic value is the discounted value of future free cash flows/dividends; value investing seeks a Margin of Safety below intrinsic value.',
      'Beginner',
      'Conceptual',
    ],
    [
      'Why do value investors insist on a "Margin of Safety" when buying undervalued stocks?',
      'To cushion against estimation errors in growth, WACC, or unforeseen business downturns',
      ['Because SEBI mandates buying stocks at 50% below book value', 'To guarantee zero volatility in stock prices', 'To avoid paying securities transaction tax'],
      'Popularized by Benjamin Graham, Margin of Safety protects capital when forecasts or macro conditions turn worse than expected.',
      'Intermediate',
      'Conceptual',
    ],
    [
      'Which type of equity investing targets companies with high earnings visibility and above-average reinvestment rates, even at higher P/E multiples?',
      'Growth Investing',
      ['Deep Net-Net Value Investing', 'Distressed Debt Arbitrage', 'Fixed-Income Laddering'],
      'Growth investors prioritize superior compounding of revenue/EPS and high ROE/ROIC over low trailing valuation multiples.',
      'Beginner',
      'Conceptual',
    ],
    [
      'What does GARP stand for in equity research style classification?',
      'Growth at a Reasonable Price',
      ['Global Asset Return Parity', 'General Accounting Reconciliation Principle', 'Guaranteed Annual Return Portfolio'],
      'GARP blends growth and value styles, typically using the PEG ratio (P/E divided by earnings growth rate) to avoid overpaying for growth.',
      'Beginner',
      'Conceptual',
    ],
    [
      'In Quantitative Research, what is "Backtesting Bias / Overfitting"?',
      'Designing a model so tightly tuned to historical noise that it looks stellar in-sample but fails out-of-sample in live markets',
      ['Testing a strategy using audited cash flow statements', 'Running a DCF with conservative terminal growth', 'Checking promoter shareholding on BSE'],
      'Overfitted quant models memorize past quirks rather than capturing robust economic factors, causing live performance decay.',
      'Advanced',
      'Conceptual',
    ],
    [
      'A sudden 25% spike in coking coal and iron ore prices primarily squeezes EBITDA margins of which category of steelmakers?',
      'Non-integrated steelmakers who buy raw materials from the open market',
      ['Fully captive integrated iron-ore & coal miners', 'Pure-play software exporters', 'Life insurance companies'],
      'Non-integrated converters face immediate input cost inflation unless steel prices rise proportionately; captive miners are insulated.',
      'Intermediate',
      'Scenario',
    ],
    [
      'Which statement accurately contrasts Fundamental Analysis with Technical Analysis?',
      'Fundamental analysis estimates WHAT to buy (intrinsic value); Technical analysis often helps time WHEN to enter/exit',
      ['Fundamental analysis is used only for crypto; technical only for bonds', 'Technical analysis requires reading 10-year annual reports', 'Both disciplines always produce identical buy signals simultaneously'],
      'Many institutional desks combine fundamental stock selection with technical trend/momentum timing.',
      'Beginner',
      'Conceptual',
    ],
    [
      'When global cotton prices drop 20% due to a bumper harvest while branded apparel retail prices stay firm, what happens to apparel companies?',
      'Gross margins expand due to lower raw material input costs',
      ['Gross margins collapse immediately', 'Interest expense doubles automatically', 'Depreciation rises by 20%'],
      'Lower input cost with stable selling prices directly improves gross margin and EBITDA margin.',
      'Beginner',
      'Scenario',
    ],
    [
      'Under Strong-Form EMH, can even corporate insiders with material non-public information earn abnormal returns?',
      'No — Strong-Form EMH assumes all public AND private information is already reflected in prices',
      ['Yes — Strong-Form EMH allows insider alpha', 'Yes — Strong-Form EMH only excludes chartists', 'Strong-Form EMH applies only to government bonds'],
      'Strong-form EMH is the strictest theoretical version (empirically rejected in real markets, which is why insider trading laws exist).',
      'Intermediate',
      'Conceptual',
    ],
    [
      'What is "Survivorship Bias" when evaluating historical equity research screens?',
      'Excluding delisted or bankrupt companies from historical datasets, artificially inflating backtested returns',
      ['Including only companies with more than 50 years of dividend history in a current watchlist', 'Measuring CAGR over 5 years', 'Adjusting EPS for stock splits'],
      'Omitting failed firms from historical databases makes past strategies appear far more profitable than actual investor outcomes.',
      'Advanced',
      'Conceptual',
    ],
    [
      'If RBI cuts the policy repo rate by 100 bps over 6 months, which sector generally sees immediate demand tailwinds?',
      'Rate-sensitive sectors such as Real Estate, Automobiles, and Housing Finance',
      ['Cash-rich money market liquid funds seeking higher yields', 'Gold mining royalties only', 'Zero sectors are affected by borrowing costs'],
      'Lower EMIs and borrowing rates directly stimulate housing loans, auto financing, and capital-intensive investment demand.',
      'Beginner',
      'Scenario',
    ],
    [
      'An analyst combines macro GDP forecasts, Porter’s Five Forces, 3-statement financial modelling, and forensic cash-flow checks. This holistic discipline is:',
      'Comprehensive Fundamental Research',
      ['High-frequency arbitrage', 'Algorithmic order routing', 'Pure candlestick pattern trading'],
      'Fundamental research integrates macro, industry structure, qualitative governance, and quantitative financial valuation.',
      'Beginner',
      'Conceptual',
    ],
    [
      'Why is "Contrarian Investing" psychologically difficult even when valuations are compelling?',
      'It requires buying assets during peak pessimism when herding bias pushes most market participants to sell',
      ['SEBI bans buying stocks near 52-week lows', 'Contrarian stocks cannot be held in demat form', 'Brokerages charge 10x higher STT on contrarian trades'],
      'Herding and loss aversion cause investors to flee fallen sectors, creating deep-value contrarian opportunities for patient analysts.',
      'Intermediate',
      'Conceptual',
    ],
    [
      'When analyzing an infrastructure EPC contractor, which qualitative factor is MOST critical alongside order-book size?',
      'Execution track record, working-capital collection cycle from counterparties, and bid-margin discipline',
      ['Logo redesign and social media followers', 'Number of stock splits in the past decade', 'Daily intraday tick volume'],
      'A huge order book with poor margin discipline or delayed receivables from cash-strapped clients destroys cash flow despite optical revenue growth.',
      'Advanced',
      'Scenario',
    ],
  ];
  ch4Scenarios.forEach(([prompt, correct, distractors, explanation, diff, qtype]) =>
    pushQ(4, 'Fundamentals of Research', diff, qtype, prompt, correct, distractors, explanation)
  );

  // =========================================================================
  // CHAPTER 5: Economic Analysis (30 generated)
  // =========================================================================
  const gdpCases = [
    { c: 160, i: 78, g: 32, x: 54, m: 60, nfia: -4 },
    { c: 210, i: 95, g: 45, x: 70, m: 62, nfia: 6 },
    { c: 145, i: 64, g: 28, x: 48, m: 55, nfia: -3 },
    { c: 190, i: 84, g: 38, x: 66, m: 72, nfia: -5 },
    { c: 240, i: 110, g: 50, x: 85, m: 80, nfia: 5 },
  ];
  gdpCases.forEach((g) => {
    const gdp = g.c + g.i + g.g + (g.x - g.m);
    const gnp = gdp + g.nfia;
    pushQ(
      5,
      'GDP Expenditure Method',
      'Beginner',
      'Numerical',
      `In an economy (₹ lakh crore): Consumption (C) = ${g.c}, Investment (I) = ${g.i}, Government Spending (G) = ${g.g}, Exports (X) = ${g.x}, and Imports (M) = ${g.m}. Calculate GDP using the expenditure approach.`,
      `₹${gdp} lakh crore`,
      [
        `₹${g.c + g.i + g.g + g.x + g.m} lakh crore`,
        `₹${g.c + g.i + g.g} lakh crore`,
        `₹${g.c + g.i + g.g - g.x + g.m} lakh crore`,
      ],
      `GDP = C + I + G + (X − M) = ${g.c} + ${g.i} + ${g.g} + (${g.x} − ${g.m}) = ₹${gdp} lakh crore.`
    );
    pushQ(
      5,
      'GDP vs GNP & NFIA',
      'Intermediate',
      'Numerical',
      `If an economy’s GDP is ₹${gdp} lakh crore and Net Factor Income from Abroad (NFIA) is ${g.nfia >= 0 ? `+₹${g.nfia}` : `−₹${Math.abs(g.nfia)}`} lakh crore, what is its Gross National Product (GNP)?`,
      `₹${gnp} lakh crore`,
      [
        `₹${gdp - g.nfia} lakh crore`,
        `₹${gdp} lakh crore`,
        `₹${gdp + Math.abs(g.nfia) * 2} lakh crore`,
      ],
      `GNP = GDP + NFIA = ${gdp} + (${g.nfia}) = ₹${gnp} lakh crore.`
    );
  });

  // Real GDP & Inflation Deflator / Fisher Math (8 numerical)
  const inflCases = [
    { nomGdp: 330, deflator: 110, nomRate: 9.5, infl: 5.0 },
    { nomGdp: 384, deflator: 120, nomRate: 8.4, infl: 4.0 },
    { nomGdp: 275, deflator: 125, nomRate: 10.2, infl: 5.5 },
    { nomGdp: 460, deflator: 115, nomRate: 7.8, infl: 4.8 },
  ];
  inflCases.forEach((inf) => {
    const realGdp = (inf.nomGdp / inf.deflator) * 100;
    pushQ(
      5,
      'Real vs Nominal GDP',
      'Intermediate',
      'Numerical',
      `If Nominal GDP is ₹${inf.nomGdp} lakh crore and the GDP Deflator is ${inf.deflator} (base = 100), what is the Real GDP?`,
      `₹${fmtNum(realGdp, 0)} lakh crore`,
      [
        `₹${fmtNum((inf.nomGdp * inf.deflator) / 100, 0)} lakh crore`,
        `₹${fmtNum(inf.nomGdp - inf.deflator, 0)} lakh crore`,
        `₹${fmtNum(realGdp + 25, 0)} lakh crore`,
      ],
      `Real GDP = (Nominal GDP / GDP Deflator) × 100 = (${inf.nomGdp} / ${inf.deflator}) × 100 = ₹${fmtNum(realGdp, 0)} lakh crore.`
    );

    const exactReal = ((1 + inf.nomRate / 100) / (1 + inf.infl / 100) - 1) * 100;
    pushQ(
      5,
      'Real Interest Rate (Fisher Effect)',
      'Intermediate',
      'Numerical',
      `A 10-year bond yields ${inf.nomRate}% nominal return while CPI inflation averages ${inf.infl}%. Using the exact Fisher equation, what is the real rate of return?`,
      `${fmtNum(exactReal, 2)}%`,
      [
        `${fmtNum(inf.nomRate + inf.infl, 2)}%`,
        `${fmtNum(inf.nomRate / inf.infl, 2)}%`,
        `${fmtNum(exactReal + 1.2, 2)}%`,
      ],
      `Exact Real Rate = [(1 + Nominal) / (1 + Inflation)] − 1 = [(1 + ${inf.nomRate / 100}) / (1 + ${inf.infl / 100})] − 1 = ${fmtNum(exactReal, 2)}%.`
    );
  });

  // Ch 5 Macro Policy, RBI, Fiscal, BOP Conceptual (12 questions)
  const ch5Concepts: [string, string, string[], string, NismDifficulty, NismQuestionType][] = [
    [
      'When the RBI INCREASES the Cash Reserve Ratio (CRR) by 50 bps, what is the immediate impact on commercial banks?',
      'Banks must park more non-interest-bearing cash with RBI, reducing lendable liquidity in the banking system',
      ['Banks receive higher statutory interest on cash reserves', 'Systemic money supply expands immediately', 'Fiscal deficit automatically drops to zero'],
      'Raising CRR drains banking liquidity directly, acting as a contractionary monetary tool.',
      'Beginner',
      'Scenario',
    ],
    [
      'What is the key difference between Repo Rate and Reverse Repo / SDF Rate in RBI’s Liquidity Adjustment Facility (LAF)?',
      'Repo is the rate at which banks borrow short-term liquidity from RBI against G-Secs; SDF/Reverse Repo is the rate at which RBI absorbs excess liquidity from banks',
      ['Repo applies only to retail home loans', 'Reverse Repo is always higher than Repo Rate', 'SDF requires banks to pledge equity shares'],
      'RBI injects liquidity at the Repo rate and absorbs surplus liquidity at the Standing Deposit Facility (SDF) / Reverse Repo rate.',
      'Beginner',
      'Conceptual',
    ],
    [
      'Which inflation gauge is RBI’s official nominal anchor under the Flexible Inflation Targeting (FIT) framework (4% ± 2%)?',
      'Consumer Price Index — Combined (CPI-C)',
      ['Wholesale Price Index (WPI)', 'Producer Manufacturing Index (PMI)', 'SENSEX Dividend Yield'],
      'Under the amended RBI Act, India’s Monetary Policy Committee targets CPI-Combined at 4% with a tolerance band of 2% to 6%.',
      'Beginner',
      'Regulatory',
    ],
    [
      'How is India’s Fiscal Deficit formally defined?',
      'Total Government Expenditure minus Total Receipts excluding borrowings',
      ['Exports minus Imports of physical goods', 'Revenue Expenditure minus Capital Expenditure', 'Tax Revenue minus Corporate Profits'],
      'Fiscal Deficit measures the government’s total net borrowing requirement for the fiscal year.',
      'Beginner',
      'Conceptual',
    ],
    [
      'What is Primary Deficit in Union Budget analysis?',
      'Fiscal Deficit minus Interest Payments on past debt',
      ['Fiscal Deficit plus Interest Payments', 'Capital Expenditure minus Disinvestment', 'Current Account Deficit minus Remittances'],
      'Primary Deficit = Fiscal Deficit − Interest Payments, showing current-year borrowing excluding legacy debt-servicing burden.',
      'Intermediate',
      'Conceptual',
    ],
    [
      'In Balance of Payments (BoP) accounting, where are Foreign Direct Investment (FDI) and Foreign Portfolio Investment (FPI) flows recorded?',
      'Capital Account',
      ['Current Account — Merchandise Trade', 'Current Account — Invisibles', 'Fiscal Revenue Account'],
      'Trade in goods, services, and remittances sit in the Current Account; FDI, FPI, and ECBs sit in the Capital Account.',
      'Beginner',
      'Conceptual',
    ],
    [
      'What economic condition is described as "Stagflation"?',
      'Simultaneous stagnant/slow GDP growth, high unemployment, and stubbornly high inflation',
      ['High GDP growth with falling prices', 'Zero inflation with full employment', 'Rapid stock market rally during budget week'],
      'Stagflation creates a severe policy dilemma because raising rates to fight inflation further weakens sluggish growth.',
      'Intermediate',
      'Conceptual',
    ],
    [
      'Which macroeconomic indicator is classified as a LEADING economic indicator of future industrial activity?',
      'Purchasing Managers’ Index (PMI) and New Manufacturing Orders',
      ['Trailing 12-month unemployment rate', 'Last year’s audited GDP revision', 'Historical corporate bankruptcy filings'],
      'PMI, building permits, yield curve slope, and new orders lead the business cycle, whereas unemployment and CPI often lag.',
      'Intermediate',
      'Conceptual',
    ],
    [
      'When government borrowing surges sharply to fund a high fiscal deficit, what is the "Crowding Out" effect?',
      'Heavy sovereign bond issuance drives up market interest rates, making borrowing costlier for private-sector capex',
      ['Private firms get free credit from RBI', 'Exports surge automatically', 'Inflation falls to negative territory'],
      'Excessive government borrowing competes for domestic savings, pushing up yields and crowding out private investment.',
      'Advanced',
      'Scenario',
    ],
    [
      'Which type of inflation occurs when a sharp spike in crude oil, power tariffs, or global freight charges forces firms to raise selling prices?',
      'Cost-Push Inflation',
      ['Demand-Pull Inflation', 'Deflationary Spiral', 'Hyper-liquidity Disinflation'],
      'Cost-push inflation originates from rising production/input costs rather than excess aggregate consumer demand.',
      'Beginner',
      'Conceptual',
    ],
    [
      'In Open Market Operations (OMO), what does RBI do when it wants to INJECT durable rupee liquidity into the economy?',
      'Buys Government Securities (G-Secs) from banks in the open market',
      ['Sells G-Secs to banks', 'Increases SLR from 18% to 25%', 'Hikes Cash Reserve Ratio'],
      'OMO purchases transfer cash from RBI to banks in exchange for bonds, expanding liquidity; OMO sales absorb cash.',
      'Intermediate',
      'Scenario',
    ],
    [
      'A country runs a persistent Current Account Deficit (CAD) of 3.5% of GDP while FPI capital inflows turn sharply negative. What is the likely currency impact?',
      'Downward pressure (depreciation) on the domestic currency unless RBI intervenes with forex reserves',
      ['Sharp currency appreciation automatically', 'Elimination of import bills', 'Guaranteed foreign reserve surge'],
      'CAD requires capital inflows to finance it; when FPIs withdraw, excess USD demand weakens the domestic currency.',
      'Advanced',
      'Scenario',
    ],
  ];
  ch5Concepts.forEach(([prompt, correct, distractors, explanation, diff, qtype]) =>
    pushQ(5, 'Macroeconomic & Monetary Policy Analysis', diff, qtype, prompt, correct, distractors, explanation)
  );

  // =========================================================================
  // CHAPTER 6: Industry Analysis (34 generated)
  // =========================================================================
  // Top-Down Market Sizing Numericals (8 questions)
  const sizingCases = [
    { popM: 1400, hhSize: 4, penPct: 35, replYrs: 5, asp: 18000, item: 'refrigerators' },
    { popM: 1440, hhSize: 4.5, penPct: 25, replYrs: 4, asp: 32000, item: 'air conditioners' },
    { popM: 1380, hhSize: 4, penPct: 60, replYrs: 3, asp: 12000, item: 'smartphones' },
    { popM: 1400, hhSize: 5, penPct: 40, replYrs: 7, asp: 65000, item: 'two-wheelers' },
  ];
  sizingCases.forEach((s) => {
    const householdsM = s.popM / s.hhSize;
    const installedM = (householdsM * s.penPct) / 100;
    const annualReplUnitsM = installedM / s.replYrs;
    const annualMarketCr = (annualReplUnitsM * 1e6 * s.asp) / 1e7; // in ₹ crore
    pushQ(
      6,
      'Top-Down Market Sizing',
      'Intermediate',
      'Numerical',
      `An analyst estimates annual replacement demand for ${s.item}: Population = ${s.popM} million, Avg Household Size = ${s.hhSize}, Household Penetration = ${s.penPct}%, Replacement Cycle = ${s.replYrs} years. What is the annual replacement volume (in million units)?`,
      `${fmtNum(annualReplUnitsM, 2)} million units`,
      [
        `${fmtNum(installedM, 2)} million units`,
        `${fmtNum(householdsM, 2)} million units`,
        `${fmtNum(annualReplUnitsM * 2, 2)} million units`,
      ],
      `Households = ${s.popM}/${s.hhSize} = ${fmtNum(householdsM, 1)}M. Installed base = ${s.penPct}% × ${fmtNum(householdsM, 1)}M = ${fmtNum(installedM, 2)}M. Annual replacement = ${fmtNum(installedM, 2)}M / ${s.replYrs} = ${fmtNum(annualReplUnitsM, 2)}M units.`
    );
    pushQ(
      6,
      'Industry Revenue Sizing (TAM)',
      'Advanced',
      'Numerical',
      `If annual replacement demand for ${s.item} is ${fmtNum(annualReplUnitsM, 2)} million units at an Average Selling Price (ASP) of ₹${s.asp.toLocaleString('en-IN')}, what is the approximate annual replacement market value in ₹ crore?`,
      `₹${fmtNum(annualMarketCr, 0)} crore`,
      [
        `₹${fmtNum(annualMarketCr / 10, 0)} crore`,
        `₹${fmtNum(annualMarketCr * 10, 0)} crore`,
        `₹${fmtNum(annualMarketCr * 0.65, 0)} crore`,
      ],
      `Market Value = ${fmtNum(annualReplUnitsM, 2)}M × ₹${s.asp.toLocaleString('en-IN')} / 10^7 = ₹${fmtNum(annualMarketCr, 0)} crore.`
    );
  });

  // Corporate Tax + Surcharge + Cess Calculation (6 numerical)
  const taxCases = [
    { base: 22, surcharge: 10, cess: 4, regime: 'Section 115BAA domestic corporate regime' },
    { base: 15, surcharge: 10, cess: 4, regime: 'Section 115BAB new manufacturing regime' },
    { base: 25, surcharge: 7, cess: 4, regime: 'domestic company (income ₹1–10 cr)' },
    { base: 30, surcharge: 12, cess: 4, regime: 'standard domestic corporate slab (>₹10 cr)' },
    { base: 25, surcharge: 12, cess: 4, regime: 'mid-size corporate slab (>₹10 cr)' },
    { base: 22, surcharge: 10, cess: 4, regime: 'opted concessional regime (effective tax on ₹100 cr PBT)' },
  ];
  taxCases.forEach((t, idx) => {
    const effRate = t.base * (1 + t.surcharge / 100) * (1 + t.cess / 100);
    if (idx < 5) {
      pushQ(
        6,
        'Effective Corporate Tax Rate',
        'Intermediate',
        'Numerical',
        `Under the ${t.regime}, base tax rate is ${t.base}%, surcharge is ${t.surcharge}%, and Health & Education Cess is ${t.cess}%. What is the exact effective tax rate?`,
        `${fmtNum(effRate, 3)}%`,
        [
          `${fmtNum(t.base + t.surcharge + t.cess, 3)}%`,
          `${fmtNum(t.base * (1 + (t.surcharge + t.cess) / 100), 3)}%`,
          `${fmtNum(t.base + t.cess, 3)}%`,
        ],
        `Effective Tax = ${t.base}% × (1 + ${t.surcharge / 100}) × (1 + ${t.cess / 100}) = ${fmtNum(effRate, 3)}%. Surcharge and cess compound multiplicatively.`
      );
    } else {
      const taxCr = effRate; // on ₹100 cr PBT
      pushQ(
        6,
        'Corporate Tax Outflow Modeling',
        'Intermediate',
        'Numerical',
        `A company with ₹100 crore PBT opts for Section 115BAA (22% base tax, 10% surcharge, 4% cess). What is its approximate Profit After Tax (PAT)?`,
        `₹${fmtNum(100 - taxCr, 2)} crore`,
        [
          `₹${fmtNum(100 - 22, 2)} crore`,
          `₹${fmtNum(100 - 36, 2)} crore`,
          `₹${fmtNum(100 - 30, 2)} crore`,
        ],
        `Effective tax rate under 115BAA = 22% × 1.10 × 1.04 = 25.168%. PAT = ₹100 − ₹25.17 = ₹${fmtNum(100 - taxCr, 2)} crore.`
      );
    }
  });

  // Porter's 5 Forces, BCG Matrix, Industry Lifecycle, Sector KPIs (20 conceptual/scenario)
  const ch6Concepts: [string, string, string[], string, NismDifficulty, NismQuestionType][] = [
    [
      'In Michael Porter’s Five Forces framework, which industry characteristic creates HIGH Bargaining Power of Buyers?',
      'A few large customers account for 70% of industry sales and can switch suppliers at near-zero cost',
      ['Thousands of fragmented retail buyers purchasing a patented life-saving drug', 'High switching costs and proprietary software lock-in', 'Unique monopoly supplier with no substitutes'],
      'Concentrated buyers purchasing undifferentiated products with low switching costs hold immense pricing leverage.',
      'Beginner',
      'Conceptual',
    ],
    [
      'In the BCG Growth-Share Matrix, a business unit with HIGH relative market share in a LOW-growth mature industry generating surplus free cash flow is called a:',
      'Cash Cow',
      ['Star', 'Question Mark', 'Dog'],
      'Cash Cows dominate mature markets, require minimal growth capex, and fund Stars or dividends.',
      'Beginner',
      'Conceptual',
    ],
    [
      'In the BCG Matrix, a business with LOW relative market share operating in a HIGH-growth emerging sector requiring heavy capital to scale is a:',
      'Question Mark (Problem Child)',
      ['Cash Cow', 'Star', 'Dog'],
      'Question Marks need strategic decisions: invest aggressively to turn into Stars, or divest before burning capital.',
      'Beginner',
      'Conceptual',
    ],
    [
      'Which sector KPI is MOST important when evaluating a retail bank’s core lending spread and asset quality?',
      'Net Interest Margin (NIM), CASA Ratio, and Gross/Net NPA%',
      ['Average Revenue Per Occupied Room (RevPAR)', 'Gross Refining Margin (GRM)', 'Same-Store Sales Growth (SSSG)'],
      'Banks are analyzed on NIM, low-cost CASA deposits, Credit Cost, Gross/Net NPA, and Capital Adequacy Ratio (CRAR).',
      'Beginner',
      'Conceptual',
    ],
    [
      'Which key operational metric is used specifically to analyze Indian Hotels & Hospitality companies?',
      'Average Room Rate (ARR), Occupancy %, and RevPAR',
      ['Net Interest Margin (NIM)', 'Average Revenue Per User (ARPU)', 'Cost per Available Seat Kilometer (CASK)'],
      'RevPAR = ARR × Occupancy Rate is the cornerstone productivity metric in hospitality.',
      'Beginner',
      'Conceptual',
    ],
    [
      'For an Indian telecom operator, which set of industry KPIs drives top-line and cash-flow visibility?',
      'ARPU (Average Revenue Per User), Subscriber Churn Rate, and Spectrum Capex intensity',
      ['Gross Refining Margin and Nelson Complexity Index', 'CASA Ratio and Slippage Ratio', 'ANDA Pipeline and USFDA plant clearances'],
      'Telecom revenues equal Active Subscribers × ARPU × 12; churn and capex determine FCF.',
      'Beginner',
      'Conceptual',
    ],
    [
      'When analyzing an Indian Oil Refining company, what does Gross Refining Margin (GRM) measure?',
      'The dollar spread per barrel between the market value of refined petroleum products and the landed cost of crude oil input',
      ['The total tax paid to state governments', 'The retail marketing margin on petrol pumps only', 'The interest rate on foreign debt'],
      'GRM ($/bbl) measures refining profitability before operating expenses.',
      'Intermediate',
      'Conceptual',
    ],
    [
      'Which metric best isolates organic store productivity for a multi-city QSR or Retail chain?',
      'Same-Store Sales Growth (SSSG)',
      ['Total Revenue Growth including 200 newly opened stores', 'Gross Refining Margin', 'Plant Load Factor (PLF)'],
      'SSSG measures sales growth of stores open for at least 12 months, separating true demand strength from mere store expansion.',
      'Beginner',
      'Conceptual',
    ],
    [
      'What does Plant Load Factor (PLF) measure in the thermal power generation industry?',
      'Actual electricity output generated as a percentage of maximum possible continuous capacity output',
      ['Electricity transmission theft percentage', 'Average coal import tariff', 'Debt-to-equity ratio of DISCOMs'],
      'Higher PLF spreads fixed depreciation and interest over more units, lowering per-unit cost and boosting ROE.',
      'Intermediate',
      'Conceptual',
    ],
    [
      'In the Industry Life Cycle, during which stage do operating margins typically peak while competitors consolidate via M&A and price competition stabilizes?',
      'Late Growth / Early Maturity stage',
      ['Pioneering / Introductory stage', 'Terminal Decline stage', 'Pre-revenue R&D stage'],
      'In Pioneering, R&D and marketing costs cause losses; during Shakeout weak players exit; surviving leaders enjoy strong margins in Maturity.',
      'Intermediate',
      'Conceptual',
    ],
    [
      'Which PESTLE factor is directly impacted when the Indian government introduces Production Linked Incentive (PLI) schemes and raises import duties on finished electronics?',
      'Political and Regulatory / Legal environment',
      ['Ecological weather patterns only', 'Purely Sociological demographics', 'Internal company HR attrition'],
      'Government subsidies (PLI), tariffs, and industrial policy fall under Political/Regulatory dimensions of PESTLE.',
      'Beginner',
      'Scenario',
    ],
    [
      'What is the key characteristic of a "Cyclical Industry" (such as Steel, Cement, Autos, Real Estate) compared to a "Defensive Industry" (FMCG, Pharma)?',
      'Cyclical earnings fluctuate sharply with GDP/capex cycles and often look deceptively cheap (low P/E) right at cycle peaks',
      ['Cyclical firms have completely stable margins during recessions', 'Defensive firms have beta > 2.5 always', 'Cyclical firms never carry operating leverage'],
      'At peak cycle earnings, cyclical P/Es compress right before profits fall; analysts use EV/EBITDA, P/B, or normalized mid-cycle earnings.',
      'Advanced',
      'Conceptual',
    ],
    [
      'In Indian IT Services analysis, which operational metrics indicate delivery efficiency and pricing power?',
      'Employee Utilization %, Attrition Rate, Constant Currency (CC) Revenue Growth, and Total Contract Value (TCV)',
      ['Occupancy Rate and RevPAR', 'Net NPA and Provision Coverage Ratio', 'CASK and Passenger Load Factor'],
      'IT Services analysts track CC growth (removing FX noise), TCV deal wins, utilization, pyramid mix, and attrition.',
      'Intermediate',
      'Conceptual',
    ],
    [
      'For an Indian Aviation airline, what does RASK minus CASK represent?',
      'Operating spread per Available Seat Kilometer (Revenue per ASK minus Cost per ASK)',
      ['Return on Assets minus Cost of Equity', 'Refining spread per barrel of ATF', 'Retail sales minus store rent'],
      'Profitable airlines maintain RASK > CASK through high Passenger Load Factor (PLF), fuel efficiency, and fleet utilization.',
      'Intermediate',
      'Conceptual',
    ],
    [
      'In the Indian Pharmaceutical export industry, why is a USFDA "Official Action Indicated (OAI)" or Import Alert a major stock catalyst?',
      'It blocks new ANDA product approvals and can halt US shipments from that plant until remediation passes re-inspection',
      ['It grants 10-year tax exemption in India', 'It increases domestic generic pricing automatically', 'It doubles the company’s promoter shareholding'],
      'Regulatory compliance with USFDA (Form 483, Warning Letter, OAI) directly controls revenue visibility for US-focused Indian pharma.',
      'Advanced',
      'Scenario',
    ],
    [
      'What does "Operating Leverage" imply for a capital-intensive industry like Cement or Airlines?',
      'High fixed costs mean small increases in volume/utilization cause disproportionately large jumps in EBIT (and vice versa in downturns)',
      ['The company has zero debt on its balance sheet', 'Variable costs are 95% of revenue', 'Tax rates drop to 0% during expansions'],
      'High fixed depreciation/lease costs amplify both upside operating profits in booms and downside losses in slumps.',
      'Intermediate',
      'Conceptual',
    ],
    [
      'Which industry structure gives incumbent firms the STRONGEST sustainable pricing power?',
      'Oligopoly with high entry barriers, high switching costs, and disciplined capacity additions',
      ['Perfect competition with zero entry barriers and commodity pricing', 'Fragmented unorganized market with 50% idle capacity', 'Regulated utility with capped negative spreads'],
      'Few rational incumbents protected by high barriers (scale, brands, regulation, network effects) sustain high ROIC.',
      'Intermediate',
      'Conceptual',
    ],
    [
      'In SCP (Structure-Conduct-Performance) analysis, what does "Conduct" refer to?',
      'Competitive behavior of firms in the industry — pricing discipline, R&D spend, advertising, and capacity expansion strategy',
      ['Only the CEO’s personal tax return', 'Government fiscal deficit', 'Stock exchange trading hours'],
      'SCP links industry Structure (concentration, barriers) → Firm Conduct (pricing/R&D/capex) → Economic Performance (ROCE/margins).',
      'Intermediate',
      'Conceptual',
    ],
    [
      'Which factor is evaluated under "Threat of Substitutes" in Porter’s Five Forces?',
      'Availability of alternative products from outside the industry fulfilling the same customer need (e.g., Video Conferencing substituting Business Air Travel)',
      ['Rivalry between two domestic cement brands', 'Wage negotiation by factory workers', 'A bank lending working capital'],
      'Substitutes cap an industry’s pricing ceiling by offering an alternative solution to the same underlying need.',
      'Beginner',
      'Conceptual',
    ],
    [
      'In Life Insurance sector analysis, what does VNB Margin measure?',
      'Value of New Business (present value of future profits from new policies sold) divided by Annualized Premium Equivalent (APE)',
      ['Total claims rejected divided by premiums', 'Interest earned on fixed deposits only', 'Net profit divided by number of agents'],
      'VNB Margin = VNB / APE measures the profitability of new life insurance business written during the period.',
      'Advanced',
      'Conceptual',
    ],
  ];
  ch6Concepts.forEach(([prompt, correct, distractors, explanation, diff, qtype]) =>
    pushQ(6, 'Industry & Sector Analysis', diff, qtype, prompt, correct, distractors, explanation)
  );

  // =========================================================================
  // CHAPTER 7: Company Analysis — Qualitative & Governance (26 generated)
  // =========================================================================
  // Clause 49 / SEBI LODR Board Composition Numerical Scenarios (6 questions)
  const boardCases = [
    { size: 10, chairExec: true },
    { size: 12, chairExec: false },
    { size: 9, chairExec: false },
    { size: 8, chairExec: true },
    { size: 15, chairExec: false },
    { size: 11, chairExec: true },
  ];
  boardCases.forEach((b) => {
    const minId = b.chairExec ? Math.ceil(b.size / 2) : Math.ceil(b.size / 3);
    pushQ(
      7,
      'Corporate Governance — Board Independence',
      'Intermediate',
      'Numerical',
      `A listed Indian company has a Board of Directors with ${b.size} members and a${b.chairExec ? 'n Executive (Promoter) Chairperson' : ' Non-Executive Non-Promoter Chairperson'}. Under SEBI LODR / Clause 49 norms, what is the MINIMUM number of Independent Directors required on the board?`,
      `${minId} Independent Directors`,
      [
        `${b.chairExec ? Math.ceil(b.size / 3) : Math.ceil(b.size / 2)} Independent Directors`,
        `${Math.max(1, minId - 2)} Independent Directors`,
        `${b.size} Independent Directors`,
      ],
      `${b.chairExec ? 'With an Executive/Promoter Chair, at least 50% (half) of the board must be Independent Directors' : 'With a Non-Executive Non-Promoter Chair, at least 1/3rd of the board must be Independent Directors'}: ceil(${b.size} × ${b.chairExec ? '1/2' : '1/3'}) = ${minId}.`
    );
  });

  const ch7Concepts: [string, string, string[], string, NismDifficulty, NismQuestionType][] = [
    [
      'Under SEBI LODR regulations, what is the minimum composition requirement for a listed company’s Audit Committee?',
      'Minimum 3 directors, with at least two-thirds (2/3) being Independent Directors, and an Independent Director as Chairperson',
      ['Minimum 2 executive promoters only', '100% employees of the finance department', 'Minimum 10 directors with the CEO as Chairperson'],
      'SEBI LODR mandates >=3 Audit Committee members, >=2/3 Independent Directors, financially literate members, and an Independent Chair.',
      'Intermediate',
      'Regulatory',
    ],
    [
      'Which corporate governance red flag signals severe risk of minority shareholder wealth erosion?',
      'High promoter share pledging (>50%) combined with large unsecured loans to unlisted promoter-owned entities',
      ['Paying regular dividends out of audited free cash flow', 'Hiring a Big-4 statutory auditor for 5 years', 'Hosting quarterly public earnings calls with transcripts'],
      'Heavy promoter pledging creates forced-liquidation risk, while related-party loans to promoter entities indicate potential fund siphoning.',
      'Beginner',
      'Scenario',
    ],
    [
      'What does a "Qualified Opinion" or "Emphasis of Matter" from a statutory auditor in an Annual Report signal to a research analyst?',
      'Potential accounting disagreements, unresolved contingencies, or going-concern/recoverability issues requiring deep investigation',
      ['The company has been awarded an AAA credit rating', 'The company is guaranteed to double its EPS next year', 'SEBI has approved an automatic bonus issue'],
      'A clean ("Unmodified") opinion is standard; a Qualified, Adverse, or Disclaimer opinion is a major forensic red flag.',
      'Intermediate',
      'Conceptual',
    ],
    [
      'In Michael Porter’s competitive strategy taxonomy, a company like DMart or Indigo Airlines achieving the lowest operating cost structure in its sector pursues:',
      'Cost Leadership Strategy',
      ['Niche Luxury Differentiation', 'Regulatory Monopoly Rent-Seeking', 'Conglomerate Diversification'],
      'Cost leaders leverage scale, tight working capital, and lean operations to undercut rivals while maintaining healthy ROCE.',
      'Beginner',
      'Conceptual',
    ],
    [
      'What is a "Network Effect" economic moat?',
      'A product or platform becomes progressively more valuable to each user as more participants join (e.g., exchanges, UPI, payment networks)',
      ['A company owning a single factory in an industrial zone', 'Cutting advertising spend for one quarter', 'Borrowing at floating bank rates'],
      'Network effects create winner-take-most dynamics and formidable switching barriers for new entrants.',
      'Beginner',
      'Conceptual',
    ],
    [
      'Why do analysts scrutinize frequent resignations of Statutory Auditors or Independent Directors prior to term completion?',
      'Abrupt mid-term exits often indicate unresolved governance disputes, accounting irregularities, or management non-cooperation',
      ['It reduces audit fees and immediately boosts P/E multiple', 'SEBI requires auditors to resign every 6 months', 'It signals an upcoming stock split'],
      'Under SEBI rules, resigning auditors must disclose detailed reasons; frequent turnover is a classic governance warning sign.',
      'Intermediate',
      'Scenario',
    ],
    [
      'In a SWOT analysis, how are Strengths/Weaknesses distinguished from Opportunities/Threats?',
      'Strengths & Weaknesses are internal company attributes; Opportunities & Threats are external macro/industry factors',
      ['Strengths & Opportunities are financial ratios; Weaknesses & Threats are technical indicators', 'SWOT only applies to government PSUs', 'All four elements are exclusively external macro trends'],
      'Internal capabilities/flaws form S/W, while external market/regulatory/competitive shifts form O/T.',
      'Beginner',
      'Conceptual',
    ],
    [
      'Which capital allocation decision typically DESTROYS shareholder value over the long run?',
      'Debt-funded unrelated diversification acquisitions at high multiples earning returns below WACC',
      ['Reinvesting internal accruals into high-ROIC core capacity expansions', 'Returning surplus cash via tax-efficient buybacks below intrinsic value', 'Paying down expensive floating-rate debt'],
      'Capital allocation is a primary test of management quality: investing below WACC destroys intrinsic value.',
      'Intermediate',
      'Scenario',
    ],
    [
      'What is the key danger of high "Customer Concentration" (e.g., top 2 clients contributing 65% of revenue)?',
      'Loss of a single client or aggressive pricing renegotiation can collapse revenues and margins abruptly',
      ['Higher bargaining power for the supplier', 'Zero working capital requirements', 'Guaranteed AAA bond rating'],
      'High client concentration transfers pricing power to customers and introduces binary revenue risk.',
      'Beginner',
      'Conceptual',
    ],
    [
      'Under Related Party Transaction (RPT) rules in India, when is prior shareholder approval (with related parties abstaining from voting) mandatory?',
      'For all Material Related Party Transactions (exceeding ₹1,000 crore or 10% of annual consolidated turnover, whichever is lower)',
      ['For every routine electricity bill paid to a state utility', 'Only when transactions exceed 90% of market cap', 'Never — Audit Committee approval is not required either'],
      'SEBI LODR enforces strict Audit Committee + majority-of-minority shareholder approval for material RPTs to prevent tunneling.',
      'Advanced',
      'Regulatory',
    ],
    [
      'What is "Switching Cost" as a source of durable competitive advantage (moat)?',
      'The financial, operational, or retraining friction that makes customers reluctant to move to a rival provider (e.g., enterprise ERP or core banking software)',
      ['The brokerage fee paid to buy a stock on NSE', 'The electricity cost to turn on a factory machine', 'The stamp duty on issuing preference shares'],
      'High switching costs enable high client retention and steady pricing power.',
      'Beginner',
      'Conceptual',
    ],
    [
      'When evaluating a company’s ESG (Environmental, Social, Governance) profile, which pillar is historically the MOST direct predictor of sudden catastrophic equity loss in India?',
      'Governance (G) — accounting integrity, promoter conduct, board oversight, and capital allocation',
      ['Only charitable donations under CSR', 'Office interior aesthetics', 'Number of press releases issued'],
      'Weak governance (siphoning, accounting fraud, abusive RPTs) can wipe out 80–100% of minority equity value rapidly.',
      'Intermediate',
      'Conceptual',
    ],
    [
      'Why is "Cash Conversion" (CFO / EBITDA) closely watched alongside qualitative management commentary?',
      'Consistently low CFO/EBITDA despite reported profit growth warns of aggressive revenue recognition or uncollectible receivables',
      ['Because EBITDA is always equal to cash in bank', 'Because depreciation is a cash outflow', 'SEBI mandates CFO/EBITDA must be below 20%'],
      'Cash flows are far harder to fabricate than accrual accounting earnings; persistent divergence signals earnings-quality risk.',
      'Intermediate',
      'Scenario',
    ],
    [
      'Which section of an Indian Annual Report provides management’s narrative on industry trends, segment performance, risks, and internal controls?',
      'Management Discussion & Analysis (MD&A)',
      ['Proxy Attendance Slip', 'Auditor’s Fee Receipt', 'Shareholder Ballot Form'],
      'The MD&A section outlines strategic outlook, segment drivers, risk factors, and financial review.',
      'Beginner',
      'Conceptual',
    ],
    [
      'What does "Contingent Liability" disclosed in the Notes to Accounts represent?',
      'Potential future obligations (e.g., tax disputes, legal claims, bank guarantees) that are off-balance-sheet today but could crystallize into real cash outflows',
      ['Guaranteed future subsidies from the government', 'Cash kept in overnight liquid funds', 'Paid-up equity share capital'],
      'Analysts must inspect contingent liabilities relative to Net Worth; large adverse rulings can impair solvency.',
      'Intermediate',
      'Conceptual',
    ],
    [
      'When promoter shareholding drops steadily from 72% to 41% over 8 quarters while pledging rises to 60% of remaining stake, what is the appropriate analytical stance?',
      'Treat as a severe governance/skin-in-the-game warning and scrutinize cash flows, debt covenants, and pledge release plans',
      ['Immediately upgrade to Strong Buy assuming higher free float', 'Ignore promoter actions because only P/E matters', 'Assume the company is entering NIFTY 50'],
      'Simultaneous promoter selling and heavy pledging signals potential financial distress or eroding insider conviction.',
      'Intermediate',
      'Scenario',
    ],
    [
      'Which factor indicates a strong "Intangible Asset" moat?',
      'Trusted consumer brands with pricing power, proprietary patents, or exclusive regulatory licenses',
      ['High goodwill paid in a failed acquisition', 'Outdated machinery with zero salvage value', 'Short-term bank overdraft facility'],
      'Valuable brands, patents, and statutory licenses allow companies to charge premium prices and earn supernormal ROCE.',
      'Beginner',
      'Conceptual',
    ],
    [
      'Under Companies Act & SEBI LODR, at least how many times must the Board of Directors of a listed Indian company meet in a year?',
      'At least 4 times a year, with a maximum gap of 120 days between two consecutive meetings',
      ['Once every 2 years', 'At least 12 times a year', 'Only during an IPO year'],
      'Minimum 4 board meetings per year with no more than 120 days between consecutive meetings.',
      'Intermediate',
      'Regulatory',
    ],
    [
      'A company announces a 50% hike in executive promoter remuneration in a year when PAT declined 35% and dividend was skipped. What does this reflect?',
      'Poor alignment between executive compensation and minority shareholder outcomes (weak governance)',
      ['Best-in-class global corporate governance', 'Mandatory SEBI LODR bonus requirement', 'Strong cost leadership'],
      'Excessive promoter remuneration disconnected from profitability indicates weak Nomination & Remuneration Committee independence.',
      'Intermediate',
      'Scenario',
    ],
    [
      'What is "Key-Man Risk" in qualitative company analysis?',
      'Excessive dependence on a single founder or charismatic executive without a documented succession plan or institutional second-line leadership',
      ['Risk of losing the physical vault key at a factory', 'Risk of RBI changing the repo rate', 'Risk of currency depreciation'],
      'Heavy reliance on one individual creates discontinuity risk upon sudden illness, exit, or retirement.',
      'Beginner',
      'Conceptual',
    ],
  ];
  ch7Concepts.forEach(([prompt, correct, distractors, explanation, diff, qtype]) =>
    pushQ(7, 'Qualitative & Corporate Governance Analysis', diff, qtype, prompt, correct, distractors, explanation)
  );

  // =========================================================================
  // CHAPTER 8: Company Analysis — Financial Analysis (54 generated - 12% weight!)
  // =========================================================================
  // DuPont 3-Factor ROE (8 numerical)
  const dupontCases = [
    { npm: 12, ato: 1.5, em: 2.0 },
    { npm: 8, ato: 2.2, em: 1.5 },
    { npm: 15, ato: 0.9, em: 2.4 },
    { npm: 6, ato: 2.8, em: 1.8 },
    { npm: 18, ato: 1.1, em: 1.4 },
    { npm: 10, ato: 1.8, em: 2.5 },
    { npm: 14, ato: 1.25, em: 1.6 },
    { npm: 9.5, ato: 1.6, em: 2.1 },
  ];
  dupontCases.forEach((d) => {
    const roe = d.npm * d.ato * d.em;
    pushQ(
      8,
      'DuPont 3-Factor ROE Analysis',
      'Intermediate',
      'Numerical',
      `Using the 3-Factor DuPont framework, calculate Return on Equity (ROE) for a firm with Net Profit Margin = ${d.npm}%, Asset Turnover = ${d.ato}x, and Equity Multiplier (Assets/Equity) = ${d.em}x.`,
      `${fmtNum(roe, 2)}%`,
      [
        `${fmtNum(d.npm * d.ato, 2)}%`,
        `${fmtNum(d.npm + d.ato + d.em, 2)}%`,
        `${fmtNum((d.npm * d.ato) / d.em, 2)}%`,
      ],
      `DuPont ROE = Net Profit Margin × Asset Turnover × Equity Multiplier = ${d.npm}% × ${d.ato} × ${d.em} = ${fmtNum(roe, 2)}%.`
    );
  });

  // ROCE & Interest Coverage Ratio (12 numerical)
  const roceCases = [
    { ebit: 450, equity: 1800, debt: 700, interest: 60 },
    { ebit: 720, equity: 2400, debt: 1200, interest: 100 },
    { ebit: 320, equity: 1200, debt: 400, interest: 40 },
    { ebit: 960, equity: 3000, debt: 1800, interest: 160 },
    { ebit: 540, equity: 2100, debt: 900, interest: 75 },
    { ebit: 280, equity: 1000, debt: 400, interest: 35 },
  ];
  roceCases.forEach((r) => {
    const ce = r.equity + r.debt;
    const roce = (r.ebit / ce) * 100;
    const icr = r.ebit / r.interest;
    pushQ(
      8,
      'Return on Capital Employed (ROCE)',
      'Intermediate',
      'Numerical',
      `A company reports EBIT of ₹${r.ebit} crore, Shareholders’ Equity of ₹${r.equity} crore, and Total Debt of ₹${r.debt} crore. Calculate its ROCE.`,
      `${fmtNum(roce, 2)}%`,
      [
        `${fmtNum((r.ebit / r.equity) * 100, 2)}%`,
        `${fmtNum((r.ebit / r.debt) * 100, 2)}%`,
        `${fmtNum(((r.ebit - r.interest) / ce) * 100, 2)}%`,
      ],
      `Capital Employed = Equity + Debt = ₹${r.equity} + ₹${r.debt} = ₹${ce} cr. ROCE = EBIT / Capital Employed = ${r.ebit}/${ce} = ${fmtNum(roce, 2)}%.`
    );
    pushQ(
      8,
      'Interest Coverage Ratio (ICR)',
      'Beginner',
      'Numerical',
      `With Operating Profit (EBIT) of ₹${r.ebit} crore and annual Interest Expense of ₹${r.interest} crore, what is the company’s Interest Coverage Ratio?`,
      `${fmtNum(icr, 2)}x`,
      [
        `${fmtNum(r.interest / r.ebit, 2)}x`,
        `${fmtNum((r.ebit + r.interest) / r.interest, 2)}x`,
        `${fmtNum(r.debt / r.interest, 2)}x`,
      ],
      `Interest Coverage Ratio = EBIT / Interest Expense = ${r.ebit} / ${r.interest} = ${fmtNum(icr, 2)}x.`
    );
  });

  // Liquidity: Current Ratio & Quick Ratio (10 numerical)
  const liqCases = [
    { ca: 1200, inv: 360, cl: 600 },
    { ca: 1850, inv: 550, cl: 1000 },
    { ca: 960, inv: 240, cl: 480 },
    { ca: 2400, inv: 900, cl: 1200 },
    { ca: 1500, inv: 450, cl: 750 },
  ];
  liqCases.forEach((l) => {
    const cr = l.ca / l.cl;
    const qr = (l.ca - l.inv) / l.cl;
    pushQ(
      8,
      'Current Ratio',
      'Beginner',
      'Numerical',
      `A company has Current Assets of ₹${l.ca} crore (including Inventory of ₹${l.inv} crore) and Current Liabilities of ₹${l.cl} crore. What is its Current Ratio?`,
      `${fmtNum(cr, 2)}x`,
      [
        `${fmtNum(qr, 2)}x`,
        `${fmtNum(l.cl / l.ca, 2)}x`,
        `${fmtNum((l.ca + l.inv) / l.cl, 2)}x`,
      ],
      `Current Ratio = Current Assets / Current Liabilities = ${l.ca} / ${l.cl} = ${fmtNum(cr, 2)}x.`
    );
    pushQ(
      8,
      'Quick Ratio (Acid-Test Ratio)',
      'Beginner',
      'Numerical',
      `With Current Assets of ₹${l.ca} crore, Inventory of ₹${l.inv} crore, and Current Liabilities of ₹${l.cl} crore, compute the Quick (Acid-Test) Ratio.`,
      `${fmtNum(qr, 2)}x`,
      [
        `${fmtNum(cr, 2)}x`,
        `${fmtNum(l.inv / l.cl, 2)}x`,
        `${fmtNum((l.ca - l.cl) / l.cl, 2)}x`,
      ],
      `Quick Ratio = (Current Assets − Inventory) / Current Liabilities = (${l.ca} − ${l.inv}) / ${l.cl} = ${fmtNum(qr, 2)}x.`
    );
  });

  // Cash Conversion Cycle (CCC) & Working Capital Days (12 numerical)
  const cccCases = [
    { rev: 3650, cogs: 2190, inv: 360, rec: 450, pay: 300 },
    { rev: 7300, cogs: 5110, inv: 700, rec: 1000, pay: 840 },
    { rev: 1825, cogs: 1095, inv: 150, rec: 200, pay: 180 },
    { rev: 5475, cogs: 3650, inv: 500, rec: 600, pay: 450 },
    { rev: 2920, cogs: 1825, inv: 200, rec: 320, pay: 350 },
    { rev: 4380, cogs: 2920, inv: 400, rec: 480, pay: 360 },
  ];
  cccCases.forEach((c) => {
    const dio = (c.inv / c.cogs) * 365;
    const dso = (c.rec / c.rev) * 365;
    const dpo = (c.pay / c.cogs) * 365;
    const ccc = dio + dso - dpo;
    pushQ(
      8,
      'Cash Conversion Cycle (CCC)',
      'Advanced',
      'Numerical',
      `A manufacturing firm reports Annual Revenue ₹${c.rev} cr, COGS ₹${c.cogs} cr, Inventory ₹${c.inv} cr, Receivables ₹${c.rec} cr, and Payables ₹${c.pay} cr (assume 365-day year). Calculate its Cash Conversion Cycle (CCC = DIO + DSO − DPO).`,
      `${fmtNum(ccc, 1)} days`,
      [
        `${fmtNum(dio + dso + dpo, 1)} days`,
        `${fmtNum(dio + dso, 1)} days`,
        `${fmtNum(dso - dio + dpo, 1)} days`,
      ],
      `DIO = (${c.inv}/${c.cogs})×365 = ${fmtNum(dio, 1)}d; DSO = (${c.rec}/${c.rev})×365 = ${fmtNum(dso, 1)}d; DPO = (${c.pay}/${c.cogs})×365 = ${fmtNum(dpo, 1)}d. CCC = ${fmtNum(dio, 1)} + ${fmtNum(dso, 1)} − ${fmtNum(dpo, 1)} = ${fmtNum(ccc, 1)} days.`
    );
    const coreWc = c.inv + c.rec - c.pay;
    pushQ(
      8,
      'Core Working Capital',
      'Beginner',
      'Numerical',
      `From the balance sheet, Inventory = ₹${c.inv} crore, Trade Receivables = ₹${c.rec} crore, and Trade Payables = ₹${c.pay} crore. Compute Core (Non-Cash) Working Capital.`,
      `₹${coreWc} crore`,
      [
        `₹${c.inv + c.rec + c.pay} crore`,
        `₹${c.inv + c.rec} crore`,
        `₹${c.rec - c.pay} crore`,
      ],
      `Core Working Capital = Inventory + Receivables − Payables = ${c.inv} + ${c.rec} − ${c.pay} = ₹${coreWc} crore.`
    );
  });

  // Financial Analysis Conceptual & Cash Flow Traps (12 questions)
  const ch8Concepts: [string, string, string[], string, NismDifficulty][] = [
    [
      'Under Ind AS / IFRS, how are Interest Paid and Dividends Paid classified in the Cash Flow Statement for a non-financial corporate?',
      'Cash Flow from Financing Activities (CFF)',
      ['Cash Flow from Investing Activities (CFI)', 'Cash Flow from Operating Activities (CFO) exclusively', 'Not shown in Cash Flow Statement'],
      'For non-financial firms under Ind AS 7, interest paid and dividends paid are Financing outflows; interest/dividends received are Investing inflows.',
      'Intermediate',
    ],
    [
      'When Accounts Receivable INCREASE by ₹120 crore during a year, what is the impact on Cash Flow from Operations (CFO)?',
      'Cash outflow (deducted by ₹120 crore from Net Profit)',
      ['Cash inflow (added ₹120 crore to Net Profit)', 'No effect on CFO', 'Recorded under Investing Activities'],
      'Rising receivables mean credit sales have not yet been collected in cash, reducing CFO.',
      'Beginner',
    ],
    [
      'When Trade Payables INCREASE by ₹80 crore during a year, how does it affect Cash Flow from Operations (CFO)?',
      'Cash inflow (added ₹80 crore to Net Profit)',
      ['Cash outflow (deducted ₹80 crore from Net Profit)', 'Classified as Capex under CFI', 'Reduces EBITDA directly'],
      'Delaying supplier payments preserves cash inside the business, boosting CFO.',
      'Beginner',
    ],
    [
      'Which statement accurately distinguishes Free Cash Flow to Firm (FCFF) from Free Cash Flow to Equity (FCFE)?',
      'FCFF is cash available to ALL capital providers (debt + equity) before debt service; FCFE is cash available solely to equity holders after net borrowing & interest',
      ['FCFE is always larger than CFO', 'FCFF subtracts common dividends', 'FCFE ignores capital expenditures'],
      'FCFF = EBIT(1−t) + Dep − Capex − ΔNWC; FCFE = CFO − Capex + Net Borrowing.',
      'Intermediate',
    ],
    [
      'A company shifts from Written Down Value (WDV) depreciation to Straight Line Method (SLM) depreciation mid-year without any operational change. What is the immediate accounting effect?',
      'Lower depreciation expense → higher optical EBIT & PAT, while Cash Flow from Operations (before tax) remains unchanged',
      ['Immediate surge in cash balance equal to reduced depreciation', 'Revenue rises by 20%', 'Long-term debt declines automatically'],
      'Depreciation is a non-cash accounting charge; switching to SLM inflates reported earnings optically without creating real pre-tax cash.',
      'Advanced',
    ],
    [
      'What does a NEGATIVE Cash Conversion Cycle (e.g., −18 days in an FMCG or e-commerce firm) signify?',
      'The company collects cash from customers before it has to pay its suppliers, using supplier credit to self-fund growth',
      ['The company is technically insolvent', 'Inventory is obsolete and unsellable', 'Receivables take 200 days to collect'],
      'Negative CCC means strong bargaining power and capital-light negative working capital (seen in top FMCG & grocery retail leaders).',
      'Intermediate',
    ],
    [
      'Why is Deferred Tax Liability (DTL) created on a company’s balance sheet?',
      'When tax depreciation exceeds book depreciation (higher taxable deductions today, higher tax payable in future years)',
      ['When the company refuses to pay GST', 'When employees defer their salary', 'When a company issues bonus shares'],
      'Timing differences between accounting profit and Income Tax Act profit create DTL (future tax payable) or DTA (future tax shield).',
      'Advanced',
    ],
    [
      'In Common-Size Income Statement analysis, every line item is expressed as a percentage of:',
      'Total Revenue (Net Sales)',
      ['Total Assets', 'Shareholders’ Equity', 'Market Capitalization'],
      'Common-size P&L scales all items to Revenue (100%); Common-size Balance Sheet scales all items to Total Assets (100%).',
      'Beginner',
    ],
    [
      'If a company capitalizes routine repairs and R&D expenses as Fixed Assets instead of expensing them in P&L, what happens in Year 1?',
      'EBITDA, Net Profit, and CFO are artificially overstated while Investing Outflow (Capex) looks higher',
      ['Net Profit falls sharply in Year 1', 'Balance sheet assets shrink', 'Cash in bank increases'],
      'Aggressive capitalization inflates Year-1 profit and CFO (classic WorldCom-style accounting manipulation) while pushing outflows into CFI.',
      'Advanced',
    ],
    [
      'What does the "Debt-to-EBITDA" ratio measure in credit and equity analysis?',
      'Approximate number of years of operating cash earnings (EBITDA) required to repay total debt',
      ['Annual interest rate paid on bank loans', 'Dividend payout ratio', 'Working capital turnover'],
      'Net Debt / EBITDA is a standard leverage benchmark; >3.5–4.0x generally signals elevated leverage for non-utility corporates.',
      'Beginner',
    ],
    [
      'Which combination in a Cash Flow Statement typically characterizes a healthy, mature, cash-generative business?',
      'Strong positive CFO, moderate negative CFI (maintenance/growth capex), and negative CFF (debt repayment & dividends)',
      ['Negative CFO funded perpetually by positive CFF (fresh debt/equity)', 'Positive CFI from selling core factories to pay salaries', 'Zero CFO and zero capex for 10 years'],
      'Healthy mature businesses fund capex (CFI < 0) and return capital/repay debt (CFF < 0) from strong operating cash (CFO > 0).',
      'Intermediate',
    ],
    [
      'Why can ROE increase even when a company’s underlying operating profitability (ROA / EBIT margin) is flat?',
      'Through higher financial leverage (increased Debt/Equity multiplier) or share buybacks reducing equity base',
      ['By increasing corporate tax rates', 'By holding idle cash earning 0%', 'By issuing new equity at a discount'],
      'DuPont shows ROE = ROA × Equity Multiplier; adding debt raises ROE as long as ROA exceeds after-tax cost of debt, though financial risk rises.',
      'Intermediate',
    ],
  ];
  ch8Concepts.forEach(([prompt, correct, distractors, explanation, diff]) =>
    pushQ(8, 'Financial Statement & Ratio Analysis', diff, 'Conceptual', prompt, correct, distractors, explanation)
  );

  // =========================================================================
  // CHAPTER 9: Corporate Actions (28 generated)
  // =========================================================================
  // Rights Issue TERP Numericals (8 questions)
  const rightsCases = [
    { cum: 500, sub: 350, existing: 4, newSh: 1 },
    { cum: 240, sub: 160, existing: 3, newSh: 1 },
    { cum: 800, sub: 500, existing: 5, newSh: 1 },
    { cum: 150, sub: 100, existing: 2, newSh: 1 },
    { cum: 620, sub: 440, existing: 5, newSh: 2 },
    { cum: 900, sub: 600, existing: 4, newSh: 1 },
    { cum: 320, sub: 200, existing: 3, newSh: 1 },
    { cum: 450, sub: 300, existing: 2, newSh: 1 },
  ];
  rightsCases.forEach((r) => {
    const terp = (r.existing * r.cum + r.newSh * r.sub) / (r.existing + r.newSh);
    pushQ(
      9,
      'Rights Issue — Theoretical Ex-Rights Price (TERP)',
      'Intermediate',
      'Numerical',
      `A stock trades cum-rights at ₹${r.cum}. The company announces a ${r.newSh}:${r.existing} Rights Issue (${r.newSh} new share for every ${r.existing} held) at a subscription price of ₹${r.sub}. Calculate the Theoretical Ex-Rights Price (TERP).`,
      `₹${fmtNum(terp, 2)}`,
      [
        `₹${fmtNum((r.cum + r.sub) / 2, 2)}`,
        `₹${fmtNum(r.cum - r.sub, 2)}`,
        `₹${fmtNum(terp + 24, 2)}`,
      ],
      `TERP = [(${r.existing} × ₹${r.cum}) + (${r.newSh} × ₹${r.sub})] / (${r.existing} + ${r.newSh}) = ₹${fmtNum(terp, 2)}.`
    );
  });

  // Bonus Issue & Stock Split Adjustments (10 numerical)
  const bonusCases = [
    { price: 1200, newSh: 1, oldSh: 2, eps: 60 },
    { price: 900, newSh: 1, oldSh: 1, eps: 45 },
    { price: 1500, newSh: 2, oldSh: 3, eps: 75 },
    { price: 600, newSh: 1, oldSh: 3, eps: 32 },
    { price: 2400, newSh: 3, oldSh: 1, eps: 120 },
  ];
  bonusCases.forEach((b) => {
    const factor = (b.oldSh + b.newSh) / b.oldSh;
    const exPrice = b.price / factor;
    const adjEps = b.eps / factor;
    pushQ(
      9,
      'Bonus Issue Price Adjustment',
      'Beginner',
      'Numerical',
      `A company’s stock trades at ₹${b.price} cum-bonus and declares a ${b.newSh}:${b.oldSh} bonus issue (${b.newSh} free share for every ${b.oldSh} held). What is the theoretical ex-bonus share price?`,
      `₹${fmtNum(exPrice, 2)}`,
      [
        `₹${fmtNum(b.price * factor, 2)}`,
        `₹${fmtNum(b.price / (b.newSh + 1) + 45, 2)}`,
        `₹${fmtNum(b.price, 2)}`,
      ],
      `Total shares rise by factor (${b.oldSh}+${b.newSh})/${b.oldSh} = ${fmtNum(factor, 3)}x. Theoretical ex-bonus price = ₹${b.price} / ${fmtNum(factor, 3)} = ₹${fmtNum(exPrice, 2)}.`
    );
    pushQ(
      9,
      'Bonus Issue Adjusted EPS',
      'Intermediate',
      'Numerical',
      `If pre-bonus EPS is ₹${b.eps} and a company executes a ${b.newSh}:${b.oldSh} bonus issue, what is the bonus-adjusted EPS (assuming unchanged net profit)?`,
      `₹${fmtNum(adjEps, 2)}`,
      [
        `₹${fmtNum(b.eps, 2)}`,
        `₹${fmtNum(b.eps * factor, 2)}`,
        `₹${fmtNum(adjEps + 11, 2)}`,
      ],
      `Bonus increases share count without adding cash or profit, so EPS adjusts proportionally: ₹${b.eps} / ${fmtNum(factor, 3)} = ₹${fmtNum(adjEps, 2)}.`
    );
  });

  // Corporate Actions Conceptual & Delisting / Buyback / Split (10 questions)
  const ch9Concepts: [string, string, string[], string, NismDifficulty, NismQuestionType][] = [
    [
      'What is the accounting difference between a Bonus Issue and a Stock Split on the company’s Balance Sheet?',
      'Bonus capitalizes Reserves & Surplus into Paid-up Share Capital (Face Value stays same); Stock Split reduces Face Value per share with zero change in Reserves',
      ['Stock Split increases Reserves & Surplus; Bonus reduces Paid-up Capital', 'Both actions inject fresh cash into the company', 'Bonus reduces Face Value from ₹10 to ₹1'],
      'Neither changes total Net Worth, but Bonus shifts Reserves → Share Capital (FV intact), whereas Split divides FV and multiplies share count.',
      'Intermediate',
      'Conceptual',
    ],
    [
      'If a stock’s Record Date for a dividend is Friday, May 16 (under T+1 settlement), on which date does the stock trade EX-DIVIDEND?',
      'Friday, May 16 (same as Record Date under T+1, so buyers on or after May 16 settle on T+1 and miss the dividend)',
      ['Monday, May 19', 'Ten trading days before May 16', '30 days after May 16'],
      'Under India’s T+1 settlement cycle, Ex-Date coincides with Record Date (buying on Ex-Date settles on T+1, after the record cut-off).',
      'Intermediate',
      'Regulatory',
    ],
    [
      'When is a Share Buyback funded out of idle cash EPS-ACCRETIVE?',
      'When the company’s Earnings Yield (E/P = 1 / P/E) exceeds the after-tax interest yield foregone on the cash used',
      ['Whenever the stock trades at P/E > 100x', 'Only when the buyback is funded at 25% interest debt', 'Buybacks are never EPS-accretive'],
      'If after-tax return on idle cash is 5% and the stock trades at 12x P/E (8.33% earnings yield), retiring shares boosts EPS.',
      'Advanced',
      'Conceptual',
    ],
    [
      'Under SEBI Delisting Regulations, what minimum post-offer promoter shareholding threshold is generally required for a Voluntary Delisting to succeed?',
      'At least 90% of total issued equity shares (excluding depository receipts)',
      ['At least 51% of total equity shares', 'Exactly 75% of public float', '100% unanimous shareholder consent'],
      'For voluntary delisting, promoter holding post-offer must reach at least 90% of total issued shares.',
      'Intermediate',
      'Regulatory',
    ],
    [
      'What happens to existing shareholders of a parent company during a pure "Demerger / Spin-off" of a wholly owned subsidiary?',
      'Existing parent shareholders receive shares of the newly listed demerged entity proportionately without paying extra cash',
      ['Parent shareholders lose all ownership in the spun-off unit', 'The parent must pay 50% cash penalty to SEBI', 'All existing shares are cancelled'],
      'Demergers unlock value by giving existing shareholders direct proportional equity in the separated business.',
      'Beginner',
      'Conceptual',
    ],
    [
      'What is the key difference between a "Reverse Stock Split (Share Consolidation)" and a regular Stock Split?',
      'Share consolidation combines multiple low-priced shares into fewer higher-priced shares (increasing Face Value), whereas a stock split multiplies shares (reducing Face Value)',
      ['Consolidation distributes free bonus shares', 'Consolidation reduces Face Value to ₹0.10', 'Consolidation doubles total Market Capitalization'],
      'For example, consolidating 10 shares of ₹1 FV into 1 share of ₹10 FV reduces share count 10x and lifts per-share price ~10x.',
      'Beginner',
      'Conceptual',
    ],
    [
      'In a Stock-for-Stock Merger, if Acquirer offers 0.60 of its shares (trading at ₹500) for every 1 share of Target (trading at ₹250), what is the implied offer price per Target share?',
      '₹300 (a 20% premium over ₹250)',
      ['₹250 (zero premium)', '₹500 (100% premium)', '₹150 (40% discount)'],
      'Implied Offer Value = Swap Ratio × Acquirer Price = 0.60 × ₹500 = ₹300, representing a ₹50 (20%) premium over ₹250.',
      'Intermediate',
      'Numerical',
    ],
    [
      'Under Indian buyback norms (Companies Act Sec 68), what is the maximum buyback size allowed via Board Approval vs Special Shareholder Resolution?',
      'Up to 10% of paid-up equity + free reserves via Board Approval; up to 25% via Special Resolution (with post-buyback Debt/Equity <= 2:1)',
      ['Up to 50% via Board Approval and 90% via Special Resolution', 'Maximum 2% per decade', 'Unlimited buybacks using 100% debt'],
      'Section 68 caps Board-approved buybacks at 10% and shareholder-approved buybacks at 25% of paid-up capital + free reserves, maintaining post-buyback D/E <= 2:1.',
      'Advanced',
      'Regulatory',
    ],
    [
      'Why do companies announce a Rights Issue instead of a Qualified Institutional Placement (QIP) when they want to protect existing shareholders from ownership dilution?',
      'Rights issues offer new shares pro-rata to existing shareholders first (with an option to renounce Rights Entitlements on the exchange)',
      ['Rights issues require zero SEBI filings', 'QIPs are only allowed for loss-making firms', 'Rights issues never alter share count'],
      'Pre-emptive rights let existing shareholders maintain their proportional stake or monetize their Rights Entitlement (RE).',
      'Intermediate',
      'Conceptual',
    ],
    [
      'What is an "Interim Dividend" vs a "Final Dividend"?',
      'Interim dividend is declared by the Board during the fiscal year between two AGMs; Final dividend is recommended by the Board and approved by shareholders at the AGM',
      ['Interim dividend is paid only to preference shareholders', 'Final dividend does not require shareholder approval', 'Interim dividend is paid in bonus shares only'],
      'Board can declare interim dividends anytime during the year; final dividends require AGM shareholder approval.',
      'Beginner',
      'Regulatory',
    ],
  ];
  ch9Concepts.forEach(([prompt, correct, distractors, explanation, diff, qtype]) =>
    pushQ(9, 'Corporate Actions & Restructuring', diff, qtype, prompt, correct, distractors, explanation)
  );

  // =========================================================================
  // CHAPTER 10: Valuation Principles (54 generated - 12% weight!)
  // =========================================================================
  // Gordon Growth DDM (10 numerical)
  const ddmCases = [
    { d0: 10, g: 6, ke: 11, nextGiven: false },
    { d0: 15, g: 5, ke: 12.5, nextGiven: false },
    { d0: 12, g: 7, ke: 13, nextGiven: true },
    { d0: 20, g: 6, ke: 14, nextGiven: true },
    { d0: 8, g: 8, ke: 12, nextGiven: false },
    { d0: 25, g: 4, ke: 10, nextGiven: false },
    { d0: 18, g: 5, ke: 11, nextGiven: true },
    { d0: 14, g: 6, ke: 13, nextGiven: false },
    { d0: 30, g: 5, ke: 15, nextGiven: true },
    { d0: 9, g: 7, ke: 12, nextGiven: false },
  ];
  ddmCases.forEach((d) => {
    const d1 = d.nextGiven ? d.d0 : d.d0 * (1 + d.g / 100);
    const p0 = d1 / ((d.ke - d.g) / 100);
    const wrongNoGrow = d.d0 / ((d.ke - d.g) / 100);
    pushQ(
      10,
      'Gordon Growth Dividend Discount Model (DDM)',
      d.nextGiven ? 'Beginner' : 'Intermediate',
      'Numerical',
      `A mature dividend-paying stock ${d.nextGiven ? `is expected to pay a dividend next year (D1) of ₹${d.d0}` : `just paid a dividend (D0) of ₹${d.d0}`}. Dividends are projected to grow perpetually at ${d.g}% p.a., and Cost of Equity (Ke) is ${d.ke}%. Compute intrinsic value (P0) using Gordon Growth DDM.`,
      `₹${fmtNum(p0, 2)}`,
      [
        `₹${fmtNum(d.nextGiven ? (d.d0 * (1 + d.g / 100)) / ((d.ke - d.g) / 100) : wrongNoGrow, 2)}`,
        `₹${fmtNum(d1 / (d.ke / 100), 2)}`,
        `₹${fmtNum(p0 * 1.18, 2)}`,
      ],
      `${d.nextGiven ? `D1 = ₹${d.d0}` : `D1 = D0 × (1+g) = ₹${d.d0} × ${1 + d.g / 100} = ₹${fmtNum(d1, 2)}`}. P0 = D1 / (Ke − g) = ${fmtNum(d1, 2)} / (${d.ke}% − ${d.g}%) = ₹${fmtNum(p0, 2)}.`
    );
  });

  // CAPM & WACC (14 numerical)
  const capmCases = [
    { rf: 7.0, beta: 1.2, rm: 12.0, kd: 9.0, tax: 25, wE: 0.7 },
    { rf: 6.8, beta: 0.85, rm: 12.8, kd: 8.4, tax: 25, wE: 0.8 },
    { rf: 7.2, beta: 1.4, rm: 13.2, kd: 10.0, tax: 30, wE: 0.6 },
    { rf: 6.5, beta: 1.1, rm: 11.5, kd: 8.0, tax: 25, wE: 0.75 },
    { rf: 7.0, beta: 1.5, rm: 12.0, kd: 9.6, tax: 25, wE: 0.5 },
    { rf: 6.0, beta: 0.9, rm: 12.0, kd: 8.5, tax: 20, wE: 0.65 },
    { rf: 7.5, beta: 1.25, rm: 13.5, kd: 10.4, tax: 25, wE: 0.7 },
  ];
  capmCases.forEach((c) => {
    const ke = c.rf + c.beta * (c.rm - c.rf);
    const kdAfterTax = c.kd * (1 - c.tax / 100);
    const wacc = c.wE * ke + (1 - c.wE) * kdAfterTax;
    pushQ(
      10,
      'CAPM Cost of Equity (Ke)',
      'Beginner',
      'Numerical',
      `Given Risk-Free Rate (Rf) = ${c.rf}%, Expected Market Return (Rm) = ${c.rm}%, and Stock Beta (β) = ${c.beta}, calculate Cost of Equity (Ke) under CAPM.`,
      `${fmtNum(ke, 2)}%`,
      [
        `${fmtNum(c.rf + c.beta * c.rm, 2)}%`,
        `${fmtNum(c.rm * c.beta, 2)}%`,
        `${fmtNum(ke - 1.5, 2)}%`,
      ],
      `Ke = Rf + β × (Rm − Rf) = ${c.rf}% + ${c.beta} × (${c.rm}% − ${c.rf}%) = ${fmtNum(ke, 2)}%.`
    );
    pushQ(
      10,
      'Weighted Average Cost of Capital (WACC)',
      'Intermediate',
      'Numerical',
      `A company’s capital structure is ${Math.round(c.wE * 100)}% Equity (Ke = ${fmtNum(ke, 2)}%) and ${Math.round((1 - c.wE) * 100)}% Debt (Pre-tax Kd = ${c.kd}%, Tax Rate = ${c.tax}%). Compute its WACC.`,
      `${fmtNum(wacc, 2)}%`,
      [
        `${fmtNum(c.wE * ke + (1 - c.wE) * c.kd, 2)}%`,
        `${fmtNum((ke + kdAfterTax) / 2, 2)}%`,
        `${fmtNum(wacc + 1.35, 2)}%`,
      ],
      `After-tax Kd = ${c.kd}% × (1 − ${c.tax / 100}) = ${fmtNum(kdAfterTax, 2)}%. WACC = ${c.wE}×${fmtNum(ke, 2)}% + ${fmtNum(1 - c.wE, 2)}×${fmtNum(kdAfterTax, 2)}% = ${fmtNum(wacc, 2)}%.`
    );
  });

  // FCFF & Terminal Value (12 numerical)
  const fcffCases = [
    { ebit: 600, tax: 25, dep: 120, capex: 200, dwc: 50, wacc: 11, g: 5 },
    { ebit: 1000, tax: 25, dep: 180, capex: 280, dwc: 70, wacc: 12, g: 5 },
    { ebit: 480, tax: 30, dep: 90, capex: 140, dwc: 36, wacc: 10.5, g: 4.5 },
    { ebit: 800, tax: 25, dep: 150, capex: 210, dwc: 40, wacc: 11.5, g: 5.5 },
    { ebit: 1200, tax: 25, dep: 220, capex: 340, dwc: 80, wacc: 12, g: 6 },
    { ebit: 500, tax: 20, dep: 100, capex: 160, dwc: 40, wacc: 10, g: 4 },
  ];
  fcffCases.forEach((f) => {
    const fcff = f.ebit * (1 - f.tax / 100) + f.dep - f.capex - f.dwc;
    const tv = (fcff * (1 + f.g / 100)) / ((f.wacc - f.g) / 100);
    pushQ(
      10,
      'Free Cash Flow to Firm (FCFF)',
      'Intermediate',
      'Numerical',
      `Compute FCFF (₹ crore) from: EBIT = ₹${f.ebit}, Tax Rate = ${f.tax}%, Depreciation = ₹${f.dep}, Capex = ₹${f.capex}, Increase in Net Working Capital (ΔNWC) = ₹${f.dwc}.`,
      `₹${fmtNum(fcff, 0)} crore`,
      [
        `₹${fmtNum(fcff + f.dwc * 2, 0)} crore`,
        `₹${fmtNum(f.ebit + f.dep - f.capex - f.dwc, 0)} crore`,
        `₹${fmtNum(fcff - f.dep, 0)} crore`,
      ],
      `FCFF = EBIT(1−t) + Dep − Capex − ΔNWC = ${f.ebit}(${1 - f.tax / 100}) + ${f.dep} − ${f.capex} − ${f.dwc} = ₹${fmtNum(fcff, 0)} crore.`
    );
    pushQ(
      10,
      'DCF Terminal Value (Perpetuity Growth)',
      'Advanced',
      'Numerical',
      `At the end of Year 5, a firm generates FCFF5 = ₹${fmtNum(fcff, 0)} crore. Assuming perpetual terminal growth g = ${f.g}% and WACC = ${f.wacc}%, compute the Terminal Value at Year 5.`,
      `₹${fmtNum(tv, 0)} crore`,
      [
        `₹${fmtNum(fcff / ((f.wacc - f.g) / 100), 0)} crore`,
        `₹${fmtNum((fcff * (1 + f.g / 100)) / (f.wacc / 100), 0)} crore`,
        `₹${fmtNum(tv * 0.78, 0)} crore`,
      ],
      `Terminal Value = FCFF5 × (1 + g) / (WACC − g) = ${fmtNum(fcff, 0)} × ${1 + f.g / 100} / (${f.wacc}% − ${f.g}%) = ₹${fmtNum(tv, 0)} crore.`
    );
  });

  // Relative Valuation: PEG, EV/EBITDA, Justified P/E (10 numerical)
  const relCases = [
    { price: 480, eps: 24, epsGrowth: 16, ebitda: 500, peerMult: 11, netDebt: 1000, shares: 50 },
    { price: 750, eps: 30, epsGrowth: 25, ebitda: 800, peerMult: 10, netDebt: 1500, shares: 100 },
    { price: 360, eps: 18, epsGrowth: 12, ebitda: 400, peerMult: 12, netDebt: 800, shares: 40 },
    { price: 960, eps: 40, epsGrowth: 20, ebitda: 650, peerMult: 14, netDebt: 1100, shares: 80 },
    { price: 270, eps: 15, epsGrowth: 18, ebitda: 350, peerMult: 9, netDebt: 450, shares: 30 },
  ];
  relCases.forEach((r) => {
    const pe = r.price / r.eps;
    const peg = pe / r.epsGrowth;
    pushQ(
      10,
      'PEG Ratio Valuation',
      'Beginner',
      'Numerical',
      `A stock trades at ₹${r.price} with Forward EPS of ₹${r.eps} and expected 3-year EPS CAGR of ${r.epsGrowth}%. Calculate its PEG Ratio.`,
      `${fmtNum(peg, 2)}`,
      [
        `${fmtNum(pe, 2)}`,
        `${fmtNum(r.epsGrowth / pe, 2)}`,
        `${fmtNum(peg + 0.55, 2)}`,
      ],
      `P/E = ₹${r.price}/₹${r.eps} = ${fmtNum(pe, 1)}x. PEG = P/E ÷ EPS Growth(%) = ${fmtNum(pe, 1)} / ${r.epsGrowth} = ${fmtNum(peg, 2)}.`
    );

    const impliedEv = r.ebitda * r.peerMult;
    const impliedEq = impliedEv - r.netDebt;
    const targetPrice = impliedEq / r.shares;
    pushQ(
      10,
      'EV/EBITDA Target Price Derivation',
      'Advanced',
      'Numerical',
      `A company has Forward EBITDA of ₹${r.ebitda} crore, Net Debt of ₹${r.netDebt} crore, and ${r.shares} crore shares. Applying a peer median EV/EBITDA multiple of ${r.peerMult}x, what is the implied fair equity value per share?`,
      `₹${fmtNum(targetPrice, 2)}`,
      [
        `₹${fmtNum(impliedEv / r.shares, 2)}`,
        `₹${fmtNum((impliedEv + r.netDebt) / r.shares, 2)}`,
        `₹${fmtNum(targetPrice * 0.82, 2)}`,
      ],
      `Implied EV = ₹${r.ebitda} × ${r.peerMult} = ₹${impliedEv} cr. Equity Value = EV − Net Debt = ₹${impliedEq} cr. Fair Price = ₹${impliedEq} / ${r.shares} = ₹${fmtNum(targetPrice, 2)}.`
    );
  });

  // Valuation Sector-Multiple Matching & Conceptual (8 questions)
  const ch10Concepts: [string, string, string[], string, NismDifficulty][] = [
    [
      'Which valuation multiple is the primary industry standard for valuing Banks and NBFCs?',
      'Price-to-Book Value (P/BV) and Price-to-Adjusted Book Value (P/ABV)',
      ['EV / EBITDA', 'EV / Sales', 'Price / Inventory'],
      'For banks, debt (deposits) is raw material rather than financing, making EV/EBITDA meaningless; P/BV anchored to ROE vs Ke is standard.',
      'Beginner',
    ],
    [
      'Why is EV/EBITDA preferred over P/E when comparing two steel or telecom companies with very different debt levels and depreciation policies?',
      'EV/EBITDA is capital-structure neutral and strips out differences in depreciation methods and tax regimes',
      ['EBITDA includes interest and dividends', 'EV excludes debt from valuation', 'P/E cannot be computed for profitable companies'],
      'Comparing EV (firm value) to EBITDA (pre-interest, pre-tax, pre-depreciation profit) removes leverage and D&A distortions.',
      'Intermediate',
    ],
    [
      'For valuing a diversified conglomerate operating distinct Cement, Telecom, Retail, and Refining subsidiaries, which methodology is most appropriate?',
      'Sum-of-the-Parts (SOTP) Valuation',
      ['Single Gordon Dividend Discount Model', 'Pure Price-to-Sales multiple across the group', 'Liquidation scrap value only'],
      'SOTP values each business vertical with its sector-appropriate multiple/DCF, sums them, deducts net debt, and optionally applies a holding-company discount.',
      'Intermediate',
    ],
    [
      'When is Price-to-Sales (P/S) or EV/Sales most useful?',
      'For early-stage high-growth companies or cyclical firms currently posting temporarily depressed/negative net earnings',
      ['For mature utility companies with stable 8% dividend yields', 'For valuing Government Treasury Bills', 'When revenues are zero'],
      'Sales remain positive and less volatile than net profit during early scaling or cyclical troughs.',
      'Beginner',
    ],
    [
      'In a DCF valuation, what must ALWAYS hold mathematically for the Perpetuity Growth Terminal Value formula TV = FCF(1+g)/(WACC−g) to be valid?',
      'WACC must strictly exceed terminal growth rate (WACC > g), and g should not exceed long-term nominal GDP growth',
      ['g must exceed WACC', 'WACC must equal zero', 'g must be at least 25% forever'],
      'If g >= WACC, the denominator becomes zero or negative; no single firm can outgrow the macro economy forever.',
      'Beginner',
    ],
    [
      'Which valuation metric is specific to Life Insurance companies?',
      'Price to Embedded Value (P/EV)',
      ['EV / Tonne', 'EV / Bed', 'Price / Gross Refining Margin'],
      'Embedded Value (EV = Adjusted Net Worth + Present Value of In-Force business) is the core valuation anchor for life insurers.',
      'Intermediate',
    ],
    [
      'According to the Justified P/B relationship (P/B = (ROE − g) / (Ke − g)), when should a company fundamentally trade ABOVE 1.0x Book Value?',
      'When its sustainable Return on Equity (ROE) exceeds its Cost of Equity (Ke)',
      ['Whenever ROE is below Ke', 'Whenever Debt/Equity exceeds 5x', 'Only when dividend payout is 0%'],
      'If ROE > Ke, the firm earns positive economic spread over shareholders’ required return, justifying P/B > 1.0x.',
      'Advanced',
    ],
    [
      'Why must FCFF be discounted at WACC whereas FCFE must be discounted at Cost of Equity (Ke)?',
      'Consistency principle: FCFF belongs to all capital providers (debt+equity → WACC), while FCFE belongs strictly to equity holders (→ Ke)',
      ['WACC is always higher than Ke', 'FCFE includes bondholder coupon payments', 'SEBI prohibits discounting FCFF at WACC'],
      'Matching cash flow claimholders with their required rate of return prevents severe valuation errors.',
      'Intermediate',
    ],
  ];
  ch10Concepts.forEach(([prompt, correct, distractors, explanation, diff]) =>
    pushQ(10, 'Valuation Principles & Multiples', diff, 'Conceptual', prompt, correct, distractors, explanation)
  );

  // =========================================================================
  // CHAPTER 11: Fundamental Analysis of Commodities (26 generated)
  // =========================================================================
  // Basis, Contango/Backwardation & Optimal Hedge Ratio + Lot Sizing (14 numerical)
  const hedgeCases = [
    { rho: 0.9, sigS: 16, sigF: 20, expQty: 50000, lotSize: 2500, item: 'Copper' },
    { rho: 0.85, sigS: 20, sigF: 25, expQty: 100000, lotSize: 5000, item: 'Aluminium' },
    { rho: 0.8, sigS: 15, sigF: 20, expQty: 60000, lotSize: 1000, item: 'Zinc' },
    { rho: 0.92, sigS: 25, sigF: 25, expQty: 25000, lotSize: 1000, item: 'Gold (grams)' },
    { rho: 0.75, sigS: 24, sigF: 30, expQty: 40000, lotSize: 100, item: 'Crude Oil (bbls)' },
  ];
  hedgeCases.forEach((h) => {
    const hStar = h.rho * (h.sigS / h.sigF);
    const lots = Math.round((hStar * h.expQty) / h.lotSize);
    pushQ(
      11,
      'Minimum-Variance Optimal Hedge Ratio (h*)',
      'Intermediate',
      'Numerical',
      `For hedging ${h.item}, correlation (ρ) between spot and futures price changes is ${h.rho}, spot volatility (σS) is ${h.sigS}%, and futures volatility (σF) is ${h.sigF}%. Calculate the Optimal Hedge Ratio (h*).`,
      `${fmtNum(hStar, 2)}`,
      [
        `${fmtNum(h.rho * (h.sigF / h.sigS), 2)}`,
        `${fmtNum(h.rho, 2)}`,
        `${fmtNum(h.sigS / h.sigF, 2)}`,
      ],
      `Optimal Hedge Ratio h* = ρ × (σS / σF) = ${h.rho} × (${h.sigS} / ${h.sigF}) = ${fmtNum(hStar, 2)}.`
    );
    pushQ(
      11,
      'Commodity Futures Lot Sizing',
      'Advanced',
      'Numerical',
      `A corporate hedger has a physical exposure of ${h.expQty.toLocaleString('en-IN')} units of ${h.item}. With Optimal Hedge Ratio h* = ${fmtNum(hStar, 2)} and MCX contract lot size = ${h.lotSize.toLocaleString('en-IN')} units, how many futures contracts are needed?`,
      `${lots} contracts`,
      [
        `${Math.round(h.expQty / h.lotSize)} contracts`,
        `${Math.max(1, Math.round(lots * 0.5))} contracts`,
        `${Math.round(lots * 1.4)} contracts`,
      ],
      `Optimal Contracts N* = h* × (Exposure / Lot Size) = ${fmtNum(hStar, 2)} × (${h.expQty} / ${h.lotSize}) ≈ ${lots} contracts.`
    );
  });

  // Basis & Futures Pricing (4 numerical)
  const basisCases = [
    { spot: 780, futures: 802, item: 'Copper (₹/kg)' },
    { spot: 6450, futures: 6310, item: 'Crude Oil (₹/bbl)' },
    { spot: 72500, futures: 73400, item: 'Gold (₹/10g)' },
    { spot: 245, futures: 232, item: 'Natural Gas (₹/mmBtu)' },
  ];
  basisCases.forEach((b) => {
    const basis = b.spot - b.futures;
    const structure = b.futures > b.spot ? 'Contango' : 'Backwardation';
    pushQ(
      11,
      'Commodity Basis & Curve Structure',
      'Beginner',
      'Numerical',
      `If ${b.item} Spot Price is ₹${b.spot.toLocaleString('en-IN')} and 3-Month Futures Price is ₹${b.futures.toLocaleString('en-IN')}, what is the Basis (Spot − Futures) and market structure?`,
      `₹${basis} (${structure})`,
      [
        `₹${-basis} (${structure === 'Contango' ? 'Backwardation' : 'Contango'})`,
        `₹${basis} (${structure === 'Contango' ? 'Backwardation' : 'Contango'})`,
        `₹0 (Flat Parity)`,
      ],
      `Basis = Spot − Futures = ₹${b.spot} − ₹${b.futures} = ₹${basis}. Since Futures ${b.futures > b.spot ? '>' : '<'} Spot, the curve is in ${structure}.`
    );
  });

  // Commodity Concepts (12 questions)
  const ch11Concepts: [string, string, string[], string, NismDifficulty][] = [
    [
      'In commodity futures pricing (F = S × e^((r + u − y)T)), what does "Convenience Yield (y)" represent?',
      'The non-monetary benefit of holding physical inventory on hand during supply shortages or tight stocks',
      ['The brokerage commission charged by MCX', 'The import customs duty on gold', 'The annual dividend paid by a commodity'],
      'High convenience yield during physical shortages pushes Spot above Futures, creating Backwardation.',
      'Intermediate',
    ],
    [
      'When is a commodity market most likely to trade in BACKWARDATION (Spot > Futures)?',
      'During acute physical supply shortages when immediate availability commands a high convenience yield',
      ['When warehouses are overflowing with excess inventory', 'When storage costs are 50% per year with zero demand', 'Only for zero-coupon bonds'],
      'Backwardation arises when Convenience Yield exceeds Risk-Free Rate + Storage Cost (y > r + u).',
      'Intermediate',
    ],
    [
      'What type of hedge should a jeweler who needs to BUY physical gold in 3 months execute on MCX today to lock in purchase cost?',
      'Long Hedge (Buy Gold Futures)',
      ['Short Hedge (Sell Gold Futures)', 'Sell Naked Call Options', 'Buy USD Put Options only'],
      'An upcoming physical buyer faces upside price risk and protects via a Long Futures Hedge; a producer/miner uses a Short Hedge.',
      'Beginner',
    ],
    [
      'Which macro factor historically exhibits an INVERSE correlation with international USD Gold prices?',
      'US Real Interest Rates (TIPS yields) and US Dollar Index (DXY)',
      ['Global geopolitical crisis risk', 'Central bank gold reserve buying', 'Global CPI inflation spikes'],
      'Gold pays no interest; rising US real yields increase the opportunity cost of holding gold, pressuring USD gold prices.',
      'Intermediate',
    ],
    [
      'Why does the "Stock-to-Use Ratio" matter critically in Agricultural & Energy commodity fundamentals?',
      'It measures ending inventory as a percentage of annual consumption; low ratios signal tight supply and high upside price sensitivity',
      ['It calculates the dividend payout of farming cooperatives', 'It determines equity free-float market cap', 'It sets SEBI margin requirements'],
      'A falling Stock-to-Use ratio leaves minimal buffer against weather shocks or OPEC supply cuts, driving sharp price rallies.',
      'Intermediate',
    ],
    [
      'Which group of industrial metals is most sensitive to China’s real-estate, infrastructure, and EV manufacturing PMI data?',
      'Base Metals (Copper, Aluminium, Zinc, Nickel)',
      ['Only agricultural spices', 'Domestic Indian pulses', 'Treasury Bills'],
      'China accounts for ~50%+ of global refined base metal consumption, making Chinese PMI and stimulus key price drivers.',
      'Beginner',
    ],
    [
      'In India, why can MCX domestic Gold prices rise even when international COMEX USD gold prices remain flat?',
      'Depreciation of the Indian Rupee (INR) against USD or an increase in Indian Gold import customs duty',
      ['Appreciation of the Indian Rupee against USD', 'Higher domestic monsoon rainfall', 'Lower domestic CPI'],
      'Landed INR Gold Price ≈ (COMEX $/oz × USD/INR) + Customs Duty + GST, so INR weakness lifts MCX gold.',
      'Intermediate',
    ],
    [
      'Which organization’s production quota decisions directly influence global Brent and WTI Crude Oil supply?',
      'OPEC+ (Organization of the Petroleum Exporting Countries & Allies)',
      ['Basel Committee on Banking Supervision', 'World Intellectual Property Organization', 'SEBI'],
      'OPEC+ coordinates crude output cuts or increases to balance global oil inventories and prices.',
      'Beginner',
    ],
    [
      'What is "Basis Risk" in commodity hedging?',
      'The risk that the Spot price and Futures price do not move identically (Basis changes unexpectedly before hedge close-out)',
      ['The risk that the stock exchange shuts permanently', 'The risk of forgetting to pay income tax', 'The risk of interest rates staying constant'],
      'Basis risk arises from grade mismatch, delivery location difference, or maturity mismatch between physical exposure and futures contract.',
      'Intermediate',
    ],
    [
      'For an Indian copper smelter/miner who will SELL 100 MT of copper in 2 months, which futures position hedges against falling copper prices?',
      'Short Hedge (Sell Copper Futures)',
      ['Long Hedge (Buy Copper Futures)', 'Buy Call Options on Nifty', 'Hold unhedged physical inventory'],
      'Producers/sellers face price-decline risk and lock in selling realizations via a Short Hedge.',
      'Beginner',
    ],
    [
      'How do "Hard Commodities" differ from "Soft Commodities"?',
      'Hard commodities are mined/extracted (crude oil, gold, copper); Soft commodities are grown/agricultural (cotton, coffee, wheat, sugar)',
      ['Hard commodities trade only in cash; soft only in options', 'Hard commodities cannot be stored', 'Soft commodities are regulated by RBI'],
      'Energy and metals are hard commodities; crops and livestock are soft commodities sensitive to monsoon/weather cycles.',
      'Beginner',
    ],
    [
      'In an Energy Crack Spread (3-2-1 crack spread), what economic relationship is a refiner hedging?',
      'The margin between buying Crude Oil input and selling refined Petrol (Gasoline) & Diesel (Heating Oil) outputs',
      ['The spread between Gold and Silver', 'The spread between 10Y and 2Y G-Secs', 'The spread between Cotton and Sugar'],
      'The 3-2-1 crack spread approximates refining 3 barrels of crude into 2 barrels of gasoline and 1 barrel of distillate.',
      'Advanced',
    ],
  ];
  ch11Concepts.forEach(([prompt, correct, distractors, explanation, diff]) =>
    pushQ(11, 'Commodity Fundamentals & Hedging', diff, 'Conceptual', prompt, correct, distractors, explanation)
  );

  // =========================================================================
  // CHAPTER 12: Fundamentals of Risk and Return (38 generated)
  // =========================================================================
  // HPR & CAGR (12 numerical)
  const retCases = [
    { p0: 200, p1: 245, div: 5, yrs: 2 },
    { p0: 500, p1: 680, div: 20, yrs: 3 },
    { p0: 100, p1: 144, div: 0, yrs: 2 },
    { p0: 250, p1: 325, div: 10, yrs: 3 },
    { p0: 400, p1: 520, div: 12, yrs: 4 },
    { p0: 1000, p1: 1331, div: 0, yrs: 3 },
  ];
  retCases.forEach((r) => {
    const hpr = ((r.p1 - r.p0 + r.div) / r.p0) * 100;
    const totalMult = (r.p1 + r.div) / r.p0;
    const cagr = (Math.pow(totalMult, 1 / r.yrs) - 1) * 100;
    pushQ(
      12,
      'Holding Period Return (HPR)',
      'Beginner',
      'Numerical',
      `An investor buys a share at ₹${r.p0}, receives ₹${r.div} in dividends, and sells it at ₹${r.p1}. What is the total Holding Period Return (HPR)?`,
      `${fmtNum(hpr, 2)}%`,
      [
        `${fmtNum(((r.p1 - r.p0) / r.p1) * 100, 2)}%`,
        `${fmtNum(hpr / r.yrs, 2)}%`,
        `${fmtNum(hpr + 6.5, 2)}%`,
      ],
      `HPR = [(P1 − P0 + Div) / P0] × 100 = [(${r.p1} − ${r.p0} + ${r.div}) / ${r.p0}] × 100 = ${fmtNum(hpr, 2)}%.`
    );
    pushQ(
      12,
      'Compound Annual Growth Rate (CAGR)',
      'Intermediate',
      'Numerical',
      `An investment grows from ₹${r.p0} to a total terminal value of ₹${r.p1 + r.div} over ${r.yrs} years. Calculate its annualized CAGR.`,
      `${fmtNum(cagr, 2)}%`,
      [
        `${fmtNum(hpr / r.yrs, 2)}%`,
        `${fmtNum(hpr, 2)}%`,
        `${fmtNum(cagr + 2.4, 2)}%`,
      ],
      `CAGR = [(Ending / Beginning)^(1/n) − 1] = [(${r.p1 + r.div}/${r.p0})^(1/${r.yrs}) − 1] = ${fmtNum(cagr, 2)}%.`
    );
  });

  // Sharpe, Treynor, Jensen's Alpha (15 numerical)
  const portCases = [
    { rp: 16, rf: 6, rm: 12, sd: 12.5, beta: 1.2 },
    { rp: 18, rf: 7, rm: 13, sd: 15.0, beta: 1.1 },
    { rp: 14, rf: 6, rm: 11, sd: 10.0, beta: 0.8 },
    { rp: 20, rf: 6.5, rm: 12.5, sd: 18.0, beta: 1.5 },
    { rp: 13.5, rf: 6.5, rm: 12.5, sd: 14.0, beta: 1.0 },
  ];
  portCases.forEach((p) => {
    const sharpe = (p.rp - p.rf) / p.sd;
    const treynor = (p.rp - p.rf) / p.beta;
    const alpha = p.rp - (p.rf + p.beta * (p.rm - p.rf));
    pushQ(
      12,
      'Sharpe Ratio',
      'Intermediate',
      'Numerical',
      `A mutual fund earned ${p.rp}% return with a standard deviation of ${p.sd}%. If the risk-free rate is ${p.rf}%, compute its Sharpe Ratio.`,
      `${fmtNum(sharpe, 2)}`,
      [
        `${fmtNum(p.rp / p.sd, 2)}`,
        `${fmtNum(treynor, 2)}`,
        `${fmtNum(sharpe + 0.45, 2)}`,
      ],
      `Sharpe Ratio = (Rp − Rf) / σp = (${p.rp}% − ${p.rf}%) / ${p.sd}% = ${fmtNum(sharpe, 2)}.`
    );
    pushQ(
      12,
      'Treynor Ratio',
      'Intermediate',
      'Numerical',
      `A diversified equity portfolio delivered ${p.rp}% return with Beta = ${p.beta}, while Risk-Free Rate = ${p.rf}%. Calculate its Treynor Ratio (in %).`,
      `${fmtNum(treynor, 2)}%`,
      [
        `${fmtNum(p.rp / p.beta, 2)}%`,
        `${fmtNum(sharpe, 2)}%`,
        `${fmtNum(treynor - 2.1, 2)}%`,
      ],
      `Treynor Ratio = (Rp − Rf) / β = (${p.rp}% − ${p.rf}%) / ${p.beta} = ${fmtNum(treynor, 2)}%.`
    );
    pushQ(
      12,
      "Jensen's Alpha",
      'Advanced',
      'Numerical',
      `A portfolio earned ${p.rp}% with Beta = ${p.beta}. Given Market Return (Rm) = ${p.rm}% and Risk-Free Rate (Rf) = ${p.rf}%, calculate Jensen's Alpha.`,
      `${alpha >= 0 ? '+' : ''}${fmtNum(alpha, 2)}%`,
      [
        `${fmtNum(p.rp - p.rm, 2)}%`,
        `${fmtNum(p.rp - p.rf, 2)}%`,
        `${fmtNum(alpha + 2.5, 2)}%`,
      ],
      `Expected CAPM Return = ${p.rf}% + ${p.beta}×(${p.rm}%−${p.rf}%) = ${fmtNum(p.rf + p.beta * (p.rm - p.rf), 2)}%. Alpha = ${p.rp}% − ${fmtNum(p.rf + p.beta * (p.rm - p.rf), 2)}% = ${alpha >= 0 ? '+' : ''}${fmtNum(alpha, 2)}%.`
    );
  });

  // Risk, Diversification, Behavioral Biases & Liquidity (11 conceptual/scenario)
  const ch12Concepts: [string, string, string[], string, NismDifficulty][] = [
    [
      'Which type of risk CANNOT be eliminated by diversifying across 50 Indian equities?',
      'Systematic (Market) Risk — driven by RBI rates, macro recession, war, or sovereign shock',
      ['Company-specific factory strike risk', 'CEO resignation risk', 'Single-product recall risk'],
      'Diversification eliminates unsystematic (idiosyncratic) risk, leaving systematic market risk measured by Beta.',
      'Beginner',
    ],
    [
      'An investor refuses to sell a losing stock bought at ₹500 (now ₹280) because "I will sell only when it returns to my ₹500 purchase price." Which behavioral bias is this?',
      'Anchoring Bias & Loss Aversion (Disposition Effect)',
      ['Recency Euphoria', 'Zero-Beta Rationality', 'Arbitrage Pricing'],
      'Fixating on an irrelevant historical purchase price (anchoring) and avoiding realizing losses (loss aversion) leads to holding losers too long.',
      'Beginner',
    ],
    [
      'An analyst only reads bullish brokerage notes and dismisses negative auditor comments that contradict their BUY thesis. Which bias is exhibited?',
      'Confirmation Bias',
      ['Gambler’s Fallacy', 'Hindsight Neutrality', 'Mean-Variance Optimization'],
      'Confirmation bias causes analysts to seek validating evidence while ignoring disconfirming red flags.',
      'Beginner',
    ],
    [
      'When evaluating a portfolio that holds only 3 concentrated stocks (not well-diversified), which risk-adjusted metric is MORE appropriate than Treynor Ratio?',
      'Sharpe Ratio (uses total risk σ, capturing unsystematic risk)',
      ['Treynor Ratio (uses Beta only)', 'Price-to-Sales Ratio', 'Current Ratio'],
      'Treynor assumes unsystematic risk is diversified away (uses Beta); Sharpe penalizes total volatility (σ), making it right for concentrated portfolios.',
      'Intermediate',
    ],
    [
      'What does a 1-day 95% Value at Risk (VaR) of ₹5 lakh mean for a trading desk?',
      'There is a 95% statistical confidence that daily loss will NOT exceed ₹5 lakh (and a 5% probability loss could exceed ₹5 lakh)',
      ['The maximum possible loss under any crisis is strictly capped at ₹5 lakh', 'The portfolio is guaranteed to gain ₹5 lakh 95% of days', 'The desk earns ₹5 lakh daily'],
      'VaR defines a threshold at a given confidence level (95% → 5% tail significance), NOT an absolute worst-case cap.',
      'Intermediate',
    ],
    [
      'What is "Reinvestment Risk" in fixed-income investing?',
      'The risk that periodic coupons or maturing bond proceeds must be reinvested at LOWER prevailing interest rates',
      ['The risk that the issuer defaults on principal', 'The risk that bond prices rise when rates fall', 'The risk of paying capital gains tax'],
      'Falling interest rates lift existing bond prices (price risk works in favor) but lower the rate at which coupons can be reinvested.',
      'Intermediate',
    ],
    [
      'If two assets have a correlation coefficient (ρ) of −1.0, what happens when they are combined in a portfolio?',
      'Maximum diversification benefit: theoretically possible to construct a zero-variance portfolio',
      ['Zero diversification benefit', 'Portfolio volatility doubles', 'Both assets move identically in lockstep'],
      'Lower correlation reduces portfolio variance; ρ = −1.0 offers perfect negative co-movement.',
      'Intermediate',
    ],
    [
      'What is the "Stock Turnover Ratio" used to assess equity market liquidity?',
      'Total Shares Traded during a period divided by Average Shares Outstanding (or Traded Value / Market Cap)',
      ['Cost of Goods Sold divided by Inventory', 'Total Revenue divided by Fixed Assets', 'Dividends divided by Net Profit'],
      'Higher stock turnover ratio and tighter bid-ask spreads indicate deeper secondary-market liquidity and lower impact cost.',
      'Beginner',
    ],
    [
      'What does "Impact Cost" measure when executing a large institutional buy order on NSE?',
      'The percentage price slippage above the ideal midpoint price caused by the order’s own size relative to order-book depth',
      ['Statutory STT rate only', 'Annual demat AMC fee', 'Corporate income tax surcharge'],
      'Liquid large-cap stocks have minimal impact cost (<0.05%), whereas illiquid micro-caps suffer steep execution slippage.',
      'Intermediate',
    ],
    [
      'Which bias leads investors to extrapolate the last 6 months of spectacular small-cap returns indefinitely into the future?',
      'Recency Bias',
      ['Status Quo Bias', 'Endowment Under-reaction', 'Risk-Free Arbitrage'],
      'Recency bias overweights recent events/performance over long-term base rates and mean reversion.',
      'Beginner',
    ],
    [
      'If a stock has a Beta of 0.65, how is it expected to react theoretically if NIFTY 50 drops by 10%?',
      'Decline by approximately 6.5% (defensive / lower systematic volatility than the market)',
      ['Decline by 16.5%', 'Rise by 6.5%', 'Stay completely unchanged at 0%'],
      'Beta measures sensitivity to market moves: ΔStock ≈ β × ΔMarket = 0.65 × (−10%) = −6.5%.',
      'Beginner',
    ],
  ];
  ch12Concepts.forEach(([prompt, correct, distractors, explanation, diff]) =>
    pushQ(12, 'Risk, Return & Behavioral Finance', diff, 'Conceptual', prompt, correct, distractors, explanation)
  );

  // =========================================================================
  // CHAPTER 13: Qualities of a Good Research Report (24 generated)
  // =========================================================================
  const ch13Scenarios: [string, string, string[], string, NismDifficulty, NismQuestionType][] = [
    [
      'In a structured equity research report, which section strictly belongs under "FACT-BASED" content rather than "VIEW-BASED" content?',
      'Historical 5-year audited P&L, Balance Sheet, Shareholding Pattern, and Peer Ratio Comparison',
      ['12-month Target Price and BUY/SELL recommendation', '3-year projected EBITDA margin expansion thesis', 'Analyst commentary on management charisma'],
      'Facts are verifiable historical/public records; forecasts, target prices, and ratings are analyst views that must be clearly separated.',
      'Beginner',
      'Conceptual',
    ],
    [
      'What is the golden rule of clear institutional research writing regarding the Executive Summary / First Page?',
      'State the investment rating, CMP, Target Price, upside/downside %, core thesis, and key risks upfront on Page 1',
      ['Hide the recommendation on Page 40 to build suspense', 'Include only macroeconomic quotes without numbers', 'Omit the valuation methodology entirely'],
      'Busy institutional PMs and investors expect the actionable conclusion, valuation snapshot, and thesis drivers immediately on Page 1.',
      'Beginner',
      'Conceptual',
    ],
    [
      'Which of the following is a mandatory "Risk / Bear-Case" discipline in a high-quality research report?',
      'Explicitly detailing key downside risks that could invalidate the thesis (e.g., raw material spikes, regulatory shifts, execution delays)',
      ['Claiming the stock has zero downside risk', 'Listing only upside catalysts so clients buy faster', 'Copying boilerplate risk text from an unrelated sector'],
      'Balanced, objective research quantifies what could go wrong and identifies early warning triggers to watch.',
      'Beginner',
      'Conceptual',
    ],
    [
      'Under SEBI (Research Analysts) Regulations, what must appear on every research report rating system?',
      'Clear definition of each rating term (e.g., Buy >15% upside, Hold −5% to +15%, Sell <−5%) and the investment time horizon',
      ['Guaranteed minimum annualized return percentage', 'SEBI official emblem endorsing the target price', 'Promoter signature approving the report'],
      'SEBI requires consistent, transparent definitions of rating benchmarks and time horizons so investors understand what "Buy" or "Accumulate" means.',
      'Intermediate',
      'Regulatory',
    ],
    [
      'When an analyst uses third-party data or industry charts inside a research report, what is mandatory?',
      'Citing the exact source and date of data, and verifying reliability rather than presenting unverified numbers as fact',
      ['Removing source names to make the report look proprietary', 'Fabricating missing years using smooth curves', 'Using anonymous forum screenshots'],
      'Source attribution maintains audit trail integrity and intellectual honesty.',
      'Beginner',
      'Conceptual',
    ],
    [
      'How should an analyst handle "Sensitivity Analysis" inside a DCF-based research report?',
      'Present a two-way sensitivity table showing how Fair Value changes across WACC (±50 bps) and Terminal Growth (±50 bps) assumptions',
      ['Show only a single point estimate implying 100% precision', 'Hide the WACC number from readers', 'Use a random P/E multiple instead of DCF'],
      'Sensitivity tables communicate valuation range honestly and show which assumptions drive fair value most.',
      'Intermediate',
      'Conceptual',
    ],
    [
      'Which communication pitfall weakens a research report’s credibility the most?',
      'Using hyperbolic, promotional superlatives ("Multibagger guaranteed!", "Risk-free 5x jackpot!") instead of sober, evidence-backed analysis',
      ['Using clean summary financial tables', 'Including a 1-year stock price chart', 'Disclosing analyst conflict-of-interest statements'],
      'Both institutional ethics and SEBI Advertisement Code strictly prohibit sensational, exaggerated, or return-guaranteeing language.',
      'Beginner',
      'Regulatory',
    ],
    [
      'What is the purpose of a "Result Update / Earnings Review" report compared to an "Initiating Coverage" report?',
      'Initiating Coverage is a comprehensive 25–40 page deep dive into industry, business, governance & valuation; Result Update is a concise 2–6 page note updating quarterly variance vs estimates',
      ['Result Updates never change earnings estimates', 'Initiating Coverage reports omit balance sheets', 'Result Updates are issued only when a company files for bankruptcy'],
      'Initiating coverage establishes the full framework; quarterly updates track execution against thesis and revise target prices if needed.',
      'Beginner',
      'Conceptual',
    ],
    [
      'Which checklist question tests "Internal Consistency" of a research report before publication?',
      'Do the text narrative, financial model tables, ratio summary, and valuation multiples all tie back to identical revenue/PAT/share-count figures?',
      ['Is the cover page font colorful enough?', 'Does the report avoid mentioning debt?', 'Is the target price strictly above current market price?'],
      'Mismatched numbers between Page 1 summary tables and Page 12 P&L projections immediately destroy institutional trust.',
      'Intermediate',
      'Conceptual',
    ],
    [
      'When a research analyst uses AI tools (LLMs/analytics) to assist in drafting or summarizing filings for a report, what is mandated under updated SEBI RA norms?',
      'Explicit disclosure of the extent of AI tool usage, while the RA retains full legal responsibility for accuracy, confidentiality, and compliance',
      ['AI usage is totally exempt from disclosure', 'The AI vendor assumes SEBI regulatory liability', 'Analysts may paste unpublished client PII into public chatbots'],
      'SEBI mandates explicit disclosure of AI tools used in research services, and the Research Analyst remains 100% accountable for output accuracy.',
      'Advanced',
      'Regulatory',
    ],
    [
      'What must be included in the "Price Chart" section of a SEBI-compliant research report?',
      'Daily closing price chart of the subject security for the past 3 years (or since listing, if shorter) — and 1-year chart for recommendations',
      ['Only a 5-day intraday chart', 'A hand-drawn projected future price path', 'No price history is allowed'],
      'SEBI RA Regulations require including the historical daily closing price graph of the security covered so investors see context.',
      'Intermediate',
      'Regulatory',
    ],
    [
      'Which peer comparison practice represents GOOD analytical rigor in a research report?',
      'Selecting peers with comparable business mix, scale, and accounting standards, and adjusting for one-off exceptional items',
      ['Comparing a regional small-cap bank against an international SaaS firm', 'Cherry-picking only expensive peers to justify a high target price', 'Comparing trailing P/E of one firm to FY28E P/E of peers'],
      'Apples-to-apples peer benchmarking (same forecast year, clean adjusted earnings, true business comparability) prevents biased relative valuation.',
      'Intermediate',
      'Conceptual',
    ],
    [
      'Why does the NISM workbook recommend keeping paragraphs concise with bulleted drivers, clear charts, and labeled tables?',
      'Readers scan reports for decision-critical insight; visual hierarchy and clean data presentation maximize comprehension speed',
      ['Long text blocks are banned by the Companies Act', 'Tables eliminate the need for disclosures', 'Charts replace financial statements completely'],
      'Effective communication combines analytical depth with crisp readability.',
      'Beginner',
      'Conceptual',
    ],
    [
      'Which item MUST be verified in the "Shareholding & Liquidity Snapshot" of a research report?',
      'Market Cap, Free Float, Promoter Holding & Pledge %, 52-week High/Low, and Average Daily Traded Value (ADTV)',
      ['CEO’s personal home address', 'Number of company parking spaces', 'Only the IPO listing price from 1995'],
      'Liquidity (ADTV) and ownership/pledge structure tell institutional investors whether the idea is actually investable.',
      'Beginner',
      'Conceptual',
    ],
    [
      'If an analyst downgrades a stock from BUY to SELL due to deteriorating cash flows, how should the report frame the change?',
      'Transparently explain what changed vs prior assumptions, quantify the revised earnings/valuation impact, and update target price objectively',
      ['Quietly stop covering the stock without issuing a note', 'Keep the BUY rating to preserve management access', 'Blame market manipulation without financial evidence'],
      'Intellectual honesty and transparent thesis updates build long-term credibility and satisfy SEBI fiduciary standards.',
      'Intermediate',
      'Scenario',
    ],
    [
      'Which regulatory standard warning text is mandatory in SEBI Research Analyst communications and reports?',
      '"Investment in securities market are subject to market risks. Read all the related documents carefully before investing." plus registration-no-guarantee disclaimer',
      ['"SEBI guarantees the accuracy of this target price."', '"Past returns guarantee future profits."', '"Zero risk capital-protected equity call."'],
      'SEBI mandates standard market-risk warnings and clarifies that SEBI registration & NISM certification do not guarantee performance or returns.',
      'Intermediate',
      'Regulatory',
    ],
    [
      'In a Thematic / Sector Research Report (e.g., "India Data Center Boom 2025–2030"), what is the primary analytical goal?',
      'Identify structural multi-year industry drivers, value-chain bottlenecks, regulatory catalysts, and relative winners/losers across the sector',
      ['Report only yesterday’s closing price of one stock', 'Publish corporate press releases verbatim', 'Predict tomorrow’s 5-minute Nifty candle'],
      'Thematic reports frame big-picture structural trends and map how value accrues across sub-segments and listed companies.',
      'Beginner',
      'Conceptual',
    ],
    [
      'What should an analyst do if a company’s management asks to preview the analyst’s draft research report before publication?',
      'May share ONLY factual sections for factual verification (never the rating, target price, or summary recommendation)',
      ['Send the full report with target price and let management edit the rating', 'Promise a BUY rating in exchange for an exclusive factory tour', 'Share the draft with select hedge funds first'],
      'Per SEBI RA norms & global standards, factual accuracy checks with issuers are permitted ONLY without revealing ratings, target prices, or valuation conclusions.',
      'Advanced',
      'Regulatory',
    ],
    [
      'Why is presenting "DuPont ROE Decomposition" in a company report superior to printing ROE alone?',
      'It immediately shows readers whether high ROE is driven by strong margins, superior asset efficiency, or risky debt leverage',
      ['It hides net debt from investors', 'It inflates ROE by 2x', 'It replaces the need for a Cash Flow Statement'],
      'Decomposing ROE reveals earnings quality and balance-sheet risk at a glance.',
      'Intermediate',
      'Conceptual',
    ],
    [
      'Which item is a mandatory disclosure at the end of a SEBI-registered Research Analyst’s report?',
      'Whether the RA/associates hold >=1% financial interest, received IB/merchant banking compensation in the past 12 months, or served as officer/director of the subject company',
      ['The RA’s personal bank account balance', 'Names of all paying retail subscribers', 'Exact brokerage commission earned from every client'],
      'Regulation 19 mandates granular disclosures of ownership (>=1%), material conflicts, past 12-month IB/brokerage compensation, and officer/director ties.',
      'Intermediate',
      'Regulatory',
    ],
    [
      'What does "Consensus vs Estimate" comparison add to an institutional earnings report?',
      'Highlights exactly where the analyst’s forecast is differentiated (above or below Street consensus) — which is what actually moves stock prices',
      ['Forces the analyst to copy the consensus average', 'Eliminates the need for building a financial model', 'Guarantees the stock will beat consensus'],
      'Markets price in consensus expectations; non-consensus insights backed by primary research generate alpha.',
      'Intermediate',
      'Conceptual',
    ],
    [
      'When preparing a Fixed Income / Credit Research Report, which additional items are critical beyond equity metrics?',
      'Debt maturity ladder, covenant headroom, collateral coverage, liquidity backup lines, and credit rating agency outlook',
      ['Only P/E ratio and PEG ratio', 'Candlestick RSI divergence only', 'Promoter social media engagement'],
      'Credit reports focus on refinancing walls, DSCR, liquidity runway, and recovery value under stress.',
      'Intermediate',
      'Conceptual',
    ],
    [
      'Before publishing a Flash Note on a major acquisition announced by a covered company, what is the first quantitative check?',
      'EV/EBITDA & P/E acquisition multiple paid, funding mix (cash vs debt vs equity), and Year-1/Year-2 EPS accretion/dilution & ROCE impact',
      ['Counting words in the press release', 'Checking only the 15-minute stock chart', 'Ignoring debt assumed from the target'],
      'Acquisition valuation multiple, financing mix, and accretion/ROIC math determine whether M&A creates or destroys value.',
      'Advanced',
      'Scenario',
    ],
    [
      'What is the purpose of maintaining a "Model Audit Log / Version History" in a research team?',
      'Ensures compliance with SEBI’s 5-year record-keeping rule and lets analysts trace why earnings/valuation estimates changed over time',
      ['To delete old incorrect BUY calls', 'To hide valuation formulas from compliance officers', 'To avoid computing WACC'],
      'SEBI Reg 25 requires preserving research reports, rationales, and underlying records for 5 years.',
      'Intermediate',
      'Regulatory',
    ],
  ];
  ch13Scenarios.forEach(([prompt, correct, distractors, explanation, diff, qtype]) =>
    pushQ(13, 'Qualities of a Good Research Report', diff, qtype, prompt, correct, distractors, explanation)
  );

  // =========================================================================
  // CHAPTER 14: Legal and Regulatory Environment (52 generated - 10% weight!)
  // =========================================================================
  const ch14Rules: [string, string, string[], string, NismDifficulty, NismQuestionType][] = [
    [
      'Under SEBI (Research Analysts) Regulations, 2014 (Reg 16), what is the trading restriction window for an independent RA or research entity around publishing a research report?',
      'Cannot deal/trade in the subject security 30 days BEFORE and 5 days AFTER publication of the research report',
      ['7 days before and 7 days after publication', '15 days before and 15 days after publication', 'Zero trading restriction if disclosed in footnote'],
      'Regulation 16(2) bars RAs/research entities from dealing in subject securities 30 days prior to and 5 days following report publication.',
      'Beginner',
      'Regulatory',
    ],
    [
      'Under SEBI (RA) Regulations (Reg 16(3)), can a research analyst trade CONTRARY to their own published recommendation?',
      'No — cannot trade contrary to their recommendation for 30 days from publication (except with prior Compliance Officer approval in financial hardship)',
      ['Yes — anytime after 24 hours', 'Yes — if executed through a family member’s account', 'No — banned permanently for 10 years'],
      'Reg 16(3) prohibits trading contrary to one’s own recommendation unless unforeseen financial hardship is approved in writing by the Compliance Officer.',
      'Intermediate',
      'Regulatory',
    ],
    [
      'Under Regulation 16(4), how long is an analyst prohibited from participating in or purchasing pre-IPO shares of a company operating in the sector they cover?',
      'Not allowed to purchase/receive securities of an issuer before its IPO if the issuer is principally engaged in the same business/industry the analyst covers',
      ['Allowed freely up to ₹50 lakh', 'Allowed if purchased 2 days before DRHP', 'Allowed without disclosure to the employer'],
      'Reg 16(4) prevents pre-IPO windfall conflicts by barring analysts from buying pre-IPO shares of companies in their covered sector.',
      'Intermediate',
      'Regulatory',
    ],
    [
      'Under Regulation 15, what is the quiet period restricting a Research Entity from publishing a research report on an issuer for which it acted as IPO Manager / Co-Manager?',
      '40 days immediately following the day on which securities are priced (IPO), and 10 days for FPO/secondary offerings',
      ['5 days for IPO and 2 days for FPO', '90 days for IPO and 60 days for FPO', 'Zero quiet period in India'],
      'SEBI mandates a 40-day post-IPO quiet period and a 10-day post-FPO quiet period for research entities acting as issue managers/co-managers.',
      'Advanced',
      'Regulatory',
    ],
    [
      'Under Regulation 17 (Compensation of Research Analysts), who CANNOT determine or review the compensation of a sell-side research analyst?',
      'Investment Banking, Merchant Banking, or Brokerage Services departments',
      ['The Board of Directors or independent Research Head', 'Human Resources following compliance policy', 'The Compliance Committee'],
      'Reg 17 isolates RA compensation from IB/merchant banking/brokerage revenues to protect research objectivity.',
      'Intermediate',
      'Regulatory',
    ],
    [
      'Under Regulation 19, what exact equity ownership threshold in a subject company MUST be disclosed in a research report or public appearance?',
      'Actual/beneficial ownership of 1% or more of the securities of the subject company (at the end of the month preceding publication/appearance)',
      ['5% or more only', '10% or more only', '25% or more only'],
      'Reg 19 requires disclosing >=1% ownership held by the RA, research entity, or their associates/relatives.',
      'Beginner',
      'Regulatory',
    ],
    [
      'Under Regulation 25, for how many years must a SEBI-registered Research Analyst preserve physical or electronic copies of research reports, recommendations, rationales, and public appearance records?',
      'Minimum 5 years',
      ['Minimum 1 year', 'Minimum 2 years', 'Minimum 15 years'],
      'Reg 25 mandates preserving all research records, rationales, and fee/client logs for at least 5 years.',
      'Beginner',
      'Regulatory',
    ],
    [
      'Under Regulation 25(3), what annual compliance requirement applies to every SEBI-registered Research Analyst?',
      'Conduct an annual compliance audit within 6 months of the end of each financial year from a member of ICAI, ICSI, or ICMAI',
      ['File a daily audit with RBI', 'Submit an audit once every 5 years only', 'Annual audit applies only to banks'],
      'RAs must undergo an annual compliance audit within 6 months of FY close by a CA/CS/CMA and submit the report to RAASB/SEBI.',
      'Intermediate',
      'Regulatory',
    ],
    [
      'Which body has been designated by SEBI as the Research Analyst Administration and Supervisory Body (RAASB) for supervising RAs in India?',
      'BSE Limited',
      ['RBI', 'NSDL', 'IRDAI'],
      'SEBI recognized BSE Limited as RAASB (and IAASB) to oversee registration processing, supervision, advertisement approvals, and compliance.',
      'Intermediate',
      'Regulatory',
    ],
    [
      'Under the updated SEBI RA framework (2024–2025 amendments), what replaced the old Net Worth requirement for Research Analysts?',
      'Security Deposit marked as lien in favor of RAASB, scaled by number of clients (starting from ₹1 lakh for up to 150 clients up to ₹10 lakh for >1,000 clients)',
      ['Mandatory ₹100 crore paid-up capital for individual RAs', 'Zero financial or deposit requirement forever', 'Pledging personal residential property to NSE'],
      'SEBI replaced the legacy ₹1L/₹25L net-worth rule with a client-slab-based refundable Security Deposit lien-marked to RAASB (₹1L / ₹2L / ₹5L / ₹10L).',
      'Advanced',
      'Regulatory',
    ],
    [
      'Under updated SEBI RA Regulations, what is the maximum fee an RA can charge an individual/HUF client (non-accredited) per annum per family?',
      'Up to ₹1,51,000 per annum per family of client (subject to periodic Cost Inflation Index revision)',
      ['Unlimited performance-linked profit sharing of 50%', 'Maximum ₹5,000 per annum', 'Minimum ₹10,00,000 per annum'],
      'SEBI capped RA fees for individual/HUF clients at ₹1,51,000 per annum per family (with advance fee collection capped at 1 quarter unless agreed per rules) and prohibited profit-sharing fees.',
      'Advanced',
      'Regulatory',
    ],
    [
      'Under the Centralized Fee Collection Mechanism (CeFCoM) introduced by SEBI for IAs and RAs, what is its primary objective?',
      'Providing investors a verified, transparent channel to pay fees strictly to SEBI-registered RAs/IAs and avoid unregistered finfluencers/fraudsters',
      ['Collecting GST for the Ministry of Finance', 'Providing margin funding for F&O trades', 'Automatically investing client money into NIFTY ETFs'],
      'CeFCoM (operationalized via BSE) creates a closed-loop verified fee payment system distinguishing genuine registered entities from unregistered operators.',
      'Intermediate',
      'Regulatory',
    ],
    [
      'Which regulatory portal handles online securities-market investor grievance redressal with auto-routing and 21-calendar-day resolution timelines?',
      'SCORES 2.0 (SEBI Complaints Redress System)',
      ['MCA21', 'GSTN', 'UMANG Rail'],
      'SCORES 2.0 provides automated complaint routing to MIIs/RAASB/entities with a 21-calendar-day resolution SLA and two-level review.',
      'Beginner',
      'Regulatory',
    ],
    [
      'If an investor remains dissatisfied after SCORES 2.0 resolution with a SEBI intermediary, which online conciliation and arbitration portal can they invoke?',
      'SMARTODR (Securities Market Approach for Resolution Through ODR)',
      ['Lokpal Portal', 'RBI Ombudsman exclusively', 'Supreme Court direct filing only'],
      'SMARTODR provides time-bound online conciliation and arbitration for securities market disputes.',
      'Intermediate',
      'Regulatory',
    ],
    [
      'Under the SEBI Advertisement Code for Research Analysts, which of the following is STRICTLY PROHIBITED in any ad, tweet, or brochure?',
      'Using SEBI logo, claiming "assured/guaranteed returns", using superlatives like "Best/No.1 RA", or displaying unverified past performance screenshots',
      ['Mentioning SEBI registration number and standard market risk disclaimer', 'Listing the RA’s office address and compliance officer email', 'Explaining educational financial concepts objectively'],
      'SEBI’s Advertisement Code forbids SEBI logo usage, superlatives, return guarantees, and unapproved/cherry-picked profit screenshots; ads require prior RAASB approval.',
      'Beginner',
      'Regulatory',
    ],
    [
      'Under SEBI (Prohibition of Insider Trading) Regulations, 2015, what is UPSI?',
      'Unpublished Price Sensitive Information — non-public information relating to a company/securities that is likely to materially affect price upon becoming public',
      ['Unified Payment Settlement Index', 'Unlisted Promoter Shareholding Indicator', 'Underwritten Primary Securities Issue'],
      'Examples of UPSI include financial results, dividends, capital structure changes, M&A/demergers, and changes in Key Managerial Personnel.',
      'Beginner',
      'Regulatory',
    ],
    [
      'During a private 1-on-1 meeting, a CFO accidentally reveals unreleased quarterly revenue numbers (UPSI) to an equity analyst. What MUST the analyst do under PIT Regulations?',
      'Do NOT trade on the information, do NOT publish/tip clients using it, and immediately notify the Compliance Officer',
      ['Immediately issue a flash BUY note to top institutional clients', 'Buy out-of-the-money call options before results', 'Share it anonymously on Telegram'],
      'Trading or communicating UPSI (tipping) violates SEBI PIT Regulations, 2015 and carries severe monetary penalties and debarment.',
      'Intermediate',
      'Scenario',
    ],
    [
      'Under SEBI (PFUTP) Regulations, 2003, what constitutes "Front-Running"?',
      'Trading ahead of a known large impending client/institutional order (or unpublished research report) to profit from its anticipated price impact',
      ['Publishing a research report after market close', 'Placing a limit order below market price', 'Buying a NIFTY 50 index fund via SIP'],
      'Front-running exploits non-public knowledge of pending institutional orders or impending market-moving reports and is fraudulent under PFUTP.',
      'Intermediate',
      'Regulatory',
    ],
    [
      'What is "Pump and Dump" under SEBI PFUTP Regulations?',
      'Artificially inflating a micro-cap stock’s price through coordinated false hype/recommendations and then offloading pre-accumulated shares onto retail buyers',
      ['Paying regular quarterly dividends', 'Conducting a SEBI-approved IPO book build', 'Executing a corporate share buyback'],
      'Pump-and-dump is a classic fraudulent/unfair trade practice prosecuted under SEBI PFUTP Regulations.',
      'Beginner',
      'Regulatory',
    ],
    [
      'What does GSM (Graded Surveillance Measure) implemented by NSE/BSE target?',
      'Securities witnessing abnormal price rises not commensurate with financial health and fundamentals, alerting investors via escalating trading restrictions',
      ['Top 30 SENSEX blue-chip stocks with high dividends', 'Government Treasury Bills', 'Sovereign Gold Bonds'],
      'GSM flags shell/low-fundamental stocks experiencing suspicious price surges, imposing T2T settlement, 100% margins, and ASD.',
      'Intermediate',
      'Regulatory',
    ],
    [
      'How does ASM (Additional Surveillance Measure) differ from GSM?',
      'ASM monitors broader short-term and long-term market parameters (high-low price variation, client concentration, P/E, close-to-close volatility) across active stocks regardless of shell status',
      ['ASM applies only to commodities on MCX', 'ASM removes all margin requirements', 'ASM guarantees stock price stability'],
      'ASM (Short-Term & Long-Term stages) curbs excessive speculative volatility using higher margins (up to 100%) and 5% price bands.',
      'Intermediate',
      'Regulatory',
    ],
    [
      'What is the validity period of the NISM-Series-XV Research Analyst Certification Examination certificate?',
      '3 years from the date of passing (renewable via re-exam or NISM Continuing Professional Education - CPE)',
      ['1 year only', '5 years', 'Lifetime with zero renewal'],
      'NISM certification is valid for 3 years; associated persons must maintain valid certification continuously.',
      'Beginner',
      'Regulatory',
    ],
    [
      'Under SEBI (RA) Regulations, what is the role of the "Compliance Officer" in a non-individual research entity?',
      'Monitoring adherence to SEBI Act, RA Regulations, internal trading policies, conflict disclosures, and reporting non-compliance to SEBI',
      ['Generating intraday F&O trading signals', 'Negotiating IPO underwriting fees', 'Running social media marketing ads'],
      'Every non-individual RA must appoint a Compliance Officer responsible for regulatory monitoring and reporting.',
      'Beginner',
      'Regulatory',
    ],
    [
      'Under Regulation 20 (Contents of Research Report), what must a research analyst ensure about the basis of their valuation and recommendation?',
      'Have a reasonable and documented basis with reliable data, clear assumptions, and consistent rating definitions',
      ['Base ratings solely on anonymous WhatsApp forwards', 'Avoid stating any valuation assumptions', 'Always maintain BUY ratings on 90% of covered stocks'],
      'Reg 20 mandates that facts be reliable, assumptions clearly stated, and recommendations backed by documented rationale.',
      'Beginner',
      'Regulatory',
    ],
    [
      'Which category of person is EXEMPT from registering as a Research Analyst under SEBI RA Regulations, 2014?',
      'SEBI-registered Investment Advisers, Credit Rating Agencies, Asset Management Companies, and Fund Managers issuing research incidental to their primary regulated activity',
      ['Unregistered YouTube/Telegram stock tipsters charging subscription fees', 'Independent equity newsletter writers charging ₹20,000/yr', 'Overseas entities distributing India-specific stock calls directly to Indian retail clients without tie-up'],
      'Entities already regulated by SEBI (AMCs, IAs, CRAs, Portfolio Managers) have specific exemptions for incidental research, whereas commercial tipsters/newsletters require RA registration.',
      'Intermediate',
      'Regulatory',
    ],
    [
      'What is the mandatory rule when a foreign/overseas research entity wishes to publish research reports on Indian listed securities for Indian investors?',
      'Must enter into an agreement with a SEBI-registered Research Analyst or Research Entity in India',
      ['No rules apply to overseas entities', 'Only needs a US SEC email address', 'Must incorporate an Indian bank first'],
      'Under SEBI RA Regulations, foreign research entities must tie up with a SEBI-registered RA/research entity in India to distribute India research.',
      'Advanced',
      'Regulatory',
    ],
    [
      'What is a "Chinese Wall" inside an integrated financial services firm?',
      'Physical, electronic, and reporting information barriers separating Research from Investment Banking, Proprietary Trading, and Sales desks',
      ['A tariff on Chinese steel imports', 'A firewall blocking NSE price feeds', 'A prohibition on hiring foreign analysts'],
      'Chinese Walls prevent leakage of UPSI/IB mandates into Research and insulate analyst objectivity from commercial pressures.',
      'Beginner',
      'Regulatory',
    ],
    [
      'Under SEBI’s updated "Part-Time Research Analyst" category, who is eligible to register?',
      'Qualified individuals engaged in another permitted business/employment (unrelated to securities advice/conflict) serving up to a capped number of clients (75 clients)',
      ['Any corporate brokerage house with 500 employees', 'Only retired bank clerks', 'Algorithmic HFT proprietary desks'],
      'SEBI introduced Part-Time RA registration for eligible professionals (e.g., professors, CAs) subject to client cap (75) and full compliance.',
      'Advanced',
      'Regulatory',
    ],
    [
      'What is the SEBI "Proxy Adviser" framework covered under RA Regulations?',
      'Entities advising institutional/public shareholders on how to vote on corporate resolutions (AGM/EGM/postal ballots), required to disclose voting policy & conflict management',
      ['Brokers executing proxy orders without client consent', 'Company secretaries drafting annual reports', 'Depositories issuing voting cards'],
      'Proxy Advisers are regulated under Chapter IIIA of SEBI RA Regulations and must share reports with the company and clients simultaneously.',
      'Intermediate',
      'Regulatory',
    ],
    [
      'Under the Insolvency and Bankruptcy Code (IBC), 2016, which adjudicating authority handles corporate insolvency resolution proceedings for companies?',
      'NCLT (National Company Law Tribunal)',
      ['SEBI SAT', 'Debt Recovery Tribunal (DRT) for corporates', 'Consumer Forum'],
      'NCLT adjudicates corporate insolvency under IBC (DRT handles individuals/partnerships), with appeals going to NCLAT.',
      'Intermediate',
      'Regulatory',
    ],
    [
      'In the IBC 2016 "Waterfall Mechanism" (Section 53) during corporate liquidation, who gets paid FIRST vs LAST?',
      'Insolvency Resolution Process costs & Workmen’s dues/Secured Creditors rank highest; Equity Shareholders rank LAST',
      ['Equity shareholders get paid first; secured banks last', 'Unsecured trade creditors outrank secured lenders', 'Promoters are guaranteed 50% recovery before banks'],
      'Equity is the residual claim and stands at the very bottom of the Section 53 liquidation waterfall.',
      'Intermediate',
      'Regulatory',
    ],
    [
      'Under SEBI’s Investor Charter for Research Analysts, what monthly disclosure must every registered RA publish on its website by the 7th of each month?',
      'Data on investor complaints received, resolved, pending, and average resolution time (in the prescribed Annexure B format)',
      ['List of top 10 multibagger stock picks for free', 'Names and PAN numbers of all clients', 'Monthly personal income tax paid'],
      'Every RA must display the Investor Charter and update monthly complaint status tables transparently by the 7th of the succeeding month.',
      'Intermediate',
      'Regulatory',
    ],
    [
      'When making a "Public Appearance" on TV, podcasts, or webinars to discuss a specific listed stock, what MUST a Research Analyst disclose?',
      'Registration status, financial interest/ownership (>=1%), and any material conflict of interest or compensation from the subject company',
      ['Nothing — disclosures apply only to printed PDFs', 'Only the stock’s 52-week high', 'Only if the show lasts more than 60 minutes'],
      'Regulation 19 and 21 extend conflict and ownership disclosures explicitly to public appearances (TV, media, seminars, social media).',
      'Beginner',
      'Regulatory',
    ],
    [
      'Under SEBI’s framework on Finfluencers / Unregulated Entities (2024), what are SEBI-registered intermediaries (including RAs and Brokers) strictly barred from doing?',
      'Associating with (paying, referring, or sharing brand/client data with) any unregistered person providing securities advice or performance claims',
      ['Publishing educational financial literacy content using data older than 3 months without stock tips', 'Hosting webinars on NSE website', 'Employing NISM-certified analysts'],
      'SEBI barred regulated entities from commercial association with unregistered finfluencers, permitting strictly pure investor education without recommendations/live-price claims.',
      'Advanced',
      'Regulatory',
    ],
    [
      'What does "Materiality" mean under SEBI (LODR) Regulations, 2015 for corporate event disclosures?',
      'Listed companies must promptly disclose events that could impact investment decisions (within 30 mins of board meeting, 12 hrs for internal events, 24 hrs for external events)',
      ['Companies only disclose events once a year in the Annual Report', 'Materiality applies only to companies with revenue > ₹1 lakh crore', 'Events below ₹10,000 crore need never be disclosed'],
      'SEBI LODR tightened disclosure timelines (30 mins / 12 hrs / 24 hrs) and objective materiality thresholds (2% turnover / 2% net worth / 5% avg PAT).',
      'Advanced',
      'Regulatory',
    ],
    [
      'Under Regulation 24 (General Responsibility), can a SEBI-registered Research Analyst offer "Execution Services" or manage clients’ demat portfolios directly under their RA license?',
      'No — RAs provide research/recommendations only; executing discretionary trades or operating client accounts requires separate PMS/Brokerage registration',
      ['Yes — RAs can trade client accounts using client passwords', 'Yes — if clients sign a WhatsApp consent', 'Yes — for up to ₹50 lakh per client'],
      'Asking for client login/passwords or running pooled/discretionary accounts under an RA license is a severe regulatory violation.',
      'Intermediate',
      'Regulatory',
    ],
    [
      'If a Research Analyst issues "Model Portfolios", what additional SEBI guideline applies?',
      'Must clearly disclose methodology, rebalancing frequency, benchmark comparison, risk profile, and cannot guarantee returns or charge profit-sharing fees',
      ['Model portfolios are exempt from SEBI RA rules', 'RAs may charge 20% performance carry on profits', 'Backtested paper returns can be advertised as live track record'],
      'SEBI’s 2024–2025 guidelines regulate model portfolios strictly under RA norms with transparent methodology, disclosures, and no profit-sharing.',
      'Advanced',
      'Regulatory',
    ],
    [
      'What is "Trading Window Closure" under SEBI (PIT) Regulations for designated persons of a listed company?',
      'Mandatory blackout period starting from the end of every financial quarter until 48 hours after declaration of financial results',
      ['Closing NSE trading at 2:30 PM on Fridays', 'A 2-hour pause during RBI MPC press conferences', 'Banning retail investors from buying shares before AGM'],
      'Designated persons and their immediate relatives cannot trade during the quarterly blackout window until 48 hours post-results disclosure.',
      'Intermediate',
      'Regulatory',
    ],
    [
      'Under SEBI (SAST) Substantial Acquisition of Shares and Takeovers Regulations, 2011, what shareholding acquisition triggers a mandatory Open Offer to public shareholders?',
      'Acquiring 25% or more voting rights (or creeping acquisition >5% in a FY by an existing holder between 25% and 75%)',
      ['Acquiring 5% voting rights', 'Acquiring 10% voting rights', 'Acquiring 51% voting rights only'],
      'Crossing 25% voting rights (or >5% annual creeping acquisition in the 25%–75% band) triggers a mandatory Open Offer for at least 26% additional shares.',
      'Advanced',
      'Regulatory',
    ],
    [
      'When a mandatory Open Offer is triggered under SEBI SAST Regulations, what is the minimum offer size required?',
      'At least 26% of the total voting share capital of the target company',
      ['At least 10% of voting capital', 'Exactly 50% of voting capital', 'At least 5% of free float'],
      'SEBI Takeover Code mandates a minimum Open Offer size of 26% so public shareholders have a fair exit opportunity.',
      'Intermediate',
      'Regulatory',
    ],
  ];
  ch14Rules.forEach(([prompt, correct, distractors, explanation, diff, qtype]) =>
    pushQ(14, 'SEBI RA Regulations & Capital Market Laws', diff, qtype, prompt, correct, distractors, explanation)
  );

  // =========================================================================
  // CHAPTER 15: Technical Analysis (66 generated - 15% HIGHEST EXAM WEIGHT!)
  // =========================================================================
  // OBV Cumulative Calculation (8 numerical)
  const obvCases = [
    { startObv: 100000, d1Close: 105, prevClose: 100, d1Vol: 25000, d2Close: 102, d2Vol: 15000, d3Close: 108, d3Vol: 40000 },
    { startObv: 500000, d1Close: 240, prevClose: 250, d1Vol: 60000, d2Close: 245, d2Vol: 80000, d3Close: 245, d3Vol: 30000 },
    { startObv: 250000, d1Close: 510, prevClose: 500, d1Vol: 50000, d2Close: 520, d2Vol: 70000, d3Close: 515, d3Vol: 30000 },
    { startObv: 800000, d1Close: 98, prevClose: 100, d1Vol: 100000, d2Close: 95, d2Vol: 120000, d3Close: 99, d3Vol: 90000 },
  ];
  obvCases.forEach((o) => {
    let obv = o.startObv;
    if (o.d1Close > o.prevClose) obv += o.d1Vol;
    else if (o.d1Close < o.prevClose) obv -= o.d1Vol;
    if (o.d2Close > o.d1Close) obv += o.d2Vol;
    else if (o.d2Close < o.d1Close) obv -= o.d2Vol;
    if (o.d3Close > o.d2Close) obv += o.d3Vol;
    else if (o.d3Close < o.d2Close) obv -= o.d3Vol;

    pushQ(
      15,
      'On-Balance Volume (OBV) Calculation',
      'Intermediate',
      'Numerical',
      `A stock starts with OBV = ${o.startObv.toLocaleString('en-IN')} (prior close ₹${o.prevClose}). Over the next 3 sessions: Day 1 closes at ₹${o.d1Close} (Vol ${o.d1Vol.toLocaleString('en-IN')}), Day 2 closes at ₹${o.d2Close} (Vol ${o.d2Vol.toLocaleString('en-IN')}), Day 3 closes at ₹${o.d3Close} (Vol ${o.d3Vol.toLocaleString('en-IN')}). What is the ending OBV?`,
      `${obv.toLocaleString('en-IN')}`,
      [
        `${(o.startObv + o.d1Vol + o.d2Vol + o.d3Vol).toLocaleString('en-IN')}`,
        `${(o.startObv - o.d1Vol - o.d2Vol - o.d3Vol).toLocaleString('en-IN')}`,
        `${(obv + 35000).toLocaleString('en-IN')}`,
      ],
      `OBV adds volume on higher closes, subtracts volume on lower closes, and leaves OBV unchanged on flat closes → Ending OBV = ${obv.toLocaleString('en-IN')}.`
    );
  });

  // Fibonacci Retracement Levels (10 numerical)
  const fibCases = [
    { low: 200, high: 400, level: 38.2 },
    { low: 100, high: 300, level: 50.0 },
    { low: 400, high: 900, level: 61.8 },
    { low: 1000, high: 1500, level: 38.2 },
    { low: 600, high: 1000, level: 61.8 },
    { low: 150, high: 350, level: 23.6 },
    { low: 500, high: 800, level: 50.0 },
    { low: 800, high: 1200, level: 38.2 },
    { low: 250, high: 650, level: 61.8 },
    { low: 1200, high: 2000, level: 38.2 },
  ];
  fibCases.forEach((f) => {
    const range = f.high - f.low;
    const retracementPrice = f.high - range * (f.level / 100);
    const wrongFromLow = f.low + range * (f.level / 100);
    pushQ(
      15,
      'Fibonacci Retracement Support',
      'Intermediate',
      'Numerical',
      `A stock rallies in an uptrend from a swing low of ₹${f.low} to a swing high of ₹${f.high}. Calculate the ${f.level}% Fibonacci Retracement support level during a pullback.`,
      `₹${fmtNum(retracementPrice, 2)}`,
      [
        `₹${fmtNum(wrongFromLow === retracementPrice ? f.high - range * 0.618 : wrongFromLow, 2)}`,
        `₹${fmtNum(f.high * (1 - f.level / 100), 2)}`,
        `₹${fmtNum(retracementPrice + 28, 2)}`,
      ],
      `Uptrend retracement = High − (High − Low) × ${f.level}% = ₹${f.high} − (₹${range} × ${f.level / 100}) = ₹${fmtNum(retracementPrice, 2)}.`
    );
  });

  // Measured Move Targets for Head & Shoulders / Double Top / Triangle / Flag (10 numerical)
  const targetCases = [
    { pattern: 'Head & Shoulders Top', head: 620, neck: 540, dir: 'down' as const },
    { pattern: 'Inverse Head & Shoulders', head: 310, neck: 380, dir: 'up' as const },
    { pattern: 'Double Top', head: 860, neck: 780, dir: 'down' as const },
    { pattern: 'Double Bottom', head: 420, neck: 500, dir: 'up' as const },
    { pattern: 'Ascending Triangle', head: 240, neck: 300, dir: 'up' as const },
    { pattern: 'Head & Shoulders Top', head: 1150, neck: 1000, dir: 'down' as const },
    { pattern: 'Inverse Head & Shoulders', head: 720, neck: 820, dir: 'up' as const },
    { pattern: 'Double Bottom', head: 180, neck: 230, dir: 'up' as const },
    { pattern: 'Double Top', head: 1450, neck: 1320, dir: 'down' as const },
    { pattern: 'Bullish Flag (pole from ₹400 to ₹520, breakout at ₹500)', head: 400, neck: 520, dir: 'up' as const, breakout: 500 },
  ];
  targetCases.forEach((t) => {
    const height = Math.abs(t.head - t.neck);
    const base = t.breakout ?? t.neck;
    const target = t.dir === 'up' ? base + height : base - height;
    pushQ(
      15,
      'Chart Pattern Measured Move Target',
      'Intermediate',
      'Numerical',
      t.breakout
        ? `A stock forms a ${t.pattern}. Using the classical flagpole measured-move projection, what is the minimum upside price target?`
        : `A stock completes a ${t.pattern} pattern with ${t.dir === 'down' ? 'peak/head' : 'trough/base'} at ₹${t.head} and neckline/breakout at ₹${t.neck}. What is the classical minimum measured-move target upon breakdown/breakout?`,
      `₹${target}`,
      [
        `₹${t.dir === 'up' ? base + Math.round(height * 0.5) : base - Math.round(height * 0.5)}`,
        `₹${t.dir === 'up' ? base + height * 2 : Math.max(20, base - height * 2)}`,
        `₹${t.dir === 'up' ? base - height : base + height}`,
      ],
      `Pattern Height = |₹${t.head} − ₹${t.neck}| = ₹${height}. Minimum measured target = ₹${base} ${t.dir === 'up' ? '+' : '−'} ₹${height} = ₹${target}.`
    );
  });

  // RSI Formula Numericals (6 numerical)
  const rsiCases = [
    { avgGain: 3.0, avgLoss: 1.0 },
    { avgGain: 1.5, avgLoss: 1.5 },
    { avgGain: 1.0, avgLoss: 3.0 },
    { avgGain: 4.0, avgLoss: 1.0 },
    { avgGain: 2.0, avgLoss: 3.0 },
    { avgGain: 3.5, avgLoss: 1.5 },
  ];
  rsiCases.forEach((r) => {
    const rs = r.avgGain / r.avgLoss;
    const rsi = 100 - 100 / (1 + rs);
    pushQ(
      15,
      'RSI Calculation (Wilder 14-Period)',
      'Intermediate',
      'Numerical',
      `Over 14 periods, a stock’s Average Gain is ${r.avgGain} and Average Loss is ${r.avgLoss}. Calculate the Relative Strength Index (RSI = 100 − [100 / (1 + RS)]).`,
      `${fmtNum(rsi, 2)}`,
      [
        `${fmtNum(rs * 10, 2)}`,
        `${fmtNum(100 - rsi, 2)}`,
        `${fmtNum(rsi + 11.5, 2)}`,
      ],
      `RS = Average Gain / Average Loss = ${r.avgGain} / ${r.avgLoss} = ${fmtNum(rs, 2)}. RSI = 100 − [100 / (1 + ${fmtNum(rs, 2)})] = ${fmtNum(rsi, 2)}.`
    );
  });

  // NISM Series XV Official Technical Analysis Concepts, Workbook EMA 13/21/34, RSI Regimes, ADX, MACD, Dow Theory, Candlesticks (32 questions)
  const ch15Concepts: [string, string, string[], string, NismDifficulty, NismQuestionType][] = [
    [
      'In Dow Theory, what are the THREE types of market trends?',
      'Primary Trend (1+ year tide), Secondary Reaction (weeks to months waves), and Minor Trend (days to weeks ripples)',
      ['Bullish, Flat, and Algorithmic only', 'Intraday, Weekly, and Quarterly Earnings trends', 'RSI, MACD, and Bollinger trends'],
      'Dow Theory classifies trends into Primary (major secular move), Secondary (counter-trend correction), and Minor (short-term noise).',
      'Beginner',
      'Conceptual',
    ],
    [
      'According to Dow Theory’s "Confirmation Principle", a primary bull market trend is confirmed ONLY when:',
      'Both the Industrial Average and the Transportation Average (two correlated sector averages) confirm new highs together',
      ['A single stock hits a 52-week high', 'Trading volume drops to zero', 'RSI crosses 90 on a 1-minute chart'],
      'Charles Dow argued that goods produced (Industrials) must be shipped (Transports); divergence between averages warns of trend weakness.',
      'Intermediate',
      'Conceptual',
    ],
    [
      'Under Dow Theory, what are the three phases of a Primary Bull Market?',
      'Accumulation Phase → Public Participation (Markup) Phase → Excess / Euphoria (Distribution) Phase',
      ['Panic Phase → Capitulation → Bankruptcy', 'IPO Phase → Bonus Phase → Delisting', 'Consolidation → Breakdown → Crash'],
      'Smart money accumulates in Phase 1, trend followers ride earnings in Phase 2, and retail euphoria marks Phase 3.',
      'Beginner',
      'Conceptual',
    ],
    [
      'According to the NISM Series-XV official workbook, how do the 13, 21, and 34-period Exponential Moving Averages (EMAs) stack during a strong UPTREND?',
      'Price > 13 EMA > 21 EMA > 34 EMA (all sloping upward)',
      ['34 EMA > 21 EMA > 13 EMA > Price', '13 EMA flat below 34 EMA', 'Moving averages intersect randomly every session'],
      'In the NISM workbook’s Fibonacci EMA ribbon (13/21/34), faster EMAs stack cleanly above slower EMAs during uptrends and act as dynamic support.',
      'Intermediate',
      'Conceptual',
    ],
    [
      'In the NISM Series-XV workbook’s RSI regime framework, where does RSI typically find support in a BULL market and resistance in a BEAR market?',
      'Finds support around 40–45 in Bull markets and faces resistance around 50–60 in Bear markets',
      ['Drops to 10 in every Bull market pullback', 'Stays strictly fixed at 50 forever', 'Reaches 95 in every Bear market bounce'],
      'In strong uptrends, RSI shifts upward (40–80 range, bouncing near 44–45); in bear trends it shifts downward (20–60, stalling near 50–55).',
      'Advanced',
      'Conceptual',
    ],
    [
      'What does a "Bearish RSI Divergence" indicate at the top of an extended rally?',
      'Price prints a Higher High while RSI prints a Lower High, warning of waning upward momentum and potential reversal',
      ['Price makes a Lower Low while RSI makes a Higher Low', 'Both Price and RSI make simultaneous new highs', 'Volume surges 5x on a breakout'],
      'Bearish divergence signals momentum exhaustion beneath rising prices, alerting analysts to tighten stops or prepare for reversal.',
      'Intermediate',
      'Scenario',
    ],
    [
      'What does a "Bullish RSI Divergence" indicate after a prolonged downtrend?',
      'Price makes a Lower Low while RSI makes a Higher Low, signaling weakening selling pressure and potential upward reversal',
      ['Price makes a Higher High while RSI makes a Lower High', 'ADX falls below 10', 'Price breaks below the 200-day SMA'],
      'Bullish divergence shows sellers are losing force even as price marginally undercuts prior lows.',
      'Intermediate',
      'Scenario',
    ],
    [
      'What are the standard default parameters of the MACD (Moving Average Convergence Divergence) indicator?',
      'MACD Line = 12-period EMA minus 26-period EMA; Signal Line = 9-period EMA of MACD Line',
      ['MACD Line = 50 SMA minus 200 SMA; Signal = 14 RSI', 'MACD Line = 5 EMA minus 10 EMA; Signal = 3 EMA', 'MACD Line = 100 EMA minus 200 EMA'],
      'Standard MACD uses 12, 26, and 9 EMAs; Histogram = MACD Line − Signal Line.',
      'Beginner',
      'Conceptual',
    ],
    [
      'What is a "Golden Cross" vs a "Death Cross" in moving average analysis?',
      'Golden Cross: 50-day MA crosses ABOVE 200-day MA (bullish); Death Cross: 50-day MA crosses BELOW 200-day MA (bearish)',
      ['Golden Cross: 200-day MA crosses above 50-day MA', 'Death Cross occurs only on gold futures', 'Golden Cross requires RSI below 20'],
      'The 50/200 MA crossover is a classic institutional long-term trend signal.',
      'Beginner',
      'Conceptual',
    ],
    [
      'What does the ADX (Average Directional Index) reading measure, and what does ADX > 25 signify?',
      'ADX measures TREND STRENGTH (non-directional); ADX > 25 indicates a strong trending market (direction shown by +DI vs −DI)',
      ['ADX > 25 always means a bullish uptrend', 'ADX measures corporate debt leverage', 'ADX < 15 indicates an explosive bull rally'],
      'Critical exam trap: ADX shows strength ONLY, NOT direction! High ADX with −DI > +DI means a strong DOWNTREND.',
      'Advanced',
      'Conceptual',
    ],
    [
      'If a stock shows ADX = 38, −DI = 34, and +DI = 12, what is the technical diagnosis?',
      'A strong, well-established DOWNTREND',
      ['A strong bullish uptrend', 'A sideways non-trending consolidation', 'An oversold bullish breakout'],
      'ADX > 25 confirms strong trend strength, and −DI > +DI confirms bearish downward direction.',
      'Advanced',
      'Scenario',
    ],
    [
      'How does a "Hammer" candlestick differ from a "Hanging Man" candlestick?',
      'Identical shape (small real body near top, long lower shadow ≥2× body), but Hammer forms at the bottom of a DOWNTREND (bullish) while Hanging Man forms at the top of an UPTREND (bearish warning)',
      ['Hammer has a long upper shadow; Hanging Man has no shadow', 'Hammer forms at market tops; Hanging Man at bottoms', 'Both are continuation patterns only'],
      'In candlestick analysis, prior trend context defines meaning: Hammer = bullish bottom reversal; Hanging Man = bearish top warning (needs next-candle confirmation).',
      'Intermediate',
      'Conceptual',
    ],
    [
      'Which single candlestick has a small real body near the bottom and a long upper shadow (≥2× body) appearing after a sharp UPTREND?',
      'Shooting Star (bearish reversal warning)',
      ['Hammer', 'Bullish Marubozu', 'Morning Star'],
      'A Shooting Star shows intraday buyers pushed price sharply higher but sellers rejected the rally and closed near the low.',
      'Beginner',
      'Conceptual',
    ],
    [
      'What does a "Bullish Engulfing" two-candle reversal pattern at a downtrend low look like?',
      'A small red (bearish) candle completely engulfed by the real body of the next large green (bullish) candle',
      ['Two identical Doji candles', 'A large green candle followed by a tiny red candle inside it', 'Three consecutive red Marubozu candles'],
      'Bullish Engulfing signals decisive buyer takeover; Bearish Engulfing at a top signals seller takeover.',
      'Beginner',
      'Conceptual',
    ],
    [
      'Describe the three-candle "Morning Star" bottom reversal pattern:',
      'Long bearish red candle → small-bodied Star/Doji (often gapping down) → strong bullish green candle closing well into the first candle’s body',
      ['Three long red candles in a row', 'Long green candle → small star → long red candle', 'Single candle with zero shadows'],
      'Morning Star signals a shift from selling dominance to indecision to bullish control (its mirror top pattern is Evening Star).',
      'Intermediate',
      'Conceptual',
    ],
    [
      'What does a "Doji" candlestick (Open ≈ Close) signify on a price chart?',
      'Market indecision / equilibrium between buyers and sellers, warning of potential exhaustion when seen after a strong trend',
      ['Guaranteed 20% upper circuit next day', 'Total absence of trading volume', 'Strong one-sided institutional buying'],
      'A Doji reflects tug-of-war equilibrium; at key support/resistance it often precedes a reversal.',
      'Beginner',
      'Conceptual',
    ],
    [
      'Which chart patterns are classified as REVERSAL patterns rather than Continuation patterns?',
      'Head & Shoulders, Inverse Head & Shoulders, Double Top/Bottom, and Triple Top/Bottom',
      ['Flags, Pennants, and Ascending Triangles', 'Cup & Handle continuation only', 'Bullish Rectangles'],
      'Reversal patterns signal a change in primary trend direction; Flags, Pennants, and Wedges/Triangles typically signal trend continuation.',
      'Beginner',
      'Conceptual',
    ],
    [
      'Which chart pattern has a flat horizontal resistance ceiling and rising higher lows, typically resolving with an upward breakout?',
      'Ascending Triangle',
      ['Descending Triangle', 'Head & Shoulders Top', 'Double Top'],
      'Buyers step in at progressively higher lows against fixed supply at resistance until buyers absorb supply and break out upward.',
      'Beginner',
      'Conceptual',
    ],
    [
      'What is the "Principle of Polarity" (Role Reversal) in Support and Resistance analysis?',
      'Once a significant resistance level is decisively broken upward, it tends to turn into future support (and broken support turns into future resistance)',
      ['Uptrends always last exactly 100 days', 'Volume always falls during breakouts', 'Support levels can never be broken'],
      'Trapped sellers/missed buyers remember prior inflection prices, converting former resistance into support upon retest.',
      'Beginner',
      'Conceptual',
    ],
    [
      'What volume behavior confirms a genuine bullish breakout above a multi-month resistance neckline?',
      'Sharp expansion in trading volume well above the 20-day average alongside a decisive closing price above resistance',
      ['Extremely low, drying-up volume', 'Only 100 shares traded in the final minute', 'Intraday spike that closes back well below resistance'],
      'High volume validates institutional participation behind a breakout; low-volume breakouts carry high risk of false breakouts (bull traps).',
      'Beginner',
      'Scenario',
    ],
    [
      'What are the three components of standard Bollinger Bands (20, 2)?',
      'Middle Band = 20-period SMA; Upper Band = SMA + 2 Std Dev; Lower Band = SMA − 2 Std Dev',
      ['Middle = 50 EMA; Upper = +5%; Lower = −5%', 'Middle = RSI 50; Upper = RSI 70; Lower = RSI 30', 'Middle = VWAP; Upper = 52W High; Lower = 52W Low'],
      'Bollinger Bands dynamically widen during high volatility and narrow ("Squeeze") during low volatility preceding major directional moves.',
      'Beginner',
      'Conceptual',
    ],
    [
      'What does a "Bollinger Band Squeeze" (bands contracting to multi-month narrowest width) forewarn?',
      'Volatility compression that typically precedes a sharp directional breakout (direction confirmed by subsequent band expansion & volume)',
      ['Permanent end of stock trading', 'Guaranteed downward crash', 'That the stock is fundamentally overvalued'],
      'Volatility is mean-reverting: extended calm (squeeze) builds energy for an explosive expansion move.',
      'Intermediate',
      'Conceptual',
    ],
    [
      'Which type of price GAP occurs at the start of a new trend right out of a consolidation base on heavy volume and is typically NOT filled quickly?',
      'Breakaway Gap',
      ['Common (Area) Gap', 'Exhaustion Gap', 'Dividend Ex-Date Gap'],
      'Breakaway gaps launch new trends on strong volume; Runaway/Measuring gaps appear mid-trend; Exhaustion gaps occur near trend climaxes and get filled quickly.',
      'Intermediate',
      'Conceptual',
    ],
    [
      'How does an Exponential Moving Average (EMA) differ from a Simple Moving Average (SMA)?',
      'EMA assigns exponentially greater weight to the most recent prices, reacting faster to new trend shifts than SMA',
      ['SMA reacts faster than EMA', 'EMA ignores the last 5 trading sessions', 'SMA weights recent prices 10x more heavily'],
      'EMA reduces lag compared to equal-weighted SMA, making it popular for trend-following ribbons (13/21/34 EMA).',
      'Beginner',
      'Conceptual',
    ],
    [
      'What are the three foundational assumptions (axioms) of Technical Analysis?',
      '(1) Market action discounts everything, (2) Prices move in trends, and (3) History tends to repeat itself',
      ['(1) Only dividends matter, (2) Prices follow a random walk, (3) Charts never repeat', '(1) Balance sheets predict intraday ticks, (2) Volume is irrelevant, (3) Beta equals 1'],
      'These three classic pillars underpin Dow Theory and modern technical analysis.',
      'Beginner',
      'Conceptual',
    ],
    [
      'What does a "Bullish Marubozu" candlestick (full green body with virtually no upper or lower shadows) represent?',
      'Total buyer dominance from opening bell to closing bell (Open = Low, Close = High)',
      ['Complete market indecision', 'Intense selling pressure into the close', 'Low-liquidity stale pricing'],
      'A White/Green Marubozu signals strong bullish conviction; a Black/Red Marubozu signals relentless selling pressure.',
      'Beginner',
      'Conceptual',
    ],
    [
      'In the Stochastic Oscillator (%K and %D), readings above 80 and below 20 traditionally signify:',
      'Overbought (>80) and Oversold (<20) momentum zones (most effective in range-bound markets)',
      ['Trend strength like ADX', 'P/E overvaluation only', 'Dividend yield bands'],
      'Stochastics compare closing price to the recent high-low range (default 14-period), working best in sideways ranges and divergences.',
      'Intermediate',
      'Conceptual',
    ],
    [
      'Why can standard Oscillators (RSI > 70 or Stochastic > 80) generate costly FALSE SELL signals during a powerful primary uptrend?',
      'In strong trends, oscillators can remain "overbought" for weeks while price keeps climbing rapidly ("riding the trend")',
      ['Because oscillators cannot rise above 60', 'Because RSI ignores closing prices', 'Because exchanges halt trading above RSI 70'],
      'Trend-following tools (EMAs, ADX, trailing stops) outperform mean-reverting overbought oscillators during powerful trending regimes.',
      'Advanced',
      'Scenario',
    ],
    [
      'What does a "Rising Wedge" pattern forming after an extended rally typically resolve into?',
      'Bearish breakdown (upward slope narrows as momentum weakens)',
      ['Guaranteed parabolic upward surge', 'Zero volatility for 5 years', 'Instant stock split'],
      'Rising wedges show converging higher highs and steeper higher lows indicating buying exhaustion, usually breaking downward.',
      'Intermediate',
      'Conceptual',
    ],
    [
      'What is "Relative Strength (RS) Line" (Stock Price ÷ NIFTY 50 Index) used for by institutional technical analysts?',
      'Identifying sector and stock leaders outperforming the broader benchmark index (rising RS line = outperformance)',
      ['Calculating Wilder’s 14-day RSI formula', 'Measuring corporate debt-to-equity', 'Determining RBI repo rate'],
      'Comparative Relative Strength (Stock/Index ratio) spots institutional accumulation and sector rotation leaders early.',
      'Intermediate',
      'Conceptual',
    ],
    [
      'When analyzing a Weekly Chart alongside a Daily Chart (Multi-Timeframe Analysis), what is the best practice?',
      'Use the higher timeframe (Weekly) to identify the primary trend and key levels, and the lower timeframe (Daily) to time entries and risk stops',
      ['Trade strictly opposite to the Weekly trend every time', 'Use 1-minute ticks to predict 5-year fundamentals', 'Ignore Weekly charts because only Daily candles are accurate'],
      'Aligning Daily entries in the direction of the Weekly primary trend drastically improves win rates and risk-reward.',
      'Intermediate',
      'Conceptual',
    ],
    [
      'What does a "Dark Cloud Cover" two-candle pattern at the top of an uptrend signify?',
      'Bearish reversal warning: a strong green candle followed by a red candle that gaps up at open but closes below the midpoint of the prior green body',
      ['Bullish breakout continuation', 'Neutral consolidation', 'Low-volume holiday session'],
      'Dark Cloud Cover (top) and its bullish bottom counterpart Piercing Line signal sharp intraday sentiment reversal.',
      'Intermediate',
      'Conceptual',
    ],
  ];
  ch15Concepts.forEach(([prompt, correct, distractors, explanation, diff, qtype]) =>
    pushQ(15, 'Technical Analysis & Charting', diff, qtype, prompt, correct, distractors, explanation)
  );

  return generated;
}

const GENERATED_MCQS = generateDeterministicBank();

export const NISM15_ALL_STANDALONE_MCQS: NismQuestion[] = [
  ...NISM15_CURATED_MCQS,
  ...GENERATED_MCQS,
];

export const NISM15_ALL_CASE_QUESTIONS: NismQuestion[] = NISM15_CASE_STUDIES.flatMap(
  (cs) => cs.questions
);

export const NISM15_ALL_QUESTIONS: NismQuestion[] = [
  ...NISM15_ALL_STANDALONE_MCQS,
  ...NISM15_ALL_CASE_QUESTIONS,
];

export const NISM15_TOTAL_QUESTION_COUNT = NISM15_ALL_QUESTIONS.length;

export function getChapterQuestions(chapterNumber: number): NismQuestion[] {
  return NISM15_ALL_QUESTIONS.filter((q) => q.chapterNumber === chapterNumber);
}

export function getChapterQuestionCounts(): Record<number, number> {
  const counts: Record<number, number> = {};
  for (let ch = 1; ch <= 15; ch++) {
    counts[ch] = 0;
  }
  NISM15_ALL_QUESTIONS.forEach((q) => {
    counts[q.chapterNumber] = (counts[q.chapterNumber] || 0) + 1;
  });
  return counts;
}

// Official NISM Series XV 80 Standalone MCQ distribution proportional to the 15-chapter blueprint
// Sums to exactly 80 standalone MCQs (+ 5 Case Studies x 4 Qs = 20 marks => 100 Marks total!)
const OFFICIAL_80_MCQ_BLUEPRINT: Record<number, number> = {
  1: 1,
  2: 2,
  3: 2,
  4: 4,
  5: 4,
  6: 7,
  7: 5,
  8: 9,
  9: 4,
  10: 9,
  11: 4,
  12: 6,
  13: 4,
  14: 8,
  15: 11,
};

export interface NismFullMockMeta {
  paperNumber: 1 | 2 | 3 | 4 | 5;
  title: string;
  subtitle: string;
  difficultyLabel: string;
  caseStudyIds: string[];
  focusHighlight: string;
}

export const NISM15_FULL_MOCK_META: NismFullMockMeta[] = [
  {
    paperNumber: 1,
    title: 'NISM Series-XV Full Mock Exam — Paper 1 (Official Blueprint)',
    subtitle: '80 Blueprint-Weighted MCQs + 5 Case Studies (Company A/B, 3Y Forecast, PEG, Nifty Weekly RSI/EMA, Copper Hedge)',
    difficultyLabel: 'Standard Certification Level',
    caseStudyIds: ['case-01', 'case-02', 'case-03', 'case-04', 'case-05'],
    focusHighlight: 'Directly mirrors official Nov-2025 workbook sample cases & exam blueprint',
  },
  {
    paperNumber: 2,
    title: 'NISM Series-XV Full Mock Exam — Paper 2 (Valuation & Compliance Focus)',
    subtitle: '80 Blueprint-Weighted MCQs + 5 Case Studies (SEBI RA Audit, Bond Duration, Corporate Actions TERP, Macro RBI, Porter/BCG)',
    difficultyLabel: 'Standard → Challenging',
    caseStudyIds: ['case-06', 'case-07', 'case-08', 'case-09', 'case-10'],
    focusHighlight: 'Heavy testing on SEBI RA Reg 16–25, Bond Duration, Rights TERP & Macro',
  },
  {
    paperNumber: 3,
    title: 'NISM Series-XV Full Mock Exam — Paper 3 (Deep Financial & DCF Mastery)',
    subtitle: '80 Blueprint-Weighted MCQs + 5 Case Studies (Clause 49 Governance, DuPont ROE, Full DCF Bridge, Sharpe/Alpha, Behavioral Finance)',
    difficultyLabel: 'Intermediate → Advanced',
    caseStudyIds: ['case-11', 'case-12', 'case-13', 'case-14', 'case-15'],
    focusHighlight: 'Multi-step DCF EV-to-Equity bridge, DuPont ROE & portfolio risk ratios',
  },
  {
    paperNumber: 4,
    title: 'NISM Series-XV Full Mock Exam — Paper 4 (Technicals, Commodities & Markets)',
    subtitle: '80 Blueprint-Weighted MCQs + 5 Case Studies (GSM/ASM & IBC, Candlesticks & Flags, Gold/Crude, IPO Book Building, Report Quality)',
    difficultyLabel: 'Advanced Exam Simulation',
    caseStudyIds: ['case-16', 'case-17', 'case-18', 'case-19', 'case-20'],
    focusHighlight: 'High-weightage Ch 15 Technicals, GSM/ASM surveillance & IPO math',
  },
  {
    paperNumber: 5,
    title: 'NISM Series-XV Full Mock Exam — Paper 5 (Grand Capstone Challenge)',
    subtitle: '80 Blueprint-Weighted MCQs + 5 Case Studies (Working Capital CCC, Debt Instruments, Multi-Sector Valuation, Multi-Indicator Tech, Delisting/SCORES)',
    difficultyLabel: 'Advanced Certification Capstone',
    caseStudyIds: ['case-21', 'case-22', 'case-23', 'case-24', 'case-25'],
    focusHighlight: 'Toughest exam traps across all 15 chapters for 80%+ certification readiness',
  },
];

export interface NismBuiltMockPaper {
  paperNumber: 1 | 2 | 3 | 4 | 5;
  title: string;
  durationMinutes: number;
  negativeMark: number;
  passingMarks: number;
  mcqSection: NismQuestion[];
  caseStudies: NismCaseStudy[];
  allQuestions: NismQuestion[];
}

export function buildNismFullMockPaper(
  paperNumber: 1 | 2 | 3 | 4 | 5,
  reshuffleSeed = 0
): NismBuiltMockPaper {
  const meta = NISM15_FULL_MOCK_META.find((m) => m.paperNumber === paperNumber) || NISM15_FULL_MOCK_META[0];
  const baseSeed = paperNumber * 10007 + reshuffleSeed * 3571;

  // Pick 80 standalone MCQs strictly matching the 15-chapter blueprint, rotating slices across Papers 1-5
  const selectedMcqs: NismQuestion[] = [];
  for (let ch = 1; ch <= 15; ch++) {
    const needed = OFFICIAL_80_MCQ_BLUEPRINT[ch];
    const pool = NISM15_ALL_STANDALONE_MCQS.filter((q) => q.chapterNumber === ch);
    const orderedPool = seededShuffle(pool, ch * 977 + reshuffleSeed * 131);
    const offset = ((paperNumber - 1) * needed) % Math.max(1, orderedPool.length);

    for (let i = 0; i < needed; i++) {
      const picked = orderedPool[(offset + i) % orderedPool.length];
      if (picked) {
        selectedMcqs.push(
          shuffleQuestionOptions(picked, baseSeed + ch * 53 + i * 19)
        );
      }
    }
  }

  const finalMcqs = seededShuffle(selectedMcqs, baseSeed + 999);

  // Pick 5 unique case studies (20 Qs) for this mock paper
  const startIdx = (paperNumber - 1) * 5;
  const rawCases = NISM15_CASE_STUDIES.slice(startIdx, startIdx + 5);
  const finalCases: NismCaseStudy[] = rawCases.map((cs, cIdx) => {
    const shuffledQs = cs.questions.map((q, qIdx) =>
      shuffleQuestionOptions(q, baseSeed + 5000 + cIdx * 97 + qIdx * 17)
    ) as [NismQuestion, NismQuestion, NismQuestion, NismQuestion];
    return {
      ...cs,
      questions: shuffledQs,
    };
  });

  const caseQuestions = finalCases.flatMap((cs) => cs.questions);

  return {
    paperNumber,
    title: meta.title,
    durationMinutes: 120,
    negativeMark: 0.25,
    passingMarks: 60,
    mcqSection: finalMcqs,
    caseStudies: finalCases,
    allQuestions: [...finalMcqs, ...caseQuestions],
  };
}
