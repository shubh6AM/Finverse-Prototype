import { DifficultyLevel, QuizDefinition, QuizQuestion } from './types';
import { DomainCluster, generateSubjectQuizQuestions } from './practice-sets-engine';

export interface QuizTierPreset {
  id: string;
  tierGroup: 'Foundation' | 'Medium' | 'Advanced';
  label: string;
  questionCount: number;
  durationMinutes: number;
  difficulty: DifficultyLevel;
  negativeMarking: boolean;
}

export const QUIZ_TIER_PRESETS: QuizTierPreset[] = [
  {
    id: 'tier-easy-5-10',
    tierGroup: 'Foundation',
    label: '5 Questions · 10 Min (Warmup)',
    questionCount: 5,
    durationMinutes: 10,
    difficulty: 'Beginner',
    negativeMarking: false,
  },
  {
    id: 'tier-easy-10-20',
    tierGroup: 'Foundation',
    label: '10 Questions · 20 Min (Concept Check)',
    questionCount: 10,
    durationMinutes: 20,
    difficulty: 'Elementary',
    negativeMarking: false,
  },
  {
    id: 'tier-easy-30-60',
    tierGroup: 'Foundation',
    label: '30 Questions · 60 Min (Foundation Paper)',
    questionCount: 30,
    durationMinutes: 60,
    difficulty: 'Elementary',
    negativeMarking: false,
  },
  {
    id: 'tier-med-5-5',
    tierGroup: 'Medium',
    label: '5 Questions · 5 Min (Speed Blitz)',
    questionCount: 5,
    durationMinutes: 5,
    difficulty: 'Intermediate',
    negativeMarking: true,
  },
  {
    id: 'tier-med-10-10',
    tierGroup: 'Medium',
    label: '10 Questions · 10 Min (Rapid Drill)',
    questionCount: 10,
    durationMinutes: 10,
    difficulty: 'Intermediate',
    negativeMarking: true,
  },
  {
    id: 'tier-med-30-45',
    tierGroup: 'Medium',
    label: '30 Questions · 45 Min (Medium Exam)',
    questionCount: 30,
    durationMinutes: 45,
    difficulty: 'Intermediate',
    negativeMarking: true,
  },
  {
    id: 'tier-adv-30-60',
    tierGroup: 'Advanced',
    label: '30 Questions · 60 Min (Advanced Drill)',
    questionCount: 30,
    durationMinutes: 60,
    difficulty: 'Advanced',
    negativeMarking: true,
  },
  {
    id: 'tier-adv-60-120',
    tierGroup: 'Advanced',
    label: '60 Questions · 120 Min (Professional Mock)',
    questionCount: 60,
    durationMinutes: 120,
    difficulty: 'Advanced',
    negativeMarking: true,
  },
  {
    id: 'tier-adv-100-180',
    tierGroup: 'Advanced',
    label: '100 Questions · 180 Min (Grand Full Exam)',
    questionCount: 100,
    durationMinutes: 180,
    difficulty: 'Expert',
    negativeMarking: true,
  },
];

export const SUBJECT_QUIZ_DOMAINS: {
  id: DomainCluster;
  label: string;
  description: string;
}[] = [
  {
    id: 'accounting',
    label: 'Financial Accounting & Journals',
    description: 'Double-entry, BRS, Depreciation, Bills, Rectification & Sole Proprietorship Final Accounts',
  },
  {
    id: 'ratios_statements',
    label: 'Financial Statements & Ratio Analysis',
    description: 'Schedule III, DuPont ROE, Cash Flow Statements (Ind AS 7) & Liquidity Diagnostics',
  },
  {
    id: 'corporate_tvm_dcf',
    label: 'Corporate Finance, WACC & DCF Valuation',
    description: 'TVM, NPV/IRR, CAPM WACC, FCFF/FCFE & Terminal Value Sensitivity',
  },
  {
    id: 'cost_tax',
    label: 'Cost Accounting, Marginal Costing & GST',
    description: 'Cost Sheets, Break-Even CVP, Margin of Safety, GST Input Tax Credit & Direct Tax',
  },
  {
    id: 'fixed_income_derivatives',
    label: 'Fixed Income, Derivatives & Portfolio Risk',
    description: 'Bond Pricing, Duration, Convexity, Put-Call Parity & Option Greeks',
  },
  {
    id: 'ib_ma_lbo',
    label: 'Investment Banking, M&A, LBO & VC',
    description: 'Accretion/Dilution, EV Bridges, LBO Debt Waterfalls, DSCR & Term Sheets',
  },
  {
    id: 'macro_economics',
    label: 'Macroeconomics, RBI Policy & Markets',
    description: 'GDP, Money Multiplier, CRR/SLR/Repo, Fiscal Deficit & Balance of Payments',
  },
  {
    id: 'personal_finance',
    label: 'Personal Wealth, SIP & Loan Amortization',
    description: 'Step-Up SIP, Inflation, Term Insurance, Reducing Balance EMI & CIBIL Health',
  },
];

// 6 Core Subjects x 5 Full-Length Final Proctored Exams = 30 Proctored Final Tests
export interface ProctoredExamConfig extends QuizDefinition {
  domain: DomainCluster;
  questionCount: number;
}

export const PROCTORED_FINAL_EXAMS: ProctoredExamConfig[] = SUBJECT_QUIZ_DOMAINS.slice(0, 6).flatMap(
  (subj, sIdx) =>
    [1, 2, 3, 4, 5].map((testNum) => {
      const counts = [50, 60, 75, 90, 100];
      const mins = [90, 105, 120, 150, 180];
      const diffs: DifficultyLevel[] = ['Intermediate', 'Intermediate', 'Advanced', 'Advanced', 'Expert'];
      return {
        id: `proctored-${subj.id}-test-${testNum}`,
        title: `${subj.label} — Final Proctored Exam #${testNum}`,
        category: 'Proctored Final Exam',
        subjectName: subj.label,
        testNumber: testNum,
        isProctored: true,
        domain: subj.id,
        questionCount: counts[testNum - 1],
        difficulty: diffs[testNum - 1],
        durationMinutes: mins[testNum - 1],
        negativeMarkingEnabled: true,
        description: `Full-length proctored certification test ${testNum}/5 covering ${subj.description}. Strict anti-cheating lockdown active (${counts[testNum - 1]} Questions · ${mins[testNum - 1]} Min).`,
        questionIds: Array.from({ length: counts[testNum - 1] }, (_, i) => `proctored-${sIdx}-${testNum}-q-${i + 1}`),
      };
    })
);

export function buildTierQuizQuestions(
  domain: DomainCluster,
  subjectLabel: string,
  tier: QuizTierPreset,
  retakeSeed: number
): QuizQuestion[] {
  return generateSubjectQuizQuestions(
    `${domain}-${tier.id}`,
    domain,
    subjectLabel,
    tier.questionCount,
    tier.difficulty,
    retakeSeed
  );
}

export function buildProctoredExamQuestions(
  exam: ProctoredExamConfig,
  retakeSeed = 1
): QuizQuestion[] {
  return generateSubjectQuizQuestions(
    exam.id,
    exam.domain,
    exam.subjectName || exam.title,
    exam.questionCount,
    exam.difficulty,
    (exam.testNumber || 1) * 17 + retakeSeed
  );
}

export function shuffleQuizQuestionsAndOptions(questions: QuizQuestion[]): QuizQuestion[] {
  const cloned = questions.map((q) => {
    // Shuffle options only for single_choice / multiple_select / statement_interpretation (keep True/False and standard Assertion-Reason A/B/C/D order intuitive, or shuffle single/multi!)
    if (
      q.options &&
      q.options.length > 2 &&
      (q.format === 'single_choice' || q.format === 'multiple_select' || q.format === 'statement_interpretation')
    ) {
      const indexed = q.options.map((opt, idx) => ({ opt, idx }));
      for (let i = indexed.length - 1; i > 0; i -= 1) {
        const j = Math.floor(Math.random() * (i + 1));
        [indexed[i], indexed[j]] = [indexed[j], indexed[i]];
      }
      const remappedAnswers = q.correctAnswers.map((origIdx) =>
        indexed.findIndex((item) => item.idx === Number(origIdx))
      );
      return {
        ...q,
        options: indexed.map((item) => item.opt),
        correctAnswers: remappedAnswers,
      };
    }
    return { ...q };
  });

  for (let i = cloned.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [cloned[i], cloned[j]] = [cloned[j], cloned[i]];
  }
  return cloned;
}
