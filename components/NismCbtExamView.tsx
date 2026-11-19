'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ShieldCheck,
  Clock,
  Calculator,
  Table2,
  FileText,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Bookmark,
  RotateCcw,
  Award,
  X,
  Printer,
  Play,
} from 'lucide-react';
import { NISM15_CHAPTERS, NISM15_EXAM_BLUEPRINT } from '@/lib/nism15-curriculum-data';
import {
  NISM15_FULL_MOCK_META,
  NismBuiltMockPaper,
  buildNismFullMockPaper,
} from '@/lib/nism15-question-bank';
import { NismCaseStudy, NismExamQuestionStatus } from '@/lib/types';
import FinancialCalculatorWidget from './FinancialCalculatorWidget';
import { useFinverse } from './FinverseProvider';

// Safe arithmetic evaluator for built-in NISM CBT Excel/Calc Scratchpad (no eval/Function)
function evalSafeFormula(raw: string, grid: string[][]): string {
  const trimmed = raw.trim();
  if (!trimmed.startsWith('=')) return trimmed;

  const getCellVal = (ref: string): number => {
    const m = /^([A-E])([1-6])$/i.exec(ref.trim());
    if (!m) return 0;
    const col = m[1].toUpperCase().charCodeAt(0) - 65;
    const row = Number(m[2]) - 1;
    const rawVal = grid[row]?.[col] ?? '';
    if (rawVal.trim().startsWith('=')) return 0; // avoid circular recursion
    const parsed = parseFloat(rawVal.replace(/,/g, ''));
    return Number.isFinite(parsed) ? parsed : 0;
  };

  let expr = trimmed.slice(1).toUpperCase().trim();

  // Expand SUM(A1:A5) and AVG(A1:A5)
  expr = expr.replace(/(SUM|AVG)\(([A-E][1-6]):([A-E][1-6])\)/g, (_all, fn, start, end) => {
    const c1 = start.charCodeAt(0) - 65;
    const r1 = Number(start[1]) - 1;
    const c2 = end.charCodeAt(0) - 65;
    const r2 = Number(end[1]) - 1;
    const vals: number[] = [];
    for (let r = Math.min(r1, r2); r <= Math.max(r1, r2); r++) {
      for (let c = Math.min(c1, c2); c <= Math.max(c1, c2); c++) {
        const ref = `${String.fromCharCode(65 + c)}${r + 1}`;
        vals.push(getCellVal(ref));
      }
    }
    const sum = vals.reduce((a, b) => a + b, 0);
    const out = fn === 'AVG' && vals.length > 0 ? sum / vals.length : sum;
    return String(out);
  });

  // Replace standalone cell references like A1, B2
  expr = expr.replace(/\b([A-E][1-6])\b/g, (_m, ref) => String(getCellVal(ref)));

  // Tokenize and evaluate safe arithmetic (+, -, *, /, ^, parentheses)
  const tokens = expr.match(/\d+(\.\d+)?|[+\-*/^()]/g);
  if (!tokens) return 'ERR';
  let pos = 0;

  const parseExpr = (): number => {
    let val = parseTerm();
    while (tokens[pos] === '+' || tokens[pos] === '-') {
      const op = tokens[pos++];
      const rhs = parseTerm();
      val = op === '+' ? val + rhs : val - rhs;
    }
    return val;
  };

  const parseTerm = (): number => {
    let val = parsePower();
    while (tokens[pos] === '*' || tokens[pos] === '/') {
      const op = tokens[pos++];
      const rhs = parsePower();
      val = op === '*' ? val * rhs : rhs === 0 ? NaN : val / rhs;
    }
    return val;
  };

  const parsePower = (): number => {
    let val = parseFactor();
    while (tokens[pos] === '^') {
      pos++;
      const rhs = parseFactor();
      val = Math.pow(val, rhs);
    }
    return val;
  };

  const parseFactor = (): number => {
    if (tokens[pos] === '-') {
      pos++;
      return -parseFactor();
    }
    if (tokens[pos] === '+') {
      pos++;
      return parseFactor();
    }
    if (tokens[pos] === '(') {
      pos++;
      const val = parseExpr();
      if (tokens[pos] === ')') pos++;
      return val;
    }
    const num = parseFloat(tokens[pos++] || 'NaN');
    return num;
  };

  try {
    const res = parseExpr();
    if (!Number.isFinite(res)) return 'ERR';
    return Number(res.toFixed(4)).toString();
  } catch {
    return 'ERR';
  }
}

function formatHMS(sec: number): string {
  const s = Math.max(0, sec);
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const r = s % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
}

const DEFAULT_GRID: string[][] = [
  ['1000', '0.12', '=A1*(1+B1)', '', ''],
  ['80', '950', '=A2/B2*100', '', ''],
  ['10', '0.06', '0.11', '=A3*(1+B3)/(C3-B3)', ''],
  ['', '', '', '', ''],
  ['', '', '', '', ''],
  ['=SUM(A1:A3)', '=AVG(A1:A3)', '', '', ''],
];

export default function NismCbtExamView() {
  const { profile, user, assessments, recordAssessment, issueCertificateIfEligible } = useFinverse();

  const [preflightPaperNum, setPreflightPaperNum] = useState<1 | 2 | 3 | 4 | 5 | null>(null);
  const [agreedRules, setAgreedRules] = useState(false);

  // Active CBT State
  const [paper, setPaper] = useState<NismBuiltMockPaper | null>(null);
  const [retakeSeed, setRetakeSeed] = useState(1);
  const [currentIdx, setCurrentIdx] = useState(0); // 0..99
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [marked, setMarked] = useState<Record<number, boolean>>({});
  const [visited, setVisited] = useState<Record<number, boolean>>({ 0: true });
  const [remainingSeconds, setRemainingSeconds] = useState(120 * 60);
  const [proctorViolations, setProctorViolations] = useState(0);
  const [proctorAlertBanner, setProctorAlertBanner] = useState<string | null>(null);

  // CBT Utility Panels
  const [showSpreadsheet, setShowSpreadsheet] = useState(false);
  const [showCalc, setShowCalc] = useState(false);
  const [showPaperOverview, setShowPaperOverview] = useState(false);
  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [grid, setGrid] = useState<string[][]>(() => DEFAULT_GRID.map((r) => [...r]));

  // Score Card State
  const [submitted, setSubmitted] = useState(false);
  const [reviewFilter, setReviewFilter] = useState<'all' | 'wrong' | 'skipped' | 'correct'>('wrong');
  const [submittedAtStr, setSubmittedAtStr] = useState<string>('');

  const candidateName = profile?.displayName || user?.displayName || 'FINVERSE Candidate';

  const nismPastAttempts = useMemo(
    () => assessments.filter((a) => a.quizId.startsWith('nism15-cbt-')),
    [assessments]
  );

  const launchCbtExam = (paperNum: 1 | 2 | 3 | 4 | 5, customSeed?: number) => {
    const seed = customSeed ?? retakeSeed;
    const built = buildNismFullMockPaper(paperNum, seed);
    setPaper(built);
    setPreflightPaperNum(null);
    setAgreedRules(false);
    setCurrentIdx(0);
    setAnswers({});
    setMarked({});
    setVisited({ 0: true });
    setRemainingSeconds(built.durationMinutes * 60);
    setProctorViolations(0);
    setProctorAlertBanner(null);
    setSubmitted(false);
    setShowSubmitModal(false);
    setShowSpreadsheet(false);
    setShowCalc(false);
    setRetakeSeed((s) => s + 1);
  };

  const finalizeExam = useCallback(
    async (activePaper: NismBuiltMockPaper, ansMap: Record<number, number>, violations: number, remSec: number) => {
      setSubmitted(true);
      setShowSubmitModal(false);
      setSubmittedAtStr(
        new Date().toLocaleString('en-IN', {
          day: '2-digit',
          month: 'short',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
        })
      );

      let correct = 0;
      let incorrect = 0;
      let unattempted = 0;
      const chapterMisses: Record<number, number> = {};

      activePaper.allQuestions.forEach((q, idx) => {
        const chosen = ansMap[idx];
        if (chosen === undefined) {
          unattempted += 1;
        } else if (chosen === q.correctIndex) {
          correct += 1;
        } else {
          incorrect += 1;
          chapterMisses[q.chapterNumber] = (chapterMisses[q.chapterNumber] || 0) + 1;
        }
      });

      const rawNet = correct - incorrect * activePaper.negativeMark;
      const netScore = Math.max(0, Number(rawNet.toFixed(2)));
      const pct = Number(((netScore / activePaper.allQuestions.length) * 100).toFixed(2));
      const weakTopics = Object.entries(chapterMisses)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 5)
        .map(([ch]) => {
          const c = NISM15_CHAPTERS.find((x) => x.chapterNumber === Number(ch));
          return `Ch ${ch}: ${c?.shortTitle || ''}`;
        });

      const timeTakenSeconds = Math.max(1, activePaper.durationMinutes * 60 - remSec);

      await recordAssessment({
        quizId: `nism15-cbt-paper-${activePaper.paperNumber}`,
        title: activePaper.title,
        category: 'NISM Series-XV CBT Mock',
        score: netScore,
        totalMarks: activePaper.allQuestions.length,
        percentage: pct,
        correctCount: correct,
        incorrectCount: incorrect,
        unattemptedCount: unattempted,
        timeTakenSeconds,
        weakTopics,
        examMode: 'proctored_final',
        proctorViolations: violations,
      });

      if (pct >= 60) {
        await issueCertificateIfEligible(
          'nism-series-xv',
          'NISM-Series-XV Research Analyst Readiness Certificate'
        );
      }
    },
    [recordAssessment, issueCertificateIfEligible]
  );

  const answersRef = useRef<Record<number, number>>(answers);
  useEffect(() => {
    answersRef.current = answers;
  }, [answers]);

  const violationsRef = useRef<number>(proctorViolations);
  useEffect(() => {
    violationsRef.current = proctorViolations;
  }, [proctorViolations]);

  // Countdown timer during active CBT (auto-submits inside interval callback on expiry)
  useEffect(() => {
    if (!paper || submitted) return;
    const id = window.setInterval(() => {
      setRemainingSeconds((prev) => {
        if (prev <= 1) {
          window.clearInterval(id);
          void finalizeExam(paper, answersRef.current, violationsRef.current, 0);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [paper, submitted, finalizeExam]);

  // Anti-cheat proctoring: detect tab switching / window blur
  useEffect(() => {
    if (!paper || submitted) return;
    const handleVisibility = () => {
      if (document.hidden) {
        setProctorViolations((v) => v + 1);
        setProctorAlertBanner(
          'Proctoring Notice: Tab switch detected during NISM CBT session. Violation logged.'
        );
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);
    return () => document.removeEventListener('visibilitychange', handleVisibility);
  }, [paper, submitted]);

  const getQuestionStatus = (idx: number): NismExamQuestionStatus => {
    const isAns = answers[idx] !== undefined;
    const isMark = Boolean(marked[idx]);
    const isVis = Boolean(visited[idx]);
    if (isAns && isMark) return 'answered_marked';
    if (isAns) return 'answered';
    if (isMark) return 'marked_review';
    if (isVis) return 'not_answered';
    return 'not_visited';
  };

  const jumpToQuestion = (idx: number) => {
    setCurrentIdx(idx);
    setVisited((prev) => ({ ...prev, [idx]: true }));
  };

  // =========================================================================
  // VIEW 3: OFFICIAL-STYLE NISM TEMPORARY SCORE CARD (POST-SUBMISSION)
  // =========================================================================
  if (paper && submitted) {
    let correct = 0;
    let incorrect = 0;
    let unattempted = 0;

    const chapterBreakdown = NISM15_CHAPTERS.map((ch) => ({
      chapterNumber: ch.chapterNumber,
      shortTitle: ch.shortTitle,
      weightageMarks: ch.weightageMarks,
      total: 0,
      correct: 0,
      incorrect: 0,
      skipped: 0,
    }));

    paper.allQuestions.forEach((q, idx) => {
      const chRow = chapterBreakdown.find((r) => r.chapterNumber === q.chapterNumber);
      if (chRow) chRow.total += 1;
      const chosen = answers[idx];
      if (chosen === undefined) {
        unattempted += 1;
        if (chRow) chRow.skipped += 1;
      } else if (chosen === q.correctIndex) {
        correct += 1;
        if (chRow) chRow.correct += 1;
      } else {
        incorrect += 1;
        if (chRow) chRow.incorrect += 1;
      }
    });

    const penalty = Number((incorrect * paper.negativeMark).toFixed(2));
    const netMarks = Math.max(0, Number((correct - penalty).toFixed(2)));
    const pct = Number(((netMarks / paper.allQuestions.length) * 100).toFixed(2));
    const passed = pct >= 60;

    const reviewItems = paper.allQuestions
      .map((q, idx) => ({ q, idx, chosen: answers[idx] }))
      .filter(({ q, chosen }) => {
        if (reviewFilter === 'all') return true;
        if (reviewFilter === 'wrong') return chosen !== undefined && chosen !== q.correctIndex;
        if (reviewFilter === 'skipped') return chosen === undefined;
        return chosen === q.correctIndex;
      });

    return (
      <div className="space-y-6">
        {/* Official-Style Temporary Score Card */}
        <div className="glass-surface rounded-2xl p-6 sm:p-8 border-2 border-slate-300 dark:border-slate-700 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-5">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-widest text-blue-700 dark:text-blue-400">
                FINVERSE NISM-SERIES-XV CBT SIMULATOR · TEMPORARY SCORE CARD
              </p>
              <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white mt-1">
                {paper.title}
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Candidate: <strong className="text-slate-900 dark:text-white">{candidateName}</strong> ·
                Submitted: {submittedAtStr} · Proctoring Alerts: {proctorViolations}
              </p>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              <div
                className={`px-4 py-2 rounded-xl border-2 text-center ${
                  passed
                    ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-600 text-emerald-800 dark:text-emerald-300'
                    : 'bg-rose-50 dark:bg-rose-950/50 border-rose-600 text-rose-800 dark:text-rose-300'
                }`}
              >
                <p className="text-[10px] font-bold uppercase tracking-wider">Result Status</p>
                <p className="text-lg font-extrabold tracking-wide">
                  {passed ? 'PASS (≥60%)' : 'FAIL (<60%)'}
                </p>
              </div>
            </div>
          </div>

          {/* Score Breakdown Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
              <p className="text-[11px] text-slate-500">Net Score</p>
              <p className="text-xl font-extrabold font-mono-num text-blue-700 dark:text-blue-400 mt-0.5">
                {netMarks} / 100
              </p>
              <p className="text-[11px] font-mono-num text-slate-500">{pct}%</p>
            </div>
            <div className="p-3.5 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900">
              <p className="text-[11px] text-emerald-700 dark:text-emerald-400">Correct (+1)</p>
              <p className="text-xl font-bold font-mono-num text-emerald-800 dark:text-emerald-300 mt-0.5">
                {correct}
              </p>
              <p className="text-[11px] font-mono-num text-emerald-700">+{correct} marks</p>
            </div>
            <div className="p-3.5 rounded-xl bg-rose-50/70 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900">
              <p className="text-[11px] text-rose-700 dark:text-rose-400">Incorrect (−0.25)</p>
              <p className="text-xl font-bold font-mono-num text-rose-800 dark:text-rose-300 mt-0.5">
                {incorrect}
              </p>
              <p className="text-[11px] font-mono-num text-rose-700">−{penalty} marks</p>
            </div>
            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
              <p className="text-[11px] text-slate-500">Unattempted</p>
              <p className="text-xl font-bold font-mono-num text-slate-900 dark:text-white mt-0.5">
                {unattempted}
              </p>
              <p className="text-[11px] text-slate-500">0 penalty</p>
            </div>
            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
              <p className="text-[11px] text-slate-500">Time Used</p>
              <p className="text-lg font-bold font-mono-num text-slate-900 dark:text-white mt-0.5">
                {formatHMS(paper.durationMinutes * 60 - remainingSeconds)}
              </p>
              <p className="text-[11px] text-slate-500">of 02:00:00</p>
            </div>
            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
              <p className="text-[11px] text-slate-500">Pass Cutoff</p>
              <p className="text-xl font-bold font-mono-num text-slate-900 dark:text-white mt-0.5">
                60.00
              </p>
              <p className="text-[11px] text-slate-500">
                {passed ? `+${(netMarks - 60).toFixed(2)} above` : `${(60 - netMarks).toFixed(2)} short`}
              </p>
            </div>
          </div>

          {/* Actions */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-200 dark:border-slate-800">
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => launchCbtExam(paper.paperNumber)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-xs font-semibold cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Retake Paper {paper.paperNumber} (Reshuffled)
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" />
                Print Score Card
              </button>
            </div>
            <button
              type="button"
              onClick={() => {
                setPaper(null);
                setSubmitted(false);
              }}
              className="px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              Back to All 5 Mock Papers
            </button>
          </div>
        </div>

        {/* 15-Chapter Diagnostic Table */}
        <div className="glass-surface rounded-2xl p-6 space-y-3">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            Chapter-Wise Accuracy Diagnostic (All 15 Chapters)
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full text-xs border-collapse">
              <thead>
                <tr className="bg-slate-100 dark:bg-slate-900">
                  <th className="text-left px-3 py-2 border border-slate-200 dark:border-slate-800">Chapter</th>
                  <th className="text-center px-3 py-2 border border-slate-200 dark:border-slate-800">Official Wt</th>
                  <th className="text-center px-3 py-2 border border-slate-200 dark:border-slate-800">Qs in Paper</th>
                  <th className="text-center px-3 py-2 border border-slate-200 dark:border-slate-800">Correct</th>
                  <th className="text-center px-3 py-2 border border-slate-200 dark:border-slate-800">Wrong</th>
                  <th className="text-center px-3 py-2 border border-slate-200 dark:border-slate-800">Skipped</th>
                  <th className="text-right px-3 py-2 border border-slate-200 dark:border-slate-800">Net Chapter %</th>
                </tr>
              </thead>
              <tbody>
                {chapterBreakdown.map((row) => {
                  const netCh = Math.max(0, row.correct - row.incorrect * 0.25);
                  const chPct = row.total > 0 ? Math.round((netCh / row.total) * 100) : 0;
                  return (
                    <tr key={row.chapterNumber}>
                      <td className="px-3 py-2 border border-slate-200 dark:border-slate-800 font-medium">
                        Ch {row.chapterNumber}: {row.shortTitle}
                      </td>
                      <td className="px-3 py-2 border border-slate-200 dark:border-slate-800 text-center font-mono-num">
                        {row.weightageMarks}m
                      </td>
                      <td className="px-3 py-2 border border-slate-200 dark:border-slate-800 text-center font-mono-num">
                        {row.total}
                      </td>
                      <td className="px-3 py-2 border border-slate-200 dark:border-slate-800 text-center font-mono-num text-emerald-700 dark:text-emerald-400">
                        {row.correct}
                      </td>
                      <td className="px-3 py-2 border border-slate-200 dark:border-slate-800 text-center font-mono-num text-rose-700 dark:text-rose-400">
                        {row.incorrect}
                      </td>
                      <td className="px-3 py-2 border border-slate-200 dark:border-slate-800 text-center font-mono-num text-slate-500">
                        {row.skipped}
                      </td>
                      <td
                        className={`px-3 py-2 border border-slate-200 dark:border-slate-800 text-right font-mono-num font-bold ${
                          chPct >= 60 ? 'text-emerald-700 dark:text-emerald-400' : 'text-rose-700 dark:text-rose-400'
                        }`}
                      >
                        {chPct}%
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Solution Review Section */}
        <div className="glass-surface rounded-2xl p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Detailed Solution Review ({reviewItems.length} shown)
            </h2>
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  ['wrong', `Incorrect (${incorrect})`],
                  ['skipped', `Skipped (${unattempted})`],
                  ['correct', `Correct (${correct})`],
                  ['all', 'All 100 Qs'],
                ] as const
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setReviewFilter(key)}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold cursor-pointer ${
                    reviewFilter === key
                      ? 'bg-blue-700 text-white'
                      : 'bg-slate-100 dark:bg-slate-900 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-3 max-h-[540px] overflow-y-auto pr-1">
            {reviewItems.map(({ q, idx, chosen }) => {
              const isRight = chosen === q.correctIndex;
              return (
                <div
                  key={q.id + idx}
                  className="p-4 rounded-xl bg-white/80 dark:bg-slate-950/80 border border-slate-200 dark:border-slate-800 space-y-1.5"
                >
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-mono-num font-bold text-blue-700 dark:text-blue-400">
                      Q{idx + 1} · {idx < 80 ? 'Section A (MCQ)' : 'Section B (Case Study)'} · Ch {q.chapterNumber}
                    </span>
                    <span
                      className={`font-semibold ${
                        chosen === undefined
                          ? 'text-slate-500'
                          : isRight
                          ? 'text-emerald-700 dark:text-emerald-400'
                          : 'text-rose-700 dark:text-rose-400'
                      }`}
                    >
                      {chosen === undefined ? 'Unattempted (0)' : isRight ? 'Correct (+1)' : 'Wrong (−0.25)'}
                    </span>
                  </div>
                  <p className="text-xs font-semibold text-slate-900 dark:text-white">{q.prompt}</p>
                  {chosen !== undefined && !isRight && (
                    <p className="text-xs text-rose-700 dark:text-rose-400">
                      Your Answer: {q.options[chosen]}
                    </p>
                  )}
                  <p className="text-xs text-emerald-700 dark:text-emerald-400 font-medium">
                    Correct Answer: {q.options[q.correctIndex]}
                  </p>
                  <p className="text-[11px] text-slate-600 dark:text-slate-400">
                    {q.explanation}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // VIEW 2: LIVE AUTHENTIC NISM SERIES-XV CBT EXAM WORKSPACE
  // =========================================================================
  if (paper) {
    const activeQ = paper.allQuestions[currentIdx];
    const isSectionB = currentIdx >= 80;
    const activeCaseStudy: NismCaseStudy | undefined = isSectionB
      ? paper.caseStudies[Math.floor((currentIdx - 80) / 4)]
      : undefined;

    // Tally 5 official palette statuses
    const statusCounts = {
      answered: 0,
      not_answered: 0,
      not_visited: 0,
      marked_review: 0,
      answered_marked: 0,
    };
    for (let i = 0; i < paper.allQuestions.length; i++) {
      statusCounts[getQuestionStatus(i)] += 1;
    }

    return (
      <div
        className="space-y-4 select-none"
        onContextMenu={(e) => e.preventDefault()}
        onCopy={(e) => e.preventDefault()}
      >
        {/* Top CBT Exam Control Header */}
        <div className="bg-slate-950 text-white rounded-2xl p-4 border border-slate-800 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-widest text-blue-400">
                NISM-SERIES-XV ONLINE CBT TERMINAL · PROCTORING ACTIVE
              </p>
              <h1 className="text-sm sm:text-base font-bold mt-0.5">{paper.title}</h1>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl font-mono-num text-sm font-extrabold border ${
                  remainingSeconds <= 600
                    ? 'bg-rose-950 text-rose-300 border-rose-700'
                    : 'bg-slate-900 text-emerald-400 border-slate-700'
                }`}
              >
                <Clock className="w-4 h-4" />
                {formatHMS(remainingSeconds)}
              </div>

              <button
                type="button"
                onClick={() => setShowSpreadsheet((s) => !s)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border cursor-pointer ${
                  showSpreadsheet
                    ? 'bg-emerald-700 border-emerald-600 text-white'
                    : 'bg-slate-900 border-slate-700 text-slate-200 hover:bg-slate-800'
                }`}
              >
                <Table2 className="w-3.5 h-3.5" />
                Excel / Calc Tool
              </button>

              <button
                type="button"
                onClick={() => setShowCalc((s) => !s)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border cursor-pointer ${
                  showCalc
                    ? 'bg-blue-700 border-blue-600 text-white'
                    : 'bg-slate-900 border-slate-700 text-slate-200 hover:bg-slate-800'
                }`}
              >
                <Calculator className="w-3.5 h-3.5" />
                BA-II Calc
              </button>

              <button
                type="button"
                onClick={() => setShowPaperOverview(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-slate-900 border border-slate-700 text-slate-200 hover:bg-slate-800 cursor-pointer"
              >
                <FileText className="w-3.5 h-3.5" />
                Question Paper
              </button>

              <button
                type="button"
                onClick={() => setShowSubmitModal(true)}
                className="px-4 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer"
              >
                Submit Exam
              </button>
            </div>
          </div>

          {/* Section Switcher Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-800">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => jumpToQuestion(0)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                  !isSectionB
                    ? 'bg-blue-600 text-white'
                    : 'bg-slate-900 text-slate-300 hover:bg-slate-800'
                }`}
              >
                Section A: Standalone MCQs (Q1–Q80 · 80 Marks)
              </button>
              <button
                type="button"
                onClick={() => jumpToQuestion(80)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                  isSectionB
                    ? 'bg-blue-600 text-white'
                    : 'bg-slate-900 text-slate-300 hover:bg-slate-800'
                }`}
              >
                Section B: 5 Case Studies (Q81–Q100 · 20 Marks)
              </button>
            </div>
            <span className="text-[11px] font-mono-num text-slate-400">
              Marking: +1.00 Correct · −0.25 Wrong · 0 Skipped · Pass ≥ 60%
            </span>
          </div>
        </div>

        {/* Proctoring Alert Banner */}
        {proctorAlertBanner && (
          <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/50 border border-amber-300 dark:border-amber-800 text-xs text-amber-900 dark:text-amber-200 flex items-center justify-between gap-3">
            <span className="flex items-center gap-2 font-semibold">
              <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
              {proctorAlertBanner} (Total alerts: {proctorViolations})
            </span>
            <button
              type="button"
              onClick={() => setProctorAlertBanner(null)}
              className="text-xs underline cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Built-in Live Spreadsheet Scratchpad (Official NISM Exam Terminal Feature) */}
        {showSpreadsheet && (
          <div className="glass-surface rounded-2xl p-4 border border-emerald-300/70 dark:border-emerald-800 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                  <Table2 className="w-4 h-4 text-emerald-600" />
                  NISM CBT Built-In Excel / Calc Scratchpad
                </p>
                <p className="text-[11px] text-slate-500">
                  Type numbers or formulas starting with <code className="font-mono-num">=</code> (supports{' '}
                  <code className="font-mono-num">+ - * / ^ ( )</code>,{' '}
                  <code className="font-mono-num">=SUM(A1:A5)</code>,{' '}
                  <code className="font-mono-num">=AVG(A1:A5)</code>, cell refs A1–E6)
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setGrid(Array.from({ length: 6 }, () => ['', '', '', '', '']))}
                  className="px-2.5 py-1 text-[11px] font-semibold rounded-lg border border-slate-300 dark:border-slate-700 cursor-pointer"
                >
                  Clear Grid
                </button>
                <button
                  type="button"
                  onClick={() => setShowSpreadsheet(false)}
                  className="p-1 text-slate-500 hover:text-slate-900 dark:hover:text-white cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-xs border-collapse font-mono-num">
                <thead>
                  <tr className="bg-slate-100 dark:bg-slate-900">
                    <th className="w-8 px-2 py-1.5 border border-slate-300 dark:border-slate-700 text-slate-500">
                      #
                    </th>
                    {['A', 'B', 'C', 'D', 'E'].map((col) => (
                      <th
                        key={col}
                        className="px-2 py-1.5 border border-slate-300 dark:border-slate-700 text-center"
                      >
                        {col}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {grid.map((row, rIdx) => (
                    <tr key={rIdx}>
                      <td className="px-2 py-1 border border-slate-300 dark:border-slate-700 text-center bg-slate-100 dark:bg-slate-900 text-slate-500 font-bold">
                        {rIdx + 1}
                      </td>
                      {row.map((cell, cIdx) => {
                        const evaluated = evalSafeFormula(cell, grid);
                        const isFormula = cell.trim().startsWith('=');
                        return (
                          <td
                            key={cIdx}
                            className="border border-slate-300 dark:border-slate-700 p-0 bg-white dark:bg-slate-950"
                          >
                            <input
                              type="text"
                              value={cell}
                              onChange={(e) => {
                                const val = e.target.value;
                                setGrid((prev) =>
                                  prev.map((r, ri) =>
                                    ri === rIdx ? r.map((c, ci) => (ci === cIdx ? val : c)) : r
                                  )
                                );
                              }}
                              className="w-full px-2 py-1 text-xs bg-transparent focus:outline-none focus:bg-blue-50 dark:focus:bg-blue-950/40"
                            />
                            {isFormula && (
                              <div className="px-2 pb-1 text-[10px] font-bold text-emerald-700 dark:text-emerald-400">
                                = {evaluated}
                              </div>
                            )}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Built-in Financial Calculator Drawer */}
        {showCalc && (
          <div className="glass-surface rounded-2xl p-4">
            <FinancialCalculatorWidget />
          </div>
        )}

        {/* Main CBT Split Workspace */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left: Question Stage (8 cols) */}
          <div className="lg:col-span-8 space-y-4">
            {/* Case Study Exhibit Panel (Section B only) */}
            {activeCaseStudy && (
              <div className="glass-surface rounded-2xl p-5 border-2 border-blue-200 dark:border-blue-900 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-blue-700 dark:text-blue-400">
                    Case Study {Math.floor((currentIdx - 80) / 4) + 1} of 5 · Q
                    {80 + Math.floor((currentIdx - 80) / 4) * 4 + 1}–Q
                    {80 + Math.floor((currentIdx - 80) / 4) * 4 + 4}
                  </span>
                  <span className="text-[11px] text-slate-500">
                    Ch {activeCaseStudy.chapterNumber} · {activeCaseStudy.difficulty}
                  </span>
                </div>
                <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                  {activeCaseStudy.title}
                </h2>
                <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                  {activeCaseStudy.scenarioText}
                </p>
                {activeCaseStudy.dataTable && (
                  <div className="overflow-x-auto">
                    <table className="w-full text-xs border-collapse">
                      <thead>
                        <tr className="bg-slate-100 dark:bg-slate-900">
                          {activeCaseStudy.dataTable.headers.map((h, i) => (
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
                        {activeCaseStudy.dataTable.rows.map((r, ri) => (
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

            {/* Question Panel */}
            <div className="glass-surface rounded-2xl p-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200 dark:border-slate-800">
                <span className="text-sm font-bold font-mono-num text-slate-900 dark:text-white">
                  Question No. {currentIdx + 1} of 100
                </span>
                <div className="flex items-center gap-3 text-xs">
                  <span className="text-slate-500">
                    Ch {activeQ.chapterNumber} · {activeQ.questionType}
                  </span>
                  <span className="font-mono-num font-semibold text-emerald-700 dark:text-emerald-400">
                    +1.00
                  </span>
                  <span className="font-mono-num font-semibold text-rose-700 dark:text-rose-400">
                    −0.25
                  </span>
                </div>
              </div>

              <p className="text-sm sm:text-base font-semibold text-slate-900 dark:text-white leading-relaxed">
                {activeQ.prompt}
              </p>

              <div className="space-y-2.5">
                {activeQ.options.map((opt, idx) => {
                  const selected = answers[currentIdx] === idx;
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() =>
                        setAnswers((prev) => ({ ...prev, [currentIdx]: idx }))
                      }
                      className={`w-full text-left p-3.5 rounded-xl border text-xs sm:text-sm flex items-start gap-3 transition-colors cursor-pointer ${
                        selected
                          ? 'border-blue-600 bg-blue-50/90 dark:bg-blue-950/50 text-blue-950 dark:text-blue-100 font-semibold'
                          : 'border-slate-200 dark:border-slate-800 hover:border-blue-400 bg-white/80 dark:bg-slate-950/70'
                      }`}
                    >
                      <span
                        className={`w-5 h-5 rounded-full border flex items-center justify-center text-[11px] font-mono-num font-bold shrink-0 mt-0.5 ${
                          selected
                            ? 'bg-blue-700 border-blue-700 text-white'
                            : 'border-slate-400 text-slate-500'
                        }`}
                      >
                        {String.fromCharCode(65 + idx)}
                      </span>
                      <span>{opt}</span>
                    </button>
                  );
                })}
              </div>

              {/* Authentic NISM CBT Footer Action Bar */}
              <div className="flex flex-wrap items-center justify-between gap-2 pt-4 border-t border-slate-200 dark:border-slate-800">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setMarked((prev) => ({ ...prev, [currentIdx]: true }));
                      if (currentIdx < 99) jumpToQuestion(currentIdx + 1);
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-purple-700 hover:bg-purple-800 text-white text-xs font-semibold cursor-pointer"
                  >
                    <Bookmark className="w-3.5 h-3.5" />
                    Mark for Review &amp; Next
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setAnswers((prev) => {
                        const copy = { ...prev };
                        delete copy[currentIdx];
                        return copy;
                      });
                      setMarked((prev) => {
                        const copy = { ...prev };
                        delete copy[currentIdx];
                        return copy;
                      });
                    }}
                    className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                  >
                    Clear Response
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={currentIdx === 0}
                    onClick={() => jumpToQuestion(Math.max(0, currentIdx - 1))}
                    className="px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold disabled:opacity-40 cursor-pointer"
                  >
                    ← Previous
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (currentIdx < 99) {
                        jumpToQuestion(currentIdx + 1);
                      } else {
                        setShowSubmitModal(true);
                      }
                    }}
                    className="px-4 py-2 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-xs font-bold cursor-pointer"
                  >
                    {currentIdx < 99 ? 'Save & Next →' : 'Review & Submit'}
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Right: Official 5-Status Question Palette (4 cols) */}
          <aside className="lg:col-span-4 glass-surface rounded-2xl p-4 space-y-4">
            <div className="border-b border-slate-200 dark:border-slate-800 pb-3">
              <p className="text-xs font-bold text-slate-900 dark:text-white">
                Candidate: {candidateName}
              </p>
              <p className="text-[11px] text-slate-500">
                NISM-Series-XV Question Palette (1–100)
              </p>
            </div>

            {/* 5-Status Explicit Legend */}
            <div className="grid grid-cols-2 gap-2 text-[11px]">
              <div className="flex items-center gap-2">
                <span className="w-5 h-5 rounded bg-emerald-600 text-white font-mono-num font-bold flex items-center justify-center shrink-0">
                  {statusCounts.answered}
                </span>
                <span>Answered</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-5 h-5 rounded bg-rose-600 text-white font-mono-num font-bold flex items-center justify-center shrink-0">
                  {statusCounts.not_answered}
                </span>
                <span>Not Answered</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-5 h-5 rounded bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-mono-num font-bold flex items-center justify-center shrink-0">
                  {statusCounts.not_visited}
                </span>
                <span>Not Visited</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-5 h-5 rounded bg-purple-600 text-white font-mono-num font-bold flex items-center justify-center shrink-0">
                  {statusCounts.marked_review}
                </span>
                <span>Marked Review</span>
              </div>
              <div className="col-span-2 flex items-center gap-2">
                <span className="w-5 h-5 rounded bg-indigo-700 text-white font-mono-num font-bold flex items-center justify-center shrink-0 ring-2 ring-emerald-400">
                  {statusCounts.answered_marked}
                </span>
                <span>Answered &amp; Marked for Review (Considered for evaluation)</span>
              </div>
            </div>

            {/* 100-Question Clickable Grid */}
            <div className="space-y-2">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                Section A: Q1–Q80 · Section B: Q81–Q100
              </p>
              <div className="grid grid-cols-5 sm:grid-cols-10 lg:grid-cols-5 gap-1.5 max-h-[340px] overflow-y-auto pr-1">
                {paper.allQuestions.map((q, idx) => {
                  const st = getQuestionStatus(idx);
                  const active = idx === currentIdx;
                  let colorCls =
                    'bg-slate-100 dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800';
                  if (st === 'answered') {
                    colorCls = 'bg-emerald-600 text-white border-emerald-600';
                  } else if (st === 'not_answered') {
                    colorCls = 'bg-rose-600 text-white border-rose-600';
                  } else if (st === 'marked_review') {
                    colorCls = 'bg-purple-600 text-white border-purple-600';
                  } else if (st === 'answered_marked') {
                    colorCls = 'bg-indigo-700 text-white border-emerald-400 ring-1 ring-emerald-400';
                  }

                  return (
                    <button
                      key={q.id + idx}
                      type="button"
                      onClick={() => jumpToQuestion(idx)}
                      className={`h-8 rounded-lg border text-xs font-mono-num font-bold cursor-pointer ${colorCls} ${
                        active ? 'ring-2 ring-blue-500 ring-offset-1 dark:ring-offset-slate-950' : ''
                      }`}
                    >
                      {idx + 1}
                    </button>
                  );
                })}
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowSubmitModal(true)}
              className="w-full py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold cursor-pointer"
            >
              Finish &amp; Submit Examination
            </button>
          </aside>
        </div>

        {/* Question Paper Full List Modal */}
        {showPaperOverview && (
          <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-3xl w-full max-h-[82vh] flex flex-col">
              <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
                <h2 className="text-sm font-bold">Full Question Paper View ({paper.title})</h2>
                <button
                  type="button"
                  onClick={() => setShowPaperOverview(false)}
                  className="p-1 text-slate-500 hover:text-slate-900 dark:hover:text-white cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="p-4 overflow-y-auto space-y-2.5">
                {paper.allQuestions.map((q, idx) => (
                  <button
                    key={q.id + idx}
                    type="button"
                    onClick={() => {
                      jumpToQuestion(idx);
                      setShowPaperOverview(false);
                    }}
                    className="w-full text-left p-3 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-blue-500 text-xs cursor-pointer"
                  >
                    <span className="font-mono-num font-bold text-blue-700 dark:text-blue-400 mr-2">
                      Q{idx + 1}.
                    </span>
                    <span className="text-slate-800 dark:text-slate-200">{q.prompt}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Submit Confirmation Modal */}
        {showSubmitModal && (
          <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-md w-full p-6 space-y-4">
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Confirm NISM Series-XV Exam Submission
              </h2>
              <div className="grid grid-cols-2 gap-2.5 text-xs">
                <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40">
                  <p className="text-emerald-700 dark:text-emerald-400">Answered</p>
                  <p className="text-lg font-bold font-mono-num">
                    {statusCounts.answered + statusCounts.answered_marked} / 100
                  </p>
                </div>
                <div className="p-3 rounded-xl bg-slate-100 dark:bg-slate-900">
                  <p className="text-slate-500">Unanswered</p>
                  <p className="text-lg font-bold font-mono-num">
                    {statusCounts.not_answered + statusCounts.not_visited + statusCounts.marked_review}
                  </p>
                </div>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                Once submitted, your instant Temporary Score Card with −0.25 negative marking and 15-chapter diagnostic breakdown will be generated and saved to your profile.
              </p>
              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowSubmitModal(false)}
                  className="px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold cursor-pointer"
                >
                  Resume Exam
                </button>
                <button
                  type="button"
                  onClick={() => finalizeExam(paper, answers, proctorViolations, remainingSeconds)}
                  className="px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold cursor-pointer"
                >
                  Confirm &amp; Generate Score Card
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // =========================================================================
  // VIEW 1: MOCK EXAM SELECTOR HUB + ADMIT CARD PRE-FLIGHT MODAL
  // =========================================================================
  return (
    <div className="space-y-6">
      <div className="glass-surface rounded-2xl p-6 space-y-3">
        <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-blue-700 dark:text-blue-400">
          <ShieldCheck className="w-4 h-4" />
          <span>REAL ONLINE NISM-SERIES-XV CBT CERTIFICATION SIMULATOR</span>
        </div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
          5 Full-Length 100-Mark Proctored Mock Examinations
        </h1>
        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 max-w-3xl leading-relaxed">
          Engineered to replicate the exact NISM Series-XV online certification exam: 80 official-blueprint MCQs + 5 unique Case Studies (4 Qs each) = 100 Marks in 120 Minutes, −0.25 negative marking, 60% pass score, 5-status Question Palette, live Excel/Calc scratchpad, BA-II financial calculator, and instant Temporary Score Card.
        </p>
      </div>

      {/* 5 Full-Length Papers Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {NISM15_FULL_MOCK_META.map((meta) => {
          const past = nismPastAttempts.find(
            (a) => a.quizId === `nism15-cbt-paper-${meta.paperNumber}`
          );
          return (
            <div
              key={meta.paperNumber}
              className="glass-surface glass-card-3d rounded-2xl p-5 flex flex-col justify-between gap-4"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-mono-num font-bold text-blue-700 dark:text-blue-400">
                    MOCK PAPER #{meta.paperNumber} · 100 MARKS
                  </span>
                  <span className="text-slate-500 font-mono-num">120 Min</span>
                </div>
                <h2 className="text-sm font-bold text-slate-900 dark:text-white">{meta.title}</h2>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  {meta.subtitle}
                </p>
                <p className="text-[11px] font-medium text-emerald-700 dark:text-emerald-400">
                  {meta.focusHighlight}
                </p>
                {past && (
                  <p className="text-[11px] font-mono-num text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-900 px-2.5 py-1.5 rounded-lg">
                    Last Score: <strong>{past.score}/100 ({past.percentage}%)</strong> ·{' '}
                    {past.percentage >= 60 ? 'PASS' : 'NEEDS RETAKE'}
                  </p>
                )}
              </div>

              <button
                type="button"
                onClick={() => {
                  setPreflightPaperNum(meta.paperNumber);
                  setAgreedRules(false);
                }}
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-xs font-semibold cursor-pointer"
              >
                <Play className="w-3.5 h-3.5" />
                Start Mock Paper {meta.paperNumber}
              </button>
            </div>
          );
        })}
      </div>

      {/* Past NISM CBT Attempts History */}
      {nismPastAttempts.length > 0 && (
        <div className="glass-surface rounded-2xl p-6 space-y-3">
          <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Award className="w-4 h-4 text-blue-700 dark:text-blue-400" />
            Your NISM Series-XV CBT Attempt History
          </h2>
          <div className="divide-y divide-slate-200 dark:divide-slate-800">
            {nismPastAttempts.slice(0, 8).map((a, idx) => (
              <div key={a.id || idx} className="py-2.5 flex items-center justify-between gap-4 text-xs">
                <div>
                  <p className="font-semibold text-slate-900 dark:text-white">{a.title}</p>
                  <p className="text-slate-500">
                    Correct: {a.correctCount} · Wrong: {a.incorrectCount} · Skipped: {a.unattemptedCount} ·
                    Proctor Alerts: {a.proctorViolations ?? 0}
                  </p>
                </div>
                <span
                  className={`font-mono-num font-bold ${
                    a.percentage >= 60
                      ? 'text-emerald-700 dark:text-emerald-400'
                      : 'text-rose-700 dark:text-rose-400'
                  }`}
                >
                  {a.score}/100 ({a.percentage >= 60 ? 'PASS' : 'FAIL'})
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Admit Card & Exam Rules Pre-Flight Modal */}
      {preflightPaperNum !== null && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-xl w-full p-6 space-y-4">
            <div className="flex items-start justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-3">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-blue-700 dark:text-blue-400">
                  NISM SERIES-XV ADMIT CARD &amp; PRE-FLIGHT INSTRUCTIONS
                </p>
                <h2 className="text-base font-bold text-slate-900 dark:text-white mt-0.5">
                  Mock Examination Paper {preflightPaperNum} (100 Marks · 120 Minutes)
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setPreflightPaperNum(null)}
                className="p-1 text-slate-500 hover:text-slate-900 dark:hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2.5 text-xs bg-slate-50 dark:bg-slate-900 p-3.5 rounded-xl border border-slate-200 dark:border-slate-800">
              <div>
                <span className="text-slate-500 block">Candidate Name</span>
                <strong className="text-slate-900 dark:text-white">{candidateName}</strong>
              </div>
              <div>
                <span className="text-slate-500 block">Examination Blueprint</span>
                <strong className="text-slate-900 dark:text-white">
                  {NISM15_EXAM_BLUEPRINT.code} (Nov 2025)
                </strong>
              </div>
              <div>
                <span className="text-slate-500 block">Structure</span>
                <strong className="text-slate-900 dark:text-white">
                  80 MCQs + 5 Caselets (20 Qs)
                </strong>
              </div>
              <div>
                <span className="text-slate-500 block">Passing &amp; Negative Marking</span>
                <strong className="text-slate-900 dark:text-white">
                  60% Pass · −0.25 per Wrong
                </strong>
              </div>
            </div>

            <ul className="space-y-1.5 text-xs text-slate-700 dark:text-slate-300">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>
                  Built-in <strong>Excel / Calc Spreadsheet Scratchpad</strong> and{' '}
                  <strong>BA-II Financial Calculator</strong> are enabled inside the CBT screen just like official NISM test centres.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>
                  Use the 5-status Question Palette to jump freely between Section A (MCQs) and Section B (Case Studies), and mark tricky numericals for review.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <span>
                  <strong>Proctoring Rules:</strong> Right-click and text copy are disabled; switching tabs logs a proctoring alert on your Temporary Score Card.
                </span>
              </li>
            </ul>

            <label className="flex items-start gap-2.5 text-xs p-3 rounded-xl bg-blue-50/70 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-900 cursor-pointer">
              <input
                type="checkbox"
                checked={agreedRules}
                onChange={(e) => setAgreedRules(e.target.checked)}
                className="mt-0.5 rounded border-slate-400"
              />
              <span>
                I have read all NISM-Series-XV CBT instructions, understand the −0.25 negative marking rule, and am ready to begin the 120-minute examination.
              </span>
            </label>

            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setPreflightPaperNum(null)}
                className="px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={!agreedRules}
                onClick={() => launchCbtExam(preflightPaperNum)}
                className="px-5 py-2 rounded-xl bg-blue-700 hover:bg-blue-800 disabled:opacity-40 text-white text-xs font-bold cursor-pointer"
              >
                Begin CBT Examination →
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
