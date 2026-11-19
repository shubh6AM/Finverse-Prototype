'use client';

import React, { useMemo, useState } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Cell,
} from 'recharts';
import {
  BookOpen,
  ClipboardCheck,
  FileText,
  FlaskConical,
  Award,
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  ExternalLink,
  Search,
  Sigma,
  Sparkles,
  ArrowRight,
  Clock,
  ShieldCheck,
  Layers,
} from 'lucide-react';
import {
  NISM15_EXAM_BLUEPRINT,
  NISM15_CHAPTERS,
  NISM15_ANNEXURES,
  NISM15_FORMULAS,
  NISM15_OFFICIAL_PDFS,
} from '@/lib/nism15-curriculum-data';
import {
  NISM15_TOTAL_QUESTION_COUNT,
  NISM15_CASE_STUDIES,
  getChapterQuestionCounts,
} from '@/lib/nism15-question-bank';
import { NavSectionId, NismFormulaItem, NismResourcePdf } from '@/lib/types';

interface NismHubAndLearnViewProps {
  mode: 'nism-15-hub' | 'nism-15-learn';
  initialChapter?: number | null;
  onNavigate: (section: NavSectionId) => void;
  onOpenChapterPractice: (chapterNum: number) => void;
  onAskTutor: (prompt: string, topic: string) => void;
}

const STORAGE_KEY = 'finverse_nism15_completed_chapters_v1';

export default function NismHubAndLearnView({
  mode,
  initialChapter,
  onNavigate,
  onOpenChapterPractice,
  onAskTutor,
}: NismHubAndLearnViewProps) {
  const [selectedChapterNum, setSelectedChapterNum] = useState<number>(initialChapter || 1);
  const [showAnnexures, setShowAnnexures] = useState(false);
  const [expandedSubTopics, setExpandedSubTopics] = useState<Record<string, boolean>>({});
  const [completedChapters, setCompletedChapters] = useState<number[]>(() => {
    if (typeof window === 'undefined') return [];
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // Ignore storage failures
    }
    return [];
  });

  // Hub filters
  const [formulaCategory, setFormulaCategory] = useState<string>('All');
  const [formulaQuery, setFormulaQuery] = useState('');
  const [pdfCategory, setPdfCategory] = useState<string>('All');

  const chapterQCounts = useMemo(() => getChapterQuestionCounts(), []);

  const toggleChapterDone = (chNum: number) => {
    setCompletedChapters((prev) => {
      const next = prev.includes(chNum) ? prev.filter((c) => c !== chNum) : [...prev, chNum];
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage failure
      }
      return next;
    });
  };

  const toggleSubTopic = (code: string) => {
    setExpandedSubTopics((prev) => ({ ...prev, [code]: prev[code] === false ? true : false }));
  };

  const weightageChartData = useMemo(
    () =>
      NISM15_CHAPTERS.map((ch) => ({
        label: `Ch ${ch.chapterNumber}`,
        fullTitle: ch.shortTitle,
        marks: ch.weightageMarks,
        questions: chapterQCounts[ch.chapterNumber] || 0,
      })),
    [chapterQCounts]
  );

  const formulaCategories: ('All' | NismFormulaItem['category'])[] = [
    'All',
    'Valuation',
    'Financial Ratios',
    'Debt & Fixed Income',
    'Risk & Return',
    'Commodities & Corporate Actions',
    'Liquidity & Technical',
  ];

  const filteredFormulas = useMemo(() => {
    const q = formulaQuery.trim().toLowerCase();
    return NISM15_FORMULAS.filter((f) => {
      const catOk = formulaCategory === 'All' || f.category === formulaCategory;
      const textOk =
        !q ||
        f.name.toLowerCase().includes(q) ||
        f.expression.toLowerCase().includes(q) ||
        f.meaning.toLowerCase().includes(q);
      return catOk && textOk;
    });
  }, [formulaCategory, formulaQuery]);

  const pdfCategories: ('All' | NismResourcePdf['category'])[] = [
    'All',
    'Formula & Exam Docs',
    'Revision Mocks',
  ];

  const filteredPdfs = useMemo(() => {
    return NISM15_OFFICIAL_PDFS.filter(
      (p) => pdfCategory === 'All' || p.category === pdfCategory
    );
  }, [pdfCategory]);

  // =========================================================================
  // MODE 1: NISM SERIES XV HUB
  // =========================================================================
  if (mode === 'nism-15-hub') {
    const completedMarks = NISM15_CHAPTERS.filter((c) =>
      completedChapters.includes(c.chapterNumber)
    ).reduce((acc, c) => acc + c.weightageMarks, 0);

    return (
      <div className="space-y-6">
        {/* Hero Banner */}
        <div className="glass-surface rounded-2xl p-6 sm:p-8 border border-blue-200/70 dark:border-blue-900/60">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
            <div className="space-y-2 max-w-3xl">
              <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-blue-700 dark:text-blue-400">
                <Award className="w-4 h-4" />
                <span>NISM CERTIFICATION ACADEMY · {NISM15_EXAM_BLUEPRINT.code}</span>
                <span className="text-slate-400">|</span>
                <span className="text-slate-600 dark:text-slate-300">
                  Workbook: {NISM15_EXAM_BLUEPRINT.workbookVersion}
                </span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white tracking-tight">
                {NISM15_EXAM_BLUEPRINT.title}
              </h1>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                Complete end-to-end preparation suite mapped chapter-by-chapter to the official November 2025 NISM workbook:
                all 15 chapters + Annexures 1–3, {NISM15_TOTAL_QUESTION_COUNT}+ verified Beginner-to-Advanced questions,
                {NISM15_CASE_STUDIES.length} exam case studies, 5 full-length 100-mark CBT simulations with built-in Excel/Calc &amp; BA-II tools, and an interactive Research Analyst Lab.
              </p>
            </div>

            <div className="flex flex-wrap gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => onNavigate('nism-15-exam')}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-xs font-semibold shadow-sm cursor-pointer transition-colors"
              >
                <ShieldCheck className="w-4 h-4" />
                Launch Real CBT Mock Exam
              </button>
              <button
                type="button"
                onClick={() => onNavigate('nism-15-learn')}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 dark:bg-slate-800 hover:bg-slate-800 dark:hover:bg-slate-700 text-white text-xs font-semibold cursor-pointer transition-colors"
              >
                <BookOpen className="w-4 h-4" />
                Start Chapter Learning
              </button>
            </div>
          </div>

          {/* Official Blueprint KPI Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 mt-6 pt-5 border-t border-slate-200 dark:border-slate-800">
            <div className="p-3 rounded-xl bg-slate-50/90 dark:bg-slate-900/80 border border-slate-200/80 dark:border-slate-800">
              <p className="text-[11px] text-slate-500">Exam Format</p>
              <p className="text-sm font-bold font-mono-num text-slate-900 dark:text-white mt-0.5">
                80 MCQ + 5 Cases
              </p>
              <p className="text-[11px] text-slate-500">100 Qs · 100 Marks</p>
            </div>
            <div className="p-3 rounded-xl bg-slate-50/90 dark:bg-slate-900/80 border border-slate-200/80 dark:border-slate-800">
              <p className="text-[11px] text-slate-500">Duration &amp; Pass</p>
              <p className="text-sm font-bold font-mono-num text-slate-900 dark:text-white mt-0.5">
                120 Min · 60%
              </p>
              <p className="text-[11px] text-slate-500">−0.25 Negative Mark</p>
            </div>
            <div className="p-3 rounded-xl bg-slate-50/90 dark:bg-slate-900/80 border border-slate-200/80 dark:border-slate-800">
              <p className="text-[11px] text-slate-500">Verified Q-Bank</p>
              <p className="text-sm font-bold font-mono-num text-blue-700 dark:text-blue-400 mt-0.5">
                {NISM15_TOTAL_QUESTION_COUNT} Questions
              </p>
              <p className="text-[11px] text-slate-500">{NISM15_CASE_STUDIES.length} Case Studies</p>
            </div>
            <div className="p-3 rounded-xl bg-slate-50/90 dark:bg-slate-900/80 border border-slate-200/80 dark:border-slate-800">
              <p className="text-[11px] text-slate-500">CBT Full Mocks</p>
              <p className="text-sm font-bold font-mono-num text-slate-900 dark:text-white mt-0.5">
                5 Full Papers
              </p>
              <p className="text-[11px] text-slate-500">Spreadsheet + Calc</p>
            </div>
            <div className="p-3 rounded-xl bg-slate-50/90 dark:bg-slate-900/80 border border-slate-200/80 dark:border-slate-800">
              <p className="text-[11px] text-slate-500">Master Formulas</p>
              <p className="text-sm font-bold font-mono-num text-slate-900 dark:text-white mt-0.5">
                {NISM15_FORMULAS.length} Formulas
              </p>
              <p className="text-[11px] text-slate-500">Worked Examples</p>
            </div>
            <div className="p-3 rounded-xl bg-slate-50/90 dark:bg-slate-900/80 border border-slate-200/80 dark:border-slate-800">
              <p className="text-[11px] text-slate-500">Syllabus Progress</p>
              <p className="text-sm font-bold font-mono-num text-emerald-700 dark:text-emerald-400 mt-0.5">
                {completedChapters.length}/15 Ch ({completedMarks}m)
              </p>
              <p className="text-[11px] text-slate-500">Weightage Covered</p>
            </div>
          </div>
        </div>

        {/* 4 Workspace Launch Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            {
              section: 'nism-15-learn' as NavSectionId,
              icon: BookOpen,
              title: '15 Chapters + Annexures',
              desc: 'Deep workbook notes, exam traps, comparison tables, SEBI updates & chapter PDFs.',
              cta: 'Open Topic Learning',
            },
            {
              section: 'nism-15-practice' as NavSectionId,
              icon: ClipboardCheck,
              title: `${NISM15_TOTAL_QUESTION_COUNT}+ Q-Bank & Quizzes`,
              desc: 'Chapter-wise practice papers (Ch 1–15), focused timed quizzes, and custom test builder.',
              cta: 'Practice Questions',
            },
            {
              section: 'nism-15-exam' as NavSectionId,
              icon: ShieldCheck,
              title: 'Real NISM CBT Simulator',
              desc: '5 full 100-mark papers (120 min, −0.25 neg, Excel scratchpad, 5-color palette, Score Card).',
              cta: 'Take Full Mock Test',
            },
            {
              section: 'nism-15-lab' as NavSectionId,
              icon: FlaskConical,
              title: 'NISM XV Analyst Lab',
              desc: '40-Formula Workbench, EMA/RSI/ADX Chart Lab, SEBI Report Auditor & Corporate Actions Sim.',
              cta: 'Launch Analyst Lab',
            },
          ].map((card) => {
            const Icon = card.icon;
            return (
              <button
                key={card.section}
                type="button"
                onClick={() => onNavigate(card.section)}
                className="glass-surface glass-card-3d rounded-2xl p-5 text-left flex flex-col justify-between gap-4 cursor-pointer"
              >
                <div className="space-y-2">
                  <div className="w-9 h-9 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-400 flex items-center justify-center">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h2 className="text-sm font-bold text-slate-900 dark:text-white">{card.title}</h2>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    {card.desc}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 dark:text-blue-400">
                  {card.cta} <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </button>
            );
          })}
        </div>

        {/* Official Blueprint Weightage Chart + High-Yield Strategy */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 glass-surface rounded-2xl p-6 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-bold text-slate-900 dark:text-white">
                  Official NISM Series-XV Chapter Weightage (Total = 100 Marks)
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Top 4 high-impact chapters (Ch 15 Tech 15m, Ch 8 Fin Analysis 12m, Ch 10 Valuation 12m, Ch 14 Legal 10m) = 49% of the paper
                </p>
              </div>
              <span className="text-xs font-mono-num font-semibold text-blue-700 dark:text-blue-400">
                High-Weightage ≥ 10 Marks Highlighted
              </span>
            </div>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={weightageChartData} margin={{ top: 10, right: 12, left: -18, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                  <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#64748b' }} />
                  <YAxis tick={{ fontSize: 11, fill: '#64748b' }} unit="m" />
                  <Tooltip
                    formatter={(val: unknown, _name: unknown, item: { payload?: { fullTitle?: string; questions?: number } }) => [
                      `${Number(val)} Marks (${item?.payload?.questions ?? 0} Qs in bank)`,
                      item?.payload?.fullTitle || 'Chapter',
                    ]}
                    contentStyle={{ borderRadius: '10px', fontSize: '12px' }}
                  />
                  <Bar dataKey="marks" radius={[5, 5, 0, 0]}>
                    {weightageChartData.map((entry, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={entry.marks >= 10 ? '#1d4ed8' : entry.marks >= 6 ? '#0ea5e9' : '#64748b'}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="lg:col-span-4 glass-surface rounded-2xl p-6 space-y-4">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Chapter-Wise Quick Jump
            </h2>
            <div className="space-y-1.5 max-h-64 overflow-y-auto pr-1">
              {NISM15_CHAPTERS.map((ch) => {
                const done = completedChapters.includes(ch.chapterNumber);
                return (
                  <div
                    key={ch.chapterNumber}
                    className="flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg bg-slate-50/80 dark:bg-slate-900/70 border border-slate-200/70 dark:border-slate-800 text-xs"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedChapterNum(ch.chapterNumber);
                        onNavigate('nism-15-learn');
                      }}
                      className="text-left min-w-0 flex-1 hover:text-blue-700 dark:hover:text-blue-400 cursor-pointer"
                    >
                      <span className="font-mono-num font-bold mr-1.5">Ch {ch.chapterNumber}.</span>
                      <span className="font-medium truncate">{ch.shortTitle}</span>
                    </button>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="font-mono-num text-[11px] font-semibold text-blue-700 dark:text-blue-400">
                        {ch.weightageMarks}m
                      </span>
                      <span className="font-mono-num text-[11px] text-slate-500">
                        {chapterQCounts[ch.chapterNumber] || 0}Q
                      </span>
                      {done && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Interactive 40-Formula Master Reference */}
        <div className="glass-surface rounded-2xl p-6 space-y-4">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Sigma className="w-4 h-4 text-blue-700 dark:text-blue-400" />
                NISM Series-XV Official 40-Formula Master Sheet
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Searchable formula sheet with worked examples from Valuation, Ratios, Debt, Risk-Return, Commodities &amp; Technicals
              </p>
            </div>
            <div className="relative w-full md:w-72">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                value={formulaQuery}
                onChange={(e) => setFormulaQuery(e.target.value)}
                placeholder="Filter formula (WACC, TERP, YTM...)"
                className="w-full pl-8 pr-3 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 focus:outline-none focus:border-blue-600"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {formulaCategories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setFormulaCategory(cat)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer transition-colors ${
                  formulaCategory === cat
                    ? 'bg-blue-700 text-white'
                    : 'bg-slate-100 dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 max-h-[420px] overflow-y-auto pr-1">
            {filteredFormulas.map((f) => (
              <div
                key={f.id}
                className="p-3.5 rounded-xl bg-white/80 dark:bg-slate-950/80 border border-slate-200 dark:border-slate-800 space-y-1.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-slate-900 dark:text-white">{f.name}</span>
                  <span className="text-[10px] font-mono-num font-semibold text-blue-700 dark:text-blue-400 shrink-0">
                    Ch {f.chapterNumber}
                  </span>
                </div>
                <p className="text-xs font-mono-num bg-slate-100 dark:bg-slate-900 px-2.5 py-1.5 rounded-lg text-slate-900 dark:text-blue-200">
                  {f.expression}
                </p>
                <p className="text-[11px] text-slate-600 dark:text-slate-400">{f.meaning}</p>
                <p className="text-[11px] text-emerald-700 dark:text-emerald-400 font-medium">
                  Ex: {f.workedExample}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Official Attached PDF Resource Vault (All 24 Files) */}
        <div className="glass-surface rounded-2xl p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <FileText className="w-4 h-4 text-blue-700 dark:text-blue-400" />
                Official NISM Series-XV Study Vault ({NISM15_OFFICIAL_PDFS.length} Downloadable PDFs)
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Direct access to the 40-Formula Master Sheet, Sample Admit &amp; Score Cards, and Revision Mocks 1–6 (all 15 workbook chapters are built interactively inside Topic Learning)
              </p>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {pdfCategories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setPdfCategory(cat)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-medium cursor-pointer transition-colors ${
                    pdfCategory === cat
                      ? 'bg-slate-900 dark:bg-blue-700 text-white'
                      : 'bg-slate-100 dark:bg-slate-900 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {filteredPdfs.map((pdf) => (
              <a
                key={pdf.id}
                href={pdf.href}
                target="_blank"
                rel="noopener noreferrer"
                className="p-3.5 rounded-xl bg-white/80 dark:bg-slate-950/80 border border-slate-200 dark:border-slate-800 hover:border-blue-500 transition-colors flex flex-col justify-between gap-2"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-blue-700 dark:text-blue-400">
                      {pdf.category}
                    </span>
                    <ExternalLink className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  </div>
                  <p className="text-xs font-bold text-slate-900 dark:text-white mt-1">
                    {pdf.title}
                  </p>
                  <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-1">
                    {pdf.description}
                  </p>
                </div>
                <span className="text-[11px] font-semibold text-blue-700 dark:text-blue-400">
                  Open PDF Document →
                </span>
              </a>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // MODE 2: TOPIC-WISE LEARNING (ALL 15 CHAPTERS + ANNEXURES 1-3)
  // =========================================================================
  const activeChapter =
    NISM15_CHAPTERS.find((c) => c.chapterNumber === selectedChapterNum) || NISM15_CHAPTERS[0];
  const isChapterDone = completedChapters.includes(activeChapter.chapterNumber);
  const chapterFormulas = NISM15_FORMULAS.filter(
    (f) => f.chapterNumber === activeChapter.chapterNumber
  );

  return (
    <div className="space-y-5">
      {/* Top Bar */}
      <div className="glass-surface rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-blue-700 dark:text-blue-400">
            NISM Series-XV Topic-Wise Workbook Mastery
          </p>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white mt-0.5">
            {showAnnexures
              ? 'Official Workbook Annexures 1–3 (SCORES 2.0, Investor Charter & Scandals)'
              : `Chapter ${activeChapter.chapterNumber}: ${activeChapter.title}`}
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onNavigate('nism-15-hub')}
            className="px-3 py-2 text-xs font-semibold rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            ← NISM XV Hub
          </button>
          <button
            type="button"
            onClick={() => onOpenChapterPractice(activeChapter.chapterNumber)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-xl bg-blue-700 hover:bg-blue-800 text-white cursor-pointer"
          >
            <ClipboardCheck className="w-3.5 h-3.5" />
            Practice Ch {activeChapter.chapterNumber} ({chapterQCounts[activeChapter.chapterNumber] || 0} Qs)
          </button>
        </div>
      </div>

      {/* Main Split: Chapter Rail + Content Reader */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Rail */}
        <aside className="lg:col-span-4 xl:col-span-3 glass-surface rounded-2xl p-4 space-y-2 lg:sticky lg:top-20">
          <div className="flex items-center justify-between px-1 pb-2 border-b border-slate-200 dark:border-slate-800">
            <span className="text-xs font-bold text-slate-900 dark:text-white">
              15 Official Chapters
            </span>
            <span className="text-[11px] font-mono-num text-emerald-700 dark:text-emerald-400 font-semibold">
              {completedChapters.length}/15 Done
            </span>
          </div>

          <div className="space-y-1 max-h-[68vh] overflow-y-auto pr-1">
            {NISM15_CHAPTERS.map((ch) => {
              const active = !showAnnexures && ch.chapterNumber === activeChapter.chapterNumber;
              const done = completedChapters.includes(ch.chapterNumber);
              return (
                <button
                  key={ch.chapterNumber}
                  type="button"
                  onClick={() => {
                    setSelectedChapterNum(ch.chapterNumber);
                    setShowAnnexures(false);
                  }}
                  className={`w-full text-left px-3 py-2.5 rounded-xl text-xs transition-colors cursor-pointer flex items-center justify-between gap-2 ${
                    active
                      ? 'bg-blue-700 text-white'
                      : 'hover:bg-slate-100 dark:hover:bg-slate-900 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  <div className="min-w-0">
                    <p className="font-semibold truncate">
                      <span className="font-mono-num mr-1">Ch {ch.chapterNumber}:</span>
                      {ch.shortTitle}
                    </p>
                    <p
                      className={`text-[10px] mt-0.5 font-mono-num ${
                        active ? 'text-blue-100' : 'text-slate-500'
                      }`}
                    >
                      Weight: {ch.weightageMarks}m · {ch.difficultyTier} · {chapterQCounts[ch.chapterNumber] || 0} Qs
                    </p>
                  </div>
                  {done && (
                    <CheckCircle2
                      className={`w-4 h-4 shrink-0 ${active ? 'text-white' : 'text-emerald-600'}`}
                    />
                  )}
                </button>
              );
            })}

            <button
              type="button"
              onClick={() => setShowAnnexures(true)}
              className={`w-full text-left px-3 py-2.5 rounded-xl text-xs transition-colors cursor-pointer flex items-center justify-between gap-2 mt-2 border-t border-slate-200 dark:border-slate-800 pt-3 ${
                showAnnexures
                  ? 'bg-blue-700 text-white'
                  : 'hover:bg-slate-100 dark:hover:bg-slate-900 text-slate-700 dark:text-slate-300'
              }`}
            >
              <div>
                <p className="font-semibold">Annexures 1–3</p>
                <p className={`text-[10px] mt-0.5 ${showAnnexures ? 'text-blue-100' : 'text-slate-500'}`}>
                  SCORES 2.0, Complaints &amp; Scandals
                </p>
              </div>
              <Layers className="w-4 h-4 shrink-0" />
            </button>
          </div>
        </aside>

        {/* Right Detailed Reader */}
        <div className="lg:col-span-8 xl:col-span-9 space-y-5">
          {showAnnexures ? (
            <div className="space-y-4">
              {NISM15_ANNEXURES.map((ann) => (
                <div key={ann.id} className="glass-surface rounded-2xl p-6 space-y-3">
                  <h2 className="text-base font-bold text-slate-900 dark:text-white">{ann.title}</h2>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    {ann.summary}
                  </p>
                  <ul className="space-y-2 pt-1">
                    {ann.highlights.map((pt, i) => (
                      <li
                        key={i}
                        className="text-xs text-slate-700 dark:text-slate-300 flex items-start gap-2 bg-slate-50 dark:bg-slate-900/70 p-3 rounded-xl border border-slate-200/80 dark:border-slate-800"
                      >
                        <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          ) : (
            <>
              {/* Chapter Overview Card */}
              <div className="glass-surface rounded-2xl p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-3 text-xs">
                    <span className="font-mono-num font-bold text-blue-700 dark:text-blue-400">
                      Exam Weightage: {activeChapter.weightageMarks} Marks ({activeChapter.weightageMarks}%)
                    </span>
                    <span className="text-slate-300 dark:text-slate-700">|</span>
                    <span className="inline-flex items-center gap-1 text-slate-600 dark:text-slate-300">
                      <Clock className="w-3.5 h-3.5" /> ~{activeChapter.estimatedMinutes} mins
                    </span>
                    <span className="text-slate-300 dark:text-slate-700">|</span>
                    <span className="font-medium text-slate-600 dark:text-slate-300">
                      Level: {activeChapter.difficultyTier}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => toggleChapterDone(activeChapter.chapterNumber)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer transition-colors ${
                        isChapterDone
                          ? 'bg-emerald-700 text-white'
                          : 'border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                      }`}
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      {isChapterDone ? 'Completed' : 'Mark Chapter Done'}
                    </button>

                    {activeChapter.pdfNoteUrl && (
                      <a
                        href={activeChapter.pdfNoteUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border border-blue-200 dark:border-blue-800 text-blue-700 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/50"
                      >
                        <FileText className="w-3.5 h-3.5" />
                        40-Formula Sheet PDF
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                  </div>
                </div>

                <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                  {activeChapter.overview}
                </p>

                <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800">
                  <p className="text-xs font-bold text-slate-900 dark:text-white mb-2">
                    Official NISM Learning Objectives
                  </p>
                  <ul className="grid grid-cols-1 md:grid-cols-2 gap-1.5">
                    {activeChapter.learningObjectives.map((obj, idx) => (
                      <li
                        key={idx}
                        className="text-xs text-slate-700 dark:text-slate-300 flex items-start gap-2"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                        <span>{obj}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Sub-Topics Accordion */}
              <div className="space-y-3">
                {activeChapter.subTopics.map((sub) => {
                  const isOpen = expandedSubTopics[sub.code] !== false;
                  return (
                    <div
                      key={sub.code}
                      className="glass-surface rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800"
                    >
                      <button
                        type="button"
                        onClick={() => toggleSubTopic(sub.code)}
                        className="w-full px-5 py-4 flex items-center justify-between gap-3 text-left hover:bg-slate-50/70 dark:hover:bg-slate-900/60 cursor-pointer"
                      >
                        <div>
                          <span className="text-xs font-mono-num font-bold text-blue-700 dark:text-blue-400 mr-2">
                            {sub.code}
                          </span>
                          <span className="text-sm font-bold text-slate-900 dark:text-white">
                            {sub.title}
                          </span>
                        </div>
                        {isOpen ? (
                          <ChevronDown className="w-4 h-4 text-slate-500 shrink-0" />
                        ) : (
                          <ChevronRight className="w-4 h-4 text-slate-500 shrink-0" />
                        )}
                      </button>

                      {isOpen && (
                        <div className="px-5 pb-5 pt-1 space-y-3 border-t border-slate-100 dark:border-slate-800/80">
                          <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                            {sub.summary}
                          </p>
                          <ul className="space-y-1.5">
                            {sub.keyPoints.map((kp, i) => (
                              <li
                                key={i}
                                className="text-xs text-slate-800 dark:text-slate-200 flex items-start gap-2"
                              >
                                <span className="w-1.5 h-1.5 rounded-full bg-blue-600 shrink-0 mt-1.5" />
                                <span>{kp}</span>
                              </li>
                            ))}
                          </ul>
                          {sub.examNote && (
                            <div className="p-3 rounded-xl bg-amber-50/90 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/60 text-xs text-amber-900 dark:text-amber-200 flex items-start gap-2">
                              <Sparkles className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                              <span>
                                <strong>Exam Focus:</strong> {sub.examNote}
                              </span>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Comparison Table (if chapter has one) */}
              {activeChapter.comparisonTable && (
                <div className="glass-surface rounded-2xl p-6 space-y-3">
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                    {activeChapter.comparisonTable.caption}
                  </h3>
                  <div className="overflow-x-auto">
                    <table className="w-full text-xs border-collapse">
                      <thead>
                        <tr className="bg-slate-100 dark:bg-slate-900 text-slate-700 dark:text-slate-200">
                          {activeChapter.comparisonTable.headers.map((h, i) => (
                            <th
                              key={i}
                              className="text-left px-3 py-2.5 font-semibold border border-slate-200 dark:border-slate-800"
                            >
                              {h}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {activeChapter.comparisonTable.rows.map((row, rIdx) => (
                          <tr
                            key={rIdx}
                            className="odd:bg-white/60 even:bg-slate-50/60 dark:odd:bg-slate-950/50 dark:even:bg-slate-900/40"
                          >
                            {row.map((cell, cIdx) => (
                              <td
                                key={cIdx}
                                className="px-3 py-2 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300"
                              >
                                {cell}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Exam Traps + Chapter Formulas */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="glass-surface rounded-2xl p-5 border border-rose-200/80 dark:border-rose-900/60 space-y-2.5">
                  <h3 className="text-sm font-bold text-rose-800 dark:text-rose-300 flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4" />
                    Common NISM Exam Traps (Ch {activeChapter.chapterNumber})
                  </h3>
                  <ul className="space-y-2">
                    {activeChapter.examTraps.map((trap, idx) => (
                      <li
                        key={idx}
                        className="text-xs text-slate-700 dark:text-slate-300 flex items-start gap-2"
                      >
                        <span className="font-mono-num font-bold text-rose-600">{idx + 1}.</span>
                        <span>{trap}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="glass-surface rounded-2xl p-5 space-y-2.5">
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <Sigma className="w-4 h-4 text-blue-700 dark:text-blue-400" />
                    Key Formulas &amp; Benchmarks
                  </h3>
                  {chapterFormulas.length > 0 ? (
                    <div className="space-y-2">
                      {chapterFormulas.slice(0, 5).map((cf) => (
                        <div
                          key={cf.id}
                          className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 text-xs"
                        >
                          <p className="font-semibold text-slate-900 dark:text-white">{cf.name}</p>
                          <p className="font-mono-num text-[11px] text-blue-700 dark:text-blue-300 mt-0.5">
                            {cf.expression}
                          </p>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <ul className="space-y-1.5">
                      {activeChapter.keyFormulas.map((kf, i) => (
                        <li
                          key={i}
                          className="text-xs font-mono-num p-2 rounded-lg bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200"
                        >
                          {kf}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>

              {/* Bottom Navigation & AI Tutor Action Bar */}
              <div className="glass-surface rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={activeChapter.chapterNumber <= 1}
                    onClick={() => setSelectedChapterNum((n) => Math.max(1, n - 1))}
                    className="px-3.5 py-2 text-xs font-semibold rounded-xl border border-slate-200 dark:border-slate-700 disabled:opacity-40 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                  >
                    ← Previous Chapter
                  </button>
                  <button
                    type="button"
                    disabled={activeChapter.chapterNumber >= 15}
                    onClick={() => setSelectedChapterNum((n) => Math.min(15, n + 1))}
                    className="px-3.5 py-2 text-xs font-semibold rounded-xl border border-slate-200 dark:border-slate-700 disabled:opacity-40 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                  >
                    Next Chapter →
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      onAskTutor(
                        `Explain the most important exam concepts, formulas, and tricky MCQs from NISM Series XV Chapter ${activeChapter.chapterNumber}: ${activeChapter.title}.`,
                        `NISM XV Ch ${activeChapter.chapterNumber}`
                      )
                    }
                    className="px-3.5 py-2 text-xs font-semibold rounded-xl border border-blue-200 dark:border-blue-800 text-blue-700 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/40 cursor-pointer"
                  >
                    Ask AI Tutor About Ch {activeChapter.chapterNumber}
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenChapterPractice(activeChapter.chapterNumber)}
                    className="px-4 py-2 text-xs font-semibold rounded-xl bg-blue-700 hover:bg-blue-800 text-white cursor-pointer"
                  >
                    Solve Ch {activeChapter.chapterNumber} Practice Paper →
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
