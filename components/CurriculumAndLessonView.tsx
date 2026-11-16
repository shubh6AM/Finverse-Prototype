'use client';

import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  ChevronRight,
  ArrowLeft,
  Lightbulb,
  HelpCircle,
  Bot,
  FileText,
  Layers,
  Award,
  XCircle,
} from 'lucide-react';
import { useFinverse } from './FinverseProvider';
import { CURRICULUM_COURSES, LESSONS, LEARNING_TRACKS_16 } from '@/lib/curriculum-data';
import { getChapterPracticeSets, generatePracticeSetQuestions } from '@/lib/practice-sets-engine';
import { LanguageOption, LessonDefinition, NavSectionId, QuizQuestion } from '@/lib/types';
import {
  calculateDCFModel,
  calculateNPV,
  calculateSIP,
  calculateWACC,
  formatCompactINR,
  formatINR,
} from '@/lib/finance-math';

interface CurriculumViewProps {
  mode: 'explore-courses' | 'learning-paths' | 'my-learning';
  initialLessonId?: string | null;
  onLaunchQuiz: (quizId: string) => void;
  onAskTutor: (prompt: string, topic: string) => void;
  onNavigate: (section: NavSectionId) => void;
}

function EmbeddedLessonDemo({ type }: { type: LessonDefinition['interactiveDemoType'] }) {
  const [machineryCost, setMachineryCost] = useState(500000);
  const [cashPaid, setCashPaid] = useState(100000);
  const [discountRate, setDiscountRate] = useState(10);
  const [capexPct, setCapexPct] = useState(5);
  const [sipMonthly, setSipMonthly] = useState(10000);
  const [sipYears, setSipYears] = useState(15);
  const [debtWeight, setDebtWeight] = useState(40);
  const [currentAssets, setCurrentAssets] = useState(180);
  const [currentLiab, setCurrentLiab] = useState(100);

  if (type === 'accounting_equation') {
    const payable = Math.max(0, machineryCost - cashPaid);
    const netAssetChange = machineryCost - cashPaid;
    return (
      <div className="bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
        <p className="text-sm font-semibold text-slate-900 dark:text-white">
          Interactive Demonstration: Double-Entry Balance Simulator
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <div className="flex justify-between text-xs mb-1">
              <span>Machinery Purchase Value</span>
              <span className="font-mono-num font-semibold">{formatINR(machineryCost)}</span>
            </div>
            <input
              type="range"
              min={100000}
              max={1000000}
              step={50000}
              value={machineryCost}
              onChange={(e) => {
                const v = Number(e.target.value);
                setMachineryCost(v);
                if (cashPaid > v) setCashPaid(v);
              }}
              className="w-full accent-blue-700"
            />
          </div>
          <div>
            <div className="flex justify-between text-xs mb-1">
              <span>Immediate Bank Payment</span>
              <span className="font-mono-num font-semibold">{formatINR(cashPaid)}</span>
            </div>
            <input
              type="range"
              min={0}
              max={machineryCost}
              step={25000}
              value={cashPaid}
              onChange={(e) => setCashPaid(Number(e.target.value))}
              className="w-full accent-blue-700"
            />
          </div>
        </div>
        <div className="grid grid-cols-3 gap-3 pt-3 border-t border-slate-200 dark:border-slate-800 text-xs">
          <div>
            <p className="text-slate-500">Machinery (Dr)</p>
            <p className="font-mono-num font-bold text-emerald-700 dark:text-emerald-400">+{formatINR(machineryCost)}</p>
          </div>
          <div>
            <p className="text-slate-500">Bank Cash (Cr)</p>
            <p className="font-mono-num font-bold text-red-700 dark:text-red-400">-{formatINR(cashPaid)}</p>
          </div>
          <div>
            <p className="text-slate-500">Creditors Payable (Cr)</p>
            <p className="font-mono-num font-bold text-blue-700 dark:text-blue-400">+{formatINR(payable)}</p>
          </div>
        </div>
        <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
          Equation Verified: ΔAssets ({formatINR(netAssetChange)}) = ΔLiabilities ({formatINR(payable)}) + ΔEquity (₹0)
        </p>
      </div>
    );
  }

  if (type === 'tvm_npv') {
    const npv = calculateNPV(discountRate, 1000000, [600000, 600000]);
    return (
      <div className="bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
        <p className="text-sm font-semibold text-slate-900 dark:text-white">
          Interactive Demonstration: Hurdle Rate vs NPV Sensitivity
        </p>
        <p className="text-xs text-slate-600 dark:text-slate-400">
          Project Cash Flows: Initial Outlay ₹10,00,000 | Year 1: ₹6,00,000 | Year 2: ₹6,00,000
        </p>
        <div>
          <div className="flex justify-between text-xs mb-1">
            <span>Required Discount Rate (WACC)</span>
            <span className="font-mono-num font-semibold">{discountRate}%</span>
          </div>
          <input
            type="range"
            min={4}
            max={22}
            step={1}
            value={discountRate}
            onChange={(e) => setDiscountRate(Number(e.target.value))}
            className="w-full accent-blue-700"
          />
        </div>
        <div className="flex items-center justify-between pt-3 border-t border-slate-200 dark:border-slate-800">
          <span className="text-xs text-slate-500">Computed Net Present Value (NPV)</span>
          <span className={`text-base font-bold font-mono-num ${npv >= 0 ? 'text-emerald-700 dark:text-emerald-400' : 'text-red-700 dark:text-red-400'}`}>
            {formatINR(npv)} ({npv >= 0 ? 'Accept' : 'Reject'})
          </span>
        </div>
      </div>
    );
  }

  if (type === 'dcf') {
    const res = calculateDCFModel({
      baseRevenue: 800,
      revenueGrowthPct: 14,
      ebitdaMarginPct: 21,
      daPctOfRev: 3,
      taxRatePct: 25,
      capexPctOfRev: capexPct,
      nwcPctOfRev: 3,
      waccPct: 12,
      terminalGrowthPct: 4.5,
      netDebt: 100,
      sharesOutstanding: 10,
    });
    return (
      <div className="bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
        <p className="text-sm font-semibold text-slate-900 dark:text-white">
          Interactive Demonstration: CapEx Reinvestment vs DCF Equity Value
        </p>
        <div>
          <div className="flex justify-between text-xs mb-1">
            <span>CapEx (% of Revenue)</span>
            <span className="font-mono-num font-semibold">{capexPct}%</span>
          </div>
          <input
            type="range"
            min={2}
            max={16}
            step={1}
            value={capexPct}
            onChange={(e) => setCapexPct(Number(e.target.value))}
            className="w-full accent-blue-700"
          />
        </div>
        <div className="grid grid-cols-3 gap-3 text-xs pt-2 border-t border-slate-200 dark:border-slate-800">
          <div>
            <p className="text-slate-500">Enterprise Value</p>
            <p className="font-mono-num font-bold">{formatCompactINR(res.enterpriseValue * 1e7)}</p>
          </div>
          <div>
            <p className="text-slate-500">Equity Value</p>
            <p className="font-mono-num font-bold text-emerald-700 dark:text-emerald-400">
              {formatCompactINR(res.equityValue * 1e7)}
            </p>
          </div>
          <div>
            <p className="text-slate-500">Implied Share</p>
            <p className="font-mono-num font-bold text-blue-700 dark:text-blue-400">
              ₹{(res.impliedSharePrice * 10).toFixed(0)}
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (type === 'sip_compound') {
    const sip = calculateSIP(sipMonthly, 12, sipYears, 0);
    return (
      <div className="bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
        <p className="text-sm font-semibold text-slate-900 dark:text-white">
          Interactive Demonstration: SIP Compounding Horizon (Illustrative 12% p.a.)
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <div className="flex justify-between text-xs mb-1">
              <span>Monthly SIP</span>
              <span className="font-mono-num font-semibold">{formatINR(sipMonthly)}</span>
            </div>
            <input
              type="range"
              min={2000}
              max={50000}
              step={1000}
              value={sipMonthly}
              onChange={(e) => setSipMonthly(Number(e.target.value))}
              className="w-full accent-blue-700"
            />
          </div>
          <div>
            <div className="flex justify-between text-xs mb-1">
              <span>Investment Horizon</span>
              <span className="font-mono-num font-semibold">{sipYears} years</span>
            </div>
            <input
              type="range"
              min={3}
              max={30}
              step={1}
              value={sipYears}
              onChange={(e) => setSipYears(Number(e.target.value))}
              className="w-full accent-blue-700"
            />
          </div>
        </div>
        <div className="grid grid-cols-3 gap-3 text-xs pt-2 border-t border-slate-200 dark:border-slate-800">
          <div>
            <p className="text-slate-500">Invested</p>
            <p className="font-mono-num font-bold">{formatCompactINR(sip.totalInvested)}</p>
          </div>
          <div>
            <p className="text-slate-500">Est. Gain</p>
            <p className="font-mono-num font-bold text-emerald-700 dark:text-emerald-400">
              {formatCompactINR(sip.wealthGain)}
            </p>
          </div>
          <div>
            <p className="text-slate-500">Est. Corpus</p>
            <p className="font-mono-num font-bold text-blue-700 dark:text-blue-400">
              {formatCompactINR(sip.futureValue)}
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (type === 'wacc') {
    const wacc = calculateWACC({
      equityValue: 100 - debtWeight,
      debtValue: debtWeight,
      costOfEquityPct: 14,
      costOfDebtPct: 9.5,
      taxRatePct: 25,
    });
    return (
      <div className="bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
        <p className="text-sm font-semibold text-slate-900 dark:text-white">
          Interactive Demonstration: Debt Mix vs Blended WACC (Ke=14%, Kd=9.5%, Tax=25%)
        </p>
        <div>
          <div className="flex justify-between text-xs mb-1">
            <span>Debt Financing Share</span>
            <span className="font-mono-num font-semibold">{debtWeight}% Debt / {100 - debtWeight}% Equity</span>
          </div>
          <input
            type="range"
            min={0}
            max={80}
            step={5}
            value={debtWeight}
            onChange={(e) => setDebtWeight(Number(e.target.value))}
            className="w-full accent-blue-700"
          />
        </div>
        <p className="text-sm font-bold font-mono-num text-blue-700 dark:text-blue-400">
          Blended WACC: {wacc.toFixed(2)}%
        </p>
      </div>
    );
  }

  const cr = currentLiab > 0 ? currentAssets / currentLiab : 0;
  return (
    <div className="bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
      <p className="text-sm font-semibold text-slate-900 dark:text-white">
        Interactive Demonstration: Liquidity Cushion Explorer
      </p>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <div className="flex justify-between text-xs mb-1">
            <span>Current Assets (₹ Lakhs)</span>
            <span className="font-mono-num font-semibold">₹{currentAssets} L</span>
          </div>
          <input
            type="range"
            min={60}
            max={350}
            step={10}
            value={currentAssets}
            onChange={(e) => setCurrentAssets(Number(e.target.value))}
            className="w-full accent-blue-700"
          />
        </div>
        <div>
          <div className="flex justify-between text-xs mb-1">
            <span>Current Liabilities (₹ Lakhs)</span>
            <span className="font-mono-num font-semibold">₹{currentLiab} L</span>
          </div>
          <input
            type="range"
            min={50}
            max={300}
            step={10}
            value={currentLiab}
            onChange={(e) => setCurrentLiab(Number(e.target.value))}
            className="w-full accent-blue-700"
          />
        </div>
      </div>
      <p className={`text-sm font-bold font-mono-num ${cr >= 1.3 ? 'text-emerald-700 dark:text-emerald-400' : 'text-amber-700 dark:text-amber-400'}`}>
        Current Ratio: {cr.toFixed(2)}x ({cr >= 1.3 ? 'Healthy Liquidity' : 'Tight Working Capital'})
      </p>
    </div>
  );
}

export default function CurriculumAndLessonView({
  mode,
  initialLessonId,
  onLaunchQuiz,
  onAskTutor,
  onNavigate,
}: CurriculumViewProps) {
  const {
    profile,
    language,
    setLanguage,
    progressMap,
    updateLessonProgress,
    issueCertificateIfEligible,
    adminCurriculumItems,
    awardXP,
    showToast,
  } = useFinverse();

  const [selectedLessonId, setSelectedLessonId] = useState<string | null>(initialLessonId || null);
  const [selectedLevelFilter, setSelectedLevelFilter] = useState<string>('All');
  const [showExerciseHint, setShowExerciseHint] = useState(false);
  const [kcAnswers, setKcAnswers] = useState<Record<number, number>>({});
  const [noteDraft, setNoteDraft] = useState('');

  // Chapter Practice Sets Explorer & Runner state (10 Sets x 20 Questions per chapter)
  const [practiceChapter, setPracticeChapter] = useState<{ id: string; title: string } | null>(null);
  const [activeSetNumber, setActiveSetNumber] = useState<number>(1);
  const [psAnswers, setPsAnswers] = useState<Record<string, (number | string)[]>>({});
  const [psSubjectiveNotes, setPsSubjectiveNotes] = useState<Record<string, string>>({});
  const [psSubjectiveSelfGrade, setPsSubjectiveSelfGrade] = useState<Record<string, boolean>>({});
  const [psSubmitted, setPsSubmitted] = useState(false);

  const practiceSetsSummary = useMemo(() => {
    if (!practiceChapter) return [];
    return getChapterPracticeSets(practiceChapter.id, practiceChapter.title);
  }, [practiceChapter]);

  const activeSetQuestions: QuizQuestion[] = useMemo(() => {
    if (!practiceChapter) return [];
    return generatePracticeSetQuestions(practiceChapter.id, practiceChapter.title, activeSetNumber);
  }, [practiceChapter, activeSetNumber]);

  const activeLesson = selectedLessonId
    ? LESSONS.find((l) => l.id === selectedLessonId) || null
    : null;

  const openLesson = (lessonId: string) => {
    setPracticeChapter(null);
    setSelectedLessonId(lessonId);
    setShowExerciseHint(false);
    setKcAnswers({});
    setNoteDraft(progressMap[lessonId]?.notes || '');
    const lesson = LESSONS.find((l) => l.id === lessonId);
    if (lesson && !progressMap[lessonId]) {
      updateLessonProgress({
        lessonId: lesson.id,
        courseId: lesson.courseId,
        status: 'in_progress',
        minutesToAdd: 5,
      });
    }
  };

  const openChapterPracticeSets = (chapterId: string, chapterTitle: string) => {
    setSelectedLessonId(null);
    setPracticeChapter({ id: chapterId, title: chapterTitle });
    setActiveSetNumber(1);
    setPsAnswers({});
    setPsSubjectiveNotes({});
    setPsSubjectiveSelfGrade({});
    setPsSubmitted(false);
  };

  // Practice Sets Workbench (10 Sets × 20 Multi-Format Questions per chapter)
  if (practiceChapter) {
    const activeSetInfo = practiceSetsSummary[activeSetNumber - 1];

    const checkObjectiveCorrect = (q: QuizQuestion): boolean => {
      const userAns = psAnswers[q.id];
      if (!userAns || userAns.length === 0) return false;
      if (q.format === 'subjective') return Boolean(psSubjectiveSelfGrade[q.id]);
      if (q.format === 'numerical') {
        const val = Number(userAns[0]);
        const target = Number(q.correctAnswers[0]);
        const tol = q.numericTolerance ?? 0.5;
        return Number.isFinite(val) && Math.abs(val - target) <= tol;
      }
      if (q.format === 'multiple_select') {
        return (
          [...userAns].map(Number).sort().join(',') ===
          [...q.correctAnswers].map(Number).sort().join(',')
        );
      }
      return Number(userAns[0]) === Number(q.correctAnswers[0]);
    };

    const scoreCount = activeSetQuestions.filter((q) => checkObjectiveCorrect(q)).length;

    return (
      <div className="max-w-5xl mx-auto space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
          <button
            type="button"
            onClick={() => setPracticeChapter(null)}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Chapters
          </button>
          <span className="text-xs font-mono-num text-blue-700 dark:text-blue-400 font-semibold">
            10 Practice Sets × 20 Questions (200 Chapter Drills)
          </span>
        </div>

        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">{practiceChapter.title}</h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Includes Single-Choice MCQs, Multiple-Select Objectives, True/False, Parametric Calculatives, Assertion-Reason, Statement Interpretation &amp; Subjective Rubrics.
          </p>
        </div>

        {/* 10 Sets Selector Pills */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
          {practiceSetsSummary.map((s) => (
            <button
              key={s.setNumber}
              type="button"
              onClick={() => {
                setActiveSetNumber(s.setNumber);
                setPsAnswers({});
                setPsSubjectiveNotes({});
                setPsSubjectiveSelfGrade({});
                setPsSubmitted(false);
              }}
              className={`p-3 text-left rounded-xl border text-xs cursor-pointer transition-colors ${
                activeSetNumber === s.setNumber
                  ? 'bg-blue-700 text-white border-blue-700'
                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-blue-500'
              }`}
            >
              <p className="font-bold font-mono-num">Set {s.setNumber} · 20 Qs</p>
              <p className={`text-[11px] mt-0.5 ${activeSetNumber === s.setNumber ? 'text-blue-100' : 'text-slate-500'}`}>
                {s.difficulty}
              </p>
            </button>
          ))}
        </div>

        {/* Active Set Header */}
        <div className="glass-surface rounded-2xl p-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs text-slate-500">
              Difficulty: {activeSetInfo?.difficulty} · 20 Multi-Format Questions
            </p>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">{activeSetInfo?.title}</h2>
          </div>
          {psSubmitted ? (
            <span className="inline-flex items-center gap-1.5 text-sm font-bold font-mono-num text-emerald-700 dark:text-emerald-400">
              <Award className="w-4 h-4" /> Score: {scoreCount} / {activeSetQuestions.length}
            </span>
          ) : (
            <span className="text-xs font-mono-num text-slate-500">
              Attempted: {Object.keys(psAnswers).length + Object.keys(psSubjectiveNotes).length} / 20
            </span>
          )}
        </div>

        {/* 20 Questions List */}
        <div className="space-y-4">
          {activeSetQuestions.map((q, qIdx) => {
            const userAns = psAnswers[q.id] || [];
            const isCorrect = checkObjectiveCorrect(q);
            return (
              <div
                key={q.id}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                  <span>
                    Q{qIdx + 1} · {q.topic} · <strong className="uppercase">{q.format.replace('_', ' ')}</strong>
                  </span>
                  <span className="font-mono-num">{q.difficulty} · {q.marks} Marks</span>
                </div>

                <p className="text-sm font-medium text-slate-900 dark:text-white whitespace-pre-line leading-relaxed">
                  {q.prompt}
                </p>

                {q.contextTable && (
                  <div className="overflow-x-auto border border-slate-200 dark:border-slate-800 rounded-lg">
                    <table className="w-full text-xs text-left">
                      <thead className="bg-slate-50 dark:bg-slate-950">
                        <tr>
                          {q.contextTable.headers.map((h) => (
                            <th key={h} className="px-3 py-2 font-semibold">{h}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200 dark:divide-slate-800 font-mono-num">
                        {q.contextTable.rows.map((r, rIdx) => (
                          <tr key={rIdx}>
                            {r.map((cell, cIdx) => (
                              <td key={cIdx} className="px-3 py-2">{cell}</td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                {q.format === 'numerical' ? (
                  <div className="max-w-xs">
                    <input
                      type="number"
                      step="any"
                      disabled={psSubmitted}
                      value={userAns[0] !== undefined ? String(userAns[0]) : ''}
                      onChange={(e) =>
                        setPsAnswers((prev) => ({
                          ...prev,
                          [q.id]: e.target.value === '' ? [] : [e.target.value],
                        }))
                      }
                      placeholder="Enter computed number..."
                      className="w-full px-3 py-2 text-xs font-mono-num border border-slate-300 dark:border-slate-700 rounded-lg bg-slate-50 dark:bg-slate-950"
                    />
                  </div>
                ) : q.format === 'subjective' ? (
                  <div className="space-y-2">
                    <textarea
                      rows={3}
                      disabled={psSubmitted}
                      value={psSubjectiveNotes[q.id] || ''}
                      onChange={(e) =>
                        setPsSubjectiveNotes((prev) => ({ ...prev, [q.id]: e.target.value }))
                      }
                      placeholder="Write your analytical/subjective response explaining accounting, valuation, or macro logic..."
                      className="w-full p-3 text-xs border border-slate-200 dark:border-slate-700 rounded-lg bg-slate-50 dark:bg-slate-950"
                    />
                    {psSubmitted && (
                      <div className="p-3 rounded-lg bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-900 text-xs space-y-2">
                        <p className="font-semibold text-blue-900 dark:text-blue-200">
                          Model Answer: {q.modelAnswer}
                        </p>
                        {q.rubricPoints && (
                          <ul className="list-disc pl-4 text-slate-700 dark:text-slate-300 space-y-0.5">
                            {q.rubricPoints.map((pt, i) => (
                              <li key={i}>{pt}</li>
                            ))}
                          </ul>
                        )}
                        <label className="inline-flex items-center gap-2 font-semibold text-emerald-700 dark:text-emerald-400 cursor-pointer pt-1">
                          <input
                            type="checkbox"
                            checked={Boolean(psSubjectiveSelfGrade[q.id])}
                            onChange={(e) =>
                              setPsSubjectiveSelfGrade((prev) => ({
                                ...prev,
                                [q.id]: e.target.checked,
                              }))
                            }
                          />
                          Self-Grade: My response covered the rubric points
                        </label>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {q.options?.map((opt, oIdx) => {
                      const isSelected = userAns.includes(oIdx);
                      const isRightOption = q.correctAnswers.includes(oIdx);
                      return (
                        <button
                          key={oIdx}
                          type="button"
                          disabled={psSubmitted}
                          onClick={() => {
                            if (q.format === 'multiple_select') {
                              const next = isSelected
                                ? userAns.filter((x) => x !== oIdx)
                                : [...userAns, oIdx];
                              setPsAnswers((prev) => ({ ...prev, [q.id]: next }));
                            } else {
                              setPsAnswers((prev) => ({ ...prev, [q.id]: [oIdx] }));
                            }
                          }}
                          className={`px-3 py-2 text-xs rounded-lg border text-left transition-colors cursor-pointer ${
                            !psSubmitted
                              ? isSelected
                                ? 'bg-blue-50 dark:bg-blue-950/40 border-blue-600 text-blue-950 dark:text-blue-100 font-medium'
                                : 'bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-800 hover:border-blue-500'
                              : isRightOption
                                ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-600 text-emerald-900 dark:text-emerald-200'
                                : isSelected
                                  ? 'bg-red-50 dark:bg-red-950/40 border-red-600 text-red-900 dark:text-red-200'
                                  : 'opacity-55 border-slate-200 dark:border-slate-800'
                          }`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                )}

                {psSubmitted && q.format !== 'subjective' && (
                  <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs space-y-1">
                    <p className={`font-semibold flex items-center gap-1 ${isCorrect ? 'text-emerald-700 dark:text-emerald-400' : 'text-red-700 dark:text-red-400'}`}>
                      {isCorrect ? <CheckCircle2 className="w-3.5 h-3.5" /> : <XCircle className="w-3.5 h-3.5" />}
                      {isCorrect ? 'Correct' : `Target Answer: ${q.format === 'numerical' ? q.correctAnswers[0] : q.correctAnswers.map((c) => q.options?.[Number(c)]).join(', ')}`}
                    </p>
                    <p className="text-slate-700 dark:text-slate-300">{q.explanation}</p>
                    <p className="font-mono-num text-slate-500 whitespace-pre-line">{q.stepByStepSolution}</p>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div className="flex flex-wrap justify-between items-center gap-3 pb-6">
          <button
            type="button"
            onClick={() =>
              onAskTutor(
                `Help me master "${practiceChapter.title}" Practice Set ${activeSetNumber} (${activeSetInfo?.difficulty}) with extra worked examples.`,
                practiceChapter.title
              )
            }
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 dark:text-blue-400 hover:underline cursor-pointer"
          >
            <Bot className="w-4 h-4" /> Ask AI Tutor About This Set
          </button>

          {psSubmitted ? (
            <button
              type="button"
              onClick={() => {
                setPsAnswers({});
                setPsSubjectiveNotes({});
                setPsSubjectiveSelfGrade({});
                setPsSubmitted(false);
              }}
              className="px-5 py-2.5 text-xs font-semibold border border-slate-300 dark:border-slate-700 rounded-lg cursor-pointer"
            >
              Reset Set {activeSetNumber}
            </button>
          ) : (
            <button
              type="button"
              onClick={async () => {
                setPsSubmitted(true);
                await awardXP(50);
                showToast(`Set ${activeSetNumber} graded! +50 XP earned`);
              }}
              className="px-6 py-2.5 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg cursor-pointer"
            >
              Check Answers &amp; Grade Set {activeSetNumber} (+50 XP)
            </button>
          )}
        </div>
      </div>
    );
  }

  // Universal 20-Section Lesson Viewer
  if (activeLesson) {
    const langContent = activeLesson.content[language];
    const progress = progressMap[activeLesson.id];
    const isCompleted = progress?.status === 'completed';

    const handleCompleteLesson = async () => {
      await updateLessonProgress({
        lessonId: activeLesson.id,
        courseId: activeLesson.courseId,
        status: 'completed',
        minutesToAdd: activeLesson.estimatedMinutes,
        notes: noteDraft,
      });
      const course = CURRICULUM_COURSES.find((c) => c.id === activeLesson.courseId);
      if (course) {
        await issueCertificateIfEligible(course.id, course.title);
      }
    };

    return (
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Top Lesson Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
          <button
            type="button"
            onClick={() => setSelectedLessonId(null)}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Curriculum
          </button>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => openChapterPracticeSets(activeLesson.id, activeLesson.chapterName)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg cursor-pointer"
            >
              <Layers className="w-3.5 h-3.5" />
              10 Practice Sets (200 Qs)
            </button>

            <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-900 rounded-lg">
              {(['English', 'Hinglish', 'Hindi'] as LanguageOption[]).map((lang) => (
                <button
                  key={lang}
                  type="button"
                  onClick={() => setLanguage(lang)}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                    language === lang
                      ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
                  }`}
                >
                  {lang}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Lesson Header */}
        <div>
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span>{activeLesson.chapterName}</span>
            <span aria-hidden="true">·</span>
            <span>Difficulty: {activeLesson.difficulty}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono-num">{activeLesson.estimatedMinutes} min read</span>
            <span aria-hidden="true">·</span>
            <span>{activeLesson.sourceVersion}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white mt-2">
            {activeLesson.title}
          </h1>
        </div>

        {/* 1 & 2 */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white">01. Topic Introduction</h2>
            <p className="text-sm text-slate-700 dark:text-slate-300 mt-2 leading-relaxed">
              {langContent.topicIntro}
            </p>
          </div>
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white">02. Why This Topic Matters</h2>
            <p className="text-sm text-slate-700 dark:text-slate-300 mt-2 leading-relaxed">
              {langContent.whyItMatters}
            </p>
          </div>
        </div>

        {/* 3 & 4 */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white">03. Learning Objectives</h2>
            <ul className="mt-2.5 space-y-1.5 text-sm text-slate-700 dark:text-slate-300 list-disc pl-4">
              {activeLesson.learningObjectives.map((obj, idx) => (
                <li key={idx}>{obj}</li>
              ))}
            </ul>
          </div>
          <div className="bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white">04. Prerequisite Concepts</h2>
            <ul className="mt-2.5 space-y-1.5 text-sm text-slate-700 dark:text-slate-300 list-disc pl-4">
              {activeLesson.prerequisites.map((pre, idx) => (
                <li key={idx}>{pre}</li>
              ))}
            </ul>
          </div>
        </div>

        {/* 5 & 6 */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-5">
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">05. Simple Explanation</h2>
            <p className="text-sm text-slate-700 dark:text-slate-300 mt-2 leading-relaxed">
              {langContent.simpleExplanation}
            </p>
          </div>
          <div className="pt-5 border-t border-slate-200 dark:border-slate-800">
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">06. Detailed Analytical Explanation</h2>
            <p className="text-sm text-slate-700 dark:text-slate-300 mt-2 leading-relaxed">
              {langContent.detailedExplanation}
            </p>
          </div>
        </div>

        {/* 7, 8, 9 */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">07. Real-World Financial Example</h3>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-2 leading-relaxed">
              {langContent.realWorldExample}
            </p>
          </div>
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">08. Indian Business Example</h3>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-2 leading-relaxed">
              {langContent.indianExample}
            </p>
          </div>
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">09. International Business Example</h3>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-2 leading-relaxed">
              {langContent.internationalExample}
            </p>
          </div>
        </div>

        {/* 10 & 11 */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-3">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white">10. Relevant Formulas</h2>
            {activeLesson.formulas.map((f, i) => (
              <div key={i} className="p-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg">
                <p className="text-xs font-semibold text-slate-900 dark:text-white">{f.name}</p>
                <p className="text-sm font-mono-num text-blue-700 dark:text-blue-400 mt-1">{f.expression}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{f.meaning}</p>
              </div>
            ))}
          </div>
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white">11. Step-by-Step Calculation</h2>
            <pre className="mt-3 text-xs sm:text-sm font-mono-num whitespace-pre-wrap text-slate-700 dark:text-slate-300 leading-relaxed bg-slate-50 dark:bg-slate-950 p-4 rounded-lg border border-slate-200 dark:border-slate-800">
              {langContent.stepByStepCalc}
            </pre>
          </div>
        </div>

        {/* 12 */}
        <div>
          <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2">12. Interactive Demonstration</p>
          <EmbeddedLessonDemo type={activeLesson.interactiveDemoType} />
        </div>

        {/* 13 & 14 */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white">13. Practical Exercise</h2>
            <p className="text-sm text-slate-700 dark:text-slate-300 mt-2 leading-relaxed">
              {langContent.practicalExercisePrompt}
            </p>
            <button
              type="button"
              onClick={() => setShowExerciseHint((v) => !v)}
              className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 dark:text-blue-400 hover:underline cursor-pointer"
            >
              <Lightbulb className="w-3.5 h-3.5" />
              {showExerciseHint ? 'Hide Guidance Hint' : 'Reveal Guidance Hint'}
            </button>
            {showExerciseHint && (
              <p className="mt-2 p-3 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-700 dark:text-slate-300">
                {langContent.practicalExerciseSolutionHint}
              </p>
            )}
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white">14. Mini Case Study</h2>
            <p className="text-sm text-slate-700 dark:text-slate-300 mt-2 leading-relaxed">
              {langContent.miniCaseStudy}
            </p>
          </div>
        </div>

        {/* 15 & 16 */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              15. Quick Knowledge Check
            </h2>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => openChapterPracticeSets(activeLesson.id, activeLesson.chapterName)}
                className="px-3.5 py-2 text-xs font-semibold text-emerald-800 dark:text-emerald-200 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-800 rounded-lg cursor-pointer"
              >
                Open 10 Practice Sets (200 Qs)
              </button>
              <button
                type="button"
                onClick={() => onLaunchQuiz(activeLesson.quizId)}
                className="px-4 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors cursor-pointer"
              >
                16. Launch Full Timed Topic Quiz
              </button>
            </div>
          </div>

          <div className="space-y-4">
            {activeLesson.knowledgeCheck.map((kc, qIdx) => {
              const chosen = kcAnswers[qIdx];
              const answered = chosen !== undefined;
              return (
                <div key={qIdx} className="p-4 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg">
                  <p className="text-sm font-medium text-slate-900 dark:text-white">{kc.question}</p>
                  <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {kc.options.map((opt, oIdx) => {
                      const isThisCorrect = oIdx === kc.correctIndex;
                      const isSelected = chosen === oIdx;
                      return (
                        <button
                          key={oIdx}
                          type="button"
                          onClick={() => setKcAnswers((prev) => ({ ...prev, [qIdx]: oIdx }))}
                          className={`px-3 py-2 text-xs font-medium rounded-lg border text-left transition-colors cursor-pointer ${
                            !answered
                              ? 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-blue-500'
                              : isThisCorrect
                                ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-600 text-emerald-900 dark:text-emerald-200'
                                : isSelected
                                  ? 'bg-red-50 dark:bg-red-950/40 border-red-600 text-red-900 dark:text-red-200'
                                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 opacity-60'
                          }`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                  {answered && (
                    <p className="mt-2.5 text-xs text-slate-600 dark:text-slate-300">
                      Explanation: {kc.explanation}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* 17, 18, 19 */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">17. Summary &amp; Revision Notes</h3>
            <ul className="mt-2.5 space-y-1.5 text-xs text-slate-600 dark:text-slate-300 list-disc pl-4">
              {langContent.summaryNotes.map((note, idx) => (
                <li key={idx}>{note}</li>
              ))}
            </ul>
          </div>
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">18. Additional Reading</h3>
            <ul className="mt-2.5 space-y-1.5 text-xs text-slate-600 dark:text-slate-300 list-disc pl-4">
              {activeLesson.additionalReading.map((r, idx) => (
                <li key={idx}>{r}</li>
              ))}
            </ul>
          </div>
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">19. Advanced Applications</h3>
            <p className="text-xs text-slate-600 dark:text-slate-300 mt-2 leading-relaxed">
              {langContent.advancedApplications}
            </p>
          </div>
        </div>

        {/* Personal Notes & 20 */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">Your Study Notes</h3>
            <button
              type="button"
              onClick={() => onAskTutor(`Explain "${activeLesson.title}" with an extra practice numerical`, activeLesson.title)}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-700 dark:text-blue-400 hover:underline cursor-pointer"
            >
              <Bot className="w-3.5 h-3.5" />
              Ask AI Tutor About This Lesson
            </button>
          </div>
          <textarea
            rows={3}
            value={noteDraft}
            onChange={(e) => setNoteDraft(e.target.value)}
            placeholder="Write your revision notes, key formulas, or questions..."
            className="w-full rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
          />

          <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-slate-200 dark:border-slate-800">
            <button
              type="button"
              onClick={handleCompleteLesson}
              className={`inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                isCompleted
                  ? 'bg-emerald-700 text-white'
                  : 'bg-blue-700 hover:bg-blue-800 text-white'
              }`}
            >
              <CheckCircle2 className="w-4 h-4" />
              {isCompleted ? 'Completed (Save Updated Notes)' : 'Mark Lesson Completed (+100 XP)'}
            </button>

            {activeLesson.nextRecommendedLessonId && (
              <button
                type="button"
                onClick={() => openLesson(activeLesson.nextRecommendedLessonId!)}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold border border-slate-200 dark:border-slate-700 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
              >
                20. Next Recommended Lesson
                <ChevronRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  // Learning Paths View
  if (mode === 'learning-paths') {
    return (
      <div className="space-y-6">
        <div className="pb-5 border-b border-slate-200 dark:border-slate-800">
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            Structured Learning Paths &amp; 16 Career Tracks
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Tailored roadmaps based on your background ({profile?.educationBackground || 'All levels'}) from Beginner through Expert CFO capability.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {LEARNING_TRACKS_16.map((track, idx) => (
            <div
              key={track.role}
              className="glass-surface glass-card-3d rounded-2xl p-5 flex flex-col justify-between"
            >
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {String(idx + 1).padStart(2, '0')}. {track.level}
                </p>
                <h3 className="text-base font-semibold text-slate-900 dark:text-white mt-1">
                  {track.role}
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-300 mt-2 leading-relaxed">
                  {track.focus}
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => onNavigate('explore-courses')}
                  className="text-xs font-semibold text-blue-700 dark:text-blue-400 hover:underline cursor-pointer"
                >
                  Open Pathway Modules
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('career-centre')}
                  className="text-xs text-slate-500 hover:text-slate-900 dark:hover:text-white cursor-pointer"
                >
                  Career Specs →
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // My Learning View
  if (mode === 'my-learning') {
    const startedIds = Object.keys(progressMap);
    const activeLessons = LESSONS.filter((l) => startedIds.includes(l.id));
    return (
      <div className="space-y-6">
        <div className="pb-5 border-b border-slate-200 dark:border-slate-800">
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">My Learning &amp; Study Notes</h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Resume your in-progress lessons, review completed modules, and access saved notes.
          </p>
        </div>

        {activeLessons.length === 0 ? (
          <div className="glass-surface rounded-2xl p-10 text-center">
            <BookOpen className="w-8 h-8 text-slate-400 mx-auto mb-3" />
            <p className="text-sm font-medium text-slate-900 dark:text-white">No lessons started yet</p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Open your first practical finance lesson below to begin tracking progress.
            </p>
            <button
              type="button"
              onClick={() => openLesson(LESSONS[0].id)}
              className="mt-4 px-4 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg cursor-pointer"
            >
              Start: {LESSONS[0].title}
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {activeLessons.map((lesson) => {
              const p = progressMap[lesson.id];
              return (
                <div
                  key={lesson.id}
                  className="glass-surface rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {lesson.difficulty} · {p?.status === 'completed' ? 'Completed' : 'In Progress'} ·{' '}
                      <span className="font-mono-num">{p?.timeSpentMinutes || 0} mins studied</span>
                    </p>
                    <h3 className="text-base font-semibold text-slate-900 dark:text-white mt-0.5">
                      {lesson.title}
                    </h3>
                    {p?.notes && (
                      <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 line-clamp-1">
                        Note: {p.notes}
                      </p>
                    )}
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => openChapterPracticeSets(lesson.id, lesson.chapterName)}
                      className="px-3 py-2 text-xs font-medium border border-slate-200 dark:border-slate-700 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                    >
                      10 Practice Sets
                    </button>
                    <button
                      type="button"
                      onClick={() => openLesson(lesson.id)}
                      className="px-4 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg cursor-pointer"
                    >
                      {p?.status === 'completed' ? 'Review Lesson' : 'Resume Lesson'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    );
  }

  // Explore Courses (Full Curriculum Engine — 32 Chapters Published + 10 Practice Sets per Chapter)
  const levels = [
    'All',
    'School Commerce',
    'Undergraduate',
    'Professional Qualifications',
    'Postgraduate & MBA',
    'Career Specializations',
  ];

  const visibleCourses =
    selectedLevelFilter === 'All'
      ? CURRICULUM_COURSES
      : CURRICULUM_COURSES.filter((c) => c.educationLevel === selectedLevelFilter);

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-5 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            Explore Courses &amp; Complete 32-Chapter Curriculum
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Every chapter includes a full 20-part Trilingual Lesson + 10 Multi-Format Practice Sets (200 Questions/Chapter = 6,400 Chapter Drills).
          </p>
        </div>
        <div className="flex flex-wrap gap-1 p-1 bg-slate-100 dark:bg-slate-900 rounded-lg">
          {levels.map((lvl) => (
            <button
              key={lvl}
              type="button"
              onClick={() => setSelectedLevelFilter(lvl)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                selectedLevelFilter === lvl
                  ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
              }`}
            >
              {lvl}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-6">
        {visibleCourses.map((course) => (
          <div
            key={course.id}
            className="glass-surface rounded-2xl p-6"
          >
            <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {course.educationLevel} · {course.qualification} · {course.difficulty}
                </p>
                <h2 className="text-xl font-bold text-slate-900 dark:text-white mt-1">
                  {course.title}
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-300 mt-1.5 max-w-3xl">
                  {course.description}
                </p>
                {course.disclaimer && (
                  <p className="text-xs text-amber-700 dark:text-amber-400 mt-2">
                    Note: {course.disclaimer}
                  </p>
                )}
              </div>
              <p className="text-xs text-slate-400 shrink-0">{course.sourceVersion}</p>
            </div>

            <div className="mt-5 grid grid-cols-1 lg:grid-cols-2 gap-6">
              {course.subjects.map((sub) => (
                <div key={sub.id} className="space-y-2.5">
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                    <FileText className="w-4 h-4 text-blue-700 dark:text-blue-400" />
                    {sub.name}
                  </h3>
                  <div className="divide-y divide-slate-200 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
                    {sub.chapters.map((ch) => {
                      const isDone = ch.lessonId && progressMap[ch.lessonId]?.status === 'completed';
                      return (
                        <div
                          key={ch.id}
                          className="px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 bg-white dark:bg-slate-950"
                        >
                          <div className="min-w-0 flex-1">
                            <p className="text-xs sm:text-sm font-medium text-slate-900 dark:text-white truncate">
                              {ch.title}
                            </p>
                            <p className="text-xs text-slate-500 dark:text-slate-400 font-mono-num">
                              {ch.estimatedMinutes} min · 10 Practice Sets (200 Qs) ·{' '}
                              {isDone ? 'Completed' : 'Full Lesson Ready'}
                            </p>
                          </div>
                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                              type="button"
                              onClick={() => openChapterPracticeSets(ch.id, ch.title)}
                              className="px-2.5 py-1.5 text-xs font-medium text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 rounded-md cursor-pointer"
                            >
                              10 Sets
                            </button>
                            {ch.lessonId ? (
                              <button
                                type="button"
                                onClick={() => openLesson(ch.lessonId!)}
                                className="px-3 py-1.5 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-md cursor-pointer"
                              >
                                {isDone ? 'Review' : 'Study'}
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() =>
                                  onAskTutor(
                                    `Teach me "${ch.title}" (${course.qualification}) thoroughly.`,
                                    ch.title
                                  )
                                }
                                className="px-2.5 py-1.5 text-xs font-medium border border-slate-200 dark:border-slate-700 rounded-md inline-flex items-center gap-1 cursor-pointer"
                              >
                                <HelpCircle className="w-3.5 h-3.5" /> Study
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}

        {/* Admin-Published Custom Curriculum Items */}
        {adminCurriculumItems.filter((i) => i.status === 'published').length > 0 && (
          <div className="glass-surface rounded-2xl p-6 space-y-3">
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              Instructor-Published Custom Curriculum Modules
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {adminCurriculumItems
                .filter((i) => i.status === 'published')
                .map((item) => (
                  <div key={item.id} className="p-4 border border-slate-200 dark:border-slate-800 rounded-lg">
                    <p className="text-xs text-slate-500">
                      {item.educationLevel} · {item.qualification} · {item.difficulty}
                    </p>
                    <p className="text-sm font-semibold mt-1">{item.title}</p>
                    <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">{item.contentSummary}</p>
                  </div>
                ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
