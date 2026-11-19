'use client';

import React, { useEffect, useState, useCallback, useRef } from 'react';
import {
  Clock,
  Flag,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Bot,
  RotateCcw,
  Calculator,
  ShieldAlert,
  Camera,
  Lock,
  Shuffle,
} from 'lucide-react';
import { QUIZZES, QUIZ_QUESTIONS } from '@/lib/quiz-data';
import {
  QUIZ_TIER_PRESETS,
  SUBJECT_QUIZ_DOMAINS,
  PROCTORED_FINAL_EXAMS,
  QuizTierPreset,
  ProctoredExamConfig,
  buildTierQuizQuestions,
  buildProctoredExamQuestions,
  shuffleQuizQuestionsAndOptions,
} from '@/lib/proctored-exams-data';
import { DomainCluster } from '@/lib/practice-sets-engine';
import { QuizDefinition, QuizQuestion } from '@/lib/types';
import { useFinverse } from './FinverseProvider';
import FinancialCalculatorWidget from './FinancialCalculatorWidget';

interface QuizEngineViewProps {
  initialQuizId?: string | null;
  onOpenLesson: (lessonId: string) => void;
  onAskTutor: (prompt: string, topic: string) => void;
}

export default function QuizEngineView({
  initialQuizId,
  onOpenLesson,
  onAskTutor,
}: QuizEngineViewProps) {
  const { recordAssessment, showToast } = useFinverse();

  const [hubTab, setHubTab] = useState<'tiers' | 'proctored' | 'curated'>('tiers');
  const [selectedDomain, setSelectedDomain] = useState<DomainCluster>(SUBJECT_QUIZ_DOMAINS[0].id);
  const [proctorSubjectFilter, setProctorSubjectFilter] = useState<string>('All');
  const [categoryFilter, setCategoryFilter] = useState<string>('All');

  // Active exam state
  const [selectedQuiz, setSelectedQuiz] = useState<QuizDefinition | null>(() =>
    initialQuizId ? QUIZZES.find((q) => q.id === initialQuizId) || null : null
  );
  const [activeTierPreset, setActiveTierPreset] = useState<QuizTierPreset | null>(null);
  const [activeProctoredExam, setActiveProctoredExam] = useState<ProctoredExamConfig | null>(null);
  const [practiceMode, setPracticeMode] = useState(false);
  const [isProctoredActive, setIsProctoredActive] = useState(false);
  const [proctorViolations, setProctorViolations] = useState(0);
  const [proctorLog, setProctorLog] = useState<string[]>([]);
  const [retakeCount, setRetakeCount] = useState(0);
  const [showCalculator, setShowCalculator] = useState(false);

  // Pre-Exam Proctoring Consent Modal
  const [pendingProctorExam, setPendingProctorExam] = useState<ProctoredExamConfig | null>(null);
  const [webcamActive, setWebcamActive] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [questions, setQuestions] = useState<QuizQuestion[]>(() => {
    if (!initialQuizId) return [];
    const qz = QUIZZES.find((q) => q.id === initialQuizId);
    if (!qz) return [];
    return qz.questionIds
      .map((id) => QUIZ_QUESTIONS.find((q) => q.id === id))
      .filter((q): q is QuizQuestion => Boolean(q));
  });

  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, (number | string)[]>>({});
  const [subjectiveDrafts, setSubjectiveDrafts] = useState<Record<string, string>>({});
  const [markedForReview, setMarkedForReview] = useState<Record<string, boolean>>({});
  const [secondsRemaining, setSecondsRemaining] = useState(() => {
    if (!initialQuizId) return 0;
    const qz = QUIZZES.find((q) => q.id === initialQuizId);
    return qz ? qz.durationMinutes * 60 : 0;
  });
  const totalSecondsRef = useRef<number>(
    initialQuizId ? (QUIZZES.find((q) => q.id === initialQuizId)?.durationMinutes || 10) * 60 : 0
  );

  const [submittedResult, setSubmittedResult] = useState<{
    score: number;
    totalMarks: number;
    percentage: number;
    correctCount: number;
    incorrectCount: number;
    unattemptedCount: number;
    timeTakenSeconds: number;
    weakTopics: string[];
    recommendedLessons: string[];
    violations: number;
  } | null>(null);
  const [confirmSubmit, setConfirmSubmit] = useState(false);

  const stopWebcam = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setWebcamActive(false);
  }, []);

  const requestWebcamCheck = async () => {
    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
      showToast('Camera API unavailable in this browser — proceeding with Browser Lockdown monitor');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      streamRef.current = stream;
      setWebcamActive(true);
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      showToast('Proctoring webcam monitor connected');
    } catch {
      showToast('Camera permission skipped — strict Browser Lockdown monitoring remains active');
    }
  };

  // Start Curated Quiz
  const startQuiz = useCallback((quiz: QuizDefinition, isPractice: boolean, reshuffle = false) => {
    const baseQs = quiz.questionIds
      .map((id) => QUIZ_QUESTIONS.find((q) => q.id === id))
      .filter((q): q is QuizQuestion => Boolean(q));
    const finalQs = reshuffle ? shuffleQuizQuestionsAndOptions(baseQs) : baseQs;
    const totalSecs = quiz.durationMinutes * 60;
    totalSecondsRef.current = totalSecs;

    setActiveTierPreset(null);
    setActiveProctoredExam(null);
    setSelectedQuiz(quiz);
    setPracticeMode(isPractice);
    setIsProctoredActive(false);
    setProctorViolations(0);
    setProctorLog([]);
    setQuestions(finalQs);
    setCurrentIdx(0);
    setAnswers({});
    setSubjectiveDrafts({});
    setMarkedForReview({});
    setSecondsRemaining(totalSecs);
    setSubmittedResult(null);
    setConfirmSubmit(false);
  }, []);

  // Start 9-Tier Subject Quiz
  const startTierQuiz = useCallback(
    (domain: DomainCluster, tier: QuizTierPreset, isPractice: boolean, nextSeed = 1) => {
      const domainMeta = SUBJECT_QUIZ_DOMAINS.find((d) => d.id === domain) || SUBJECT_QUIZ_DOMAINS[0];
      const generated = buildTierQuizQuestions(domain, domainMeta.label, tier, nextSeed);
      const shuffled = shuffleQuizQuestionsAndOptions(generated);
      const qDef: QuizDefinition = {
        id: `${domain}-${tier.id}`,
        title: `${domainMeta.label} (${tier.label})`,
        category: 'Topic-wise',
        difficulty: tier.difficulty,
        durationMinutes: tier.durationMinutes,
        negativeMarkingEnabled: tier.negativeMarking,
        description: domainMeta.description,
        questionIds: shuffled.map((q) => q.id),
      };
      const totalSecs = tier.durationMinutes * 60;
      totalSecondsRef.current = totalSecs;

      setActiveTierPreset(tier);
      setActiveProctoredExam(null);
      setSelectedQuiz(qDef);
      setPracticeMode(isPractice);
      setIsProctoredActive(false);
      setProctorViolations(0);
      setProctorLog([]);
      setQuestions(shuffled);
      setCurrentIdx(0);
      setAnswers({});
      setSubjectiveDrafts({});
      setMarkedForReview({});
      setSecondsRemaining(totalSecs);
      setSubmittedResult(null);
      setConfirmSubmit(false);
    },
    []
  );

  // Start Proctored Full-Length Final Exam
  const launchProctoredExam = useCallback(
    (exam: ProctoredExamConfig, seed = 1) => {
      const generated = buildProctoredExamQuestions(exam, seed);
      const shuffled = shuffleQuizQuestionsAndOptions(generated);
      const totalSecs = exam.durationMinutes * 60;
      totalSecondsRef.current = totalSecs;

      if (typeof document !== 'undefined' && document.documentElement.requestFullscreen) {
        document.documentElement.requestFullscreen().catch(() => {
          // Fullscreen optional in sandboxed iframes; tab/blur lockdown still active
        });
      }

      setPendingProctorExam(null);
      setActiveTierPreset(null);
      setActiveProctoredExam(exam);
      setSelectedQuiz(exam);
      setPracticeMode(false);
      setIsProctoredActive(true);
      setProctorViolations(0);
      setProctorLog([]);
      setQuestions(shuffled);
      setCurrentIdx(0);
      setAnswers({});
      setSubjectiveDrafts({});
      setMarkedForReview({});
      setSecondsRemaining(totalSecs);
      setSubmittedResult(null);
      setConfirmSubmit(false);
    },
    []
  );

  const handleSubmitExam = useCallback(
    (violationOverride?: number) => {
      if (!selectedQuiz || questions.length === 0 || submittedResult) return;

      let score = 0;
      let totalMarks = 0;
      let correctCount = 0;
      let incorrectCount = 0;
      let unattemptedCount = 0;
      const weakTopicsSet = new Set<string>();
      const recLessonsSet = new Set<string>();

      questions.forEach((q) => {
        totalMarks += q.marks;
        if (q.format === 'subjective') {
          const text = (subjectiveDrafts[q.id] || '').trim();
          if (text.length >= 20) {
            score += q.marks;
            correctCount += 1;
          } else {
            unattemptedCount += 1;
          }
          return;
        }

        const userAns = answers[q.id];
        if (!userAns || userAns.length === 0 || String(userAns[0]).trim() === '') {
          unattemptedCount += 1;
          weakTopicsSet.add(q.topic);
          if (q.recommendedLessonId) recLessonsSet.add(q.recommendedLessonId);
          return;
        }

        let isCorrect = false;
        if (q.format === 'numerical') {
          const numericInput = Number(userAns[0]);
          const target = Number(q.correctAnswers[0]);
          const tol = q.numericTolerance ?? 0.5;
          isCorrect = Number.isFinite(numericInput) && Math.abs(numericInput - target) <= tol;
        } else if (q.format === 'multiple_select') {
          const sortedUser = [...userAns].map(Number).sort().join(',');
          const sortedCorrect = [...q.correctAnswers].map(Number).sort().join(',');
          isCorrect = sortedUser === sortedCorrect;
        } else {
          isCorrect = Number(userAns[0]) === Number(q.correctAnswers[0]);
        }

        if (isCorrect) {
          score += q.marks;
          correctCount += 1;
        } else {
          incorrectCount += 1;
          if (selectedQuiz.negativeMarkingEnabled) {
            score -= q.negativeMarks;
          }
          weakTopicsSet.add(q.topic);
          if (q.recommendedLessonId) recLessonsSet.add(q.recommendedLessonId);
        }
      });

      const elapsed = Math.max(1, totalSecondsRef.current - secondsRemaining);
      const boundedPct = totalMarks > 0 ? Math.max(0, Math.min(100, (Math.max(0, score) / totalMarks) * 100)) : 0;
      const finalViolations = violationOverride ?? proctorViolations;

      const resultPayload = {
        score,
        totalMarks,
        percentage: Number(boundedPct.toFixed(1)),
        correctCount,
        incorrectCount,
        unattemptedCount,
        timeTakenSeconds: elapsed,
        weakTopics: Array.from(weakTopicsSet),
        recommendedLessons: Array.from(recLessonsSet),
        violations: finalViolations,
      };

      setSubmittedResult(resultPayload);
      setConfirmSubmit(false);
      setIsProctoredActive(false);
      setShowCalculator(false);
      stopWebcam();
      if (typeof document !== 'undefined' && document.fullscreenElement) {
        document.exitFullscreen().catch(() => {});
      }

      recordAssessment({
        quizId: selectedQuiz.id,
        title: selectedQuiz.title,
        category: selectedQuiz.category,
        score: resultPayload.score,
        totalMarks: resultPayload.totalMarks,
        percentage: resultPayload.percentage,
        correctCount: resultPayload.correctCount,
        incorrectCount: resultPayload.incorrectCount,
        unattemptedCount: resultPayload.unattemptedCount,
        timeTakenSeconds: resultPayload.timeTakenSeconds,
        weakTopics: resultPayload.weakTopics,
        examMode: activeProctoredExam ? 'proctored_final' : practiceMode ? 'practice' : 'timed_quiz',
        proctorViolations: activeProctoredExam ? finalViolations : 0,
      });
    },
    [
      selectedQuiz,
      questions,
      submittedResult,
      answers,
      subjectiveDrafts,
      secondsRemaining,
      proctorViolations,
      activeProctoredExam,
      practiceMode,
      recordAssessment,
      stopWebcam,
    ]
  );

  // Strict Proctoring Lockdown Listeners (Tab Switch, Blur, Copy/Paste/Right-Click/DevTools blocking)
  useEffect(() => {
    if (!isProctoredActive || submittedResult) return;

    const recordViolation = (reason: string) => {
      setProctorViolations((prev) => {
        const next = prev + 1;
        setProctorLog((logs) => [`Strike ${next}/3: ${reason}`, ...logs]);
        if (next >= 3) {
          showToast('Maximum proctoring violations (3/3) reached — exam auto-submitted!');
          setTimeout(() => handleSubmitExam(next), 50);
        } else {
          showToast(`Proctoring Warning (${next}/3): ${reason}`);
        }
        return next;
      });
    };

    const onVisChange = () => {
      if (document.hidden) recordViolation('Tab or window switched away from Proctored Exam');
    };
    const onBlur = () => {
      recordViolation('Browser window lost focus');
    };
    const onContextMenu = (e: MouseEvent) => {
      e.preventDefault();
      showToast('Right-click disabled during Proctored Exam');
    };
    const onClipboard = (e: ClipboardEvent) => {
      e.preventDefault();
      showToast('Copy/Cut/Paste blocked during Proctored Exam');
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.key === 'F12' ||
        ((e.ctrlKey || e.metaKey) && ['c', 'v', 'x', 'u', 'i', 'j'].includes(e.key.toLowerCase()))
      ) {
        e.preventDefault();
        showToast('Blocked keyboard shortcut in Proctored Exam Window');
      }
    };

    document.addEventListener('visibilitychange', onVisChange);
    window.addEventListener('blur', onBlur);
    document.addEventListener('contextmenu', onContextMenu);
    document.addEventListener('copy', onClipboard);
    document.addEventListener('cut', onClipboard);
    document.addEventListener('paste', onClipboard);
    document.addEventListener('keydown', onKeyDown);

    return () => {
      document.removeEventListener('visibilitychange', onVisChange);
      window.removeEventListener('blur', onBlur);
      document.removeEventListener('contextmenu', onContextMenu);
      document.removeEventListener('copy', onClipboard);
      document.removeEventListener('cut', onClipboard);
      document.removeEventListener('paste', onClipboard);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [isProctoredActive, submittedResult, handleSubmitExam, showToast]);

  // Running countdown timer + auto-submit on timeout
  useEffect(() => {
    if (!selectedQuiz || submittedResult || questions.length === 0) return;
    const timer = setInterval(() => {
      setSecondsRemaining((s) => {
        if (s <= 1) {
          clearInterval(timer);
          setTimeout(() => handleSubmitExam(), 0);
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [selectedQuiz, submittedResult, questions.length, handleSubmitExam]);

  const formatTimer = (secs: number) => {
    const h = Math.floor(Math.max(0, secs) / 3600);
    const m = Math.floor((Math.max(0, secs) % 3600) / 60);
    const s = Math.max(0, secs) % 60;
    return h > 0
      ? `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
      : `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const handleRetakeShuffled = () => {
    const nextRetake = retakeCount + 1;
    setRetakeCount(nextRetake);
    if (activeProctoredExam) {
      setPendingProctorExam(activeProctoredExam);
      return;
    }
    if (activeTierPreset) {
      startTierQuiz(selectedDomain, activeTierPreset, practiceMode, nextRetake + 1);
      showToast('Questions & options reshuffled for Retake!');
      return;
    }
    if (selectedQuiz) {
      startQuiz(selectedQuiz, practiceMode, true);
      showToast('Questions & options reshuffled for Retake!');
    }
  };

  // QUIZ & PROCTORED EXAM DIRECTORY SCREEN
  if (!selectedQuiz || questions.length === 0) {
    const categories = [
      'All',
      'Topic-wise',
      'Chapter-wise',
      'Numerical Problem-Solving',
      'Certification Practice',
      'Case-Based Assessment',
    ];
    const filteredQuizzes =
      categoryFilter === 'All' ? QUIZZES : QUIZZES.filter((q) => q.category === categoryFilter);
    const proctorSubjects = ['All', ...SUBJECT_QUIZ_DOMAINS.slice(0, 6).map((d) => d.label)];
    const visibleProctored =
      proctorSubjectFilter === 'All'
        ? PROCTORED_FINAL_EXAMS
        : PROCTORED_FINAL_EXAMS.filter((e) => e.subjectName === proctorSubjectFilter);

    return (
      <div className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-5 border-b border-slate-200 dark:border-slate-800">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
              Quizzes, 9-Tier Timed Drills &amp; Proctored Final Exams
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
              Includes 9 speed/length tiers (5Q/5m up to 100Q/180m), automatic retake question shuffling, embedded Financial Calculator, and 30 strict Proctored Subject Finals.
            </p>
          </div>

          <div className="flex flex-wrap gap-1 p-1 bg-slate-100 dark:bg-slate-900 rounded-lg">
            {[
              { id: 'tiers', label: '9-Tier Custom Quizzes' },
              { id: 'proctored', label: 'Proctored Final Exams (30)' },
              { id: 'curated', label: 'Curated Topic Quizzes' },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setHubTab(t.id as typeof hubTab)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md cursor-pointer ${
                  hubTab === t.id
                    ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        {/* Pre-Exam Proctored Consent Modal */}
        {pendingProctorExam && (
          <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="glass-surface rounded-2xl max-w-lg w-full p-6 space-y-4">
              <div className="flex items-center gap-2 text-red-700 dark:text-red-400">
                <Lock className="w-5 h-5" />
                <h2 className="text-lg font-bold">Strict Proctored Exam Window</h2>
              </div>
              <p className="text-xs sm:text-sm font-semibold text-slate-900 dark:text-white">
                {pendingProctorExam.title}
              </p>
              <ul className="text-xs text-slate-600 dark:text-slate-300 space-y-1.5 list-disc pl-4">
                <li><strong>Lockdown Active:</strong> Switching tabs, minimizing, or losing window focus triggers a Strike.</li>
                <li><strong>3-Strike Auto-Submit:</strong> At Strike 3/3, your exam automatically locks and submits.</li>
                <li><strong>Anti-Cheating Controls:</strong> Right-click, Copy/Cut/Paste, and DevTools shortcuts are blocked.</li>
                <li><strong>Permitted Tool:</strong> Built-in FINVERSE BA-II Financial Calculator is enabled inside the exam bar.</li>
              </ul>

              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3">
                <div className="text-xs">
                  <p className="font-semibold text-slate-900 dark:text-white">Optional Webcam Proctor Feed</p>
                  <p className="text-slate-500">Local browser preview only (no video recorded or uploaded)</p>
                </div>
                <button
                  type="button"
                  onClick={requestWebcamCheck}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold border border-slate-300 dark:border-slate-700 rounded-lg cursor-pointer"
                >
                  <Camera className="w-3.5 h-3.5" />
                  {webcamActive ? 'Camera Ready' : 'Enable Camera'}
                </button>
              </div>

              {webcamActive && (
                <video
                  ref={videoRef}
                  autoPlay
                  muted
                  playsInline
                  className="w-36 h-24 rounded-lg object-cover border border-emerald-500 mx-auto"
                />
              )}

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    stopWebcam();
                    setPendingProctorExam(null);
                  }}
                  className="px-4 py-2 text-xs font-medium border border-slate-300 dark:border-slate-700 rounded-lg cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => launchProctoredExam(pendingProctorExam, retakeCount + 1)}
                  className="px-5 py-2 text-xs font-semibold text-white bg-red-700 hover:bg-red-800 rounded-lg cursor-pointer"
                >
                  Enter Fullscreen &amp; Start Proctored Exam
                </button>
              </div>
            </div>
          </div>
        )}

        {hubTab === 'tiers' && (
          <div className="space-y-6">
            <div className="glass-surface rounded-2xl p-5 space-y-3">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                1. Choose Finance Subject Domain
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                {SUBJECT_QUIZ_DOMAINS.map((dom) => (
                  <button
                    key={dom.id}
                    type="button"
                    onClick={() => setSelectedDomain(dom.id)}
                    className={`p-3 text-left rounded-xl border text-xs cursor-pointer transition-colors ${
                      selectedDomain === dom.id
                        ? 'bg-blue-700 text-white border-blue-700'
                        : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-blue-500'
                    }`}
                  >
                    <p className="font-bold">{dom.label}</p>
                    <p className={`text-[11px] mt-0.5 line-clamp-2 ${selectedDomain === dom.id ? 'text-blue-100' : 'text-slate-500'}`}>
                      {dom.description}
                    </p>
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                2. Choose Quiz Duration &amp; Difficulty Tier (9 Configurations · Retakes Automatically Reshuffle)
              </p>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {(['Foundation', 'Medium', 'Advanced'] as const).map((grp) => (
                  <div key={grp} className="glass-surface rounded-2xl p-5 space-y-3">
                    <h2 className="text-sm font-bold text-slate-900 dark:text-white border-b border-slate-200 dark:border-slate-800 pb-2">
                      {grp} Level Tiers
                    </h2>
                    <div className="space-y-2.5">
                      {QUIZ_TIER_PRESETS.filter((t) => t.tierGroup === grp).map((tier) => (
                        <div
                          key={tier.id}
                          className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-2"
                        >
                          <p className="text-xs font-bold text-slate-900 dark:text-white font-mono-num">
                            {tier.label}
                          </p>
                          <p className="text-[11px] text-slate-500">
                            {tier.difficulty} · {tier.negativeMarking ? 'Negative Marking ON' : 'No Negative Marks'} · Calc Included
                          </p>
                          <div className="flex gap-2">
                            <button
                              type="button"
                              onClick={() => startTierQuiz(selectedDomain, tier, false, 1)}
                              className="flex-1 py-1.5 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg cursor-pointer"
                            >
                              Timed Exam
                            </button>
                            <button
                              type="button"
                              onClick={() => startTierQuiz(selectedDomain, tier, true, 1)}
                              className="px-3 py-1.5 text-xs font-medium border border-slate-200 dark:border-slate-700 rounded-lg cursor-pointer"
                            >
                              Practice
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {hubTab === 'proctored' && (
          <div className="space-y-5">
            <div className="glass-surface rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-xs text-red-700 dark:text-red-400 font-semibold">
                <ShieldAlert className="w-4 h-4 shrink-0" />
                <span>5 Full-Length Proctored Final Tests per Subject — Anti-Cheating Window Enforced</span>
              </div>
              <select
                value={proctorSubjectFilter}
                onChange={(e) => setProctorSubjectFilter(e.target.value)}
                className="px-3 py-1.5 text-xs border border-slate-200 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-950"
              >
                {proctorSubjects.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {visibleProctored.map((exam) => (
                <div
                  key={exam.id}
                  className="glass-surface glass-card-3d rounded-2xl p-5 flex flex-col justify-between space-y-4"
                >
                  <div>
                    <p className="text-xs font-semibold text-red-700 dark:text-red-400 font-mono-num">
                      Proctored Final #{exam.testNumber} · {exam.questionCount} Qs · {exam.durationMinutes} Min
                    </p>
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white mt-1">
                      {exam.title}
                    </h3>
                    <p className="text-xs text-slate-600 dark:text-slate-300 mt-1.5 leading-relaxed">
                      {exam.description}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setPendingProctorExam(exam)}
                    className="w-full py-2 text-xs font-semibold text-white bg-slate-900 dark:bg-red-700 hover:bg-slate-800 dark:hover:bg-red-800 rounded-xl inline-flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Lock className="w-3.5 h-3.5" />
                    Launch Proctored Exam
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {hubTab === 'curated' && (
          <div className="space-y-5">
            <div className="flex flex-wrap gap-1 p-1 bg-slate-100 dark:bg-slate-900 rounded-lg w-fit">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategoryFilter(cat)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                    categoryFilter === cat
                      ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredQuizzes.map((qz) => (
                <div
                  key={qz.id}
                  className="glass-surface glass-card-3d rounded-2xl p-5 flex flex-col justify-between"
                >
                  <div>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {qz.category} · {qz.difficulty} ·{' '}
                      <span className="font-mono-num">{qz.durationMinutes} min</span>
                    </p>
                    <h2 className="text-base font-semibold text-slate-900 dark:text-white mt-1">
                      {qz.title}
                    </h2>
                    <p className="text-xs text-slate-600 dark:text-slate-300 mt-2 leading-relaxed">
                      {qz.description}
                    </p>
                    <p className="text-xs text-slate-500 mt-3 font-mono-num">
                      {qz.questionIds.length} Core Questions · {qz.negativeMarkingEnabled ? 'Negative Marking Active' : 'No Negative Marking'}
                    </p>
                  </div>
                  <div className="mt-5 pt-4 border-t border-slate-200 dark:border-slate-800 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => startQuiz(qz, false, false)}
                      className="flex-1 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors cursor-pointer"
                    >
                      Start Timed Exam
                    </button>
                    <button
                      type="button"
                      onClick={() => startQuiz(qz, true, false)}
                      className="px-3 py-2 text-xs font-medium border border-slate-200 dark:border-slate-700 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                    >
                      Practice
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  }

  // POST-SUBMISSION REPORT
  if (submittedResult) {
    const avgSecPerQ = Math.round(submittedResult.timeTakenSeconds / questions.length);
    return (
      <div className="max-w-5xl mx-auto space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
          <div>
            <p className="text-xs text-slate-500">
              Assessment Report · {selectedQuiz.category}
              {activeProctoredExam ? ` · Proctoring Violations: ${submittedResult.violations}/3` : ''}
            </p>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white mt-0.5">{selectedQuiz.title}</h1>
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handleRetakeShuffled}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold border border-blue-200 dark:border-blue-800 text-blue-700 dark:text-blue-400 rounded-lg hover:bg-blue-50 dark:hover:bg-blue-950/30 cursor-pointer"
            >
              <Shuffle className="w-3.5 h-3.5" />
              Retake (Reshuffled Questions)
            </button>
            <button
              type="button"
              onClick={() => {
                setSelectedQuiz(null);
                setActiveTierPreset(null);
                setActiveProctoredExam(null);
              }}
              className="px-4 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg cursor-pointer"
            >
              Exam Directory
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          <div className="glass-surface rounded-xl p-4">
            <p className="text-xs text-slate-500">Score</p>
            <p className="text-xl font-bold font-mono-num text-slate-900 dark:text-white mt-1">
              {submittedResult.score} / {submittedResult.totalMarks}
            </p>
          </div>
          <div className="glass-surface rounded-xl p-4">
            <p className="text-xs text-slate-500">Percentage</p>
            <p className={`text-xl font-bold font-mono-num mt-1 ${submittedResult.percentage >= 70 ? 'text-emerald-700 dark:text-emerald-400' : 'text-amber-700 dark:text-amber-400'}`}>
              {submittedResult.percentage}%
            </p>
          </div>
          <div className="glass-surface rounded-xl p-4">
            <p className="text-xs text-slate-500">Correct</p>
            <p className="text-xl font-bold font-mono-num text-emerald-700 dark:text-emerald-400 mt-1">
              {submittedResult.correctCount}
            </p>
          </div>
          <div className="glass-surface rounded-xl p-4">
            <p className="text-xs text-slate-500">Incorrect</p>
            <p className="text-xl font-bold font-mono-num text-red-700 dark:text-red-400 mt-1">
              {submittedResult.incorrectCount}
            </p>
          </div>
          <div className="glass-surface rounded-xl p-4">
            <p className="text-xs text-slate-500">Unattempted</p>
            <p className="text-xl font-bold font-mono-num text-slate-600 dark:text-slate-300 mt-1">
              {submittedResult.unattemptedCount}
            </p>
          </div>
          <div className="glass-surface rounded-xl p-4">
            <p className="text-xs text-slate-500">Avg Time / Q</p>
            <p className="text-xl font-bold font-mono-num text-slate-900 dark:text-white mt-1">
              {avgSecPerQ}s
            </p>
          </div>
        </div>

        {activeProctoredExam && (
          <div className="glass-surface rounded-xl p-4 text-xs flex items-center justify-between">
            <span>
              <strong>Proctoring Integrity Audit:</strong> {submittedResult.violations} of 3 warnings recorded.{' '}
              {submittedResult.violations === 0 ? 'Clean Exam Session Verified.' : proctorLog.join(' | ')}
            </span>
          </div>
        )}

        {submittedResult.weakTopics.length > 0 && (
          <div className="bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900 rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p className="text-sm font-semibold text-amber-900 dark:text-amber-200">
                Focus Areas Identified: {submittedResult.weakTopics.slice(0, 5).join(', ')}
              </p>
              <p className="text-xs text-amber-800 dark:text-amber-300 mt-0.5">
                Review step-by-step solutions below or use AI Tutor on tricky calculations.
              </p>
            </div>
            {submittedResult.recommendedLessons[0] && (
              <button
                type="button"
                onClick={() => onOpenLesson(submittedResult.recommendedLessons[0])}
                className="px-3.5 py-2 text-xs font-semibold text-white bg-amber-700 hover:bg-amber-800 rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
              >
                Open Revision Lesson
              </button>
            )}
          </div>
        )}

        <div className="space-y-4">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            Step-by-Step Answer Key &amp; Explanations
          </h2>
          {questions.slice(0, 40).map((q, idx) => {
            const userAns = answers[q.id] || [];
            const isNumerical = q.format === 'numerical';
            const isSubjective = q.format === 'subjective';
            const isCorrect = isSubjective
              ? (subjectiveDrafts[q.id] || '').trim().length >= 20
              : isNumerical
                ? userAns.length > 0 && Math.abs(Number(userAns[0]) - Number(q.correctAnswers[0])) <= (q.numericTolerance ?? 0.5)
                : q.format === 'multiple_select'
                  ? [...userAns].map(Number).sort().join(',') === [...q.correctAnswers].map(Number).sort().join(',')
                  : userAns.length > 0 && Number(userAns[0]) === Number(q.correctAnswers[0]);

            return (
              <div
                key={q.id}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-3"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs text-slate-500">
                      Q{idx + 1} · {q.topic} · {q.marks} Marks
                    </p>
                    <p className="text-sm font-semibold text-slate-900 dark:text-white mt-1 whitespace-pre-line">{q.prompt}</p>
                  </div>
                  {isCorrect ? (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 dark:text-emerald-400 shrink-0">
                      <CheckCircle2 className="w-4 h-4" /> Correct
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-red-700 dark:text-red-400 shrink-0">
                      <XCircle className="w-4 h-4" /> Review
                    </span>
                  )}
                </div>

                <div className="text-xs space-y-1 text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-950 p-3.5 rounded-lg border border-slate-200 dark:border-slate-800">
                  {isSubjective ? (
                    <p className="text-blue-700 dark:text-blue-400">
                      <span className="font-semibold">Model Answer:</span> {q.modelAnswer}
                    </p>
                  ) : (
                    <>
                      <p>
                        <span className="font-semibold">Your Answer:</span>{' '}
                        {userAns.length === 0
                          ? 'Unattempted'
                          : isNumerical
                            ? userAns[0]
                            : userAns.map((u) => q.options?.[Number(u)] ?? u).join(', ')}
                      </p>
                      <p className="text-emerald-700 dark:text-emerald-400">
                        <span className="font-semibold">Correct Answer:</span>{' '}
                        {isNumerical
                          ? q.correctAnswers[0]
                          : q.correctAnswers.map((c) => q.options?.[Number(c)] ?? c).join(', ')}
                      </p>
                    </>
                  )}
                  <p className="pt-1">
                    <span className="font-semibold">Explanation:</span> {q.explanation}
                  </p>
                  <p className="font-mono-num">
                    <span className="font-sans font-semibold">Working:</span> {q.stepByStepSolution}
                  </p>
                </div>

                {!isCorrect && (
                  <button
                    type="button"
                    onClick={() =>
                      onAskTutor(
                        `Explain this question step-by-step: "${q.prompt}"`,
                        q.topic
                      )
                    }
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-700 dark:text-blue-400 hover:underline cursor-pointer"
                  >
                    <Bot className="w-3.5 h-3.5" />
                    Ask AI Tutor to Explain This Mistake
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // ACTIVE EXAM VIEWPORT (With Embedded Financial Calculator & Proctored Security Strip)
  const currentQ = questions[currentIdx];
  const currentAns = answers[currentQ.id] || [];

  const handleSelectOption = (optionIdx: number) => {
    if (currentQ.format === 'multiple_select') {
      const exists = currentAns.includes(optionIdx);
      const next = exists ? currentAns.filter((x) => x !== optionIdx) : [...currentAns, optionIdx];
      setAnswers((prev) => ({ ...prev, [currentQ.id]: next }));
    } else {
      setAnswers((prev) => ({ ...prev, [currentQ.id]: [optionIdx] }));
    }
  };

  return (
    <div className={`space-y-5 ${isProctoredActive ? 'select-none' : ''}`}>
      {/* Proctoring Lockdown Header Strip */}
      {isProctoredActive && (
        <div className="bg-red-950 text-white px-4 py-2.5 rounded-xl flex flex-wrap items-center justify-between gap-3 text-xs border border-red-800">
          <div className="flex items-center gap-2 font-semibold">
            <Lock className="w-4 h-4 text-red-400" />
            <span>PROCTORED EXAM LOCKDOWN ACTIVE · Do Not Switch Tabs or Leave Fullscreen</span>
          </div>
          <div className="flex items-center gap-4 font-mono-num">
            <span>Strikes: {proctorViolations} / 3</span>
            {webcamActive && <span className="text-emerald-400">Webcam Verified</span>}
          </div>
        </div>
      )}

      {/* Top Exam Bar */}
      <div className="glass-surface rounded-2xl p-4 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs text-slate-500">
            {isProctoredActive
              ? 'Proctored Certification Final'
              : practiceMode
                ? 'Practice Mode (Instant Feedback Enabled)'
                : 'Timed Exam Mode'}{' '}
            · {selectedQuiz.category}
          </p>
          <h1 className="text-lg font-bold text-slate-900 dark:text-white">{selectedQuiz.title}</h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setShowCalculator((c) => !c)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border cursor-pointer ${
              showCalculator
                ? 'bg-blue-700 text-white border-blue-700'
                : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'
            }`}
          >
            <Calculator className="w-3.5 h-3.5" />
            {showCalculator ? 'Hide Financial Calc' : 'Financial Calculator'}
          </button>

          <div
            className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border font-mono-num text-sm font-bold ${
              secondsRemaining < 120
                ? 'border-red-300 bg-red-50 text-red-700 dark:bg-red-950/40 dark:text-red-400'
                : 'border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white'
            }`}
          >
            <Clock className="w-4 h-4" />
            {formatTimer(secondsRemaining)}
          </div>

          <button
            type="button"
            onClick={() => setConfirmSubmit(true)}
            className="px-4 py-2 text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg cursor-pointer"
          >
            Submit Exam
          </button>
        </div>
      </div>

      {/* Submit Confirmation Banner */}
      {confirmSubmit && (
        <div className="bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-800 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-sm text-amber-900 dark:text-amber-200">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>
              Submit exam now? Attempted {Object.keys(answers).filter((k) => answers[k].length > 0).length + Object.keys(subjectiveDrafts).filter((k) => subjectiveDrafts[k].trim().length > 0).length} of {questions.length} questions.
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setConfirmSubmit(false)}
              className="px-3 py-1.5 text-xs font-medium border border-slate-300 dark:border-slate-700 rounded-lg cursor-pointer"
            >
              Continue Exam
            </button>
            <button
              type="button"
              onClick={() => handleSubmitExam()}
              className="px-4 py-1.5 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg cursor-pointer"
            >
              Confirm Final Submit
            </button>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Question Viewport */}
        <div className="lg:col-span-8 glass-surface rounded-2xl p-6 flex flex-col justify-between min-h-[400px]">
          <div>
            <div className="flex items-center justify-between text-xs text-slate-500 pb-3 border-b border-slate-200 dark:border-slate-800">
              <span>
                Question {currentIdx + 1} of {questions.length} · {currentQ.topic} ({currentQ.format.replace('_', ' ')})
              </span>
              <span className="font-mono-num">
                +{currentQ.marks} / {selectedQuiz.negativeMarkingEnabled ? `-${currentQ.negativeMarks}` : '0'} marks
              </span>
            </div>

            <p className="text-base font-medium text-slate-900 dark:text-white mt-5 leading-relaxed whitespace-pre-line">
              {currentQ.prompt}
            </p>

            {currentQ.contextTable && (
              <div className="mt-4 overflow-x-auto border border-slate-200 dark:border-slate-800 rounded-lg">
                <table className="w-full text-xs text-left">
                  <thead className="bg-slate-100 dark:bg-slate-950">
                    <tr>
                      {currentQ.contextTable.headers.map((h) => (
                        <th key={h} className="px-3 py-2 font-semibold">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-800 font-mono-num">
                    {currentQ.contextTable.rows.map((r, rIdx) => (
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

            <div className="mt-5">
              {currentQ.format === 'numerical' ? (
                <div className="max-w-xs">
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                    Enter Numerical Value
                  </label>
                  <input
                    type="number"
                    step="any"
                    value={currentAns[0] !== undefined ? String(currentAns[0]) : ''}
                    onChange={(e) =>
                      setAnswers((prev) => ({
                        ...prev,
                        [currentQ.id]: e.target.value === '' ? [] : [e.target.value],
                      }))
                    }
                    placeholder="Type number..."
                    className="w-full px-3.5 py-2.5 text-sm font-mono-num border border-slate-300 dark:border-slate-700 rounded-lg bg-slate-50 dark:bg-slate-950 focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>
              ) : currentQ.format === 'subjective' ? (
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                    Analytical / Subjective Written Response
                  </label>
                  <textarea
                    rows={4}
                    value={subjectiveDrafts[currentQ.id] || ''}
                    onChange={(e) =>
                      setSubjectiveDrafts((prev) => ({ ...prev, [currentQ.id]: e.target.value }))
                    }
                    placeholder="Write structured reasoning referencing financial formulas or accounting rules..."
                    className="w-full p-3 text-xs border border-slate-300 dark:border-slate-700 rounded-lg bg-slate-50 dark:bg-slate-950"
                  />
                </div>
              ) : (
                <div className="space-y-2.5">
                  {currentQ.options?.map((opt, oIdx) => {
                    const selected = currentAns.includes(oIdx);
                    return (
                      <button
                        key={oIdx}
                        type="button"
                        onClick={() => handleSelectOption(oIdx)}
                        className={`w-full px-4 py-3 text-sm text-left rounded-lg border transition-colors flex items-center gap-3 cursor-pointer ${
                          selected
                            ? 'bg-blue-50 dark:bg-blue-950/40 border-blue-600 text-blue-950 dark:text-blue-100 font-medium'
                            : 'bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-800 hover:border-slate-400'
                        }`}
                      >
                        <span
                          className={`w-5 h-5 rounded-${currentQ.format === 'multiple_select' ? 'sm' : 'full'} border flex items-center justify-center text-xs shrink-0 ${
                            selected
                              ? 'bg-blue-700 border-blue-700 text-white'
                              : 'border-slate-300 dark:border-slate-700'
                          }`}
                        >
                          {selected ? '✓' : String.fromCharCode(65 + oIdx)}
                        </span>
                        <span>{opt}</span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {practiceMode && currentAns.length > 0 && (
              <div className="mt-5 p-4 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-xs space-y-1">
                <p className="font-semibold text-blue-700 dark:text-blue-400">Practice Mode Instant Feedback</p>
                <p className="text-slate-700 dark:text-slate-300">{currentQ.explanation}</p>
                <p className="font-mono-num text-slate-600 dark:text-slate-400">{currentQ.stepByStepSolution}</p>
              </div>
            )}
          </div>

          <div className="mt-8 pt-4 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  setMarkedForReview((prev) => ({ ...prev, [currentQ.id]: !prev[currentQ.id] }))
                }
                className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border cursor-pointer ${
                  markedForReview[currentQ.id]
                    ? 'bg-amber-50 border-amber-400 text-amber-800 dark:bg-amber-950/40 dark:text-amber-300'
                    : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                }`}
              >
                <Flag className="w-3.5 h-3.5" />
                {markedForReview[currentQ.id] ? 'Marked for Review' : 'Mark for Review'}
              </button>
              <button
                type="button"
                onClick={() => setAnswers((prev) => ({ ...prev, [currentQ.id]: [] }))}
                className="px-3 py-2 text-xs text-slate-500 hover:text-slate-900 dark:hover:text-white cursor-pointer"
              >
                Clear
              </button>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={currentIdx === 0}
                onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
                className="inline-flex items-center gap-1 px-3 py-2 text-xs font-medium border border-slate-200 dark:border-slate-700 rounded-lg disabled:opacity-40 cursor-pointer"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                Previous
              </button>
              <button
                type="button"
                disabled={currentIdx === questions.length - 1}
                onClick={() => setCurrentIdx((i) => Math.min(questions.length - 1, i + 1))}
                className="inline-flex items-center gap-1 px-4 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg disabled:opacity-40 cursor-pointer"
              >
                Next
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Right Side: Embedded Calculator (when open) + Question Palette */}
        <div className="lg:col-span-4 space-y-5">
          {showCalculator && (
            <FinancialCalculatorWidget compact onClose={() => setShowCalculator(false)} />
          )}

          <div className="glass-surface rounded-2xl p-5 space-y-4">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
              Question Palette ({questions.length} Qs)
            </h2>
            <div className="grid grid-cols-5 sm:grid-cols-6 lg:grid-cols-5 gap-2 max-h-72 overflow-y-auto pr-1">
              {questions.map((q, idx) => {
                const attempted =
                  (answers[q.id] || []).length > 0 || (subjectiveDrafts[q.id] || '').trim().length > 0;
                const flagged = markedForReview[q.id];
                const isCurr = idx === currentIdx;
                return (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => setCurrentIdx(idx)}
                    className={`h-8 rounded-lg text-xs font-mono-num font-semibold border transition-colors cursor-pointer ${
                      isCurr ? 'ring-2 ring-blue-600' : ''
                    } ${
                      flagged
                        ? 'bg-amber-100 border-amber-400 text-amber-900 dark:bg-amber-950/60 dark:text-amber-200'
                        : attempted
                          ? 'bg-emerald-100 border-emerald-500 text-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-200'
                          : 'bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>
            <div className="pt-3 border-t border-slate-200 dark:border-slate-800 text-xs text-slate-500 space-y-1">
              <p>Green = Attempted · Amber = Marked for Review</p>
              <p>Auto-submits when countdown reaches 00:00.</p>
            </div>
            {!isProctoredActive && (
              <button
                type="button"
                onClick={() => {
                  setSelectedQuiz(null);
                  setShowCalculator(false);
                }}
                className="w-full py-2 text-xs text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-800 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
              >
                Exit to Quiz Directory
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
