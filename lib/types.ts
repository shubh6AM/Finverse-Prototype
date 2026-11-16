export type LanguageOption = 'English' | 'Hinglish' | 'Hindi';

export type ExperienceLevel =
  | 'Complete beginner'
  | 'Basic knowledge'
  | 'Intermediate'
  | 'Advanced'
  | 'Professional';

export type DifficultyLevel =
  | 'Beginner'
  | 'Elementary'
  | 'Intermediate'
  | 'Advanced'
  | 'Expert';

export type NavSectionId =
  | 'dashboard'
  | 'explore-courses'
  | 'learning-paths'
  | 'my-learning'
  | 'accounting-lab'
  | 'modelling-lab'
  | 'stock-simulator'
  | 'investment-lab'
  | 'company-analysis'
  | 'business-simulation'
  | 'investment-banking'
  | 'personal-finance'
  | 'quant-lab'
  | 'tech-finance'
  | 'quizzes-exams'
  | 'case-studies'
  | 'finance-news'
  | 'finance-facts'
  | 'finance-arena'
  | 'ai-tutor'
  | 'career-centre'
  | 'community'
  | 'certificates'
  | 'settings'
  | 'admin-panel';

export interface UserProfile {
  userId: string;
  displayName: string;
  educationBackground: string;
  experienceLevel: ExperienceLevel;
  languagePreference: LanguageOption;
  learningObjectives: string[];
  dailyGoalMinutes: number;
  xp: number;
  streakDays: number;
  levelTitle: string;
  onboardingCompleted: boolean;
  studyMinutesTotal: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface LessonProgressRecord {
  userId: string;
  lessonId: string;
  courseId: string;
  status: 'not_started' | 'in_progress' | 'completed';
  timeSpentMinutes: number;
  notes?: string;
  completedAt?: unknown;
  updatedAt?: unknown;
}

export interface AssessmentAttemptRecord {
  id?: string;
  userId: string;
  quizId: string;
  title: string;
  category: string;
  score: number;
  totalMarks: number;
  percentage: number;
  correctCount: number;
  incorrectCount: number;
  unattemptedCount: number;
  timeTakenSeconds: number;
  weakTopics: string[];
  examMode?: 'practice' | 'timed_quiz' | 'proctored_final';
  proctorViolations?: number;
  createdAt?: unknown;
}

export interface CertificateRecord {
  id?: string;
  userId: string;
  courseId: string;
  courseTitle: string;
  recipientName: string;
  verificationCode: string;
  issuedAt?: unknown;
}

export interface TrilingualLessonSection {
  topicIntro: string;
  whyItMatters: string;
  simpleExplanation: string;
  detailedExplanation: string;
  realWorldExample: string;
  indianExample: string;
  internationalExample: string;
  stepByStepCalc: string;
  practicalExercisePrompt: string;
  practicalExerciseSolutionHint: string;
  miniCaseStudy: string;
  summaryNotes: string[];
  advancedApplications: string;
}

export interface LessonKnowledgeCheck {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface LessonDefinition {
  id: string;
  courseId: string;
  chapterName: string;
  title: string;
  difficulty: DifficultyLevel;
  estimatedMinutes: number;
  prerequisites: string[];
  learningObjectives: string[];
  formulas: { name: string; expression: string; meaning: string }[];
  interactiveDemoType: 'accounting_equation' | 'tvm_npv' | 'ratios' | 'dcf' | 'sip_compound' | 'wacc';
  additionalReading: string[];
  nextRecommendedLessonId?: string;
  quizId: string;
  sourceVersion: string;
  knowledgeCheck: LessonKnowledgeCheck[];
  content: Record<LanguageOption, TrilingualLessonSection>;
}

export interface CurriculumTopicNode {
  id: string;
  title: string;
  lessonId?: string;
  status: 'published' | 'in_development';
  estimatedMinutes: number;
}

export interface CurriculumCourse {
  id: string;
  title: string;
  educationLevel: 'School Commerce' | 'Undergraduate' | 'Professional Qualifications' | 'Postgraduate & MBA' | 'Career Specializations';
  qualification: string;
  difficulty: DifficultyLevel;
  description: string;
  prerequisites: string[];
  sourceVersion: string;
  disclaimer?: string;
  subjects: {
    id: string;
    name: string;
    chapters: CurriculumTopicNode[];
  }[];
}

export type QuestionFormat =
  | 'single_choice'
  | 'multiple_select'
  | 'true_false'
  | 'numerical'
  | 'assertion_reason'
  | 'statement_interpretation'
  | 'subjective';

export interface QuizQuestion {
  id: string;
  quizId: string;
  topic: string;
  format: QuestionFormat;
  difficulty: DifficultyLevel;
  marks: number;
  negativeMarks: number;
  prompt: string;
  contextTable?: { headers: string[]; rows: (string | number)[][] };
  options?: string[];
  correctAnswers: (string | number)[];
  numericTolerance?: number;
  modelAnswer?: string;
  rubricPoints?: string[];
  explanation: string;
  stepByStepSolution: string;
  recommendedLessonId?: string;
}

export interface QuizDefinition {
  id: string;
  title: string;
  category:
    | 'Topic-wise'
    | 'Chapter-wise'
    | 'Certification Practice'
    | 'Numerical Problem-Solving'
    | 'Case-Based Assessment'
    | 'Full-Length Mock'
    | 'Proctored Final Exam';
  difficulty: DifficultyLevel;
  durationMinutes: number;
  negativeMarkingEnabled: boolean;
  description: string;
  questionIds: string[];
  subjectName?: string;
  testNumber?: number;
  isProctored?: boolean;
}

export interface PracticeSetSummary {
  chapterId: string;
  setNumber: number;
  title: string;
  difficulty: DifficultyLevel;
  questionCount: number;
}

export interface FinanceHistoryFact {
  id: string;
  yearLabel: string;
  era: 'Ancient & Medieval' | 'Early Exchanges (1600–1900)' | 'Modern Markets (1900–1999)' | 'Digital & Quant Era (2000–Now)';
  personOrEntity: string;
  region: 'India' | 'Global';
  title: string;
  whatHappened: string;
  funFact: string;
  modernImpact: string;
}

export interface LibraryBookItem {
  id: string;
  authorId: string;
  authorName: string;
  itemType: 'book' | 'audiobook';
  title: string;
  bookAuthor: string;
  category: string;
  durationMinutes: number;
  summary: string;
  contentText?: string;
  chapters?: { title: string; timestampMin: number; narrationText: string }[];
  localAudioUrl?: string;
  upvotes: number;
  isCurated?: boolean;
}

export interface FinanceNewsArticle {
  id: string;
  title: string;
  source: string;
  category: 'Indian Markets & RBI' | 'Global Macro & Fed' | 'Corporate & M&A' | 'Personal Finance & Tax';
  publishedLabel: string;
  summary: string;
  keyTakeaway: string;
  url?: string;
}
