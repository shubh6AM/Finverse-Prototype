import { DifficultyLevel, PracticeSetSummary, QuestionFormat, QuizQuestion } from './types';

function seededRand(seed: number): () => number {
  let state = (seed % 2147483647) || 1;
  return () => {
    state = (state * 48271) % 2147483647;
    return (state - 1) / 2147483646;
  };
}

function hashCode(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i += 1) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

export type DomainCluster =
  | 'accounting'
  | 'ratios_statements'
  | 'corporate_tvm_dcf'
  | 'cost_tax'
  | 'macro_economics'
  | 'fixed_income_derivatives'
  | 'ib_ma_lbo'
  | 'personal_finance';

export function resolveChapterDomain(chapterId: string, chapterTitle: string): DomainCluster {
  const t = `${chapterId} ${chapterTitle}`.toLowerCase();
  if (t.includes('ratio') || t.includes('cash flow') || t.includes('consolidat')) return 'ratios_statements';
  if (t.includes('cost') || t.includes('gst') || t.includes('tax')) return 'cost_tax';
  if (t.includes('macro') || t.includes('national income') || t.includes('budget') || t.includes('econom')) return 'macro_economics';
  if (t.includes('fixed income') || t.includes('derivative') || t.includes('option') || t.includes('investment management')) return 'fixed_income_derivatives';
  if (t.includes('m&a') || t.includes('lbo') || t.includes('venture') || t.includes('treasury') || t.includes('esg')) return 'ib_ma_lbo';
  if (t.includes('sip') || t.includes('debt management') || t.includes('amortization') || t.includes('personal')) return 'personal_finance';
  if (t.includes('time value') || t.includes('wacc') || t.includes('dcf') || t.includes('valuation')) return 'corporate_tvm_dcf';
  return 'accounting';
}

export function getSetDifficulty(setNumber: number): DifficultyLevel {
  if (setNumber <= 2) return 'Beginner';
  if (setNumber <= 4) return 'Elementary';
  if (setNumber <= 7) return 'Intermediate';
  if (setNumber <= 9) return 'Advanced';
  return 'Expert';
}

export function getChapterPracticeSets(chapterId: string, chapterTitle: string): PracticeSetSummary[] {
  const tierLabels = [
    'Foundations & Core Definitions',
    'Basic Rules & Fundamental Drills',
    'Applied Concepts & Classifications',
    'Standard Numerical Applications',
    'Mixed Objective & Statement Checks',
    'Intermediate Analytical Scenarios',
    'Multi-Step Calculations & Adjustments',
    'Hard Case & Assertion-Reason Mastery',
    'Advanced Integrated Problem Solving',
    'Professional & Exam-Grade Grand Set',
  ];

  return Array.from({ length: 10 }, (_, idx) => {
    const setNumber = idx + 1;
    return {
      chapterId,
      setNumber,
      title: `Set ${setNumber}: ${tierLabels[idx]} — ${chapterTitle.split('(')[0].trim()}`,
      difficulty: getSetDifficulty(setNumber),
      questionCount: 20,
    };
  });
}

function createParametricQuestion(
  domain: DomainCluster,
  chapterTitle: string,
  setNumber: number,
  qIndex: number,
  difficulty: DifficultyLevel,
  seedKey: string
): QuizQuestion {
  const seed = hashCode(`${seedKey}-${setNumber}-${qIndex}`);
  const rng = seededRand(seed);
  const qId = `ps-${hashCode(seedKey).toString(36)}-s${setNumber}-q${qIndex + 1}`;
  const formats: QuestionFormat[] = [
    'single_choice',
    'numerical',
    'multiple_select',
    'true_false',
    'assertion_reason',
    'statement_interpretation',
    'subjective',
    'single_choice',
    'numerical',
    'single_choice',
  ];
  const format = formats[qIndex % formats.length];
  const marks = difficulty === 'Beginner' || difficulty === 'Elementary' ? 2 : difficulty === 'Intermediate' ? 4 : 5;
  const neg = marks >= 4 ? 1 : 0;

  // Pick realistic deterministic numbers scaled cleanly
  const mult = setNumber; // scales scenario variety

  if (domain === 'accounting') {
    if (format === 'numerical') {
      if (qIndex % 3 === 0) {
        const assetCost = (2 + Math.floor(rng() * 8) + mult) * 100000;
        const scrap = Math.round(assetCost * 0.1);
        const life = 4 + (qIndex % 5);
        const slmDep = Math.round((assetCost - scrap) / life);
        return {
          id: qId,
          quizId: seedKey,
          topic: `${chapterTitle} · Depreciation Math`,
          format: 'numerical',
          difficulty,
          marks,
          negativeMarks: neg,
          prompt: `[Set ${setNumber} Q${qIndex + 1}] A manufacturing unit purchases plant machinery for ₹${assetCost.toLocaleString('en-IN')} with an estimated scrap value of ₹${scrap.toLocaleString('en-IN')} and useful life of ${life} years. Compute annual depreciation (₹) under Straight Line Method (SLM).`,
          correctAnswers: [slmDep],
          numericTolerance: 5,
          explanation: `Annual SLM Depreciation = (Cost - Scrap Value) / Useful Life = ₹${slmDep.toLocaleString('en-IN')}.`,
          stepByStepSolution: `Step 1: Depreciable Base = ₹${assetCost.toLocaleString('en-IN')} - ₹${scrap.toLocaleString('en-IN')} = ₹${(assetCost - scrap).toLocaleString('en-IN')}.\nStep 2: Divide by ${life} years = ₹${slmDep.toLocaleString('en-IN')}/year.`,
        };
      }
      if (qIndex % 3 === 1) {
        const cashBook = (3 + Math.floor(rng() * 9)) * 100000;
        const unpresented = (2 + Math.floor(rng() * 6)) * 10000;
        const uncredited = (1 + Math.floor(rng() * 5)) * 10000;
        const bankCharges = (1 + (qIndex % 4)) * 1000;
        const passbook = cashBook + unpresented - uncredited - bankCharges;
        return {
          id: qId,
          quizId: seedKey,
          topic: `${chapterTitle} · BRS Numerical`,
          format: 'numerical',
          difficulty,
          marks,
          negativeMarks: neg,
          prompt: `[Set ${setNumber} Q${qIndex + 1}] Cash Book (Bank Dr) shows ₹${cashBook.toLocaleString('en-IN')}. Cheques issued but unpresented total ₹${unpresented.toLocaleString('en-IN')}; cheques deposited but uncredited total ₹${uncredited.toLocaleString('en-IN')}; bank charges debited in Passbook are ₹${bankCharges.toLocaleString('en-IN')}. Calculate the Passbook Credit balance (₹).`,
          correctAnswers: [passbook],
          numericTolerance: 10,
          explanation: `Passbook = ₹${cashBook.toLocaleString('en-IN')} + ₹${unpresented.toLocaleString('en-IN')} - ₹${uncredited.toLocaleString('en-IN')} - ₹${bankCharges.toLocaleString('en-IN')} = ₹${passbook.toLocaleString('en-IN')}.`,
          stepByStepSolution: `Start with Cash Book ₹${cashBook.toLocaleString('en-IN')} → Add unpresented cheques (+₹${unpresented.toLocaleString('en-IN')}) → Less uncredited deposits (-₹${uncredited.toLocaleString('en-IN')}) → Less bank charges (-₹${bankCharges.toLocaleString('en-IN')}) = ₹${passbook.toLocaleString('en-IN')}.`,
        };
      }
      const debtors = (4 + Math.floor(rng() * 6)) * 100000;
      const furtherBad = (1 + (qIndex % 3)) * 10000;
      const provPct = 5 + (setNumber % 3) * 2;
      const netDebtors = Math.round((debtors - furtherBad) * (1 - provPct / 100));
      return {
        id: qId,
        quizId: seedKey,
        topic: `${chapterTitle} · Final Accounts Adjustments`,
        format: 'numerical',
        difficulty,
        marks,
        negativeMarks: neg,
        prompt: `[Set ${setNumber} Q${qIndex + 1}] Closing Sundry Debtors are ₹${debtors.toLocaleString('en-IN')}. Further bad debts to write off are ₹${furtherBad.toLocaleString('en-IN')}, and a ${provPct}% Provision for Doubtful Debts is required on remaining good debtors. Compute Net Debtors (₹) shown on the Balance Sheet.`,
        correctAnswers: [netDebtors],
        numericTolerance: 10,
        explanation: `Good Debtors = ₹${(debtors - furtherBad).toLocaleString('en-IN')}. Less ${provPct}% provision leaves ₹${netDebtors.toLocaleString('en-IN')}.`,
        stepByStepSolution: `Step 1: Debtors after further bad debts = ₹${debtors.toLocaleString('en-IN')} - ₹${furtherBad.toLocaleString('en-IN')} = ₹${(debtors - furtherBad).toLocaleString('en-IN')}.\nStep 2: New Provision = ${provPct}% × ₹${(debtors - furtherBad).toLocaleString('en-IN')} = ₹${Math.round((debtors - furtherBad) * (provPct / 100)).toLocaleString('en-IN')}.\nStep 3: Net Debtors = ₹${netDebtors.toLocaleString('en-IN')}.`,
      };
    }

    if (format === 'subjective') {
      return {
        id: qId,
        quizId: seedKey,
        topic: `${chapterTitle} · Subjective Analysis`,
        format: 'subjective',
        difficulty,
        marks,
        negativeMarks: 0,
        prompt: `[Set ${setNumber} Q${qIndex + 1} · Subjective] Explain how violating the Matching Principle or Conservatism Convention in "${chapterTitle}" distorts reported Net Profit and Balance Sheet Asset quality. Illustrate with an Indian business transaction.`,
        correctAnswers: [0],
        modelAnswer: `Under the Matching Principle, expenses incurred to generate period revenue must be recognized in the same period; deferring repairs as fixed assets inflates Year-1 EBITDA. Under Conservatism (Ind AS 2), inventory must be valued at lower of Cost or NRV so unrealized inventory losses hit P&L immediately rather than overstating Current Assets.`,
        rubricPoints: [
          'Defines Matching Principle and Accrual alignment accurately',
          'Explains Conservatism / Lower of Cost or NRV rule without recognizing unrealized gains',
          'Traces dual P&L and Balance Sheet impact with a concrete rupee transaction',
        ],
        explanation: 'Compare your written response against the 3-point grading rubric and model institutional answer.',
        stepByStepSolution: 'Review the 3 key rubric checkpoints to self-grade clarity, accounting logic, and journal/BS impact.',
      };
    }
  }

  if (domain === 'ratios_statements') {
    if (format === 'numerical') {
      if (qIndex % 2 === 0) {
        const netMarginPct = 8 + (setNumber % 7);
        const assetTurn = Number((1.2 + (qIndex % 5) * 0.25).toFixed(2));
        const eqMult = Number((1.5 + (qIndex % 4) * 0.3).toFixed(2));
        const roe = Number((netMarginPct * assetTurn * eqMult).toFixed(1));
        return {
          id: qId,
          quizId: seedKey,
          topic: `${chapterTitle} · DuPont ROE`,
          format: 'numerical',
          difficulty,
          marks,
          negativeMarks: neg,
          prompt: `[Set ${setNumber} Q${qIndex + 1}] Using 3-step DuPont analysis: Net Profit Margin = ${netMarginPct}%, Asset Turnover = ${assetTurn}x, and Equity Multiplier = ${eqMult}x. Calculate Return on Equity (ROE in %).`,
          correctAnswers: [roe],
          numericTolerance: 0.4,
          explanation: `ROE = Net Margin × Asset Turnover × Equity Multiplier = ${netMarginPct}% × ${assetTurn} × ${eqMult} = ${roe}%.`,
          stepByStepSolution: `DuPont Identity: ROE = (PAT/Sales) × (Sales/Assets) × (Assets/Equity) = ${netMarginPct}% × ${assetTurn} × ${eqMult} = ${roe}%.`,
        };
      }
      const ca = (18 + (setNumber + qIndex) % 15) * 100000;
      const inv = (4 + (qIndex % 5)) * 100000;
      const cl = (10 + (qIndex % 4)) * 100000;
      const quickRatio = Number(((ca - inv) / cl).toFixed(2));
      return {
        id: qId,
        quizId: seedKey,
        topic: `${chapterTitle} · Quick Ratio`,
        format: 'numerical',
        difficulty,
        marks,
        negativeMarks: neg,
        prompt: `[Set ${setNumber} Q${qIndex + 1}] Current Assets = ₹${ca.toLocaleString('en-IN')}, Inventory = ₹${inv.toLocaleString('en-IN')}, Current Liabilities = ₹${cl.toLocaleString('en-IN')}. Compute Quick (Acid-Test) Ratio.`,
        correctAnswers: [quickRatio],
        numericTolerance: 0.05,
        explanation: `Quick Ratio = (Current Assets - Inventory) / Current Liabilities = ${quickRatio}x.`,
        stepByStepSolution: `Quick Assets = ₹${ca.toLocaleString('en-IN')} - ₹${inv.toLocaleString('en-IN')} = ₹${(ca - inv).toLocaleString('en-IN')}.\nQuick Ratio = ₹${(ca - inv).toLocaleString('en-IN')} / ₹${cl.toLocaleString('en-IN')} = ${quickRatio}x.`,
      };
    }
    if (format === 'subjective') {
      return {
        id: qId,
        quizId: seedKey,
        topic: `${chapterTitle} · Cash Flow Diagnostics`,
        format: 'subjective',
        difficulty,
        marks,
        negativeMarks: 0,
        prompt: `[Set ${setNumber} Q${qIndex + 1} · Subjective] A company reports 24% Net Profit growth for 3 consecutive years, yet Operating Cash Flow (CFO) turned negative. Explain 3 forensic causes using Working Capital and Ind AS 7 logic.`,
        correctAnswers: [0],
        modelAnswer: `Rapid profit growth with negative CFO signals aggressive channel stuffing or deteriorating Working Capital: (1) Ballooning Trade Receivables (high DSO, uncollected credit sales), (2) Rising unsold Inventory hoarding cash, or (3) Non-cash other income/revaluation gains inflating PAT without cash inflows.`,
        rubricPoints: [
          'Identifies Trade Receivables / DSO spike draining cash despite accrual revenue',
          'Explains Inventory build-up working capital cash outflow',
          'Distinguishes Accrual Net Profit from Operating Cash Flow (CFO/PAT conversion)',
        ],
        explanation: 'Verify your explanation against the institutional Working Capital & Earnings Quality rubric.',
        stepByStepSolution: 'CFO = PAT + Non-Cash Expenses - Increase in Receivables - Increase in Inventory + Increase in Payables.',
      };
    }
  }

  if (domain === 'corporate_tvm_dcf' || domain === 'ib_ma_lbo') {
    if (format === 'numerical') {
      if (qIndex % 2 === 0) {
        const fcff5 = 120 + (setNumber * 15) + (qIndex * 5);
        const g = 3.5 + (qIndex % 3) * 0.5;
        const wacc = 10 + (setNumber % 4);
        const tv = Number(((fcff5 * (1 + g / 100)) / ((wacc - g) / 100)).toFixed(1));
        return {
          id: qId,
          quizId: seedKey,
          topic: `${chapterTitle} · DCF Terminal Value`,
          format: 'numerical',
          difficulty,
          marks,
          negativeMarks: neg,
          prompt: `[Set ${setNumber} Q${qIndex + 1}] Year-5 FCFF is ₹${fcff5} Cr. Perpetual terminal growth rate g = ${g}%, and WACC = ${wacc}%. Calculate Terminal Value (₹ Cr) at end of Year 5 using Gordon Growth Model.`,
          correctAnswers: [tv],
          numericTolerance: 2,
          explanation: `TV₅ = [FCFF₅ × (1 + g)] / (WACC - g) = ₹${tv} Cr.`,
          stepByStepSolution: `Numerator = ${fcff5} × (1 + ${g / 100}) = ${(fcff5 * (1 + g / 100)).toFixed(2)}.\nDenominator = (${wacc}% - ${g}%) = ${(wacc - g).toFixed(1)}%.\nTV₅ = ₹${tv} Cr.`,
        };
      }
      const ke = 12 + (setNumber % 4);
      const kdPre = 8 + (qIndex % 3);
      const tax = 25;
      const wEq = 60 + (qIndex % 3) * 10;
      const wDebt = 100 - wEq;
      const wacc = Number(((wEq / 100) * ke + (wDebt / 100) * kdPre * (1 - tax / 100)).toFixed(2));
      return {
        id: qId,
        quizId: seedKey,
        topic: `${chapterTitle} · WACC Calculation`,
        format: 'numerical',
        difficulty,
        marks,
        negativeMarks: neg,
        prompt: `[Set ${setNumber} Q${qIndex + 1}] A firm is funded ${wEq}% Equity (Cost of Equity = ${ke}%) and ${wDebt}% Debt (Pre-tax Cost of Debt = ${kdPre}%, Corporate Tax Rate = ${tax}%). Compute Blended WACC (%).`,
        correctAnswers: [wacc],
        numericTolerance: 0.15,
        explanation: `WACC = (${wEq}% × ${ke}%) + (${wDebt}% × ${kdPre}% × 0.75) = ${wacc}%.`,
        stepByStepSolution: `After-tax Kd = ${kdPre}% × (1 - 0.25) = ${(kdPre * 0.75).toFixed(2)}%.\nEquity Component = ${(wEq / 100 * ke).toFixed(2)}%.\nDebt Component = ${(wDebt / 100 * kdPre * 0.75).toFixed(2)}%.\nWACC = ${wacc}%.`,
      };
    }
    if (format === 'subjective') {
      return {
        id: qId,
        quizId: seedKey,
        topic: `${chapterTitle} · Valuation & Deal Judgment`,
        format: 'subjective',
        difficulty,
        marks,
        negativeMarks: 0,
        prompt: `[Set ${setNumber} Q${qIndex + 1} · Subjective] Contrast Enterprise Value (EV) vs Equity Value in "${chapterTitle}", and explain why an all-stock M&A deal can still be EPS-accretive when the acquirer trades at a higher P/E multiple than the target.`,
        correctAnswers: [0],
        modelAnswer: `Enterprise Value represents total operating value attributable to both debt and equity holders (EV = Market Cap + Total Debt + Minority Interest - Cash). In an all-stock deal, buying a target with a lower P/E (higher earnings yield) than the acquirer issues fewer shares per rupee of acquired PAT, making pro-forma EPS accretive even before synergies.`,
        rubricPoints: [
          'Correct EV bridge formula (adds Debt/MI, subtracts Cash)',
          'Explains P/E ratio vs Earnings Yield (E/P) comparison',
          'Identifies synergy vs pure multiple-arbitrage accretion risk',
        ],
        explanation: 'Check your argument against the EV bridge and P/E earnings-yield rule.',
        stepByStepSolution: 'Acquirer P/E > Target Offer P/E ⇒ All-stock acquisition is mathematically EPS accretive pre-synergy.',
      };
    }
  }

  if (domain === 'fixed_income_derivatives') {
    if (format === 'numerical') {
      if (qIndex % 2 === 0) {
        const modDur = Number((4.5 + (setNumber % 5) * 0.8).toFixed(1));
        const bps = 50 + (qIndex % 4) * 25;
        const pctChange = Number((-modDur * (bps / 10000) * 100).toFixed(2));
        return {
          id: qId,
          quizId: seedKey,
          topic: `${chapterTitle} · Bond Duration Shock`,
          format: 'numerical',
          difficulty,
          marks,
          negativeMarks: neg,
          prompt: `[Set ${setNumber} Q${qIndex + 1}] A corporate bond portfolio has Modified Duration = ${modDur} years. If market yields INCREASE by +${bps} basis points, estimate the % price change (enter negative sign if price falls).`,
          correctAnswers: [pctChange],
          numericTolerance: 0.25,
          explanation: `%ΔP ≈ -ModDur × Δy = -${modDur} × +${(bps / 100).toFixed(2)}% = ${pctChange}%.`,
          stepByStepSolution: `Δy = +${bps} bps = +${(bps / 10000).toFixed(4)}.\n%ΔP ≈ -${modDur} × ${(bps / 10000).toFixed(4)} × 100 = ${pctChange}%.`,
        };
      }
      const spot = 1000 + setNumber * 100;
      const strike = spot;
      const callPx = 45 + (qIndex % 5) * 10;
      const pvStrike = Math.round(strike * 0.96);
      const putPx = callPx + pvStrike - spot;
      return {
        id: qId,
        quizId: seedKey,
        topic: `${chapterTitle} · Put-Call Parity`,
        format: 'numerical',
        difficulty,
        marks,
        negativeMarks: neg,
        prompt: `[Set ${setNumber} Q${qIndex + 1}] European Call C = ₹${callPx}, Spot S₀ = ₹${spot}, and Present Value of Strike PV(K) = ₹${pvStrike}. Using Put-Call Parity, compute the arbitrage-free Put Price P (₹).`,
        correctAnswers: [putPx],
        numericTolerance: 1,
        explanation: `Put-Call Parity: C + PV(K) = P + S₀ ⇒ P = ${callPx} + ${pvStrike} - ${spot} = ₹${putPx}.`,
        stepByStepSolution: `P = C + PV(K) - S₀ = ${callPx} + ${pvStrike} - ${spot} = ₹${putPx}.`,
      };
    }
    if (format === 'subjective') {
      return {
        id: qId,
        quizId: seedKey,
        topic: `${chapterTitle} · Risk & Hedging Analysis`,
        format: 'subjective',
        difficulty,
        marks,
        negativeMarks: 0,
        prompt: `[Set ${setNumber} Q${qIndex + 1} · Subjective] Explain why a bond portfolio with higher Positive Convexity outperforms a zero-convexity bond of equal Modified Duration under both large yield spikes and large yield drops.`,
        correctAnswers: [0],
        modelAnswer: `Positive convexity adds a positive second-order term (+0.5 × Convexity × Δy²). Since Δy² is always positive regardless of whether rates rise or fall, positive convexity increases price gains when yields drop and cushions price losses when yields jump.`,
        rubricPoints: [
          'Cites the Taylor expansion term +0.5 × Convexity × (Δy)²',
          'Explains why Δy² is positive for both yield rises and drops',
          'Notes why callable bonds exhibit negative convexity when yields drop',
        ],
        explanation: 'Compare your answer against the Taylor duration-convexity convexity rubric.',
        stepByStepSolution: 'ΔP/P ≈ -ModDur·Δy + 0.5·Convexity·(Δy)².',
      };
    }
  }

  if (domain === 'cost_tax' || domain === 'macro_economics' || domain === 'personal_finance') {
    if (format === 'numerical') {
      if (domain === 'cost_tax') {
        const sp = 400 + setNumber * 50;
        const vc = 250 + (qIndex % 4) * 25;
        const fc = (5 + (setNumber % 5)) * 100000;
        const bep = Math.round(fc / (sp - vc));
        return {
          id: qId,
          quizId: seedKey,
          topic: `${chapterTitle} · Break-Even Point`,
          format: 'numerical',
          difficulty,
          marks,
          negativeMarks: neg,
          prompt: `[Set ${setNumber} Q${qIndex + 1}] Selling Price = ₹${sp}/unit, Variable Cost = ₹${vc}/unit, Total Fixed Cost = ₹${fc.toLocaleString('en-IN')}. Calculate Break-Even Point in Units (round to nearest integer).`,
          correctAnswers: [bep],
          numericTolerance: 5,
          explanation: `Contribution/unit = ₹${sp - vc}. BEP = ₹${fc.toLocaleString('en-IN')} / ₹${sp - vc} = ${bep} units.`,
          stepByStepSolution: `Contribution = ${sp} - ${vc} = ₹${sp - vc}.\nBEP Units = ${fc} / ${sp - vc} = ${bep} units.`,
        };
      }
      if (domain === 'macro_economics') {
        const crr = 4 + (setNumber % 3);
        const slr = 16 + (qIndex % 4);
        const multVal = Number((100 / (crr + slr)).toFixed(2));
        return {
          id: qId,
          quizId: seedKey,
          topic: `${chapterTitle} · Money Multiplier`,
          format: 'numerical',
          difficulty,
          marks,
          negativeMarks: neg,
          prompt: `[Set ${setNumber} Q${qIndex + 1}] If Cash Reserve Ratio (CRR) is ${crr}% and Statutory Liquidity Ratio (SLR) is ${slr}%, compute the theoretical Banking Money Multiplier (1 / Total LRR).`,
          correctAnswers: [multVal],
          numericTolerance: 0.1,
          explanation: `Total Legal Reserve Ratio = ${crr + slr}% = ${(crr + slr) / 100}. Money Multiplier = 1 / ${(crr + slr) / 100} = ${multVal}x.`,
          stepByStepSolution: `LRR = ${crr}% + ${slr}% = ${crr + slr}%.\nMoney Multiplier = 100 / ${crr + slr} = ${multVal}x.`,
        };
      }
      const monthlySip = (5 + setNumber * 2) * 1000;
      const rAnn = 12;
      const yrs = 10 + (qIndex % 5) * 2;
      const rMo = rAnn / 1200;
      const nMo = yrs * 12;
      const fv = Math.round(monthlySip * ((Math.pow(1 + rMo, nMo) - 1) / rMo) * (1 + rMo));
      return {
        id: qId,
        quizId: seedKey,
        topic: `${chapterTitle} · SIP Compounding`,
        format: 'numerical',
        difficulty,
        marks,
        negativeMarks: neg,
        prompt: `[Set ${setNumber} Q${qIndex + 1}] An investor starts a monthly SIP of ₹${monthlySip.toLocaleString('en-IN')} at the start of each month for ${yrs} years assuming ${rAnn}% p.a. compounded monthly. Compute illustrative Future Value (₹).`,
        correctAnswers: [fv],
        numericTolerance: Math.round(fv * 0.02),
        explanation: `Using Annuity Due formula FV = P × [((1+r)^n - 1)/r] × (1+r) gives ₹${fv.toLocaleString('en-IN')}.`,
        stepByStepSolution: `P = ₹${monthlySip.toLocaleString('en-IN')}, r = 1%/mo, n = ${nMo} months → FV ≈ ₹${fv.toLocaleString('en-IN')}.`,
      };
    }
    if (format === 'subjective') {
      return {
        id: qId,
        quizId: seedKey,
        topic: `${chapterTitle} · Practical Essay`,
        format: 'subjective',
        difficulty,
        marks,
        negativeMarks: 0,
        prompt: `[Set ${setNumber} Q${qIndex + 1} · Subjective] Analyze how a 100 bps RBI Repo Rate hike affects corporate operating margins, consumer EMI affordability, and household asset allocation in "${chapterTitle}".`,
        correctAnswers: [0],
        modelAnswer: `A 100 bps rate hike increases corporate working capital & term-loan interest expense, raises floating home/auto loan EMIs (reducing discretionary consumption), raises WACC (lowering equity DCF values), and improves yields on short-term debt/FDs while causing short-term mark-to-market drops in long-duration bonds.`,
        rubricPoints: [
          'Traces corporate borrowing cost & margin pressure',
          'Explains consumer EMI / discretionary spending transmission',
          'Connects higher discount rates to equity & long-duration bond repricing',
        ],
        explanation: 'Compare your macro transmission analysis with the 3-channel rubric.',
        stepByStepSolution: 'Cover Corporate Cost of Debt → Household EMI Cash Flow → Discount Rate & Asset Allocation channels.',
      };
    }
  }

  // Diverse Objective / T-F / Assertion-Reason / Statement Interpretation / Multi-Select bank
  if (format === 'true_false') {
    const tfStatements: Record<DomainCluster, { stmt: string; ans: number; exp: string }[]> = {
      accounting: [
        { stmt: 'Under the Accrual Basis, revenue received in advance from a customer is immediately credited to Sales Revenue.', ans: 1, exp: 'False. Advance receipts represent an Unearned Revenue Liability until goods/services are delivered.' },
        { stmt: 'A Trial Balance that tallies guarantees there are no compensating errors or errors of complete omission.', ans: 1, exp: 'False. Compensating errors and complete omissions leave Dr == Cr intact.' },
        { stmt: 'Depreciation under WDV never reduces the asset book value to exact zero mathematically.', ans: 0, exp: 'True. Applying a constant percentage to a positive remaining balance asymptotically approaches zero without reaching it.' },
      ],
      ratios_statements: [
        { stmt: 'Payment of cash to Trade Creditors decreases Current Ratio if the initial Current Ratio was greater than 1.0x.', ans: 1, exp: 'False. Subtracting equal cash and liabilities when CA > CL INCREASES the Current Ratio.' },
        { stmt: 'Under Ind AS 7, interest paid by a non-financial corporate is classified under Financing Cash Flows.', ans: 0, exp: 'True. Under Ind AS 7, interest and dividends paid by non-financial entities are Financing Activities.' },
      ],
      corporate_tvm_dcf: [
        { stmt: 'Unlevered Free Cash Flow (FCFF) deducts interest expense before discounting at WACC.', ans: 1, exp: 'False. FCFF is pre-debt (available to all capital providers) because the tax shield is already baked into after-tax WACC.' },
        { stmt: 'When a project NPV is strictly positive at the company WACC, its IRR exceeds WACC (for conventional cash flows).', ans: 0, exp: 'True. For conventional outflows followed by inflows, NPV > 0 implies IRR > Hurdle Rate.' },
      ],
      cost_tax: [
        { stmt: 'Sunk costs incurred in the past are irrelevant for incremental Make-or-Buy decisions.', ans: 0, exp: 'True. Only incremental future cash flows and opportunity costs matter in marginal decision-making.' },
        { stmt: 'Under Indian GST, CGST Input Tax Credit can be directly used to offset SGST output liability.', ans: 1, exp: 'False. Cross-utilization between CGST and SGST is prohibited; only IGST can offset either.' },
      ],
      macro_economics: [
        { stmt: 'Higher Statutory Liquidity Ratio (SLR) reduces the commercial credit creation multiplier of banks.', ans: 0, exp: 'True. Requiring banks to lock more deposits in liquid government securities shrinks lendable funds.' },
        { stmt: 'Transfer payments like old-age pensions are included directly inside GDP calculations.', ans: 1, exp: 'False. Transfer payments do not represent current production of goods or services.' },
      ],
      fixed_income_derivatives: [
        { stmt: 'When market yield rises above a bond coupon rate, the bond trades at a discount below Par.', ans: 0, exp: 'True. Buyers demand a lower price so coupon + capital appreciation equals market YTM.' },
        { stmt: 'An Option Buyer faces unlimited downside risk if spot prices move sharply against the strike.', ans: 1, exp: 'False. Option buyers have capped downside limited strictly to the initial premium paid.' },
      ],
      ib_ma_lbo: [
        { stmt: 'An LBO sponsor improves Equity IRR primarily by using financial leverage and paying down debt using target cash flows.', ans: 0, exp: 'True. Deleveraging converts Enterprise Value into Equity Value alongside EBITDA growth and multiple expansion.' },
        { stmt: 'In a cash-funded acquisition, Goodwill created equals Purchase Price minus Target Book Value without fair-value step-up.', ans: 1, exp: 'False. Purchase Price Allocation (PPA) first steps up identifiable assets/intangibles to fair market value before recognizing residual Goodwill.' },
      ],
      personal_finance: [
        { stmt: 'Term Life Insurance provides higher pure death-benefit protection per rupee of premium than endowment policies.', ans: 0, exp: 'True. Separating pure term protection from investment yields far superior coverage and liquidity.' },
        { stmt: 'Flat-rate loans charge roughly the same total interest as reducing-balance loans of the exact same headline percentage.', ans: 1, exp: 'False. Flat-rate loans charge ~1.8x–1.9x more effective APR because principal reduction is ignored in monthly interest.' },
      ],
    };
    const pool = tfStatements[domain];
    const picked = pool[(setNumber + qIndex) % pool.length];
    return {
      id: qId,
      quizId: seedKey,
      topic: `${chapterTitle} · True / False`,
      format: 'true_false',
      difficulty,
      marks,
      negativeMarks: neg,
      prompt: `[Set ${setNumber} Q${qIndex + 1}] True or False: ${picked.stmt}`,
      options: ['True', 'False'],
      correctAnswers: [picked.ans],
      explanation: picked.exp,
      stepByStepSolution: picked.exp,
    };
  }

  if (format === 'multiple_select') {
    const msTemplates: { prompt: string; opts: string[]; ans: number[]; exp: string }[] = [
      {
        prompt: `Select ALL items that increase Operating Cash Flow (CFO) under the Indirect Method in "${chapterTitle}":`,
        opts: ['Depreciation & Amortization add-back', 'Increase in Trade Receivables', 'Increase in Trade Payables', 'Decrease in Inventory', 'Purchase of New Factory Equipment'],
        ans: [0, 2, 3],
        exp: 'Non-cash D&A add-backs, rising payables (deferred cash outflow), and inventory drawdowns boost CFO; CapEx is an Investing outflow.',
      },
      {
        prompt: `Select ALL true statements regarding "${chapterTitle}" & Capital Efficiency:`,
        opts: [
          'Accounts with Debit normal balances increase on Debit (Assets & Expenses)',
          'After-tax Cost of Debt decreases as marginal corporate tax rate rises',
          'Current Ratio always improves when Inventory is sold on credit at a profit',
          'Equity Beta reflects only Business Risk and ignores Debt Financial Leverage',
        ],
        ans: [0, 1, 2],
        exp: 'Equity Beta reflects BOTH business risk and financial leverage (unlevered asset beta isolates pure business risk).',
      },
    ];
    const picked = msTemplates[(setNumber + qIndex) % msTemplates.length];
    return {
      id: qId,
      quizId: seedKey,
      topic: `${chapterTitle} · Multiple-Select Objective`,
      format: 'multiple_select',
      difficulty,
      marks,
      negativeMarks: neg,
      prompt: `[Set ${setNumber} Q${qIndex + 1}] ${picked.prompt}`,
      options: picked.opts,
      correctAnswers: picked.ans,
      explanation: picked.exp,
      stepByStepSolution: picked.exp,
    };
  }

  if (format === 'assertion_reason') {
    const arList = [
      {
        assertion: `Assertion (A): In "${chapterTitle}", financial analysts evaluate Free Cash Flow alongside Accrual Net Profit.`,
        reason: 'Reason (R): Working capital builds, deferred taxes, and non-cash charges can cause accounting PAT to diverge sharply from spendable cash.',
        ans: 0,
        exp: 'Both A and R are true, and R directly explains why cash flow cross-checks accrual profit.',
      },
      {
        assertion: `Assertion (A): Higher financial leverage always lowers a firm's Cost of Equity (Ke).`,
        reason: 'Reason (R): Equity holders sit senior to bondholders in bankruptcy liquidation.',
        ans: 3,
        exp: 'Both A and R are FALSE: higher leverage INCREASES financial risk and Cost of Equity (Ke), and equity holders sit junior to bondholders.',
      },
    ];
    const picked = arList[(setNumber + qIndex) % arList.length];
    return {
      id: qId,
      quizId: seedKey,
      topic: `${chapterTitle} · Assertion & Reason`,
      format: 'assertion_reason',
      difficulty,
      marks,
      negativeMarks: neg,
      prompt: `[Set ${setNumber} Q${qIndex + 1}]\n${picked.assertion}\n${picked.reason}`,
      options: [
        'Both (A) and (R) are true, and (R) is the correct explanation of (A)',
        'Both (A) and (R) are true, but (R) is NOT the correct explanation of (A)',
        '(A) is true, but (R) is false',
        'Both (A) and (R) are false',
      ],
      correctAnswers: [picked.ans],
      explanation: picked.exp,
      stepByStepSolution: picked.exp,
    };
  }

  if (format === 'statement_interpretation') {
    const rev1 = 1000 + setNumber * 100;
    const rev2 = Math.round(rev1 * 1.18);
    const ebit1 = Math.round(rev1 * 0.16);
    const ebit2 = Math.round(rev2 * 0.19);
    const pat1 = Math.round(ebit1 * 0.72);
    const pat2 = Math.round(ebit2 * 0.75);
    return {
      id: qId,
      quizId: seedKey,
      topic: `${chapterTitle} · Financial Table Interpretation`,
      format: 'statement_interpretation',
      difficulty,
      marks,
      negativeMarks: neg,
      prompt: `[Set ${setNumber} Q${qIndex + 1}] Interpret the financial performance trend shown in the extract below for "${chapterTitle}":`,
      contextTable: {
        headers: ['Metric (₹ Cr)', 'FY Prior', 'FY Current', 'YoY Trend'],
        rows: [
          ['Revenue', rev1, rev2, '+18.0%'],
          ['EBIT (Operating Profit)', ebit1, ebit2, '+40.1%'],
          ['Net Profit (PAT)', pat1, pat2, '+46.0%'],
        ],
      },
      options: [
        'Operating margin expanded from 16% to 19%, demonstrating positive operating leverage',
        'Operating margin compressed because Revenue grew slower than Operating Costs',
        'Effective tax and interest burden increased sharply as a % of EBIT',
        'Profitability declined despite higher top-line sales',
      ],
      correctAnswers: [0],
      explanation: `EBIT grew +40.1% on +18% revenue growth, proving operating margin expansion from 16% to 19% (operating leverage).`,
      stepByStepSolution: `FY Prior EBIT Margin = ${ebit1}/${rev1} = 16.0%. FY Current EBIT Margin = ${ebit2}/${rev2} = 19.0%.`,
    };
  }

  // Rich Single-Choice conceptual bank varying cleanly across domain & setNumber
  const conceptualBank: Record<DomainCluster, { q: string; opts: string[]; ans: number; exp: string }[]> = {
    accounting: [
      {
        q: 'Which error is NOT revealed when preparing a Trial Balance?',
        opts: ['Posting ₹5,000 only to Debit side without Credit', 'Wrong totalling of Purchase Book', 'Treating capital machinery repairs as Machinery Asset (Error of Principle)', 'Entering ₹4,500 instead of ₹5,400 on one side only'],
        ans: 2,
        exp: 'Errors of Principle still keep Total Debits equal to Total Credits, so the Trial Balance tallies despite wrong asset/expense classification.',
      },
      {
        q: 'When shares originally issued at par are forfeited for non-payment of Final Call, Share Capital A/c is debited with:',
        opts: ['Nominal Face Value always', 'Market Price on forfeiture date', 'Amount Called-Up on those shares', 'Amount Paid-Up only'],
        ans: 2,
        exp: 'Share Capital A/c is reduced by the exact Called-Up amount per forfeited share.',
      },
      {
        q: 'In Bank Reconciliation, starting with Favourable Cash Book balance, a direct dividend collected by bank on behalf of the firm is:',
        opts: ['Added to Cash Book balance', 'Subtracted from Cash Book balance', 'Ignored in BRS', 'Credited to Suspense A/c'],
        ans: 0,
        exp: 'The bank credited the firm Passbook, making Passbook higher than Cash Book; hence add when reconciling from CB to PB.',
      },
      {
        q: 'A Provision for Doubtful Debts is created in compliance with which accounting convention?',
        opts: ['Historical Cost', 'Conservatism / Prudence', 'Consistency', 'Dual Aspect'],
        ans: 1,
        exp: 'Conservatism mandates recognizing probable expected credit losses immediately.',
      },
    ],
    ratios_statements: [
      {
        q: 'Which ratio best measures a manufacturing firm’s ability to meet immediate short-term obligations WITHOUT relying on selling inventory?',
        opts: ['Debt-to-Equity Ratio', 'Quick (Acid-Test) Ratio', 'Inventory Turnover', 'Price-to-Book Ratio'],
        ans: 1,
        exp: 'Quick Ratio = (Current Assets - Inventory) / Current Liabilities.',
      },
      {
        q: 'Under DuPont 3-factor decomposition, Return on Equity (ROE) equals:',
        opts: ['Gross Margin × Current Ratio × WACC', 'Net Profit Margin × Asset Turnover × Equity Multiplier', 'ROA / Debt-to-Equity', 'EBITDA / Enterprise Value'],
        ans: 1,
        exp: 'DuPont breaks ROE into Profitability × Efficiency × Financial Leverage.',
      },
      {
        q: 'Buyback of equity shares and repayment of long-term debentures appear under which section of Ind AS 7 Cash Flow Statement?',
        opts: ['Operating Activities', 'Investing Activities', 'Financing Activities', 'Non-Cash Schedule only'],
        ans: 2,
        exp: 'Changes in equity capital and long-term borrowings belong strictly to Financing Activities.',
      },
    ],
    corporate_tvm_dcf: [
      {
        q: 'Why is Cost of Debt multiplied by (1 - Tax Rate) inside WACC?',
        opts: ['Dividends are tax-deductible', 'Interest expense reduces taxable income, creating an interest tax shield', 'Debt holders pay lower income tax', 'Depreciation replaces interest'],
        ans: 1,
        exp: 'Interest is tax-deductible, lowering the net after-tax cost of debt to the borrowing firm.',
      },
      {
        q: 'When comparing two mutually exclusive projects of DIFFERENT scales and cash flow timing, the gold-standard capital budgeting criterion is:',
        opts: ['Payback Period', 'Accounting Rate of Return (ARR)', 'Net Present Value (NPV)', 'Gross Revenue Size'],
        ans: 2,
        exp: 'NPV measures exact rupee wealth added above cost of capital and avoids IRR reinvestment-rate and scale biases.',
      },
      {
        q: 'Increasing WACC in a DCF valuation while holding projected Free Cash Flows constant will:',
        opts: ['Increase Enterprise Value', 'Decrease Enterprise Value', 'Leave Terminal Value unchanged', 'Double Equity Value'],
        ans: 1,
        exp: 'Higher discount rates reduce the Present Value of all future cash flows and Terminal Value.',
      },
    ],
    cost_tax: [
      {
        q: 'In Marginal Costing, if Selling Price is ₹100 and Variable Cost is ₹60, the P/V (Contribution Margin) Ratio is:',
        opts: ['60%', '40%', '25%', '166%'],
        ans: 1,
        exp: 'P/V Ratio = (Sales - Variable Cost) / Sales = (100 - 60) / 100 = 40%.',
      },
      {
        q: 'Which sequence correctly arrives at Cost of Production in a Cost Sheet?',
        opts: [
          'Prime Cost + Factory Overheads + Admin Overheads (Production)',
          'Sales - Gross Profit - Selling Expenses',
          'Direct Materials + Selling Commission',
          'Fixed Costs + Variable Selling Expenses',
        ],
        ans: 0,
        exp: 'Prime Cost + Works/Factory Overheads = Factory Cost; + Production Admin Overheads = Cost of Production.',
      },
      {
        q: 'When an intra-state sale happens within Karnataka, which GST taxes apply?',
        opts: ['IGST 100%', 'CGST 50% + SGST 50%', 'Customs Duty only', 'UTGST only'],
        ans: 1,
        exp: 'Intra-state supplies split GST equally between Central GST (CGST) and State GST (SGST).',
      },
    ],
    macro_economics: [
      {
        q: 'If Price Elasticity of Demand for a luxury watch is -2.0, cutting price by 10% will change quantity demanded by:',
        opts: ['-20%', '+20%', '+5%', '-5%'],
        ans: 1,
        exp: '%ΔQ = PED × %ΔP = -2.0 × (-10%) = +20% increase in units sold.',
      },
      {
        q: 'Which central bank tool directly forces commercial banks to hold a higher share of deposits as interest-free cash reserves with the RBI?',
        opts: ['Repo Rate', 'Cash Reserve Ratio (CRR)', 'Reverse Repo', 'Bank Rate'],
        ans: 1,
        exp: 'CRR mandates banks park a % of NDTL as cash balances directly with the RBI.',
      },
      {
        q: 'In Balance of Payments (BoP), software export earnings by Infosys and NRI inward remittances are recorded in the:',
        opts: ['Capital Account', 'Current Account', 'Official Reserves only', 'Fiscal Deficit'],
        ans: 1,
        exp: 'Exports of services and unilateral private transfers/remittances belong to the Current Account.',
      },
    ],
    fixed_income_derivatives: [
      {
        q: 'Which bond characteristic produces the HIGHEST Modified Duration (price sensitivity to interest rate changes)?',
        opts: ['2-year maturity, 10% coupon', '10-year maturity, 10% coupon', '20-year maturity, 0% coupon (Zero-Coupon)', '5-year floating-rate note'],
        ans: 2,
        exp: 'Longest maturity combined with lowest (0%) coupon concentrates 100% cash flow at year 20, maximizing duration.',
      },
      {
        q: 'A portfolio manager holding ₹10 Cr of Nifty equities buys Nifty Put Options to cap downside loss below 23,500. This strategy is a:',
        opts: ['Covered Call', 'Protective Put', 'Short Straddle', 'Bull Call Spread'],
        ans: 1,
        exp: 'Long Stock + Long Put = Protective Put (portfolio downside insurance).',
      },
      {
        q: 'Option Gamma is highest for options that are:',
        opts: ['Deep In-the-Money with 1 year left', 'Deep Out-of-the-Money', 'At-the-Money (ATM) close to expiration', 'Zero-coupon strips'],
        ans: 2,
        exp: 'ATM options near expiry experience the fastest rate of change in Delta (highest Gamma).',
      },
    ],
    ib_ma_lbo: [
      {
        q: 'Which valuation metric is capital-structure neutral and preferred for comparing companies with very different debt loads?',
        opts: ['Price / Earnings (P/E)', 'Price / Book (P/B)', 'EV / EBITDA', 'Dividend Yield'],
        ans: 2,
        exp: 'EV/EBITDA compares total Enterprise Value (Debt + Equity - Cash) to pre-interest, pre-tax operating cash earnings.',
      },
      {
        q: 'In an LBO, what typically contributes the HIGHEST credit comfort to Senior Term Loan A lenders?',
        opts: ['High Terminal Multiple assumption', 'Strong predictable Free Cash Flow & rapid debt paydown (DSCR ≥ 1.5x)', 'Aggressive R&D capitalization', 'Zero management rollover equity'],
        ans: 1,
        exp: 'LBO lenders rely on steady recurring cash generation to service and amortize principal safely.',
      },
      {
        q: 'In Venture Capital, a "1x Non-Participating Liquidation Preference" means at exit the investor chooses:',
        opts: ['Both 1x money back AND % equity share', 'Higher of 1x invested capital OR converting to % common equity', 'Only founder salary reduction', 'Zero voting rights'],
        ans: 1,
        exp: 'Non-participating preferred holders take either their 1x liquidation preference or convert into common shares, whichever pays more.',
      },
    ],
    personal_finance: [
      {
        q: 'By the Rule of 72, approximately how many years does money take to DOUBLE at a 9% annual compounded return?',
        opts: ['6 years', '8 years', '10 years', '12 years'],
        ans: 1,
        exp: 'Rule of 72: 72 / 9% ≈ 8 years.',
      },
      {
        q: 'What is the ideal FIRST step before starting high-volatility equity SIPs?',
        opts: ['Take a personal loan to invest', 'Build a 6-month liquid Emergency Fund + pure Term & Health Insurance', 'Buy deep OTM weekly options', 'Invest 100% in illiquid plots'],
        ans: 1,
        exp: 'An emergency buffer and term/health insurance prevent forced liquidation of equity during downturns.',
      },
      {
        q: 'On a 20-year home loan, making one extra EMI principal prepayment every year primarily achieves:',
        opts: ['Increases total interest paid', 'Slashes years off the loan tenure and saves substantial cumulative interest', 'Hurts credit score', 'Converts loan to flat rate'],
        ans: 1,
        exp: 'Direct principal prepayments permanently eliminate compounding interest across all remaining years.',
      },
    ],
  };

  const bank = conceptualBank[domain];
  const picked = bank[(setNumber + qIndex) % bank.length];
  return {
    id: qId,
    quizId: seedKey,
    topic: `${chapterTitle} · Conceptual MCQ`,
    format: 'single_choice',
    difficulty,
    marks,
    negativeMarks: neg,
    prompt: `[Set ${setNumber} Q${qIndex + 1}] ${picked.q}`,
    options: picked.opts,
    correctAnswers: [picked.ans],
    explanation: picked.exp,
    stepByStepSolution: picked.exp,
  };
}

export function generatePracticeSetQuestions(
  chapterId: string,
  chapterTitle: string,
  setNumber: number,
  count = 20
): QuizQuestion[] {
  const domain = resolveChapterDomain(chapterId, chapterTitle);
  const difficulty = getSetDifficulty(setNumber);
  return Array.from({ length: count }, (_, qIdx) =>
    createParametricQuestion(domain, chapterTitle, setNumber, qIdx, difficulty, `${chapterId}`)
  );
}

export function generateSubjectQuizQuestions(
  quizId: string,
  domain: DomainCluster,
  subjectLabel: string,
  count: number,
  difficulty: DifficultyLevel,
  seedOffset = 1
): QuizQuestion[] {
  // For quizzes/proctored exams, keep questions objective + numerical (auto-gradable with exact instant scoring!)
  const objFormats: QuestionFormat[] = [
    'single_choice',
    'numerical',
    'multiple_select',
    'true_false',
    'assertion_reason',
    'statement_interpretation',
  ];
  return Array.from({ length: count }, (_, idx) => {
    const q = createParametricQuestion(
      domain,
      subjectLabel,
      seedOffset + Math.floor(idx / 10),
      idx,
      difficulty,
      `${quizId}-${seedOffset}`
    );
    if (q.format === 'subjective') {
      // Swap subjective slot inside auto-graded timed/proctored exams for auto-gradable objective/numerical question
      const replacement = createParametricQuestion(
        domain,
        subjectLabel,
        seedOffset + Math.floor(idx / 10) + 11,
        idx + (idx % 2 === 0 ? 1 : 3),
        difficulty,
        `${quizId}-auto-${objFormats[idx % objFormats.length]}`
      );
      if (replacement.format !== 'subjective') {
        return { ...replacement, id: `${quizId}-q-${idx + 1}`, quizId };
      }
      return {
        ...q,
        id: `${quizId}-q-${idx + 1}`,
        quizId,
        format: 'true_false',
        options: ['True', 'False'],
        correctAnswers: [idx % 2],
        prompt: `[Exam Q${idx + 1}] True or False: In ${subjectLabel}, cash flow verification and risk-adjusted discounting remain mandatory even when accrual accounting profit appears positive.`,
        explanation: 'True. Cash conversion and discount-rate discipline prevent accounting illusions.',
      };
    }
    return { ...q, id: `${quizId}-q-${idx + 1}`, quizId };
  });
}
