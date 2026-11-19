'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  Calculator,
  CheckCircle2,
  XCircle,
  Clock,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Play,
  Sparkles,
  FileSpreadsheet,
  ArrowLeft,
  Award,
} from 'lucide-react';
import { NISM15_CHAPTERS } from '@/lib/nism15-curriculum-data';
import {
  NISM15_ALL_QUESTIONS,
  NISM15_ALL_STANDALONE_MCQS,
  NISM15_CASE_STUDIES,
  NISM15_TOTAL_QUESTION_COUNT,
  getChapterQuestionCounts,
  getChapterQuestions,
  shuffleQuestionOptions,
} from '@/lib/nism15-question-bank';
import { NismCaseStudy, NismDifficulty, NismQuestion, NismQuestionType } from '@/lib/types';
import FinancialCalculatorWidget from './FinancialCalculatorWidget';
import { useFinverse } from './FinverseProvider';

interface NismPracticeAndQuizViewProps {
  initialChapter?: number | null;
  onAskTutor: (prompt: string, topic: string) => void;
}

interface ActiveSession {
  id: string;
  title: string;
  category: string;
  questions: NismQuestion[];
  caseLookup: Record<string, NismCaseStudy>;
  timed: boolean;
  durationSeconds: number;
  negativeMarking: boolean;
  instantFeedback: boolean;
  seed: number;
}

function formatClock(sec: number): string {
  const s = Math.max(0, sec);
  const mins = Math.floor(s / 60);
  const rem = s % 60;
  return `${String(mins).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
}

export default function NismPracticeAndQuizView({
  initialChapter,
  onAskTutor,
}: NismPracticeAndQuizViewProps) {
  const { recordAssessment } = useFinverse();

  const [activeTab, setActiveTab] = useState<'chapters' | 'focused' | 'explorer'>('chapters');
  const [selectedChapter, setSelectedChapter] = useState<number>(initialChapter || 1);
  const [diffFilter, setDiffFilter] = useState<'All' | NismDifficulty>('All');
  const [typeFilter, setTypeFilter] = useState<'All' | NismQuestionType>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [customCount, setCustomCount] = useState<number>(20);
  const [customNegative, setCustomNegative] = useState<boolean>(true);
  const [customTimed, setCustomTimed] = useState<boolean>(true);

  // Active Practice / Quiz Runner state
  const [session, setSession] = useState<ActiveSession | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [checkedIds, setCheckedIds] = useState<Record<string, boolean>>({});
  const [submitted, setSubmitted] = useState(false);
  const [remainingSeconds, setRemainingSeconds] = useState(0);
  const [showCalculator, setShowCalculator] = useState(false);
  const [retakeCounter, setRetakeCounter] = useState(1);

  const chapterCounts = useMemo(() => getChapterQuestionCounts(), []);

  const caseStudyMap = useMemo(() => {
    const map: Record<string, NismCaseStudy> = {};
    NISM15_CASE_STUDIES.forEach((c) => {
      map[c.id] = c;
    });
    return map;
  }, []);

  const answersRef = useRef<Record<string, number>>(answers);
  useEffect(() => {
    answersRef.current = answers;
  }, [answers]);

  const remainingRef = useRef<number>(remainingSeconds);
  useEffect(() => {
    remainingRef.current = remainingSeconds;
  }, [remainingSeconds]);

  const handleSubmitSession = useCallback(
    async (activeSess: ActiveSession, chosenMap: Record<string, number>, remSec?: number) => {
      setSubmitted(true);
      let correct = 0;
      let incorrect = 0;
      let unattempted = 0;
      const weakTopicCounts: Record<string, number> = {};

      activeSess.questions.forEach((q) => {
        const pick = chosenMap[q.id];
        if (pick === undefined) {
          unattempted += 1;
        } else if (pick === q.correctIndex) {
          correct += 1;
        } else {
          incorrect += 1;
          const label = `Ch ${q.chapterNumber}: ${q.topic}`;
          weakTopicCounts[label] = (weakTopicCounts[label] || 0) + 1;
        }
      });

      const netScore = Math.max(
        0,
        Number((correct - (activeSess.negativeMarking ? incorrect * 0.25 : 0)).toFixed(2))
      );
      const totalMarks = activeSess.questions.length;
      const pct = totalMarks > 0 ? Math.max(0, (netScore / totalMarks) * 100) : 0;
      const weakTopics = Object.entries(weakTopicCounts)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 5)
        .map(([k]) => k);

      const usedRem = remSec !== undefined ? remSec : remainingRef.current;
      const timeTakenSeconds = activeSess.timed
        ? Math.max(1, activeSess.durationSeconds - usedRem)
        : Math.max(30, activeSess.questions.length * 25);

      await recordAssessment({
        quizId: activeSess.id,
        title: activeSess.title,
        category: activeSess.category,
        score: netScore,
        totalMarks,
        percentage: Number(pct.toFixed(1)),
        correctCount: correct,
        incorrectCount: incorrect,
        unattemptedCount: unattempted,
        timeTakenSeconds,
        weakTopics,
        examMode: activeSess.timed ? 'timed_quiz' : 'practice',
      });
    },
    [recordAssessment]
  );

  // Countdown timer for timed sessions (auto-submits inside interval callback)
  useEffect(() => {
    if (!session || !session.timed || submitted) return;
    const timer = window.setInterval(() => {
      setRemainingSeconds((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          void handleSubmitSession(session, answersRef.current, 0);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [session, submitted, handleSubmitSession]);

  const startSession = (config: {
    id: string;
    title: string;
    category: string;
    pool: NismQuestion[];
    timed: boolean;
    durationMinutes: number;
    negativeMarking: boolean;
    instantFeedback: boolean;
    seedOffset?: number;
  }) => {
    const seed = retakeCounter * 7919 + config.pool.length * 31 + (config.seedOffset || 131);
    const shuffledQs = [...config.pool]
      .sort((a, b) => {
        const ha = Math.sin(seed + a.id.charCodeAt(a.id.length - 1) * 31);
        const hb = Math.sin(seed + b.id.charCodeAt(b.id.length - 1) * 31);
        return ha - hb;
      })
      .map((q, idx) => shuffleQuestionOptions(q, seed + idx * 41));

    setSession({
      id: config.id,
      title: config.title,
      category: config.category,
      questions: shuffledQs,
      caseLookup: caseStudyMap,
      timed: config.timed,
      durationSeconds: config.durationMinutes * 60,
      negativeMarking: config.negativeMarking,
      instantFeedback: config.instantFeedback,
      seed,
    });
    setCurrentIndex(0);
    setAnswers({});
    setCheckedIds({});
    setSubmitted(false);
    setRemainingSeconds(config.durationMinutes * 60);
    setRetakeCounter((c) => c + 1);
  };

  const launchChapterPaper = (chNum: number, mode: 'practice' | 'timed') => {
    const ch = NISM15_CHAPTERS.find((c) => c.chapterNumber === chNum);
    let pool = getChapterQuestions(chNum);
    if (diffFilter !== 'All') {
      const narrowed = pool.filter((q) => q.difficulty === diffFilter);
      if (narrowed.length > 0) pool = narrowed;
    }
    startSession({
      id: `nism15-ch${chNum}-${mode}`,
      title: `NISM XV Ch ${chNum}: ${ch?.shortTitle || ''} (${mode === 'timed' ? 'Timed Quiz' : 'Practice Paper'})`,
      category: 'NISM XV Chapter Practice',
      pool,
      timed: mode === 'timed',
      durationMinutes: Math.max(15, Math.round(pool.length * 1.2)),
      negativeMarking: mode === 'timed',
      instantFeedback: mode === 'practice',
    });
  };

  const launchFocusedQuiz = (preset: string) => {
    if (preset === 'high-weightage') {
      const pool = NISM15_ALL_STANDALONE_MCQS.filter((q) =>
        [8, 10, 14, 15].includes(q.chapterNumber)
      ).slice(0, 30);
      startSession({
        id: 'nism15-focus-highweight',
        title: 'NISM XV High-Weightage 49% Sprint (Ch 8, 10, 14, 15)',
        category: 'NISM XV Timed Quiz',
        pool,
        timed: true,
        durationMinutes: 35,
        negativeMarking: true,
        instantFeedback: false,
      });
    } else if (preset === 'technical-15') {
      const pool = NISM15_ALL_STANDALONE_MCQS.filter((q) => q.chapterNumber === 15).slice(0, 30);
      startSession({
        id: 'nism15-focus-tech15',
        title: 'NISM XV Technical Analysis 15-Mark Mastery (30 Qs)',
        category: 'NISM XV Timed Quiz',
        pool,
        timed: true,
        durationMinutes: 30,
        negativeMarking: true,
        instantFeedback: false,
      });
    } else if (preset === 'sebi-legal') {
      const pool = NISM15_ALL_STANDALONE_MCQS.filter(
        (q) => q.chapterNumber === 14 || q.chapterNumber === 13
      ).slice(0, 30);
      startSession({
        id: 'nism15-focus-legal',
        title: 'NISM XV SEBI Regulatory & Report Compliance Marathon (30 Qs)',
        category: 'NISM XV Timed Quiz',
        pool,
        timed: true,
        durationMinutes: 30,
        negativeMarking: true,
        instantFeedback: false,
      });
    } else if (preset === 'numericals') {
      const pool = NISM15_ALL_STANDALONE_MCQS.filter((q) => q.questionType === 'Numerical').slice(
        0,
        25
      );
      startSession({
        id: 'nism15-focus-numericals',
        title: 'NISM XV 40-Formula Numerical Calculation Drill (25 Qs)',
        category: 'NISM XV Numerical Drill',
        pool,
        timed: true,
        durationMinutes: 35,
        negativeMarking: true,
        instantFeedback: false,
      });
    } else if (preset === 'cases-bundle') {
      const startOffset = ((retakeCounter - 1) * 5) % NISM15_CASE_STUDIES.length;
      const pickedCases = Array.from({ length: 5 }, (_, i) =>
        NISM15_CASE_STUDIES[(startOffset + i) % NISM15_CASE_STUDIES.length]
      );
      const pool = pickedCases.flatMap((c) => c.questions);
      startSession({
        id: 'nism15-focus-cases',
        title: 'NISM XV 5-Case Study Exam Bundle (20 Case Questions)',
        category: 'NISM XV Case Study Drill',
        pool,
        timed: true,
        durationMinutes: 25,
        negativeMarking: true,
        instantFeedback: false,
      });
    }
  };

  // Filtered Bank Explorer
  const explorerFiltered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return NISM15_ALL_QUESTIONS.filter((item) => {
      const chOk = selectedChapter === 0 || item.chapterNumber === selectedChapter;
      const diffOk = diffFilter === 'All' || item.difficulty === diffFilter;
      const typeOk = typeFilter === 'All' || item.questionType === typeFilter;
      const textOk =
        !q ||
        item.prompt.toLowerCase().includes(q) ||
        item.topic.toLowerCase().includes(q) ||
        item.explanation.toLowerCase().includes(q);
      return chOk && diffOk && typeOk && textOk;
    });
  }, [selectedChapter, diffFilter, typeFilter, searchQuery]);

  // =========================================================================
  // ACTIVE QUIZ / PRACTICE RUNNER VIEW
  // =========================================================================
  if (session) {
    const activeQ = session.questions[currentIndex];
    const linkedCase = activeQ?.caseId ? session.caseLookup[activeQ.caseId] : undefined;
    const chosenIdx = activeQ ? answers[activeQ.id] : undefined;
    const isChecked = activeQ ? Boolean(checkedIds[activeQ.id]) || submitted : false;

    const summaryStats = (() => {
      let correct = 0;
      let incorrect = 0;
      let unattempted = 0;
      session.questions.forEach((q) => {
        const a = answers[q.id];
        if (a === undefined) unattempted += 1;
        else if (a === q.correctIndex) correct += 1;
        else incorrect += 1;
      });
      const penalty = session.negativeMarking ? incorrect * 0.25 : 0;
      const net = Math.max(0, Number((correct - penalty).toFixed(2)));
      const pct = session.questions.length > 0 ? (net / session.questions.length) * 100 : 0;
      return { correct, incorrect, unattempted, penalty, net, pct };
    })();

    return (
      <div className="space-y-5">
        {/* Session Header */}
        <div className="glass-surface rounded-2xl p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSession(null)}
              className="p-2 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              aria-label="Back to Practice Hub"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div>
              <h1 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
                {session.title}
              </h1>
              <p className="text-xs text-slate-500 font-mono-num">
                Q {currentIndex + 1}/{session.questions.length} ·{' '}
                {session.negativeMarking ? '−0.25 Negative Marking ON' : 'Practice Mode (No Negative)'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {session.timed && !submitted && (
              <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900 text-emerald-400 font-mono-num text-xs font-bold">
                <Clock className="w-3.5 h-3.5" />
                {formatClock(remainingSeconds)}
              </div>
            )}
            <button
              type="button"
              onClick={() => setShowCalculator((s) => !s)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border cursor-pointer ${
                showCalculator
                  ? 'bg-blue-700 text-white border-blue-700'
                  : 'border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <Calculator className="w-3.5 h-3.5" />
              Financial Calculator
            </button>
            {!submitted ? (
              <button
                type="button"
                onClick={() => handleSubmitSession(session, answers)}
                className="px-4 py-1.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold cursor-pointer"
              >
                Finish &amp; Score
              </button>
            ) : (
              <button
                type="button"
                onClick={() =>
                  startSession({
                    id: session.id,
                    title: session.title,
                    category: session.category,
                    pool: session.questions,
                    timed: session.timed,
                    durationMinutes: Math.round(session.durationSeconds / 60),
                    negativeMarking: session.negativeMarking,
                    instantFeedback: session.instantFeedback,
                  })
                }
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-xs font-semibold cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Retake (Reshuffled)
              </button>
            )}
          </div>
        </div>

        {/* Score Summary Banner if Submitted */}
        {submitted && (
          <div className="glass-surface rounded-2xl p-5 border border-blue-200 dark:border-blue-900/60">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-blue-700 dark:text-blue-400">
                  NISM Series-XV Performance Summary
                </p>
                <h2 className="text-xl font-bold text-slate-900 dark:text-white mt-0.5 flex items-center gap-2">
                  <Award className="w-5 h-5 text-blue-700 dark:text-blue-400" />
                  Net Score: {summaryStats.net} / {session.questions.length} ({summaryStats.pct.toFixed(1)}%)
                </h2>
                <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">
                  {summaryStats.pct >= 60
                    ? 'PASS BENCHMARK MET (≥60% NISM certification standard)'
                    : 'BELOW 60% PASS MARK — review incorrect explanations below and retake reshuffled.'}
                </p>
              </div>
              <div className="grid grid-cols-3 gap-3 text-center">
                <div className="px-3 py-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900">
                  <p className="text-[11px] text-emerald-700 dark:text-emerald-400">Correct</p>
                  <p className="text-base font-bold font-mono-num text-emerald-800 dark:text-emerald-300">
                    {summaryStats.correct}
                  </p>
                </div>
                <div className="px-3 py-2 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900">
                  <p className="text-[11px] text-rose-700 dark:text-rose-400">Wrong (−{summaryStats.penalty})</p>
                  <p className="text-base font-bold font-mono-num text-rose-800 dark:text-rose-300">
                    {summaryStats.incorrect}
                  </p>
                </div>
                <div className="px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                  <p className="text-[11px] text-slate-500">Skipped</p>
                  <p className="text-base font-bold font-mono-num text-slate-800 dark:text-slate-200">
                    {summaryStats.unattempted}
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Built-in Financial Calculator Drawer */}
        {showCalculator && (
          <div className="glass-surface rounded-2xl p-4">
            <FinancialCalculatorWidget />
          </div>
        )}

        {/* Question Workspace */}
        {activeQ && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            <div className="lg:col-span-8 xl:col-span-9 space-y-4">
              {/* Linked Case Study Context Box (if Case-Based) */}
              {linkedCase && (
                <div className="glass-surface rounded-2xl p-5 border border-blue-200/80 dark:border-blue-900/60 space-y-3">
                  <p className="text-xs font-bold text-blue-700 dark:text-blue-400 uppercase tracking-wider">
                    Case Study Exhibit · {linkedCase.title}
                  </p>
                  <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                    {linkedCase.scenarioText}
                  </p>
                  {linkedCase.dataTable && (
                    <div className="overflow-x-auto">
                      <table className="w-full text-xs border-collapse">
                        <thead>
                          <tr className="bg-slate-100 dark:bg-slate-900">
                            {linkedCase.dataTable.headers.map((h, i) => (
                              <th
                                key={i}
                                className="text-left px-3 py-2 border border-slate-200 dark:border-slate-800 font-semibold"
                              >
                                {h}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {linkedCase.dataTable.rows.map((r, ri) => (
                            <tr key={ri}>
                              {r.map((cell, ci) => (
                                <td
                                  key={ci}
                                  className="px-3 py-1.5 border border-slate-200 dark:border-slate-800 font-mono-num"
                                >
                                  {cell}
                                </td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}

              {/* Question Card */}
              <div className="glass-surface rounded-2xl p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="font-mono-num font-semibold text-blue-700 dark:text-blue-400">
                    Ch {activeQ.chapterNumber} · {activeQ.topic}
                  </span>
                  <span className="text-slate-500">
                    {activeQ.difficulty} · {activeQ.questionType}
                  </span>
                </div>

                <p className="text-sm sm:text-base font-semibold text-slate-900 dark:text-white leading-relaxed">
                  Q{currentIndex + 1}. {activeQ.prompt}
                </p>

                <div className="space-y-2.5">
                  {activeQ.options.map((opt, idx) => {
                    const isSelected = chosenIdx === idx;
                    const isCorrect = idx === activeQ.correctIndex;
                    let borderStyle =
                      'border-slate-200 dark:border-slate-800 hover:border-blue-500 bg-white/80 dark:bg-slate-950/70';

                    if (isChecked) {
                      if (isCorrect) {
                        borderStyle =
                          'border-emerald-500 bg-emerald-50/90 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200';
                      } else if (isSelected && !isCorrect) {
                        borderStyle =
                          'border-rose-500 bg-rose-50/90 dark:bg-rose-950/40 text-rose-900 dark:text-rose-200';
                      }
                    } else if (isSelected) {
                      borderStyle =
                        'border-blue-600 bg-blue-50/90 dark:bg-blue-950/40 text-blue-900 dark:text-blue-100';
                    }

                    return (
                      <button
                        key={idx}
                        type="button"
                        disabled={submitted}
                        onClick={() => {
                          setAnswers((prev) => ({ ...prev, [activeQ.id]: idx }));
                          if (session.instantFeedback) {
                            setCheckedIds((prev) => ({ ...prev, [activeQ.id]: true }));
                          }
                        }}
                        className={`w-full text-left p-3.5 rounded-xl border text-xs sm:text-sm flex items-start justify-between gap-3 transition-colors cursor-pointer ${borderStyle}`}
                      >
                        <div className="flex items-start gap-2.5">
                          <span className="font-mono-num font-bold shrink-0">
                            {String.fromCharCode(65 + idx)}.
                          </span>
                          <span>{opt}</span>
                        </div>
                        {isChecked && isCorrect && (
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                        )}
                        {isChecked && isSelected && !isCorrect && (
                          <XCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* Explanation Callout */}
                {isChecked && (
                  <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2">
                    <p className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-blue-600" />
                      Official NISM Solution Rationale
                    </p>
                    <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                      {activeQ.explanation}
                    </p>
                    <button
                      type="button"
                      onClick={() =>
                        onAskTutor(
                          `Explain this NISM Series XV question step-by-step: "${activeQ.prompt}" (Correct answer: "${activeQ.options[activeQ.correctIndex]}").`,
                          `NISM XV Ch ${activeQ.chapterNumber}`
                        )
                      }
                      className="text-xs font-semibold text-blue-700 dark:text-blue-400 hover:underline cursor-pointer"
                    >
                      Need deeper clarity? Ask AI Finance Tutor →
                    </button>
                  </div>
                )}

                {/* Navigation Buttons */}
                <div className="flex items-center justify-between pt-3 border-t border-slate-200 dark:border-slate-800">
                  <button
                    type="button"
                    disabled={currentIndex === 0}
                    onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
                    className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold disabled:opacity-40 cursor-pointer"
                  >
                    ← Previous
                  </button>
                  <div className="flex items-center gap-2">
                    {!submitted && chosenIdx !== undefined && !isChecked && (
                      <button
                        type="button"
                        onClick={() =>
                          setCheckedIds((prev) => ({ ...prev, [activeQ.id]: true }))
                        }
                        className="px-3.5 py-2 rounded-xl border border-blue-200 dark:border-blue-800 text-blue-700 dark:text-blue-400 text-xs font-semibold cursor-pointer"
                      >
                        Reveal Explanation
                      </button>
                    )}
                    <button
                      type="button"
                      disabled={currentIndex >= session.questions.length - 1}
                      onClick={() =>
                        setCurrentIndex((i) => Math.min(session.questions.length - 1, i + 1))
                      }
                      className="px-4 py-2 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-xs font-semibold disabled:opacity-40 cursor-pointer"
                    >
                      Next Question →
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Quick Palette */}
            <aside className="lg:col-span-4 xl:col-span-3 glass-surface rounded-2xl p-4 space-y-3">
              <div className="flex items-center justify-between text-xs font-bold">
                <span>Question Navigator</span>
                <span className="font-mono-num text-slate-500">
                  {Object.keys(answers).length}/{session.questions.length} Done
                </span>
              </div>
              <div className="grid grid-cols-5 gap-1.5 max-h-80 overflow-y-auto pr-1">
                {session.questions.map((q, idx) => {
                  const ans = answers[q.id];
                  const isCurr = idx === currentIndex;
                  const revealed = Boolean(checkedIds[q.id]) || submitted;
                  let cls =
                    'bg-slate-100 dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800';
                  if (revealed && ans !== undefined) {
                    cls =
                      ans === q.correctIndex
                        ? 'bg-emerald-600 text-white border-emerald-600'
                        : 'bg-rose-600 text-white border-rose-600';
                  } else if (ans !== undefined) {
                    cls = 'bg-blue-700 text-white border-blue-700';
                  }
                  return (
                    <button
                      key={q.id}
                      type="button"
                      onClick={() => setCurrentIndex(idx)}
                      className={`h-8 rounded-lg border text-xs font-mono-num font-semibold cursor-pointer ${cls} ${
                        isCurr ? 'ring-2 ring-blue-500 ring-offset-1 dark:ring-offset-slate-950' : ''
                      }`}
                    >
                      {idx + 1}
                    </button>
                  );
                })}
              </div>
            </aside>
          </div>
        )}
      </div>
    );
  }

  // =========================================================================
  // PRACTICE & QUESTION BANK HUB
  // =========================================================================
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="glass-surface rounded-2xl p-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-blue-700 dark:text-blue-400">
            NISM Series-XV Verified Question Bank
          </p>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white mt-0.5">
            {NISM15_TOTAL_QUESTION_COUNT}+ Exam Questions · Chapter Papers, Timed Quizzes &amp; 25 Case Studies
          </h1>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
            Beginner → Intermediate → Advanced progression with auto-reshuffling on retake, built-in BA-II calculator, and −0.25 negative marking simulation.
          </p>
        </div>

        {/* Mode Switcher Tabs */}
        <div className="flex flex-wrap gap-1.5 bg-slate-100 dark:bg-slate-900 p-1 rounded-xl shrink-0">
          {[
            { id: 'chapters' as const, label: 'Chapter Papers (1–15)' },
            { id: 'focused' as const, label: 'Timed Quizzes & Cases' },
            { id: 'explorer' as const, label: 'Custom Builder & Bank' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                activeTab === tab.id
                  ? 'bg-blue-700 text-white'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* TAB 1: CHAPTER-WISE PRACTICE PAPERS */}
      {activeTab === 'chapters' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs font-semibold text-slate-600 dark:text-slate-300">
              Filter paper difficulty before starting (auto-reshuffles questions &amp; choices every attempt):
            </p>
            <div className="flex gap-1.5">
              {(['All', 'Beginner', 'Intermediate', 'Advanced'] as const).map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setDiffFilter(lvl)}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold cursor-pointer ${
                    diffFilter === lvl
                      ? 'bg-slate-900 dark:bg-blue-700 text-white'
                      : 'bg-slate-100 dark:bg-slate-900 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  {lvl}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {NISM15_CHAPTERS.map((ch) => {
              const totalQs = chapterCounts[ch.chapterNumber] || 0;
              const isHighlighted = ch.chapterNumber === selectedChapter;
              return (
                <div
                  key={ch.chapterNumber}
                  className={`glass-surface glass-card-3d rounded-2xl p-5 flex flex-col justify-between gap-4 ${
                    isHighlighted ? 'border-blue-500 dark:border-blue-500' : ''
                  }`}
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-mono-num font-bold text-blue-700 dark:text-blue-400">
                        Chapter {ch.chapterNumber} · {ch.weightageMarks} Marks Weight
                      </span>
                      <span className="font-mono-num text-slate-500">{totalQs} Qs</span>
                    </div>
                    <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                      {ch.shortTitle}
                    </h2>
                    <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2">
                      {ch.overview}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 pt-2 border-t border-slate-200 dark:border-slate-800">
                    <button
                      type="button"
                      onClick={() => launchChapterPaper(ch.chapterNumber, 'practice')}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-xs font-semibold cursor-pointer"
                    >
                      <BookOpen className="w-3.5 h-3.5" />
                      Practice Mode
                    </button>
                    <button
                      type="button"
                      onClick={() => launchChapterPaper(ch.chapterNumber, 'timed')}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold cursor-pointer"
                    >
                      <Clock className="w-3.5 h-3.5" />
                      Timed (−0.25)
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 2: FOCUSED TIMED QUIZZES & 25 CASE STUDIES */}
      {activeTab === 'focused' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[
              {
                id: 'high-weightage',
                title: 'High-Weightage 49% Sprint',
                meta: '30 Qs · 35 Min · −0.25 Neg',
                desc: 'Focused timed drill covering the 4 highest-weight chapters: Ch 8 Financial Analysis, Ch 10 Valuation, Ch 14 Legal & Ch 15 Technicals.',
              },
              {
                id: 'technical-15',
                title: 'Technical Analysis 15-Mark Mastery',
                meta: '30 Qs · 30 Min · −0.25 Neg',
                desc: 'Dow Theory, 13/21/34 EMA ribbon, RSI bull/bear regimes, MACD, ADX, OBV, Fibonacci & Candlestick reversals.',
              },
              {
                id: 'sebi-legal',
                title: 'SEBI RA Regulations & Ethics Marathon',
                meta: '30 Qs · 30 Min · −0.25 Neg',
                desc: 'Reg 15–25 trading windows (30d/5d), 1% disclosure, ₹1.51L fee cap, CeFCoM, RAASB, PIT, PFUTP, GSM/ASM & SCORES 2.0.',
              },
              {
                id: 'numericals',
                title: '40-Formula Numerical Calculation Drill',
                meta: '25 Qs · 35 Min · Calculator Ready',
                desc: 'Pure quantitative speed test: DDM, CAPM, WACC, FCFF, DuPont, CCC, Modified Duration, TERP, Copper Hedge Ratio & Sharpe/Alpha.',
              },
              {
                id: 'cases-bundle',
                title: '5-Case Study Exam Bundle',
                meta: '20 Case Qs · 25 Min · −0.25 Neg',
                desc: 'Simulates Section B of the actual NISM Series-XV online paper with 5 multi-question financial exhibits and data tables.',
              },
            ].map((q) => (
              <div
                key={q.id}
                className="glass-surface glass-card-3d rounded-2xl p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-1.5">
                  <p className="text-[11px] font-mono-num font-bold text-blue-700 dark:text-blue-400">
                    {q.meta}
                  </p>
                  <h2 className="text-sm font-bold text-slate-900 dark:text-white">{q.title}</h2>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    {q.desc}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => launchFocusedQuiz(q.id)}
                  className="inline-flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-xs font-semibold cursor-pointer"
                >
                  <Play className="w-3.5 h-3.5" />
                  Launch Timed Quiz
                </button>
              </div>
            ))}
          </div>

          {/* Individual Case Study Library (All 25 Caselets) */}
          <div className="glass-surface rounded-2xl p-6 space-y-4">
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <FileSpreadsheet className="w-4 h-4 text-blue-700 dark:text-blue-400" />
                Individual Case Studies Library ({NISM15_CASE_STUDIES.length} Official-Style Caselets · 100 Case Questions)
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Practice any single 4-question case study exhibit with full financial tables and step-by-step explanations
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 max-h-[420px] overflow-y-auto pr-1">
              {NISM15_CASE_STUDIES.map((cs, idx) => (
                <button
                  key={cs.id}
                  type="button"
                  onClick={() =>
                    startSession({
                      id: `nism15-${cs.id}`,
                      title: `Case Study ${idx + 1}: ${cs.title}`,
                      category: 'NISM XV Case Study Practice',
                      pool: cs.questions,
                      timed: false,
                      durationMinutes: 10,
                      negativeMarking: false,
                      instantFeedback: true,
                    })
                  }
                  className="p-3.5 rounded-xl bg-white/80 dark:bg-slate-950/80 border border-slate-200 dark:border-slate-800 hover:border-blue-500 text-left transition-colors cursor-pointer space-y-1"
                >
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-mono-num font-bold text-blue-700 dark:text-blue-400">
                      Case #{idx + 1} · Ch {cs.chapterNumber}
                    </span>
                    <span className="text-slate-500">{cs.difficulty} · 4 Qs</span>
                  </div>
                  <p className="text-xs font-bold text-slate-900 dark:text-white">{cs.title}</p>
                  <p className="text-[11px] text-slate-600 dark:text-slate-400 line-clamp-2">
                    {cs.scenarioText}
                  </p>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: CUSTOM QUIZ BUILDER & FULL 730+ QUESTION EXPLORER */}
      {activeTab === 'explorer' && (
        <div className="space-y-5">
          <div className="glass-surface rounded-2xl p-6 space-y-4">
            <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
              <SlidersHorizontal className="w-4 h-4 text-blue-700 dark:text-blue-400" />
              Custom NISM XV Practice Paper Builder
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <div>
                <label className="text-[11px] font-semibold text-slate-500 block mb-1">
                  Chapter Scope
                </label>
                <select
                  value={selectedChapter}
                  onChange={(e) => setSelectedChapter(Number(e.target.value))}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900"
                >
                  <option value={0}>All 15 Chapters ({NISM15_TOTAL_QUESTION_COUNT} Qs)</option>
                  {NISM15_CHAPTERS.map((c) => (
                    <option key={c.chapterNumber} value={c.chapterNumber}>
                      Ch {c.chapterNumber}: {c.shortTitle} ({chapterCounts[c.chapterNumber] || 0} Qs)
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-[11px] font-semibold text-slate-500 block mb-1">
                  Difficulty Tier
                </label>
                <select
                  value={diffFilter}
                  onChange={(e) => setDiffFilter(e.target.value as 'All' | NismDifficulty)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900"
                >
                  <option value="All">All Levels</option>
                  <option value="Beginner">Beginner</option>
                  <option value="Intermediate">Intermediate</option>
                  <option value="Advanced">Advanced</option>
                </select>
              </div>

              <div>
                <label className="text-[11px] font-semibold text-slate-500 block mb-1">
                  Question Type
                </label>
                <select
                  value={typeFilter}
                  onChange={(e) => setTypeFilter(e.target.value as 'All' | NismQuestionType)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900"
                >
                  <option value="All">All Types</option>
                  <option value="Conceptual">Conceptual</option>
                  <option value="Numerical">Numerical</option>
                  <option value="Regulatory">Regulatory</option>
                  <option value="Scenario">Scenario</option>
                  <option value="Case-Based">Case-Based</option>
                </select>
              </div>

              <div>
                <label className="text-[11px] font-semibold text-slate-500 block mb-1">
                  Question Count
                </label>
                <select
                  value={customCount}
                  onChange={(e) => setCustomCount(Number(e.target.value))}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900"
                >
                  <option value={10}>10 Questions</option>
                  <option value={20}>20 Questions</option>
                  <option value={30}>30 Questions</option>
                  <option value={50}>50 Questions</option>
                  <option value={100}>100 Questions</option>
                </select>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-200 dark:border-slate-800">
              <div className="flex flex-wrap items-center gap-4 text-xs">
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={customTimed}
                    onChange={(e) => setCustomTimed(e.target.checked)}
                    className="rounded border-slate-300"
                  />
                  Timed Countdown ({Math.round(customCount * 1.2)} min)
                </label>
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={customNegative}
                    onChange={(e) => setCustomNegative(e.target.checked)}
                    className="rounded border-slate-300"
                  />
                  −0.25 Negative Marking
                </label>
                <span className="font-mono-num text-blue-700 dark:text-blue-400 font-semibold">
                  Matching Pool: {explorerFiltered.length} questions
                </span>
              </div>

              <button
                type="button"
                disabled={explorerFiltered.length === 0}
                onClick={() =>
                  startSession({
                    id: `nism15-custom-${retakeCounter}`,
                    title: `Custom NISM XV Paper (${Math.min(customCount, explorerFiltered.length)} Qs)`,
                    category: 'NISM XV Custom Test',
                    pool: explorerFiltered.slice(0, customCount),
                    timed: customTimed,
                    durationMinutes: Math.max(10, Math.round(Math.min(customCount, explorerFiltered.length) * 1.2)),
                    negativeMarking: customNegative,
                    instantFeedback: !customTimed,
                  })
                }
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-700 hover:bg-blue-800 disabled:opacity-40 text-white text-xs font-semibold cursor-pointer"
              >
                <Play className="w-3.5 h-3.5" />
                Generate &amp; Start Custom Paper
              </button>
            </div>
          </div>

          {/* Searchable Question Bank Preview */}
          <div className="glass-surface rounded-2xl p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                Question Bank Browser (Showing first 25 of {explorerFiltered.length} matches)
              </h2>
              <div className="relative w-full sm:w-72">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search keyword (WACC, Reg 16, RSI, TERP)..."
                  className="w-full pl-8 pr-3 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900"
                />
              </div>
            </div>

            <div className="space-y-2.5 max-h-[460px] overflow-y-auto pr-1">
              {explorerFiltered.slice(0, 25).map((item, idx) => (
                <div
                  key={item.id}
                  className="p-4 rounded-xl bg-white/80 dark:bg-slate-950/80 border border-slate-200 dark:border-slate-800 space-y-2"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                    <span className="font-mono-num font-bold text-blue-700 dark:text-blue-400">
                      #{idx + 1} · Ch {item.chapterNumber} · {item.topic}
                    </span>
                    <span className="text-slate-500">
                      {item.difficulty} · {item.questionType}
                    </span>
                  </div>
                  <p className="text-xs font-semibold text-slate-900 dark:text-white">
                    {item.prompt}
                  </p>
                  <p className="text-xs text-emerald-700 dark:text-emerald-400 font-medium">
                    Answer: {item.options[item.correctIndex]}
                  </p>
                  <p className="text-[11px] text-slate-600 dark:text-slate-400">
                    {item.explanation}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
