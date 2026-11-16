import { CurriculumCourse, LessonDefinition } from './types';
import { EXTENDED_LESSONS } from './lessons-extended';

export const CURRICULUM_COURSES: CurriculumCourse[] = [
  {
    id: 'class-11-commerce',
    title: 'Class 11 Financial Accounting & Business Foundations',
    educationLevel: 'School Commerce',
    qualification: 'Class 11 Commerce',
    difficulty: 'Beginner',
    description:
      'Master double-entry bookkeeping, journal entries, ledger posting, trial balance, BRS, depreciation, and final financial statements from scratch.',
    prerequisites: ['Basic arithmetic', 'Curiosity about how businesses track money'],
    sourceVersion: 'FINVERSE Original Curriculum v2.4 (Non-accredited educational guide)',
    subjects: [
      {
        id: 'c11-acct',
        name: 'Financial Accounting',
        chapters: [
          { id: 'c11-ch1', title: 'Introduction & Theory Base of Accounting', lessonId: 'lesson-accounting-theory', status: 'published', estimatedMinutes: 30 },
          { id: 'c11-ch2', title: 'Recording of Transactions, Journal & Ledger', lessonId: 'lesson-accounting-equation', status: 'published', estimatedMinutes: 30 },
          { id: 'c11-ch3', title: 'Trial Balance & Cash Book', lessonId: 'lesson-brs-cashbook', status: 'published', estimatedMinutes: 25 },
          { id: 'c11-ch4', title: 'Bank Reconciliation Statement (BRS)', lessonId: 'lesson-brs-cashbook', status: 'published', estimatedMinutes: 30 },
          { id: 'c11-ch5', title: 'Depreciation, Provisions & Reserves', lessonId: 'lesson-depreciation', status: 'published', estimatedMinutes: 35 },
          { id: 'c11-ch6', title: 'Bills of Exchange & Rectification of Errors', lessonId: 'lesson-bills-rectification', status: 'published', estimatedMinutes: 30 },
          { id: 'c11-ch7', title: 'Financial Statements of Sole Proprietorship', lessonId: 'lesson-sole-prop-statements', status: 'published', estimatedMinutes: 35 },
        ],
      },
      {
        id: 'c11-econ',
        name: 'Economics & Business Studies',
        chapters: [
          { id: 'c11-ec1', title: 'Introduction to Economics & Statistics', lessonId: 'lesson-economics-stats', status: 'published', estimatedMinutes: 30 },
          { id: 'c11-ec2', title: 'Forms of Business Organisation & Finance Basics', lessonId: 'lesson-economics-stats', status: 'published', estimatedMinutes: 25 },
        ],
      },
    ],
  },
  {
    id: 'class-12-commerce',
    title: 'Class 12 Corporate Accounting & Ratio Analysis',
    educationLevel: 'School Commerce',
    qualification: 'Class 12 Commerce',
    difficulty: 'Elementary',
    description:
      'Partnership accounting, share capital, debentures, company financial statement analysis, accounting ratios, cash flow statements, and macroeconomics.',
    prerequisites: ['Class 11 Financial Accounting'],
    sourceVersion: 'FINVERSE Original Curriculum v3.0 (Non-accredited educational guide)',
    subjects: [
      {
        id: 'c12-corp',
        name: 'Analysis of Financial Statements',
        chapters: [
          { id: 'c12-ch1', title: 'Accounting Ratios (Liquidity, Solvency & Profitability)', lessonId: 'lesson-accounting-ratios', status: 'published', estimatedMinutes: 30 },
          { id: 'c12-ch2', title: 'Cash Flow Statements (Operating, Investing, Financing)', lessonId: 'lesson-accounting-ratios', status: 'published', estimatedMinutes: 35 },
          { id: 'c12-ch3', title: 'Accounting for Partnership Firms & Share Capital', lessonId: 'lesson-partnership-shares-debentures', status: 'published', estimatedMinutes: 40 },
          { id: 'c12-ch4', title: 'Issue of Debentures & Common Size Statements', lessonId: 'lesson-partnership-shares-debentures', status: 'published', estimatedMinutes: 35 },
        ],
      },
      {
        id: 'c12-macro',
        name: 'Macroeconomics & Business Finance',
        chapters: [
          { id: 'c12-mc1', title: 'National Income, Money & Banking', lessonId: 'lesson-macro-banking-bop', status: 'published', estimatedMinutes: 35 },
          { id: 'c12-mc2', title: 'Government Budget & Balance of Payments', lessonId: 'lesson-macro-banking-bop', status: 'published', estimatedMinutes: 30 },
        ],
      },
    ],
  },
  {
    id: 'ug-bcom-bba',
    title: 'B.Com & BBA Finance Core Mastery',
    educationLevel: 'Undergraduate',
    qualification: 'B.Com / BBA Finance / Economics',
    difficulty: 'Intermediate',
    description:
      'Corporate finance, time value of money, capital budgeting (NPV/IRR), cost accounting, taxation, business law, and financial markets.',
    prerequisites: ['Basic financial statements', 'High school mathematics'],
    sourceVersion: 'FINVERSE Original Curriculum v3.0',
    subjects: [
      {
        id: 'ug-fm',
        name: 'Financial Management & Capital Budgeting',
        chapters: [
          { id: 'ug-ch1', title: 'Time Value of Money, NPV & IRR Decisions', lessonId: 'lesson-tvm-npv', status: 'published', estimatedMinutes: 35 },
          { id: 'ug-ch2', title: 'Cost of Capital (WACC) & Capital Structure', lessonId: 'lesson-dcf-valuation', status: 'published', estimatedMinutes: 35 },
          { id: 'ug-ch3', title: 'Cost Accounting, Marginal Costing & Cost Sheets', lessonId: 'lesson-cost-tax-law', status: 'published', estimatedMinutes: 40 },
          { id: 'ug-ch4', title: 'GST, Direct Taxation & Corporate Governance', lessonId: 'lesson-cost-tax-law', status: 'published', estimatedMinutes: 35 },
        ],
      },
      {
        id: 'ug-econ',
        name: 'Econometrics & Financial Markets',
        chapters: [
          { id: 'ug-ec1', title: 'Microeconomics, Macroeconomics & Monetary Policy', lessonId: 'lesson-macro-banking-bop', status: 'published', estimatedMinutes: 35 },
          { id: 'ug-ec2', title: 'Investment Management & Risk Fundamentals', lessonId: 'lesson-fixed-income-risk', status: 'published', estimatedMinutes: 35 },
        ],
      },
    ],
  },
  {
    id: 'prof-certifications',
    title: 'Professional Track: CA, CFA, FRM, CMA, ACCA & NISM',
    educationLevel: 'Professional Qualifications',
    qualification: 'CA / CFA / FRM / CMA / CS / ACCA / CPA / CFP / NISM / NCFM / CMT',
    difficulty: 'Advanced',
    description:
      'Structured analytical preparation across global and Indian finance certifications with numerical drills, valuation frameworks, and ethics.',
    prerequisites: ['Undergraduate accounting & corporate finance'],
    sourceVersion: 'FINVERSE Practice Syllabus v3.0 (Independent study aid — not officially affiliated with ICAI, CFA Institute, GARP, or SEBI)',
    disclaimer:
      'Independent original study content. FINVERSE does not claim official accreditation or reproduce copyrighted exam papers.',
    subjects: [
      {
        id: 'prof-cfa',
        name: 'Equity Valuation & Corporate Issuers (CFA / CA Final)',
        chapters: [
          { id: 'prof-ch1', title: 'Discounted Cash Flow (FCFF / FCFE) & WACC Modelling', lessonId: 'lesson-dcf-valuation', status: 'published', estimatedMinutes: 45 },
          { id: 'prof-ch2', title: 'Fixed Income Pricing, Duration & Credit Risk (FRM / CFA)', lessonId: 'lesson-fixed-income-risk', status: 'published', estimatedMinutes: 45 },
          { id: 'prof-ch3', title: 'Derivatives, Options & Hedging Strategies (NISM / CFA)', lessonId: 'lesson-derivatives-hedging', status: 'published', estimatedMinutes: 45 },
        ],
      },
      {
        id: 'prof-ca',
        name: 'Financial Reporting, Audit & Taxation (CA / ACCA / CPA)',
        chapters: [
          { id: 'prof-ca1', title: 'Consolidated Financial Statements & Ratio Diagnostics', lessonId: 'lesson-accounting-ratios', status: 'published', estimatedMinutes: 35 },
          { id: 'prof-ca2', title: 'Audit Evidence, Internal Controls & Corporate Law', lessonId: 'lesson-accounting-theory', status: 'published', estimatedMinutes: 35 },
        ],
      },
    ],
  },
  {
    id: 'mba-finance',
    title: 'MBA Finance, Investment Banking & Corporate Valuation',
    educationLevel: 'Postgraduate & MBA',
    qualification: 'MBA Finance & Advanced Electives',
    difficulty: 'Expert',
    description:
      'Executive-level corporate finance, three-statement modelling, M&A accretion/dilution, LBO structuring, private equity, and CFO capital allocation.',
    prerequisites: ['Financial statement analysis', 'Time value of money'],
    sourceVersion: 'FINVERSE Executive Track v3.0',
    subjects: [
      {
        id: 'mba-ib',
        name: 'Mergers, Acquisitions & LBO Structuring',
        chapters: [
          { id: 'mba-ch1', title: 'M&A Deal Structuring, Synergies & EPS Accretion/Dilution', lessonId: 'lesson-ma-lbo', status: 'published', estimatedMinutes: 45 },
          { id: 'mba-ch2', title: 'Leveraged Buyouts (LBO) & Debt Waterfall Mechanics', lessonId: 'lesson-ma-lbo', status: 'published', estimatedMinutes: 45 },
          { id: 'mba-ch3', title: 'Venture Capital, Private Equity & Project Finance', lessonId: 'lesson-vc-pe-treasury', status: 'published', estimatedMinutes: 45 },
          { id: 'mba-ch4', title: 'ESG, Structured Finance & Treasury Risk Management', lessonId: 'lesson-vc-pe-treasury', status: 'published', estimatedMinutes: 40 },
        ],
      },
    ],
  },
  {
    id: 'career-personal-wealth',
    title: 'Practical Wealth Management & Personal Finance',
    educationLevel: 'Career Specializations',
    qualification: 'Wealth Manager / CFP / Personal Mastery',
    difficulty: 'Beginner',
    description:
      'Compounding, SIP wealth planning, asset allocation, loan amortization, inflation protection, insurance sizing, and tax awareness.',
    prerequisites: ['None — designed for every learner'],
    sourceVersion: 'FINVERSE Practical Finance v3.0',
    subjects: [
      {
        id: 'pf-sub1',
        name: 'Personal Wealth & Portfolio Architecture',
        chapters: [
          { id: 'pf-ch1', title: 'SIP Compounding, Inflation & Asset Allocation', lessonId: 'lesson-sip-compounding', status: 'published', estimatedMinutes: 25 },
          { id: 'pf-ch2', title: 'Debt Management, Credit Cards & Loan Amortization', lessonId: 'lesson-debt-amortization', status: 'published', estimatedMinutes: 25 },
        ],
      },
    ],
  },
];

const BASE_LESSONS: LessonDefinition[] = [
  {
    id: 'lesson-accounting-equation',
    courseId: 'class-11-commerce',
    chapterName: 'Recording of Transactions & Journal Entries',
    title: 'The Accounting Equation & Double-Entry Journal Mastery',
    difficulty: 'Beginner',
    estimatedMinutes: 25,
    prerequisites: ['Basic addition and subtraction', 'Understanding of cash vs credit purchases'],
    learningObjectives: [
      'State and verify the fundamental accounting equation: Assets = Liabilities + Owner Equity.',
      'Apply modern Debit and Credit rules across Assets, Liabilities, Equity, Revenue, and Expenses.',
      'Record multi-part business transactions into balanced Journal Entries.',
      'Trace how a transaction immediately alters the Balance Sheet without breaking balance.',
    ],
    formulas: [
      { name: 'Fundamental Accounting Equation', expression: 'Assets = Liabilities + Equity', meaning: 'Every rupee of company resources (Assets) is funded either by lenders/creditors (Liabilities) or owners (Equity).' },
      { name: 'Expanded Equation', expression: 'Assets = Liabilities + Capital + Revenues - Expenses - Drawings', meaning: 'Shows how day-to-day income and expenses flow directly into owner equity.' },
    ],
    interactiveDemoType: 'accounting_equation',
    additionalReading: [
      'Accounting Lab: Practice 5 live journal entries with real-time Trial Balance updates.',
      'Golden Rules vs Modern Approach: Why institutional analysts prefer the 5-category Modern Classification.',
    ],
    nextRecommendedLessonId: 'lesson-accounting-ratios',
    quizId: 'quiz-accounting-basics',
    sourceVersion: 'FINVERSE Original Lesson v2.4',
    knowledgeCheck: [
      {
        question: 'A firm buys machinery worth ₹5,00,000, paying ₹1,00,000 in cash and ₹4,00,000 on credit. What is the net change in Total Assets?',
        options: ['Increase by ₹5,00,000', 'Increase by ₹4,00,000', 'Increase by ₹1,00,000', 'No change in Total Assets'],
        correctIndex: 1,
        explanation: 'Machinery (Asset) increases by ₹5,00,000 while Cash (Asset) decreases by ₹1,00,000. Net Asset increase = ₹4,00,000, matching the ₹4,00,000 Liability created.',
      },
      {
        question: 'Which normal balance does an Expense account carry?',
        options: ['Credit balance', 'Debit balance', 'Zero balance always', 'Liability balance'],
        correctIndex: 1,
        explanation: 'Under modern accounting rules, Assets and Expenses increase with a Debit and decrease with a Credit.',
      },
    ],
    content: {
      English: {
        topicIntro:
          'Every financial statement in the world — from a neighborhood kirana store to Tata Consultancy Services — rests on one unbreakable rule: every financial event has two equal and opposite sides.',
        whyItMatters:
          'Without double-entry bookkeeping, a business cannot tell whether cash came from profitable sales, a bank loan, or owner capital. Mastering Debits and Credits lets you read any company Balance Sheet like an X-ray.',
        simpleExplanation:
          'Think of a weighing scale. On the left side sits everything the business owns (Assets). On the right side sits who supplied the money for those assets: outsiders (Liabilities) plus the owners (Equity). Whenever something changes on one side, an equal adjustment keeps the scale balanced.',
        detailedExplanation:
          'Under the Modern Classification, every account falls into one of five buckets: Assets, Expenses, Liabilities, Equity (Capital), and Revenue. Assets and Expenses increase on Debit (Dr) and decrease on Credit (Cr). Liabilities, Equity, and Revenue increase on Credit (Cr) and decrease on Debit (Dr). Every journal entry must have Total Debits = Total Credits.',
        realWorldExample:
          'When a café buys an espresso machine for ₹2,00,000 on 30-day credit from a supplier, Equipment (Asset) rises by ₹2,00,000 (Debit) and Accounts Payable (Liability) rises by ₹2,00,000 (Credit).',
        indianExample:
          'Mehta Textiles Pvt. Ltd. (Surat) purchases a weaving machine for ₹5,00,000. It pays ₹1,00,000 via NEFT from its HDFC Bank account and records ₹4,00,000 as payable to Lakshmi Machine Works. Machinery A/c Dr ₹5,00,000; To Bank A/c ₹1,00,000; To Creditors (Lakshmi Machine Works) A/c ₹4,00,000.',
        internationalExample:
          'An Austin SaaS startup raises $500,000 in seed equity and purchases $60,000 of cloud hardware upfront in cash. First entry: Cash Dr $500,000 / Common Equity Cr $500,000. Second entry: Hardware Asset Dr $60,000 / Cash Cr $60,000. Total Assets remain $500,000.',
        stepByStepCalc:
          'Step 1: Identify accounts affected → Machinery (Asset), Bank (Asset), Vendor Payable (Liability).\nStep 2: Apply rules → Asset increasing (Machinery +₹5,00,000 = Debit); Asset decreasing (Bank -₹1,00,000 = Credit); Liability increasing (Payable +₹4,00,000 = Credit).\nStep 3: Check equality → Total Debit (₹5,00,000) = Total Credit (₹1,00,000 + ₹4,00,000).\nStep 4: Net equation check → ΔAssets (+₹4,00,000) = ΔLiabilities (+₹4,00,000) + ΔEquity (₹0).',
        practicalExercisePrompt:
          'Open the Accounting Lab or test right below: Record ₹2,50,000 goods purchased for resale, paying ₹50,000 cash and ₹2,00,000 on credit. Which accounts are Debited and Credited?',
        practicalExerciseSolutionHint:
          'Hint: Inventory/Purchases increases (Asset/Expense rule → Debit ₹2,50,000). Cash decreases (Credit ₹50,000) and Trade Payables increases (Credit ₹2,00,000).',
        miniCaseStudy:
          'A young D2C founder saw ₹18,00,000 in the company bank account and assumed the business made ₹18,00,000 profit. Upon checking the double-entry ledger, ₹12,00,000 was an unpaid short-term working capital loan and ₹4,00,000 was customer advance deposits — true earned equity was only ₹2,00,000.',
        summaryNotes: [
          'Assets = Liabilities + Equity must hold true after every single transaction.',
          'Debit = Increase in Assets or Expenses; Decrease in Liabilities, Equity, or Revenue.',
          'Credit = Increase in Liabilities, Equity, or Revenue; Decrease in Assets or Expenses.',
          'Always verify Total Dr == Total Cr before posting to Ledger.',
        ],
        advancedApplications:
          'In corporate M&A and financial modelling, double-entry logic guarantees that Net Income flows into Retained Earnings, while Working Capital changes link the Income Statement, Balance Sheet, and Cash Flow Statement.',
      },
      Hinglish: {
        topicIntro:
          'Duniya ki har company ki accounting — chahe ek local kirana shop ho ya Tata Consultancy Services — ek simple rule par chalti hai: har financial transaction ke do equal aur opposite sides hote hain.',
        whyItMatters:
          'Agar double-entry system na ho, toh business ko kabhi samajh nahi aayega ki bank mein aaya paisa profit se aaya hai, loan se aaya hai, ya owner ke capital se. Debits aur Credits samajhne se aap kisi bhi Balance Sheet ko X-ray ki tarah padh sakte hain.',
        simpleExplanation:
          'Ek tarazu (weighing scale) sochiye. Left side par wo sab hai jo business own karta hai (Assets). Right side par wo log hain jinhone paisa diya hai: outsiders (Liabilities) aur owners (Equity). Jab bhi ek side badalti hai, doosri side automatically balance karti hai.',
        detailedExplanation:
          'Modern Rules ke hisaab se har account 5 categories mein aata hai: Assets, Expenses, Liabilities, Equity aur Revenue. Assets aur Expenses badhne par Debit (Dr) aur ghatne par Credit (Cr) hote hain. Liabilities, Equity aur Revenue badhne par Credit (Cr) aur ghatne par Debit (Dr) hote hain.',
        realWorldExample:
          'Agar ek café ₹2,00,000 ki espresso machine 30-day credit par kharidta hai, toh Equipment (Asset) ₹2,00,000 se Debit hoga aur Supplier Payable (Liability) ₹2,00,000 se Credit hoga.',
        indianExample:
          'Mehta Textiles Pvt. Ltd. (Surat) ne ₹5,00,000 ki machinery kharidi. ₹1,00,000 turant HDFC Bank se NEFT kiya aur ₹4,00,000 baad mein dene ke liye payable rakha. Entry: Machinery A/c Dr ₹5,00,000; To Bank A/c ₹1,00,000; To Creditors A/c ₹4,00,000.',
        internationalExample:
          'Ek US SaaS startup ne $500,000 equity raise ki aur usmein se $60,000 cash dekar server hardware kharida. Total Assets abhi bhi $500,000 hi rahenge ($440,000 Cash + $60,000 Hardware).',
        stepByStepCalc:
          'Step 1: Accounts pehchano → Machinery (Asset), Bank (Asset), Payable (Liability).\nStep 2: Rules lagao → Machinery badhi (+₹5,00,000 = Dr), Bank ghata (-₹1,00,000 = Cr), Liability badhi (+₹4,00,000 = Cr).\nStep 3: Total check → Total Dr (₹5,00,000) == Total Cr (₹5,00,000).\nStep 4: Equation check → Net Assets (+₹4,00,000) = Liabilities (+₹4,00,000).',
        practicalExercisePrompt:
          'Exercise: Agar company ₹2,50,000 ka maal (goods) kharidti hai, ₹50,000 cash deti hai aur ₹2,00,000 udhaar rakhti hai, toh Debit aur Credit kya hoga?',
        practicalExerciseSolutionHint:
          'Hint: Inventory/Purchases badhne se Debit hoga (₹2,50,000). Cash ghatne se Credit (₹50,000) aur Creditors badhne se Credit (₹2,00,000) honge.',
        miniCaseStudy:
          'Ek D2C founder ne bank mein ₹18,00,000 dekh kar socha ki ₹18,00,000 profit hua hai. Ledger check karne par pata chala ki ₹12,00,000 working capital loan tha aur ₹4,00,000 customer advance — asli earned equity sirf ₹2,00,000 thi.',
        summaryNotes: [
          'Har transaction ke baad Assets = Liabilities + Equity barabar rehna chahiye.',
          'Assets aur Expenses badhein toh Debit, ghatein toh Credit.',
          'Liabilities, Equity aur Revenue badhein toh Credit, ghatein toh Debit.',
          'Ledger posting se pehle hamesha Dr = Cr verify karein.',
        ],
        advancedApplications:
          'Corporate financial modelling aur M&A mein yahi double-entry logic Income Statement, Balance Sheet aur Cash Flow Statement ko 100% link rakhta hai.',
      },
      Hindi: {
        topicIntro:
          'विश्व के प्रत्येक व्यवसाय का लेखांकन — चाहे वह एक स्थानीय दुकान हो या टाटा कंसल्टेंसी सर्विसेज — एक अटूट सिद्धांत पर आधारित है: हर वित्तीय लेनदेन के दो समान और विपरीत पहलू होते हैं।',
        whyItMatters:
          'दोहरी प्रविष्टि प्रणाली (Double-Entry System) के बिना कोई व्यवसाय यह नहीं जान सकता कि बैंक में आया पैसा मुनाफे से आया है, ऋण से या मालिक की पूंजी से। डेबिट और क्रेडिट की समझ आपको किसी भी बैलेंस शीट को गहराई से पढ़ने की क्षमता देती है।',
        simpleExplanation:
          'इसे एक तराजू की तरह समझें। बाईं ओर व्यवसाय की सभी संपत्तियां (Assets) हैं। दाईं ओर वे स्रोत हैं जिनसे पैसा आया है: बाहरी देनदारियां (Liabilities) और मालिक की पूंजी (Equity)। हर लेनदेन के बाद दोनों पलड़े बराबर रहते हैं।',
        detailedExplanation:
          'आधुनिक नियमों के अनुसार सभी खाते 5 श्रेणियों में आते हैं: संपत्ति (Assets), व्यय (Expenses), देनदारियां (Liabilities), पूंजी (Equity) और आय (Revenue)। संपत्ति और व्यय बढ़ने पर डेबिट (Dr) और घटने पर क्रेडिट (Cr) होते हैं। देनदारियां, पूंजी और आय बढ़ने पर क्रेडिट (Cr) और घटने पर डेबिट (Dr) होते हैं।',
        realWorldExample:
          'यदि एक कैफे ₹2,00,000 की मशीन 30 दिनों के उधार पर खरीदता है, तो मशीन (संपत्ति) ₹2,00,000 से डेबिट होगी और देनदारी (Creditors) ₹2,00,000 से क्रेडिट होगी।',
        indianExample:
          'मेहता टेक्सटाइल्स प्रा. लि. (सूरत) ने ₹5,00,000 की मशीन खरीदी। ₹1,00,000 का भुगतान तुरंत बैंक से किया और ₹4,00,000 उधार रखे। जर्नल प्रविष्टि: Machinery A/c Dr ₹5,00,000; To Bank A/c ₹1,00,000; To Creditors A/c ₹4,00,000।',
        internationalExample:
          'एक अमेरिकी स्टार्टअप ने $500,000 की इक्विटी जुटाई और $60,000 नकद देकर सर्वर खरीदे। कुल संपत्तियां $500,000 ही रहेंगी ($440,000 नकद + $60,000 हार्डवेयर)।',
        stepByStepCalc:
          'चरण 1: खाते पहचानें → Machinery (संपत्ति), Bank (संपत्ति), Payable (देनदारी)।\nचरण 2: नियम लगाएं → Machinery बढ़ी (+₹5,00,000 = Dr), Bank घटा (-₹1,00,000 = Cr), देनदारी बढ़ी (+₹4,00,000 = Cr)।\nचरण 3: योग जांच → कुल डेबिट (₹5,00,000) = कुल क्रेडिट (₹5,00,000)।',
        practicalExercisePrompt:
          'अभ्यास: यदि कंपनी ₹2,50,000 का माल खरीदती है, ₹50,000 नकद देती है और ₹2,00,000 उधार रखती है, तो डेबिट और क्रेडिट प्रविष्टि क्या होगी?',
        practicalExerciseSolutionHint:
          'संकेत: Purchases/Inventory बढ़ने पर डेबिट (₹2,50,000), Cash घटने पर क्रेडिट (₹50,000) और Creditors बढ़ने पर क्रेडिट (₹2,00,000)।',
        miniCaseStudy:
          'एक स्टार्टअप संस्थापक ने बैंक में ₹18,00,000 देखकर सोचा कि यह शुद्ध लाभ है। खाते जांचने पर पता चला कि ₹12,00,000 बैंक ऋण और ₹4,00,000 ग्राहक अग्रिम थे — वास्तविक अर्जित पूंजी केवल ₹2,00,000 थी।',
        summaryNotes: [
          'प्रत्येक लेनदेन के बाद Assets = Liabilities + Equity संतुलित रहना चाहिए।',
          'Assets और Expenses बढ़ने पर Debit, घटने पर Credit होते हैं।',
          'Liabilities, Equity और Revenue बढ़ने पर Credit, घटने पर Debit होते हैं।',
        ],
        advancedApplications:
          'कॉर्पोरेट फाइनेंशियल मॉडलिंग में यही दोहरी प्रविष्टि सिद्धांत आय विवरण, बैलेंस शीट और नकदी प्रवाह विवरण (Cash Flow) को आपस में जोड़ता है।',
      },
    },
  },
  {
    id: 'lesson-accounting-ratios',
    courseId: 'class-12-commerce',
    chapterName: 'Financial Statement Analysis & Accounting Ratios',
    title: 'Liquidity, Solvency, Profitability & Cash Flow Diagnostics',
    difficulty: 'Elementary',
    estimatedMinutes: 30,
    prerequisites: ['Balance Sheet and Profit & Loss structure'],
    learningObjectives: [
      'Compute and interpret Current Ratio, Debt-to-Equity, ROE, and ROCE.',
      'Spot working capital stress when revenue grows faster than cash collection.',
      'Distinguish accounting profit (PAT) from Operating Cash Flow (OCF).',
    ],
    formulas: [
      { name: 'Current Ratio', expression: 'Current Assets / Current Liabilities', meaning: 'Short-term liquidity cushion (healthy benchmark typically 1.3x–2.0x depending on sector).' },
      { name: 'Return on Equity (ROE)', expression: '(Net Profit after Tax / Shareholders Equity) × 100', meaning: 'Profit generated per rupee of shareholders equity.' },
      { name: 'Debt to Equity', expression: 'Total Debt / Shareholders Equity', meaning: 'Financial leverage and capital structure risk.' },
    ],
    interactiveDemoType: 'ratios',
    additionalReading: [
      'Company Analysis Lab: Compare 5-year ratios across Bharat Precision Motors and peers.',
    ],
    nextRecommendedLessonId: 'lesson-tvm-npv',
    quizId: 'quiz-ratios-statements',
    sourceVersion: 'FINVERSE Original Lesson v2.4',
    knowledgeCheck: [
      {
        question: 'A company reports Net Profit of ₹12 Cr on Revenue of ₹100 Cr, Equity of ₹60 Cr, and Debt of ₹40 Cr. What is its ROE?',
        options: ['12%', '20%', '30%', '15%'],
        correctIndex: 1,
        explanation: 'ROE = Net Profit / Equity = 12 / 60 = 20%.',
      },
    ],
    content: {
      English: {
        topicIntro: 'Raw numbers on a Balance Sheet rarely tell the full story until you compare them relative to each other. Financial ratios turn static rupees into diagnostic signals.',
        whyItMatters: 'A ₹50 Cr profit means very different things if a business used ₹100 Cr of capital (50% return) versus ₹2,000 Cr of capital (2.5% return). Banks, equity analysts, and CFOs rely on ratios to spot credit distress and capital efficiency early.',
        simpleExplanation: 'Ratios are like health vitals for a business: Current Ratio checks short-term breathing room (cash & receivables vs bills due soon), Debt-to-Equity checks borrowing weight, and ROE/ROCE measure how efficiently the engine generates returns.',
        detailedExplanation: 'Analysts group ratios into four pillars: (1) Liquidity (Current Ratio, Quick Ratio), (2) Solvency (Debt/Equity, Interest Coverage), (3) Efficiency (Inventory & Receivable Days), and (4) Profitability (EBITDA Margin, ROE, ROCE). Always pair profitability ratios with Operating Cash Flow / EBITDA conversion to verify earnings quality.',
        realWorldExample: 'Two retail chains earn ₹20 Cr PAT. Chain A converts 95% of EBITDA into Operating Cash Flow with 0.2x Debt/Equity; Chain B has ₹85 Cr stuck in slow-moving inventory and 2.4x Debt/Equity.',
        indianExample: 'An Indian FMCG company with negative working capital often runs a Current Ratio near 0.95x yet thrives because supermarkets pay upfront while suppliers grant 45 days credit — proving ratios must always be read alongside industry business models.',
        internationalExample: 'Comparing Apple (asset-light, high ROE boosted by buybacks) vs Ford (capital-intensive manufacturing with significant auto-finance debt) shows why Debt/Equity and Asset Turnover must be benchmarked against industry peers.',
        stepByStepCalc: 'Given: Current Assets = ₹180 L, Current Liabilities = ₹100 L, PAT = ₹36 L, Equity = ₹180 L, Total Debt = ₹90 L.\n1. Current Ratio = 180 / 100 = 1.80x.\n2. Debt-to-Equity = 90 / 180 = 0.50x.\n3. ROE = (36 / 180) × 100 = 20.0%.',
        practicalExercisePrompt: 'Calculate Current Ratio and ROE if Current Assets = ₹240 L, Current Liabilities = ₹160 L, Net Profit = ₹28 L, and Equity = ₹140 L.',
        practicalExerciseSolutionHint: 'Current Ratio = 240 / 160 = 1.50x. ROE = (28 / 140) × 100 = 20%.',
        miniCaseStudy: 'In 2022, a mid-sized infra contractor doubled reported revenue from ₹200 Cr to ₹400 Cr, but Trade Receivables jumped from 60 days to 190 days. Despite rising PAT, Operating Cash Flow turned negative, forcing expensive emergency borrowing.',
        summaryNotes: [
          'Always compare ratios against 3–5 year history and direct sector peers.',
          'High ROE driven by excessive debt (high leverage) carries higher solvency risk — check ROCE too.',
          'Cash Flow from Operations confirms whether accounting profits actually entered the bank.',
        ],
        advancedApplications: 'DuPont Decomposition breaks ROE into Net Profit Margin × Asset Turnover × Financial Leverage so analysts see whether returns come from pricing power, efficiency, or debt.',
      },
      Hinglish: {
        topicIntro: 'Sirf Balance Sheet ke raw numbers dekh kar company ki health samajh nahi aati. Ratios un numbers ko ek smart diagnostic report mein badal dete hain.',
        whyItMatters: '₹50 Cr ka profit tabhi accha hai jab uspe laga capital kam ho. Agar ₹2,000 Cr laga kar ₹50 Cr kamaya, toh return sirf 2.5% hai. Banks aur analysts ratios se hi risk aur efficiency pakadte hain.',
        simpleExplanation: 'Ratios business ke medical check-up jaisa hain: Current Ratio batata hai ki short-term bills dene ke liye cash hai ya nahi; Debt/Equity loan ka bojh batata hai; aur ROE/ROCE capital par return dikhate hain.',
        detailedExplanation: 'Analysts ratios ko 4 hisson mein dekhte hain: Liquidity (Current/Quick), Solvency (Debt/Equity, Interest Coverage), Efficiency (Receivable/Inventory Days), aur Profitability (EBITDA Margin, ROE, ROCE). Saath mein Operating Cash Flow zaroor check karein.',
        realWorldExample: 'Do retail companies ₹20 Cr profit dikhati hain, par Company A ke paas ₹19 Cr cash flow aata hai jabki Company B ka paisa unsold stock mein atka hai.',
        indianExample: 'Kai Indian FMCG companies ka Current Ratio ~0.95x hota hai phir bhi wo strong rehti hain kyunki unhe distributors se cash turant milta hai aur suppliers ko 45 din baad payment hota hai.',
        internationalExample: 'Apple aur Ford ke Debt/Equity ko directly compare nahi kar sakte kyunki software/asset-light aur auto manufacturing ke capital structures alag hote hain — peer comparison zaroori hai.',
        stepByStepCalc: 'Diya hai: Current Assets = ₹180 L, Current Liabilities = ₹100 L, PAT = ₹36 L, Equity = ₹180 L, Debt = ₹90 L.\n1. Current Ratio = 180 / 100 = 1.80x.\n2. Debt-to-Equity = 90 / 180 = 0.50x.\n3. ROE = (36 / 180) × 100 = 20.0%.',
        practicalExercisePrompt: 'Calculate karein Current Ratio aur ROE jab Current Assets = ₹240 L, Current Liabilities = ₹160 L, Net Profit = ₹28 L, Equity = ₹140 L.',
        practicalExerciseSolutionHint: 'Current Ratio = 240 / 160 = 1.50x. ROE = (28 / 140) × 100 = 20%.',
        miniCaseStudy: 'Ek infra company ne revenue ₹200 Cr se ₹400 Cr double kiya par customer payment delay (Receivable Days) 60 se 190 din pahunch gaya. Paper par profit badha, par cash crunch ki wajah se mehenga loan lena pada.',
        summaryNotes: [
          'Ratios ko hamesha pichle 3–5 saal aur sector peers ke saath compare karein.',
          'Sirf high ROE dekh kar khush na hon — check karein ki wo high debt se toh nahi aa raha (ROCE dekhein).',
          'Profit ke saath Operating Cash Flow zaroor match karein.',
        ],
        advancedApplications: 'DuPont Analysis ROE ko 3 parts mein todta hai: Net Margin × Asset Turnover × Leverage, jisse asli growth driver pata chalta hai.',
      },
      Hindi: {
        topicIntro: 'बैलेंस शीट के केवल कच्चे आंकड़े पूरी कहानी नहीं बताते। वित्तीय अनुपात (Ratios) इन आंकड़ों को कंपनी के स्वास्थ्य की स्पष्ट जांच रिपोर्ट में बदल देते हैं।',
        whyItMatters:
          '₹50 करोड़ का लाभ तभी आकर्षक है जब उसमें लगी पूंजी कम हो। बैंक, निवेशक और सीएफओ अनुपातों की मदद से ही ऋण जोखिम और कार्यकुशलता का आकलन करते हैं।',
        simpleExplanation:
          'वित्तीय अनुपात व्यवसाय की स्वास्थ्य जांच की तरह हैं: Current Ratio अल्पकालिक नकदी स्थिति, Debt/Equity कर्ज का भार, और ROE/ROCE पूंजी पर प्रतिफल दिखाते हैं।',
        detailedExplanation:
          'विश्लेषक अनुपातों को चार श्रेणियों में बांटते हैं: तरलता (Liquidity), शोधन क्षमता (Solvency), दक्षता (Efficiency), और लाभप्रदता (Profitability)। हमेशा लाभ की पुष्टि Operating Cash Flow से करें।',
        realWorldExample:
          'दो कंपनियां ₹20 करोड़ का शुद्ध लाभ दिखाती हैं, परंतु एक कंपनी के खाते में नकद आता है जबकि दूसरी का पैसा पुराने स्टॉक में फंसा है।',
        indianExample:
          'कई भारतीय एफएमसीजी कंपनियां कम Current Ratio पर भी मजबूत रहती हैं क्योंकि उन्हें ग्राहकों से नकद तुरंत मिलता है और आपूर्तिकर्ताओं को भुगतान बाद में होता है।',
        internationalExample:
          'एप्पल और फोर्ड के अनुपातों की सीधी तुलना नहीं की जा सकती क्योंकि टेक और ऑटोमोबाइल उद्योग की पूंजी संरचनाएं भिन्न होती हैं।',
        stepByStepCalc:
          'दिया गया है: Current Assets = ₹180 L, Current Liabilities = ₹100 L, PAT = ₹36 L, Equity = ₹180 L, Debt = ₹90 L।\n1. Current Ratio = 180 / 100 = 1.80x।\n2. Debt/Equity = 90 / 180 = 0.50x।\n3. ROE = (36 / 180) × 100 = 20.0%।',
        practicalExercisePrompt:
          'अभ्यास: यदि Current Assets = ₹240 L, Current Liabilities = ₹160 L, Net Profit = ₹28 L और Equity = ₹140 L हो, तो Current Ratio और ROE ज्ञात करें।',
        practicalExerciseSolutionHint:
          'संकेत: Current Ratio = 240 / 160 = 1.50x; ROE = (28 / 140) × 100 = 20%।',
        miniCaseStudy:
          'एक निर्माण कंपनी ने बिक्री दोगुनी की, लेकिन ग्राहकों से वसूली 60 से बढ़कर 190 दिन हो गई। कागज पर लाभ बढ़ा पर नकदी संकट के कारण महंगा कर्ज लेना पड़ा।',
        summaryNotes: [
          'अनुपातों की तुलना हमेशा पिछले 3–5 वर्षों और समान उद्योग की कंपनियों से करें।',
          'केवल उच्च ROE न देखें, Debt/Equity और ROCE की भी जांच करें।',
        ],
        advancedApplications:
          'DuPont विश्लेषण ROE को शुद्ध लाभ मार्जिन, परिसंपत्ति टर्नओवर और वित्तीय लीवरेज में विभाजित करता है।',
      },
    },
  },
  {
    id: 'lesson-tvm-npv',
    courseId: 'ug-bcom-bba',
    chapterName: 'Time Value of Money, NPV & IRR Decisions',
    title: 'Time Value of Money, Capital Budgeting, NPV & IRR',
    difficulty: 'Intermediate',
    estimatedMinutes: 35,
    prerequisites: ['Compound interest basics', 'Basic cash flow concept'],
    learningObjectives: [
      'Discount future cash flows to Present Value using a required rate of return.',
      'Calculate Net Present Value (NPV) and apply the accept/reject decision rule.',
      'Understand Internal Rate of Return (IRR) and when NPV beats IRR for mutually exclusive projects.',
    ],
    formulas: [
      { name: 'Present Value', expression: 'PV = FV / (1 + r)^n', meaning: 'Today value of a cash flow received n years later at discount rate r.' },
      { name: 'Net Present Value (NPV)', expression: 'NPV = Σ [CF_t / (1 + r)^t] - Initial Outflow', meaning: 'Net rupee wealth created above the required hurdle rate.' },
    ],
    interactiveDemoType: 'tvm_npv',
    additionalReading: [
      'Financial Modelling Lab: Build a multi-year Capital Budgeting NPV & IRR model.',
    ],
    nextRecommendedLessonId: 'lesson-dcf-valuation',
    quizId: 'quiz-corporate-finance',
    sourceVersion: 'FINVERSE Original Lesson v2.4',
    knowledgeCheck: [
      {
        question: 'If a project costs ₹10,00,000 today and yields ₹6,00,000 in Year 1 and ₹6,00,000 in Year 2 at a 10% discount rate, is NPV positive?',
        options: ['Yes, positive NPV (~₹41,322)', 'No, negative NPV', 'Exactly zero', 'Cannot be determined'],
        correctIndex: 0,
        explanation: 'PV = 6,00,000/1.1 + 6,00,000/1.21 = 5,45,455 + 4,95,868 = ₹10,41,322. NPV = ₹10,41,322 - ₹10,00,000 = +₹41,322.',
      },
    ],
    content: {
      English: {
        topicIntro: 'A rupee today is worth more than a rupee next year — not just because of inflation, but because today’s rupee can be invested immediately to earn a return.',
        whyItMatters: 'Every major capital allocation decision — building a factory, launching a product line, buying solar panels, or valuing a company — requires comparing money spent today against cash flows arriving over future years.',
        simpleExplanation: 'Compounding pushes money forward into the future; discounting pulls future money backward into today’s rupees so you can compare apples to apples.',
        detailedExplanation: 'NPV discounts every expected future cash flow by the cost of capital (hurdle rate) and subtracts the initial investment. If NPV > 0, the project adds shareholder value. IRR is the discount rate at which NPV equals zero. When choosing between two mutually exclusive projects of different scale, always pick the higher NPV.',
        realWorldExample: 'Investing ₹50 L in automation saves ₹18 L/year for 4 years. At a 12% cost of capital, PV of savings is ₹54.67 L, generating +₹4.67 L NPV — value accretive.',
        indianExample: 'An Indian logistics company evaluates switching 20 diesel trucks to EVs at ₹2.4 Cr capex. Even though fuel savings are ₹75 L/year, discounting over battery life at 11% WACC tells the CFO whether the switch beats deploying capital elsewhere.',
        internationalExample: 'A European renewable utility evaluates an offshore wind farm with €400M upfront capex and 20-year PPA cash flows; a 1.5% rise in interest rates raises the discount rate and can flip NPV from positive to negative.',
        stepByStepCalc: 'Outflow = ₹10,00,000; CF1 = ₹6,00,000; CF2 = ₹6,00,000; r = 10%.\nPV(CF1) = 6,00,000 / 1.10 = ₹5,45,455.\nPV(CF2) = 6,00,000 / 1.21 = ₹4,95,868.\nTotal PV = ₹10,41,322.\nNPV = 10,41,322 - 10,00,000 = +₹41,322 (Accept).',
        practicalExercisePrompt: 'Use the interactive NPV slider below to see what happens to the same project if your hurdle rate rises from 10% to 15%.',
        practicalExerciseSolutionHint: 'At 15%, PV = 6L/1.15 + 6L/1.3225 = ₹9.75 L, so NPV turns negative (-₹24,575). The IRR lies around 13.07%.',
        miniCaseStudy: 'Two projects: Project Alpha needs ₹10 L and gives 30% IRR (NPV ₹2.5 L); Project Beta needs ₹1 Cr and gives 18% IRR (NPV ₹18 L). A rookie picks Alpha for higher % IRR; a disciplined CFO picks Beta because ₹18 L > ₹2.5 L in absolute wealth creation.',
        summaryNotes: [
          'Accept independent projects when NPV > 0 (or IRR > Cost of Capital).',
          'For mutually exclusive projects, NPV is superior to IRR.',
          'Higher discount rates penalize distant future cash flows heavily.',
        ],
        advancedApplications: 'Modified IRR (MIRR) and Real Options Valuation extend NPV when cash flows have reinvestment constraints or managerial flexibility to expand/abandon.',
      },
      Hinglish: {
        topicIntro: 'Aaj ka ₹1 agle saal ke ₹1 se zyada keemti hota hai — sirf mehangai (inflation) ki wajah se nahi, balki isliye ki aaj ke ₹1 ko aap invest karke return kama sakte hain.',
        whyItMatters: 'Naya plant lagana ho, solar panels kharidne hon, ya kisi startup mein invest karna ho — har jagah aaj kharch hone wale paise aur future mein aane wale cash flows ka sahi comparison NPV aur IRR se hi hota hai.',
        simpleExplanation: 'Compounding paise ko aage future mein le jaata hai; Discounting future ke paise ko aaj ki value (Present Value) mein wapas laata hai taaki sahi comparison ho sake.',
        detailedExplanation: 'NPV har future cash flow ko hurdle rate (cost of capital) se discount karke initial cost ghatata hai. Agar NPV > 0 hai, toh project value add kar raha hai. IRR wo rate hai jahan NPV = 0 ho jaaye. Do projects mein se ek chunna ho toh hamesha higher NPV chunein.',
        realWorldExample: '₹50 L ki machine lagane se 4 saal tak ₹18 L/year bachat hoti hai. 12% hurdle rate par iski Present Value ₹54.67 L aati hai, matlab +₹4.67 L ka net fayda (NPV).',
        indianExample: 'Ek Indian logistics firm 20 diesel trucks ko EV mein badalne ka ₹2.4 Cr plan evaluate karti hai. 11% WACC par discounting karne se CFO ko pata chalta hai ki project profitable hai ya nahi.',
        internationalExample: 'Europe ke ek wind-energy project mein agar interest rates 1.5% badh jaayein, toh discount rate badhne se 20 saal ke future cash flows ki aaj ki value gir jaati hai aur NPV negative ho sakta hai.',
        stepByStepCalc: 'Outflow = ₹10,00,000; CF1 = ₹6,00,000; CF2 = ₹6,00,000; r = 10%.\nPV1 = 6,00,000 / 1.10 = ₹5,45,455.\nPV2 = 6,00,000 / 1.21 = ₹4,95,868.\nTotal PV = ₹10,41,322.\nNPV = 10,41,322 - 10,00,000 = +₹41,322 (Accept).',
        practicalExercisePrompt: 'Neeche diye interactive NPV simulator mein discount rate ko 10% se 15% karke dekhein ki NPV par kya asar padta hai.',
        practicalExerciseSolutionHint: '15% par PV ₹9.75 L ho jaayega aur NPV negative (-₹24,575) ho jaayega, kyunki is project ka IRR ~13.07% hai.',
        miniCaseStudy: 'Project Alpha (₹10 L cost) 30% IRR aur ₹2.5 L NPV deta hai; Project Beta (₹1 Cr cost) 18% IRR aur ₹18 L NPV deta hai. Sahi choice Beta hai kyunki wo ₹18 L ki asli wealth create karta hai.',
        summaryNotes: [
          'NPV > 0 matlab project hurdle rate se zyada kama raha hai.',
          'Mutually exclusive projects mein hamesha higher NPV jeet-ta hai.',
        ],
        advancedApplications: 'MIRR aur Real Options NPV ko tab aur accurate banate hain jab future mein project expand ya band karne ka option ho.',
      },
      Hindi: {
        topicIntro: 'आज का ₹1 अगले वर्ष के ₹1 से अधिक मूल्यवान है — केवल मुद्रास्फीति के कारण नहीं, बल्कि इसलिए कि आज के पैसे को निवेश कर प्रतिफल कमाया जा सकता है।',
        whyItMatters:
          'नया कारखाना लगाने, नई मशीन खरीदने या किसी परियोजना में पूंजी लगाने के लिए आज के खर्च और भविष्य के नकदी प्रवाह की तुलना NPV और IRR द्वारा की जाती है।',
        simpleExplanation:
          'चक्रवृद्धि (Compounding) पैसे को भविष्य में ले जाती है, जबकि डिस्काउंटिंग भविष्य के नकदी प्रवाह को आज के मूल्य (Present Value) में लाती है।',
        detailedExplanation:
          'NPV सभी भविष्य के नकदी प्रवाहों को पूंजी की लागत (r) से डिस्काउंट कर प्रारंभिक निवेश घटाता है। यदि NPV > 0 है तो परियोजना लाभकारी है। IRR वह दर है जिस पर NPV शून्य होता है।',
        realWorldExample:
          '₹50 लाख के स्वचालन निवेश से 4 वर्षों तक ₹18 लाख प्रति वर्ष बचत होती है। 12% दर पर वर्तमान मूल्य ₹54.67 लाख और NPV +₹4.67 लाख होगा।',
        indianExample:
          'एक भारतीय लॉजिस्टिक्स कंपनी डीजल ट्रकों को ईवी में बदलने के ₹2.4 करोड़ के निवेश का मूल्यांकन 11% WACC पर करती है।',
        internationalExample:
          'यूरोप में एक नवीकरणीय ऊर्जा परियोजना में ब्याज दरें 1.5% बढ़ने से 20 वर्षीय नकदी प्रवाह का वर्तमान मूल्य गिर सकता है।',
        stepByStepCalc:
          'निवेश = ₹10,00,000; वर्ष 1 = ₹6,00,000; वर्ष 2 = ₹6,00,000; दर = 10%।\nPV1 = ₹5,45,455; PV2 = ₹4,95,868।\nकुल PV = ₹10,41,322; NPV = +₹41,322 (स्वीकार करें)।',
        practicalExercisePrompt:
          'नीचे दिए गए इंटरैक्टिव NPV डेमो में डिस्काउंट दर को 10% से बढ़ाकर 15% करें और परिणाम देखें।',
        practicalExerciseSolutionHint:
          '15% पर PV ₹9.75 लाख होगा और NPV ऋणात्मक (-₹24,575) हो जाएगा क्योंकि IRR लगभग 13.07% है।',
        miniCaseStudy:
          'दो विकल्पों में से चुनते समय केवल उच्च IRR% के बजाय अधिक कुल NPV (रुपये में वास्तविक धन सृजन) को प्राथमिकता देनी चाहिए।',
        summaryNotes: [
          'NPV > 0 होने पर परियोजना मूल्य सृजित करती है।',
          'परस्पर अपवर्जी परियोजनाओं में उच्चतर NPV चुनें।',
        ],
        advancedApplications:
          'MIRR और Real Options अनिश्चितता और रणनीतिक लचीलेपन वाले बड़े निवेशों में उपयोगी होते हैं।',
      },
    },
  },
  {
    id: 'lesson-dcf-valuation',
    courseId: 'prof-certifications',
    chapterName: 'Discounted Cash Flow (FCFF) & WACC Modelling',
    title: 'Intrinsic Valuation: Free Cash Flow to Firm (FCFF) & DCF',
    difficulty: 'Advanced',
    estimatedMinutes: 45,
    prerequisites: ['NPV & IRR', 'Income Statement, Balance Sheet & Cash Flow linking'],
    learningObjectives: [
      'Derive Free Cash Flow to Firm (FCFF) from EBIT, Tax Rate, D&A, CapEx, and Change in NWC.',
      'Calculate Weighted Average Cost of Capital (WACC) using equity and after-tax debt weights.',
      'Estimate Terminal Value using Gordon Growth and bridge Enterprise Value to Equity Value per share.',
    ],
    formulas: [
      { name: 'FCFF', expression: 'EBIT(1 - t) + D&A - CapEx - ΔNWC', meaning: 'Cash flow available to all capital providers (both debt & equity holders).' },
      { name: 'WACC', expression: '(E/V)·Ke + (D/V)·Kd·(1 - t)', meaning: 'Blended hurdle rate reflecting equity risk and tax-shielded debt cost.' },
      { name: 'Terminal Value', expression: 'FCFF_5 × (1 + g) / (WACC - g)', meaning: 'Present value at Year 5 of all perpetual cash flows beyond the explicit forecast.' },
    ],
    interactiveDemoType: 'dcf',
    additionalReading: [
      'Financial Modelling Lab: Edit a live 5-Year DCF & Sensitivity Matrix.',
    ],
    nextRecommendedLessonId: 'lesson-ma-lbo',
    quizId: 'quiz-valuation-modelling',
    sourceVersion: 'FINVERSE Original Lesson v2.4',
    knowledgeCheck: [
      {
        question: 'When moving from Enterprise Value (EV) to Equity Value in a DCF, how are Debt and Cash treated?',
        options: [
          'Add Debt, Subtract Cash',
          'Subtract Debt, Add Cash',
          'Ignore both Debt and Cash',
          'Multiply EV by Debt/Equity',
        ],
        correctIndex: 1,
        explanation: 'Equity Value = Enterprise Value - Total Debt + Cash & Equivalents (i.e., EV - Net Debt).',
      },
    ],
    content: {
      English: {
        topicIntro: 'A business is fundamentally worth the present value of all the free cash it can distribute to its owners and lenders over its lifetime. DCF is the gold standard for intrinsic valuation.',
        whyItMatters: 'Market multiples (like P/E) tell you what peers are trading at today — even if the whole sector is overheated. DCF forces you to explicitly model revenue growth, operating margins, reinvestment needs, and risk.',
        simpleExplanation: 'Imagine buying a flat to rent out. Its true value depends on the rent left over after maintenance and taxes (Free Cash Flow), discounted by the return you demand (WACC), plus what the flat is worth at the end (Terminal Value).',
        detailedExplanation: 'A 5-year FCFF DCF involves four disciplined steps: (1) Project Revenue, EBIT, and NOPAT = EBIT(1 - t); (2) Adjust for non-cash D&A minus CapEx and ΔNet Working Capital to get FCFF; (3) Compute Terminal Value at Year 5 ensuring perpetual growth g < GDP/WACC; (4) Discount all FCFFs and TV at WACC to obtain Enterprise Value, then subtract Net Debt to derive Equity Value.',
        realWorldExample: 'If a software company earns ₹100 Cr NOPAT with minimal CapEx (₹10 Cr) and low NWC, its FCFF conversion is ~90%. A heavy steel plant earning ₹100 Cr NOPAT might spend ₹75 Cr on maintenance CapEx, yielding only ₹25 Cr FCFF.',
        indianExample: 'Valuing an Indian mid-cap IT exporter with 18% EBIT margin, 25% effective tax rate, ₹800 Cr base revenue, 12% WACC, and 4.5% terminal growth demonstrates how sensitive implied share price is to WACC and terminal growth.',
        internationalExample: 'In US tech buyouts, a 100 bps increase in WACC (from 9% to 10%) can shrink Terminal Value by 15–20% because most tech value sits in distant future cash flows.',
        stepByStepCalc: 'EBIT = ₹200 Cr, Tax = 25% → NOPAT = ₹150 Cr. Add D&A ₹25 Cr, less CapEx ₹40 Cr, less ΔNWC ₹15 Cr → FCFF = 150 + 25 - 40 - 15 = ₹120 Cr. At WACC 11%, g 4%, TV = 120×1.04/(0.11-0.04) = ₹1,782.9 Cr.',
        practicalExercisePrompt: 'Test the live DCF Valuation interactive model below: increase CapEx from 5% to 10% of revenue and observe the impact on Implied Equity Value.',
        practicalExerciseSolutionHint: 'Higher CapEx directly reduces FCFF every year and shrinks Terminal Value, lowering Enterprise Value.',
        miniCaseStudy: 'An analyst projected 8% perpetual terminal growth into infinity for a regional consumer brand with 10% WACC. Because 8% perpetual growth implies the company eventually becomes larger than the global economy, the DCF inflated value 3x — violating the core rule that g must remain conservative (3%–5%).',
        summaryNotes: [
          'FCFF = NOPAT + D&A - CapEx - ΔNWC (pre-debt cash flow).',
          'Never let Terminal Growth (g) exceed long-run nominal GDP growth.',
          'Always run a 2D Sensitivity Table across WACC and Terminal Growth.',
        ],
        advancedApplications: 'Mid-year discounting, SBC (Stock-Based Compensation) dilution, and Lease Liability adjustments (IFRS 16 / Ind AS 116) refine institutional DCF precision.',
      },
      Hinglish: {
        topicIntro: 'Kisi bhi business ki asli keemat uske future Free Cash Flows ki Present Value hoti hai. DCF (Discounted Cash Flow) intrinsic valuation ka gold standard hai.',
        whyItMatters: 'P/E jaise multiples sirf yeh batate hain ki market aaj kya price de raha hai (bhale hi bubble ho). DCF aapko revenue growth, margins, CapEx aur risk ko khud model karne par majboor karta hai.',
        simpleExplanation: 'Maan lijiye aap kiraye ke liye ek flat kharidte hain. Uski asli value is baat par depend karegi ki maintenance aur tax katne ke baad har saal kitna net rent (FCFF) bachta hai aur 5 saal baad flat ki terminal value kya hogi.',
        detailedExplanation: '5-year FCFF DCF ke 4 steps hote hain: (1) Revenue aur NOPAT = EBIT(1 - t) project karein; (2) D&A add karein aur CapEx + ΔNWC ghatakar FCFF nikalein; (3) Year 5 par Terminal Value calculate karein (g hamesha WACC aur GDP growth se kam rakhein); (4) Sabko WACC se discount karke Enterprise Value nikalein aur Net Debt ghatakar Equity Value paayein.',
        realWorldExample: 'Ek SaaS company ₹100 Cr NOPAT par ₹90 Cr FCFF banati hai kyunki CapEx kam hai; jabki ek steel plant ko ₹75 Cr CapEx mein lagana padta hai, toh FCFF sirf ₹25 Cr bachta hai.',
        indianExample: 'Ek Indian mid-cap IT company (₹800 Cr revenue, 18% EBIT margin, 25% tax, 12% WACC, 4.5% terminal growth) par dekhein ki WACC mein 1% badlav share price ko kitna hila deta hai.',
        internationalExample: 'Global tech stocks mein jab interest rates badhte hain aur WACC 9% se 10% hota hai, toh Terminal Value 15–20% tak gir sakti hai.',
        stepByStepCalc: 'EBIT = ₹200 Cr, Tax = 25% → NOPAT = ₹150 Cr. +D&A ₹25 Cr -CapEx ₹40 Cr -ΔNWC ₹15 Cr = FCFF ₹120 Cr.',
        practicalExercisePrompt: 'Neeche DCF interactive demo mein CapEx % ko 5% se 10% badhakar dekhein ki Enterprise Value kitni ghat-ti hai.',
        practicalExerciseSolutionHint: 'CapEx badhne se har saal ka FCFF aur Year-5 Terminal Value dono kam ho jaate hain.',
        miniCaseStudy: 'Ek analyst ne 10% WACC par 8% perpetual terminal growth rakh di — jisse valuation 3x dikhne lagi. Rule: Terminal growth (g) hamesha 3%–5% ke aas-paas conservative hona chahiye.',
        summaryNotes: [
          'FCFF = EBIT(1 - t) + D&A - CapEx - ΔNWC.',
          'Equity Value = Enterprise Value - Total Debt + Cash.',
          'Hamesha WACC vs Terminal Growth ki Sensitivity Table banayein.',
        ],
        advancedApplications: 'Institutional models mein Mid-Year Convention, Stock-Based Compensation aur Ind AS 116 Lease adjustments bhi shaamil kiye jaate hain.',
      },
      Hindi: {
        topicIntro: 'किसी व्यवसाय का वास्तविक आंतरिक मूल्य उसके भविष्य के मुक्त नकदी प्रवाह (Free Cash Flows) के वर्तमान मूल्य के बराबर होता है। DCF मूल्यांकन की सर्वोच्च विधि है।',
        whyItMatters:
          'P/E जैसे गुणक केवल बाजार का वर्तमान भाव बताते हैं, जबकि DCF आपको विकास दर, मार्जिन, पूंजीगत व्यय (CapEx) और जोखिम का वास्तविक विश्लेषण करने को प्रेरित करता है।',
        simpleExplanation:
          'जैसे किसी किराए के मकान का मूल्य उसके शुद्ध वार्षिक किराए और भविष्य के विक्रय मूल्य पर निर्भर करता है, वैसे ही कंपनी का मूल्य उसके FCFF और Terminal Value पर निर्भर करता है।',
        detailedExplanation:
          'DCF के चार चरण हैं: (1) NOPAT की गणना, (2) D&A जोड़कर CapEx व ΔNWC घटाकर FCFF निकालना, (3) Year 5 पर Terminal Value निकालना, और (4) WACC से डिस्काउंट कर Enterprise Value से Net Debt घटाना।',
        realWorldExample:
          'एक सॉफ्टवेयर कंपनी ₹100 करोड़ के NOPAT पर ₹90 करोड़ FCFF बनाती है, जबकि भारी मशीनरी उद्योग में उच्च CapEx के कारण केवल ₹25 करोड़ बचते हैं।',
        indianExample:
          'एक भारतीय मिड-कैप आईटी निर्यातक कंपनी के मॉडल में WACC में 1% बदलाव से निहित शेयर मूल्य पर बड़ा प्रभाव पड़ता है।',
        internationalExample:
          'वैश्विक टेक कंपनियों में ब्याज दर बढ़ने पर WACC बढ़ता है और अधिकांश मूल्य दूरस्थ भविष्य के नकदी प्रवाह में होने के कारण मूल्यांकन तेजी से घटता है।',
        stepByStepCalc:
          'EBIT = ₹200 Cr, कर = 25% → NOPAT = ₹150 Cr। +D&A ₹25 Cr -CapEx ₹40 Cr -ΔNWC ₹15 Cr = FCFF ₹120 Cr।',
        practicalExercisePrompt:
          'नीचे दिए गए DCF डेमो में CapEx% बढ़ाकर देखें कि कंपनी के मूल्य पर क्या प्रभाव पड़ता है।',
        practicalExerciseSolutionHint:
          'CapEx बढ़ने से FCFF और Terminal Value दोनों घटते हैं, जिससे Enterprise Value कम हो जाती है।',
        miniCaseStudy:
          'अनंत काल के लिए 8% विकास दर मानना अवास्तविक है क्योंकि कोई कंपनी विश्व अर्थव्यवस्था से बड़ी नहीं हो सकती; इसे 3%–5% के बीच सीमित रखें।',
        summaryNotes: [
          'FCFF = EBIT(1 - t) + D&A - CapEx - ΔNWC।',
          'Equity Value = Enterprise Value - Debt + Cash।',
        ],
        advancedApplications:
          'संस्थागत मूल्यांकन में मिड-ईयर डिस्काउंटिंग और लीज़ देनदारियों का समायोजन किया जाता है।',
      },
    },
  },
  {
    id: 'lesson-ma-lbo',
    courseId: 'mba-finance',
    chapterName: 'M&A Deal Structuring, Synergies & LBO Mechanics',
    title: 'Investment Banking: M&A Accretion/Dilution & LBO Returns',
    difficulty: 'Expert',
    estimatedMinutes: 45,
    prerequisites: ['DCF Valuation', 'EPS & P/E Multiple Mechanics'],
    learningObjectives: [
      'Evaluate whether an acquisition is EPS Accretive or Dilutive under Cash, Debt, or Stock financing.',
      'Model cost and revenue synergies alongside interest expense and foregone cash yield.',
      'Understand how Leverage, EBITDA expansion, and Multiple expansion drive LBO IRR.',
    ],
    formulas: [
      { name: 'Pro-Forma EPS', expression: '(Acquirer NI + Target NI + After-Tax Synergies - After-Tax Financing Cost) / Pro-Forma Shares', meaning: 'Determines immediate earnings per share impact of an M&A deal.' },
      { name: 'LBO Equity Multiple (MOIC)', expression: 'Exit Equity Value / Initial Sponsor Equity', meaning: 'Cash-on-cash return multiple earned by the private equity sponsor.' },
    ],
    interactiveDemoType: 'wacc',
    additionalReading: [
      'Banking & Investment Banking Lab: Complete the Acquirer Corp / Target Co M&A Investment Memo.',
    ],
    nextRecommendedLessonId: 'lesson-sip-compounding',
    quizId: 'quiz-ib-ma',
    sourceVersion: 'FINVERSE Executive Track v2.4',
    knowledgeCheck: [
      {
        question: 'In an all-stock acquisition with zero synergies, when is a deal immediately EPS accretive for the acquirer?',
        options: [
          'When Acquirer P/E > Target P/E (offer price basis)',
          'When Target P/E > Acquirer P/E',
          'Whenever Target has higher debt',
          'Never accretive in all-stock deals',
        ],
        correctIndex: 0,
        explanation: 'In an all-stock deal without synergies, if the Acquirer trades at a higher P/E (lower earnings yield) than the Target offer P/E, the acquirer buys higher earnings per rupee of stock issued — making it EPS accretive.',
      },
    ],
    content: {
      English: {
        topicIntro: 'Investment banking deals come down to two core questions: Does an acquisition make strategic and EPS sense for a corporate buyer (M&A), or can debt paydown generate target IRR for a financial sponsor (LBO)?',
        whyItMatters: 'Boards reject deals that severely dilute EPS without clear synergies, and PE funds walk away if debt capacity cannot support target 20%+ IRR.',
        simpleExplanation: 'If you trade high-priced stock (high P/E) to buy a cheaper earnings stream (low P/E), your combined EPS goes up (accretion). In an LBO, buying a steady-cash business with 60% debt lets the business’s own cash flow pay down the loan so the owner’s equity multiplies.',
        detailedExplanation: 'M&A Merger Consequences compare standalone Acquirer EPS against Pro-Forma EPS after factoring in Target Net Income, new acquisition Debt interest × (1 - t), foregone interest on cash used, new shares issued, D&A write-up, and after-tax synergies. Remember: EPS accretion does NOT automatically guarantee NPV value creation — always compare Purchase Price against Target DCF + PV of Synergies.',
        realWorldExample: 'Acquirer (P/E 25x, EPS ₹40) buys Target at 15x P/E all-stock. Because Acquirer earnings yield (4%) < Target yield (6.67%), Pro-Forma EPS rises immediately.',
        indianExample: 'An Indian pharma leader acquires a specialty formulations plant for ₹1,200 Cr funded via ₹700 Cr 9% term debt and ₹500 Cr internal cash (earning 6% treasury yield), generating ₹45 Cr annual supply-chain synergies.',
        internationalExample: 'Classic US LBOs use 4x–6x Debt/EBITDA tranches (Term Loan B + Senior Notes) where 5-year FCF sweeps deleverage debt from 5.0x down to 2.0x EBITDA.',
        stepByStepCalc: 'Acquirer NI = ₹400 Cr (10 Cr shares → EPS ₹40). Target NI = ₹80 Cr bought for ₹1,000 Cr via 9% Debt (tax 25%).\nAfter-tax Interest = 1,000 × 9% × 0.75 = ₹67.5 Cr.\nNet Income Impact = +80 - 67.5 = +₹12.5 Cr → Pro-Forma EPS = ₹41.25 (+3.1% Accretive).',
        practicalExercisePrompt: 'Open the Banking & Investment Banking Lab to structure the ₹1,800 Cr acquisition and generate an executive Investment Memo.',
        practicalExerciseSolutionHint: 'Watch how raising the debt interest rate above 11% flips a marginal cash/debt deal from accretive to dilutive.',
        miniCaseStudy: 'A conglomerate paid a 45% takeover premium using cheap 5% debt in 2021; the deal looked +6% EPS accretive in Year 1. Yet when integration failed and synergies never materialized, Return on Invested Capital (ROIC) fell below WACC — destroying shareholder value despite higher EPS.',
        summaryNotes: [
          'Stock Deal Rule of Thumb: Acquirer P/E > Offer P/E ⇒ Accretive (before synergies).',
          'Cash/Debt Deal: Compare Target Earnings Yield vs After-Tax Cost of Cash/Debt.',
          'Value creation requires PV(Synergies) > Acquisition Premium Paid.',
        ],
        advancedApplications: 'Sponsor LBO waterfalls model cash sweeps, PIK interest toggles, management option pools, and dividend recaps.',
      },
      Hinglish: {
        topicIntro: 'Investment banking deals do main sawalon par tiki hoti hain: Corporate buyer ke liye M&A deal EPS badhayegi ya ghatayegi, aur PE fund ke liye LBO mein kitna IRR niklega?',
        whyItMatters: 'Board bina strong synergies ke heavy EPS dilution accept nahi karta, aur Private Equity funds tabhi bid karte hain jab debt paydown se 20%+ IRR dikhe.',
        simpleExplanation: 'Agar aap apna mehenga share (high P/E) dekar sasti earnings wali company (low P/E) kharidte hain, toh combined EPS badh jaata hai (Accretion). LBO mein aap ghar kharidne ki tarah loan lekar company kharidte hain aur company ke cash flow se loan chukate hain.',
        detailedExplanation: 'Merger model mein Standalone EPS ko Pro-Forma EPS se compare karte hain: Target Net Income jodein, naye loan ka after-tax interest ghatayein, cash par khoya hua interest ghatayein, aur after-tax synergies add karein. Yaad rakhein: EPS badhne ka matlab hamesha value creation nahi hota — ROIC > WACC aur PV(Synergies) > Premium zaroori hai.',
        realWorldExample: '25x P/E wali company agar 15x P/E par all-stock acquisition kare, toh day-one EPS accretive hota hai.',
        indianExample: 'Ek Indian pharma company ₹1,200 Cr ki deal ₹700 Cr ke 9% bank loan aur ₹500 Cr cash se karti hai aur ₹45 Cr supply-chain synergies unlock karti hai.',
        internationalExample: 'Global LBOs mein 5x Debt/EBITDA leverage lekar 5 saal ke Free Cash Flow se debt ko 2x par laaya jaata hai, jisse equity 2.5x–3x badh jaati hai.',
        stepByStepCalc: 'Acquirer NI = ₹400 Cr (10 Cr shares → EPS ₹40). Target NI = ₹80 Cr, Deal = ₹1,000 Cr @ 9% Debt (Tax 25%).\nAfter-tax Interest = ₹67.5 Cr.\nNet Gain = 80 - 67.5 = +₹12.5 Cr → New EPS = ₹41.25 (+3.1% Accretive).',
        practicalExercisePrompt: 'Banking & IB Lab mein jaakar ₹1,800 Cr ki live M&A deal structure karein aur Investment Memo banayein.',
        practicalExerciseSolutionHint: 'Notice karein ki agar debt cost 11% ke paar jaaye, toh wahi deal dilutive ho sakti hai.',
        miniCaseStudy: 'Ek company ne saste debt par 45% premium dekar acquisition kiya — Year 1 mein EPS +6% badha, par integration fail hone se ROIC < WACC ho gaya aur long-term value khatam ho gayi.',
        summaryNotes: [
          'All-stock deal: Acquirer P/E > Target Offer P/E ⇒ Accretive.',
          'Asli jeet tab hai jab Synergies ki Present Value > Acquisition Premium ho.',
        ],
        advancedApplications: 'LBO models mein Cash Sweep, PIK debt aur Management Sweat Equity schedules bhi banaye jaate hain.',
      },
      Hindi: {
        topicIntro: 'निवेश बैंकिंग (Investment Banking) सौदे दो मुख्य प्रश्नों पर टिके होते हैं: क्या विलय (M&A) से प्रति शेयर आय (EPS) बढ़ेगी, और क्या LBO से निजी इक्विटी निवेशक को लक्षित IRR प्राप्त होगा?',
        whyItMatters:
          'निदेशक मंडल बिना ठोस तालमेल (Synergies) के EPS में गिरावट स्वीकार नहीं करते, और पीई फंड तभी निवेश करते हैं जब ऋण चुकौती से उच्च प्रतिफल बने।',
        simpleExplanation:
          'यदि उच्च P/E वाली कंपनी कम P/E वाली कंपनी को शेयर देकर खरीदती है तो संयुक्त EPS बढ़ता है (Accretion)। LBO में ऋण के सहारे कंपनी खरीदकर उसके अपने नकदी प्रवाह से ऋण चुकाया जाता है।',
        detailedExplanation:
          'प्रो-फॉर्मा EPS गणना में लक्ष्य कंपनी का शुद्ध लाभ, नए ऋण का कर-पश्चात ब्याज, नकदी पर छोड़ा गया ब्याज और कर-पश्चात तालमेल लाभ शामिल किए जाते हैं।',
        realWorldExample:
          '25x P/E वाली कंपनी द्वारा 15x P/E पर पूर्ण-शेयर अधिग्रहण करने से पहले दिन से EPS में वृद्धि होती है।',
        indianExample:
          'एक भारतीय फार्मा कंपनी ₹1,200 करोड़ का अधिग्रहण ₹700 करोड़ के 9% ऋण और ₹500 करोड़ नकद से कर ₹45 करोड़ वार्षिक बचत प्राप्त करती है।',
        internationalExample:
          'अंतरराष्ट्रीय LBO सौदों में 5 वर्षों में नकदी प्रवाह से ऋण 5x से घटाकर 2x EBITDA तक लाया जाता है।',
        stepByStepCalc:
          'अधिग्रहणकर्ता NI = ₹400 Cr (EPS ₹40), लक्ष्य NI = ₹80 Cr, ₹1,000 Cr @ 9% ऋण (कर 25%) → कर-पश्चात ब्याज = ₹67.5 Cr → शुद्ध वृद्धि +₹12.5 Cr → नया EPS = ₹41.25।',
        practicalExercisePrompt:
          'Investment Banking Lab में जाकर सौदे की संरचना करें और निवेश मेमो तैयार करें।',
        practicalExerciseSolutionHint:
          'ब्याज दर 11% से अधिक होने पर यही सौदा EPS को कम (Dilutive) कर सकता है।',
        miniCaseStudy:
          'केवल सस्ते ऋण के कारण पहले वर्ष में EPS बढ़ना पर्याप्त नहीं है; दीर्घकालिक मूल्य निर्माण के लिए ROIC का WACC से अधिक होना अनिवार्य है।',
        summaryNotes: [
          'स्टॉक सौदे में: Acquirer P/E > Offer P/E ⇒ Accretive।',
          'वास्तविक मूल्य सृजन के लिए PV(Synergies) > Premium होना चाहिए।',
        ],
        advancedApplications:
          'उन्नत LBO मॉडल में कैश स्वीप, पीआईके (PIK) ऋण और प्रबंधन इक्विटी विकल्प शामिल होते हैं।',
      },
    },
  },
  {
    id: 'lesson-sip-compounding',
    courseId: 'career-personal-wealth',
    chapterName: 'SIP Compounding, Inflation & Asset Allocation',
    title: 'Personal Finance Mastery: Compounding, SIP & Real Returns',
    difficulty: 'Beginner',
    estimatedMinutes: 25,
    prerequisites: ['None'],
    learningObjectives: [
      'Understand exponential compounding and the massive cost of delaying savings by 5–10 years.',
      'Calculate real inflation-adjusted returns using the Fisher relation.',
      'Build a balanced emergency fund + equity/debt asset allocation plan.',
    ],
    formulas: [
      { name: 'SIP Future Value', expression: 'FV = P × [((1 + i)^n - 1) / i] × (1 + i)', meaning: 'Future corpus from monthly investment P at monthly rate i over n months.' },
      { name: 'Real Return (Approx)', expression: 'Real Return ≈ Nominal Return - Inflation', meaning: 'True purchasing power growth after inflation erosion.' },
    ],
    interactiveDemoType: 'sip_compound',
    additionalReading: [
      'Personal Finance Simulator: Test Step-Up SIPs, Home Loan EMI prepayments, and Retirement Corpus.',
    ],
    quizId: 'quiz-personal-finance',
    sourceVersion: 'FINVERSE Practical Finance v2.4 (Educational estimates only — not personalized investment advice)',
    knowledgeCheck: [
      {
        question: 'If your fixed deposit earns 7% nominal return and inflation is 6%, what is your approximate real pre-tax purchasing power gain?',
        options: ['7%', '13%', 'Around 1%', '6%'],
        correctIndex: 2,
        explanation: 'Real Return ≈ (1.07 / 1.06) - 1 ≈ 0.94% (~1%). After income tax on FD interest, real return can even turn negative!',
      },
    ],
    content: {
      English: {
        topicIntro: 'Personal wealth is rarely built by predicting next week’s stock tip. It is built through savings rate, asset allocation, inflation protection, and uninterrupted compounding over decades.',
        whyItMatters: 'Inflation silently cuts purchasing power in half every ~12 years at 6% inflation. Leaving all savings in low-yield savings accounts guarantees slow erosion of real wealth.',
        simpleExplanation: 'Compounding means your returns start earning returns of their own. In the first 5 years, your own contributions do most of the work; after Year 12, compounding dwarfs your monthly deposits.',
        detailedExplanation: 'A sound personal finance stack works bottom-up: (1) 6 months expenses in an Emergency Fund, (2) Pure Term Life + Health Insurance before investing, (3) High-interest credit card debt elimination, (4) Goal-based Asset Allocation across Equity (long-term growth >7 years) and Debt/Fixed Income (short-term stability <3 years).',
        realWorldExample: 'Investor A invests ₹10,000/month from age 25 to 35 (total ₹12 L) and stops; Investor B starts at 35 and invests ₹10,000/month till 55 (total ₹24 L). At 12% illustrative CAGR, Investor A ends with more money at 55 because of 10 extra years of compounding.',
        indianExample: 'A salaried professional in Bengaluru running a ₹15,000/month SIP with a 10% annual Step-Up over 20 years at an illustrative 12% annualized return builds a vastly larger corpus than a flat ₹15,000 SIP — because income grows every year.',
        internationalExample: 'Global index-fund evidence consistently shows that low-cost diversified portfolios held across market downturns outperform frequent market timing by individual investors.',
        stepByStepCalc: 'Monthly SIP = ₹10,000, Duration = 15 years (180 months), Illustrative return = 12% p.a. (1% per month).\nTotal Invested = ₹18,00,000.\nFuture Value ≈ ₹50,45,760.\nWealth Gain ≈ ₹32,45,760 (illustrative educational estimate).',
        practicalExercisePrompt: 'Use the interactive SIP slider below to compare a flat ₹10,000 SIP vs adding a 10% yearly step-up.',
        practicalExerciseSolutionHint: 'Notice how even a small 10% annual step-up often doubles the final 20-year corpus.',
        miniCaseStudy: 'A 30-year-old bought a ₹25 L endowment insurance-cum-investment policy yielding ~5.2% p.a. while carrying a 14% personal loan. Separating protection (low-cost term cover) from wealth creation (diversified equity/debt) and clearing the 14% loan first transforms net worth.',
        summaryNotes: [
          'Time in the market beats timing the market.',
          'Always measure returns in real (post-inflation, post-tax) terms.',
          'Never mix insurance and high-fee investments without checking IRR.',
        ],
        advancedApplications: 'Glide-path asset allocation gradually shifts equity toward short-duration debt 3–5 years before major goals like retirement or higher education.',
      },
      Hinglish: {
        topicIntro: 'Asli wealth roz ke stock tips se nahi, balki disciplined savings, sahi asset allocation, inflation ko beat karne aur lambe samay tak compounding se banti hai.',
        whyItMatters: '6% inflation par har 12 saal mein paise ki purchasing power aadhi reh jaati hai. Saara paisa sirf 3% savings account mein rakhne se aapka paisa real value mein ghat-ta hai.',
        simpleExplanation: 'Compounding ka matlab hai ki aapke profit par bhi profit milna. Shuru ke 5 saal aapka khud ka deposit zyada hota hai, par 12–15 saal baad interest ki speed aapke deposit se kai guna tezi se bhaagti hai.',
        detailedExplanation: 'Strong personal finance pyramid neeche se banta hai: (1) 6 mahine ka Emergency Fund, (2) Pure Term Life + Health Insurance, (3) High-interest credit card/personal loan khatam karna, (4) Time horizon ke hisaab se Equity (7+ saal) aur Debt (<3 saal) mein invest karna.',
        realWorldExample: 'Investor A 25 se 35 ki umar tak ₹10,000/month lagata hai (total ₹12 L) aur ruk jaata hai; Investor B 35 se 55 tak lagata hai (total ₹24 L). 12% illustrative return par Investor A 55 ki umar mein zyada ameer hota hai kyunki usse 10 saal extra compounding mili.',
        indianExample: 'Bengaluru mein ek salaried professional ₹15,000/month SIP mein har saal 10% Step-Up kare toh 20 saal mein corpus flat SIP ke muqable lagbhag double ho sakta hai.',
        internationalExample: 'Global studies dikhati hain ki market girne par panic sell na karke low-cost diversified funds hold karne wale investors timing karne walon se hamesha jeet-te hain.',
        stepByStepCalc: 'SIP = ₹10,000/month, 15 saal (180 months), 12% p.a. illustrative return.\nTotal Invested = ₹18,00,000.\nEstimated Value ≈ ₹50,45,760 (illustrative educational figure).',
        practicalExercisePrompt: 'Neeche interactive SIP calculator mein Monthly SIP aur Years badhakar compounding curve dekhein.',
        practicalExerciseSolutionHint: 'Years ko 10 se 20 karne par wealth gain 2x nahi balki ~4x–5x jump karta hai — yahi exponential compounding hai.',
        miniCaseStudy: 'Ek 30-year-old ke paas 14% interest wala loan tha aur wo 5% return wali endowment policy mein paisa daal raha tha. Pehle 14% loan khatam karna aur term insurance + mutual fund SIP alag rakhna sabse smart decision hota hai.',
        summaryNotes: [
          'Shuruat jaldi karna amount badhane se zyada powerful hai.',
          'Hamesha Inflation aur Tax ke baad ka Real Return dekhein.',
          'Insurance aur Investment ko mix na karein.',
        ],
        advancedApplications: 'Retirement se 3–5 saal pehle Glide-Path strategy ke zariye Equity se Debt mein shift karna capital safety deta hai.',
      },
      Hindi: {
        topicIntro: 'व्यक्तिगत संपत्ति सट्टेबाजी से नहीं, बल्कि अनुशासित बचत, सही परिसंपत्ति आवंटन, मुद्रास्फीति से सुरक्षा और दीर्घकालिक चक्रवृद्धि (Compounding) से बनती है।',
        whyItMatters:
          '6% मुद्रास्फीति पर हर 12 वर्षों में पैसे की क्रय शक्ति आधी हो जाती है। केवल बचत खाते में पैसा रखने से वास्तविक मूल्य घटता है।',
        simpleExplanation:
          'चक्रवृद्धि का अर्थ है आपके लाभ पर भी लाभ मिलना। शुरुआती वर्षों में आपकी मूल बचत प्रमुख होती है, लेकिन 12–15 वर्षों बाद ब्याज की गति मूलधन से कई गुना तेज हो जाती है।',
        detailedExplanation:
          'मजबूत व्यक्तिगत वित्त क्रम: (1) 6 माह का आपातकालीन कोष, (2) शुद्ध टर्म और स्वास्थ्य बीमा, (3) महंगे कर्ज की समाप्ति, (4) समय सीमा के अनुसार इक्विटी व डेट में निवेश।',
        realWorldExample:
          '25 से 35 वर्ष की आयु तक निवेश कर रुक जाने वाला व्यक्ति अक्सर 35 से 55 तक निवेश करने वाले व्यक्ति से अधिक कोष बना लेता है क्योंकि समय अधिक मिलता है।',
        indianExample:
          'हर वर्ष 10% Step-Up SIP के साथ निवेश करने पर 20 वर्षों में कुल कोष सामान्य SIP की तुलना में काफी बड़ा हो जाता है।',
        internationalExample:
          'वैश्विक शोध दर्शाते हैं कि बाजार में उतार-चढ़ाव के दौरान धैर्यपूर्वक निवेशित रहना बार-बार खरीद-बिक्री से बेहतर परिणाम देता है।',
        stepByStepCalc:
          'मासिक SIP = ₹10,000, अवधि = 15 वर्ष, अनुमानित दर = 12% वार्षिक → कुल निवेश ₹18,00,000 → अनुमानित मूल्य ≈ ₹50,45,760 (केवल शैक्षणिक उदाहरण)।',
        practicalExercisePrompt:
          'नीचे दिए गए इंटरैक्टिव SIP डेमो में अवधि को 10 से 20 वर्ष बढ़ाकर प्रभाव देखें।',
        practicalExerciseSolutionHint:
          'अवधि दोगुनी करने पर लाभ कई गुना बढ़ जाता है।',
        miniCaseStudy:
          '14% ब्याज वाले कर्ज को पहले चुकाना, 5% प्रतिफल वाली मिश्रित पॉलिसी लेने से कहीं अधिक लाभकारी होता है।',
        summaryNotes: [
          'समय पर शुरुआत करना बड़ी राशि से अधिक प्रभावी है।',
          'हमेशा मुद्रास्फीति और कर के बाद वास्तविक प्रतिफल देखें।',
        ],
        advancedApplications:
          'लक्ष्य से 3–5 वर्ष पहले ग्लाइड-पाथ रणनीति द्वारा इक्विटी से सुरक्षित डेट में स्थानांतरण किया जाता है।',
      },
    },
  },
];

export const LESSONS: LessonDefinition[] = [...BASE_LESSONS, ...EXTENDED_LESSONS];

export const LEARNING_TRACKS_16 = [
  { role: 'Financial Analyst', level: 'Beginner → Expert', focus: '3-Statement Analysis, Variance, KPI Dashboards & Excel', recommendedCourseId: 'ug-bcom-bba' },
  { role: 'Equity Research Analyst', level: 'Intermediate → Expert', focus: 'Industry Moats, DCF, Comps & Investment Theses', recommendedCourseId: 'prof-certifications' },
  { role: 'Investment Banking Analyst', level: 'Intermediate → Expert', focus: 'M&A Accretion/Dilution, LBOs, Pitchbooks & Deal Structuring', recommendedCourseId: 'mba-finance' },
  { role: 'FP&A Analyst', level: 'Beginner → Advanced', focus: 'Annual Operating Plans, Rolling Forecasts & Budget Variance', recommendedCourseId: 'ug-bcom-bba' },
  { role: 'Credit Analyst', level: 'Intermediate → Advanced', focus: 'DSCR, Interest Coverage, Debt Covenants & Default Risk', recommendedCourseId: 'class-12-commerce' },
  { role: 'Risk Analyst', level: 'Intermediate → Expert', focus: 'Market Risk (VaR), Credit Risk & Liquidity Stress Testing', recommendedCourseId: 'prof-certifications' },
  { role: 'Treasury Analyst', level: 'Intermediate → Advanced', focus: 'Cash Pooling, FX Hedging, Working Capital & Debt Scheduling', recommendedCourseId: 'mba-finance' },
  { role: 'Portfolio Manager', level: 'Intermediate → Expert', focus: 'Asset Allocation, Alpha/Beta, Sharpe Ratio & Rebalancing', recommendedCourseId: 'career-personal-wealth' },
  { role: 'Wealth Manager', level: 'Beginner → Advanced', focus: 'SIP Planning, Tax Efficiency, Estate & Retirement Architecture', recommendedCourseId: 'career-personal-wealth' },
  { role: 'Financial Controller', level: 'Intermediate → Expert', focus: 'Ind AS / IFRS Close, Internal Controls, Audit & Tax Compliance', recommendedCourseId: 'class-11-commerce' },
  { role: 'Corporate Finance Manager', level: 'Intermediate → Expert', focus: 'Capital Allocation, WACC Optimization & Capital Budgeting', recommendedCourseId: 'ug-bcom-bba' },
  { role: 'Project Finance Specialist', level: 'Advanced → Expert', focus: 'Infra SPVs, Concession Models, DSRA & Debt Sizing', recommendedCourseId: 'mba-finance' },
  { role: 'M&A Professional', level: 'Advanced → Expert', focus: 'Due Diligence, Valuation Bridges, Synergies & Negotiations', recommendedCourseId: 'mba-finance' },
  { role: 'Private Equity Analyst', level: 'Advanced → Expert', focus: 'LBO Waterfalls, Operational Turnarounds & Exit Multiples', recommendedCourseId: 'mba-finance' },
  { role: 'Venture Capital Analyst', level: 'Intermediate → Advanced', focus: 'Unit Economics, LTV/CAC, Burn Runway & Cap Tables', recommendedCourseId: 'mba-finance' },
  { role: 'CFO & Financial Leadership', level: 'Expert', focus: 'Board Strategy, Capital Raising, Investor Relations & Enterprise Risk', recommendedCourseId: 'mba-finance' },
];
