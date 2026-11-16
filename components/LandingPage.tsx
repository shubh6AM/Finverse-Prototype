'use client';

import React, { useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Calculator,
  LineChart,
  Briefcase,
  Bot,
  Award,
  CheckCircle2,
  Sun,
  Moon,
  ExternalLink,
} from 'lucide-react';
import { useFinverse } from './FinverseProvider';
import { calculateDCFModel, formatCompactINR } from '@/lib/finance-math';

export default function LandingPage() {
  const { signInWithGoogle, setGuestMode, theme, toggleTheme } = useFinverse();
  const [previewTab, setPreviewTab] = useState<'dcf' | 'accounting' | 'curriculum'>('dcf');
  const [growthRate, setGrowthRate] = useState(14);
  const [waccRate, setWaccRate] = useState(11.5);

  const dcfPreview = calculateDCFModel({
    baseRevenue: 1000,
    revenueGrowthPct: growthRate,
    ebitdaMarginPct: 22,
    daPctOfRev: 3.5,
    taxRatePct: 25,
    capexPctOfRev: 5,
    nwcPctOfRev: 4,
    waccPct: waccRate,
    terminalGrowthPct: 4,
    netDebt: 150,
    sharesOutstanding: 20,
  });

  return (
    <div className="min-h-screen bg-white text-slate-900 dark:bg-slate-950 dark:text-slate-100 flex flex-col">
      {/* Strict 3-Zone Top Bar */}
      <header className="border-b border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-950/95 sticky top-0 z-30 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between gap-8">
          <a
            href="#top"
            className="flex flex-col leading-tight whitespace-nowrap shrink-0"
          >
            <span className="text-lg font-bold tracking-tight text-slate-900 dark:text-white">
              FUCK
            </span>
            <span className="hidden sm:block text-[10px] font-medium text-slate-500 dark:text-slate-400">
              Financial Understanding through Concepts &amp; Know-how
            </span>
          </a>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600 dark:text-slate-300">
            <a
              href="#curriculum"
              className="hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Curriculum
            </a>
            <a
              href="#simulators"
              className="hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Simulators
            </a>
            <a
              href="#ai-tutor"
              className="hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              AI Tutor
            </a>
            <a
              href="#career"
              className="hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Career Paths
            </a>
          </nav>

          <div className="flex items-center gap-2.5 shrink-0">
            <a
              href="https://www.logivon.in"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs sm:text-sm font-medium rounded-lg border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              About Us
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle color theme"
              className="p-2 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-900 transition-colors"
            >
              {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={signInWithGoogle}
              className="px-4 py-2 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Sign in with Google
            </button>
          </div>
        </div>
      </header>

      {/* Hero Split */}
      <main id="top" className="flex-1">
        <section className="max-w-7xl mx-auto px-6 py-14 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
            <div className="lg:col-span-7 flex flex-col justify-center">
              <p className="text-sm font-medium text-blue-700 dark:text-blue-400 mb-3">
                FUCK — Financial Understanding through Concepts &amp; Know-how
              </p>
              <h1
                className="text-4xl sm:text-5xl font-bold tracking-tight text-slate-900 dark:text-white leading-[1.12] max-w-2xl"
                style={{ textWrap: 'balance' }}
              >
                Don&apos;t Just Learn Finance. Experience It.
              </h1>
              <p className="mt-5 text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl">
                An all-in-one finance education ecosystem uniting structured academic pathways from Class 11 to CFO level with interactive accounting ledgers, DCF financial modelling, paper trading, M&amp;A simulations, and a trilingual AI Finance Tutor.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={signInWithGoogle}
                  className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Start Learning Free
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setGuestMode(true)}
                  className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-slate-800 dark:text-slate-100 bg-slate-100 dark:bg-slate-900 hover:bg-slate-200 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Open Interactive Workspace
                </button>
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-slate-500 dark:text-slate-400">
                <span>English · Hinglish · Hindi</span>
                <span aria-hidden="true">/</span>
                <span>Learn → Understand → Practice → Apply → Analyze → Master</span>
              </div>
            </div>

            {/* Live Interactive Terminal Preview */}
            <div className="lg:col-span-5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-2 pb-4 border-b border-slate-200 dark:border-slate-800">
                  <span className="text-sm font-semibold text-slate-900 dark:text-white">
                    Interactive Lab Preview
                  </span>
                  <div className="flex items-center gap-1 p-1 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg">
                    {(['dcf', 'accounting', 'curriculum'] as const).map((tab) => (
                      <button
                        key={tab}
                        type="button"
                        onClick={() => setPreviewTab(tab)}
                        className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          previewTab === tab
                            ? 'bg-blue-700 text-white'
                            : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                        }`}
                      >
                        {tab === 'dcf' ? 'DCF Model' : tab === 'accounting' ? 'Journal Lab' : 'Pathways'}
                      </button>
                    ))}
                  </div>
                </div>

                {previewTab === 'dcf' && (
                  <div className="mt-5 space-y-4">
                    <p className="text-xs text-slate-600 dark:text-slate-400">
                      Adjust live modelling assumptions on a ₹1,000 Cr base-revenue company to observe intrinsic Equity Value sensitivity.
                    </p>
                    <div>
                      <div className="flex justify-between text-xs font-medium mb-1">
                        <span>Revenue Growth (5Y CAGR)</span>
                        <span className="font-mono-num text-blue-700 dark:text-blue-400">{growthRate}%</span>
                      </div>
                      <input
                        type="range"
                        min={4}
                        max={28}
                        step={1}
                        value={growthRate}
                        onChange={(e) => setGrowthRate(Number(e.target.value))}
                        className="w-full accent-blue-700 cursor-pointer"
                      />
                    </div>
                    <div>
                      <div className="flex justify-between text-xs font-medium mb-1">
                        <span>Discount Rate (WACC)</span>
                        <span className="font-mono-num text-blue-700 dark:text-blue-400">{waccRate.toFixed(1)}%</span>
                      </div>
                      <input
                        type="range"
                        min={8}
                        max={16}
                        step={0.5}
                        value={waccRate}
                        onChange={(e) => setWaccRate(Number(e.target.value))}
                        className="w-full accent-blue-700 cursor-pointer"
                      />
                    </div>
                    <div className="grid grid-cols-3 gap-3 pt-3 border-t border-slate-200 dark:border-slate-800">
                      <div>
                        <p className="text-xs text-slate-500 dark:text-slate-400">Enterprise Value</p>
                        <p className="text-base font-bold font-mono-num text-slate-900 dark:text-white mt-0.5">
                          {formatCompactINR(dcfPreview.enterpriseValue * 1e7)}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-slate-500 dark:text-slate-400">Equity Value</p>
                        <p className="text-base font-bold font-mono-num text-emerald-700 dark:text-emerald-400 mt-0.5">
                          {formatCompactINR(dcfPreview.equityValue * 1e7)}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-slate-500 dark:text-slate-400">Implied Price</p>
                        <p className="text-base font-bold font-mono-num text-blue-700 dark:text-blue-400 mt-0.5">
                          ₹{(dcfPreview.impliedSharePrice * 10).toFixed(0)}
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {previewTab === 'accounting' && (
                  <div className="mt-5 space-y-3 text-xs">
                    <p className="text-slate-600 dark:text-slate-400">
                      Sample Indian Business Exercise: Machinery purchased for ₹5,00,000 (₹1,00,000 paid via Bank, ₹4,00,000 payable).
                    </p>
                    <div className="bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg overflow-hidden">
                      <table className="w-full text-left">
                        <thead className="bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-300">
                          <tr>
                            <th className="px-3 py-2 font-medium">Account</th>
                            <th className="px-3 py-2 font-medium text-right">Debit (₹)</th>
                            <th className="px-3 py-2 font-medium text-right">Credit (₹)</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200 dark:divide-slate-800 font-mono-num">
                          <tr>
                            <td className="px-3 py-2 font-sans">Machinery A/c (Asset)</td>
                            <td className="px-3 py-2 text-right text-emerald-700 dark:text-emerald-400">5,00,000</td>
                            <td className="px-3 py-2 text-right">—</td>
                          </tr>
                          <tr>
                            <td className="px-3 py-2 font-sans">To Bank A/c (Asset)</td>
                            <td className="px-3 py-2 text-right">—</td>
                            <td className="px-3 py-2 text-right text-red-700 dark:text-red-400">1,00,000</td>
                          </tr>
                          <tr>
                            <td className="px-3 py-2 font-sans">To Creditors A/c (Liability)</td>
                            <td className="px-3 py-2 text-right">—</td>
                            <td className="px-3 py-2 text-right text-red-700 dark:text-red-400">4,00,000</td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                    <p className="text-emerald-700 dark:text-emerald-400 font-medium flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Equation Balanced: ΔAssets (+₹4,00,000) = ΔLiabilities (+₹4,00,000)
                    </p>
                  </div>
                )}

                {previewTab === 'curriculum' && (
                  <div className="mt-5 space-y-2.5 text-xs">
                    <div className="p-3 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg">
                      <p className="font-semibold text-slate-900 dark:text-white">School &amp; Undergraduate</p>
                      <p className="text-slate-600 dark:text-slate-400 mt-0.5">Class 11, Class 12, B.Com, BBA Finance, B.A./B.Sc. Economics</p>
                    </div>
                    <div className="p-3 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg">
                      <p className="font-semibold text-slate-900 dark:text-white">Professional Practice</p>
                      <p className="text-slate-600 dark:text-slate-400 mt-0.5">CA, CMA, CS, CFA, FRM, ACCA, CPA, CFP, NISM, NCFM, CMT</p>
                    </div>
                    <div className="p-3 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg">
                      <p className="font-semibold text-slate-900 dark:text-white">MBA &amp; 16 Career Tracks</p>
                      <p className="text-slate-600 dark:text-slate-400 mt-0.5">Investment Banking, Equity Research, FP&amp;A, Private Equity &amp; CFO</p>
                    </div>
                  </div>
                )}
              </div>

              <div className="mt-6 pt-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                <span>Illustrative educational calculation</span>
                <button
                  type="button"
                  onClick={() => setGuestMode(true)}
                  className="text-blue-700 dark:text-blue-400 font-medium hover:underline cursor-pointer"
                >
                  Launch full workspace →
                </button>
              </div>
            </div>
          </div>

          {/* 4-Column Key Platform Strip */}
          <div className="mt-12 pt-8 border-t border-slate-200 dark:border-slate-800 grid grid-cols-2 lg:grid-cols-4 gap-6">
            <div>
              <p className="text-2xl font-bold font-mono-num text-slate-900 dark:text-white">20-Part</p>
              <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">Universal lesson architecture with trilingual switching</p>
            </div>
            <div>
              <p className="text-2xl font-bold font-mono-num text-slate-900 dark:text-white">7 Labs</p>
              <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">Accounting, DCF Modelling, IB M&amp;A, Company &amp; Personal Finance</p>
            </div>
            <div>
              <p className="text-2xl font-bold font-mono-num text-slate-900 dark:text-white">₹60L+</p>
              <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">Virtual capital across Paper Trading &amp; CEO Business Game</p>
            </div>
            <div>
              <p className="text-2xl font-bold font-mono-num text-slate-900 dark:text-white">16 Tracks</p>
              <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">Role-based roadmaps from Financial Analyst to CFO</p>
            </div>
          </div>
        </section>

        {/* Core Pillars */}
        <section id="curriculum" className="border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 py-14">
          <div className="max-w-7xl mx-auto px-6">
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
              One Platform. Six Applied Learning Engines.
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1.5 max-w-2xl">
              Built to feel like a business school, financial research terminal, and interactive simulation game combined.
            </p>

            <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <div className="bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl p-6">
                <BookOpen className="w-5 h-5 text-blue-700 dark:text-blue-400 mb-3" />
                <h3 className="text-base font-semibold text-slate-900 dark:text-white">Structured Academic Curriculum</h3>
                <p className="text-sm text-slate-600 dark:text-slate-400 mt-2 leading-relaxed">
                  Progress from Class 11–12 Commerce and B.Com/BBA through CA, CFA, FRM, and MBA Finance with English, Hinglish, and Hindi explanations.
                </p>
              </div>
              <div id="simulators" className="bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl p-6">
                <Calculator className="w-5 h-5 text-blue-700 dark:text-blue-400 mb-3" />
                <h3 className="text-base font-semibold text-slate-900 dark:text-white">Accounting &amp; Modelling Labs</h3>
                <p className="text-sm text-slate-600 dark:text-slate-400 mt-2 leading-relaxed">
                  Record double-entry journals with auto-generated Trial Balances, and edit live 5-year DCF, NPV/IRR, and M&amp;A accretion spreadsheets.
                </p>
              </div>
              <div className="bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl p-6">
                <LineChart className="w-5 h-5 text-blue-700 dark:text-blue-400 mb-3" />
                <h3 className="text-base font-semibold text-slate-900 dark:text-white">Stock Market &amp; CEO Game</h3>
                <p className="text-sm text-slate-600 dark:text-slate-400 mt-2 leading-relaxed">
                  Practice equity, ETF, mutual fund, and bond investing with ₹10,00,000 virtual capital, or run a ₹50,00,000 virtual company across quarters.
                </p>
              </div>
              <div id="ai-tutor" className="bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl p-6">
                <Bot className="w-5 h-5 text-blue-700 dark:text-blue-400 mb-3" />
                <h3 className="text-base font-semibold text-slate-900 dark:text-white">Adaptive AI Finance Tutor</h3>
                <p className="text-sm text-slate-600 dark:text-slate-400 mt-2 leading-relaxed">
                  Explanations automatically tailored to your education level in English, Hinglish, or Hindi — plus step-by-step numerical walkthroughs.
                </p>
              </div>
              <div className="bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl p-6">
                <Award className="w-5 h-5 text-blue-700 dark:text-blue-400 mb-3" />
                <h3 className="text-base font-semibold text-slate-900 dark:text-white">Timed Exam Engine &amp; Arena</h3>
                <p className="text-sm text-slate-600 dark:text-slate-400 mt-2 leading-relaxed">
                  Multi-format quizzes with countdown timers, negative marking, weak-topic diagnostics, XP streaks, and verifiable certificates.
                </p>
              </div>
              <div id="career" className="bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl p-6">
                <Briefcase className="w-5 h-5 text-blue-700 dark:text-blue-400 mb-3" />
                <h3 className="text-base font-semibold text-slate-900 dark:text-white">Career Development Centre</h3>
                <p className="text-sm text-slate-600 dark:text-slate-400 mt-2 leading-relaxed">
                  Roadmaps, portfolio projects, technical interview banks, and skill competency reports across 12+ finance roles.
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-200 dark:border-slate-800 py-8 px-6">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-400">
          <p>FUCK — Financial Understanding through Concepts &amp; Know-how. Educational use only; not investment, tax, or official exam-body advice.</p>
          <div className="flex items-center gap-4 shrink-0">
            <a
              href="https://www.logivon.in"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-slate-700 dark:text-slate-200 font-medium hover:text-blue-700 dark:hover:text-blue-400"
            >
              About Us <ExternalLink className="w-3 h-3" />
            </a>
            <button
              type="button"
              onClick={() => setGuestMode(true)}
              className="text-blue-700 dark:text-blue-400 font-medium hover:underline cursor-pointer"
            >
              Enter Workspace Preview
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
