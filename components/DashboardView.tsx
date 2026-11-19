'use client';

import React from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import {
  ArrowRight,
  BookOpen,
  Award,
  TrendingUp,
  Clock,
  CheckCircle2,
  Flame,
  Calculator,
  Briefcase,
  Pause,
  Play,
  Sparkles,
  Newspaper,
  Code2,
  Zap,
} from 'lucide-react';
import { useFinverse } from './FinverseProvider';
import { CURRICULUM_COURSES, LESSONS } from '@/lib/curriculum-data';
import { QUIZZES } from '@/lib/quiz-data';
import { FINANCE_HISTORY_FACTS, FALLBACK_FINANCE_NEWS } from '@/lib/quant-tech-library-data';
import { NavSectionId } from '@/lib/types';

interface DashboardViewProps {
  onNavigate: (section: NavSectionId, lessonId?: string) => void;
}

function formatHMS(totalSeconds: number): string {
  const hrs = Math.floor(totalSeconds / 3600);
  const mins = Math.floor((totalSeconds % 3600) / 60);
  const secs = totalSeconds % 60;
  return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export default function DashboardView({ onNavigate }: DashboardViewProps) {
  const {
    user,
    profile,
    progressMap,
    assessments,
    certificates,
    announcements,
    studyLogs,
    todayStudySeconds,
    timerRunning,
    toggleTimer,
    signInWithGoogle,
  } = useFinverse();

  const totalLessons = LESSONS.length;
  const completedLessons = Object.values(progressMap).filter((p) => p.status === 'completed').length;
  const inProgressLessons = Object.values(progressMap).filter((p) => p.status === 'in_progress').length;
  const completionPct = totalLessons > 0 ? Math.round((completedLessons / totalLessons) * 100) : 0;

  const avgQuizPct =
    assessments.length > 0
      ? Math.round(assessments.reduce((s, a) => s + a.percentage, 0) / assessments.length)
      : 0;

  const totalCumulativeHours = (
    ((profile?.studyMinutesTotal || 0) * 60 + todayStudySeconds) /
    3600
  ).toFixed(1);
  const dailyGoal = profile?.dailyGoalMinutes || 30;
  const todayMinutes = Math.floor(todayStudySeconds / 60);
  const dailyProgressPct = Math.min(100, Math.round((todayStudySeconds / (dailyGoal * 60)) * 100));

  // Build 7-Day Study Activity Chart merging Firestore studyLogs + live todayStudySeconds
  const last7DaysData = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    const label = d.toLocaleDateString('en-IN', { weekday: 'short' });
    const stored = studyLogs.find((row) => row.dateKey === key);
    const secs = i === 6 ? Math.max(todayStudySeconds, stored?.secondsSpent || 0) : stored?.secondsSpent || 0;
    return {
      day: i === 6 ? 'Today' : label,
      minutes: Math.round(secs / 60),
    };
  });

  // Real skill proficiency from completed lessons & assessments
  const skillChartData = [
    {
      skill: 'Accounting',
      score: Math.min(
        100,
        (progressMap['lesson-accounting-equation']?.status === 'completed' ? 60 : 18) +
          (assessments.find((a) => a.quizId.includes('accounting'))?.percentage || 0) * 0.4
      ),
    },
    {
      skill: 'Ratios & FS',
      score: Math.min(
        100,
        (progressMap['lesson-accounting-ratios']?.status === 'completed' ? 60 : 15) +
          (assessments.find((a) => a.quizId.includes('ratios'))?.percentage || 0) * 0.4
      ),
    },
    {
      skill: 'Corp Finance',
      score: Math.min(
        100,
        (progressMap['lesson-tvm-npv']?.status === 'completed' ? 60 : 12) +
          (assessments.find((a) => a.quizId.includes('corporate'))?.percentage || 0) * 0.4
      ),
    },
    {
      skill: 'DCF Valuation',
      score: Math.min(
        100,
        (progressMap['lesson-dcf-valuation']?.status === 'completed' ? 60 : 12) +
          (assessments.find((a) => a.quizId.includes('valuation'))?.percentage || 0) * 0.4
      ),
    },
    {
      skill: 'M&A / IB',
      score: Math.min(
        100,
        (progressMap['lesson-ma-lbo']?.status === 'completed' ? 60 : 10) +
          (assessments.find((a) => a.quizId.includes('ib'))?.percentage || 0) * 0.4
      ),
    },
    {
      skill: 'Personal Fin',
      score: Math.min(
        100,
        (progressMap['lesson-sip-compounding']?.status === 'completed' ? 60 : 20) +
          (assessments.find((a) => a.quizId.includes('personal'))?.percentage || 0) * 0.4
      ),
    },
  ];

  const nextLesson =
    LESSONS.find((l) => progressMap[l.id]?.status !== 'completed') || LESSONS[0];

  const earnedBadges: string[] = [];
  if (completedLessons >= 1) earnedBadges.push('First Lesson Completed');
  if (assessments.some((a) => a.percentage >= 70)) earnedBadges.push('Exam Scorer (70%+)');
  if ((profile?.xp || 0) >= 250) earnedBadges.push('Accounting Apprentice');
  if (certificates.length >= 1) earnedBadges.push('Certified Learner');

  const spotlightFact = FINANCE_HISTORY_FACTS[1]; // Luca Pacioli 1494 spotlight
  const headlineTeaser = FALLBACK_FINANCE_NEWS[0];

  return (
    <div className="relative space-y-7">
      {/* Subtle Ambient Light Mesh for Glass Surfaces */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-16 h-96 bg-[radial-gradient(ellipse_at_top,_rgba(29,78,216,0.08),transparent_65%)] dark:bg-[radial-gradient(ellipse_at_top,_rgba(59,130,246,0.12),transparent_65%)] -z-10"
      />

      {/* Welcome Hero Glass Panel */}
      <div className="glass-surface rounded-2xl p-6 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-blue-700 dark:text-blue-400">
            {profile?.educationBackground || 'Guest Preview Mode'} · {profile?.levelTitle || 'Finance Explorer'}
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white mt-1">
            Welcome back{profile?.displayName ? `, ${profile.displayName}` : ''}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Active Focus: {profile?.learningObjectives?.join(' · ') || 'Practical accounting, DCF modelling, quant drills, and live market simulations'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          {!user && (
            <button
              type="button"
              onClick={signInWithGoogle}
              className="px-4 py-2.5 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-xl shadow-sm transition-colors cursor-pointer"
            >
              Sign in to Save Progress
            </button>
          )}
          <button
            type="button"
            onClick={() => onNavigate('explore-courses', nextLesson.id)}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-slate-900 dark:bg-blue-700 hover:bg-slate-800 dark:hover:bg-blue-800 rounded-xl shadow-sm transition-colors cursor-pointer"
          >
            Continue: {nextLesson.title.split(':')[0]}
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Featured NISM Series-XV Research Analyst Certification Banner */}
      <div className="glass-surface rounded-2xl p-5 border border-blue-200/80 dark:border-blue-900/60 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="space-y-1">
          <p className="text-[11px] font-bold uppercase tracking-wider text-blue-700 dark:text-blue-400">
            NEW · NISM CERTIFICATION ACADEMY (OFFICIAL NOV-2025 WORKBOOK)
          </p>
          <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
            NISM-Series-XV: Research Analyst Certification Examination Suite
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-300">
            15 Official Chapters + 40 Formulas · 730+ Beginner-to-Advanced Questions · 25 Case Studies · 5 Real 100-Mark CBT Mocks (with Excel/Calc) · Practical Analyst Lab
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('nism-15-hub')}
            className="px-3.5 py-2 text-xs font-semibold rounded-xl bg-blue-700 hover:bg-blue-800 text-white cursor-pointer"
          >
            Open NISM XV Hub
          </button>
          <button
            type="button"
            onClick={() => onNavigate('nism-15-practice')}
            className="px-3 py-2 text-xs font-semibold rounded-xl border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            730+ Q-Bank
          </button>
          <button
            type="button"
            onClick={() => onNavigate('nism-15-exam')}
            className="px-3 py-2 text-xs font-semibold rounded-xl border border-emerald-300 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 cursor-pointer"
          >
            Real CBT Mock
          </button>
          <button
            type="button"
            onClick={() => onNavigate('nism-15-lab')}
            className="px-3 py-2 text-xs font-semibold rounded-xl border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            Analyst Lab
          </button>
        </div>
      </div>

      {/* Announcements Banner */}
      {announcements.length > 0 && (
        <div className="glass-surface rounded-2xl p-4 border-blue-200/80 dark:border-blue-800/70">
          <p className="text-xs font-semibold text-blue-800 dark:text-blue-300">
            Platform Announcement: {announcements[0].title}
          </p>
          <p className="text-xs text-blue-700 dark:text-blue-400 mt-0.5">{announcements[0].body}</p>
        </div>
      )}

      {/* 3D Glassy KPI Deck */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="glass-surface glass-card-3d rounded-2xl p-4">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Course Completion</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
          </div>
          <p className="text-2xl font-bold font-mono-num text-slate-900 dark:text-white mt-2">
            {completionPct}%
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 font-mono-num">
            {completedLessons}/{totalLessons} lessons · {inProgressLessons} active
          </p>
        </div>

        <div className="glass-surface glass-card-3d rounded-2xl p-4">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Learning Streak</span>
            <Flame className="w-4 h-4 text-amber-600" />
          </div>
          <p className="text-2xl font-bold font-mono-num text-slate-900 dark:text-white mt-2">
            {profile?.streakDays || 1} day{(profile?.streakDays || 1) === 1 ? '' : 's'}
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 font-mono-num">
            {profile?.xp || 0} Total XP
          </p>
        </div>

        <div className="glass-surface glass-card-3d rounded-2xl p-4">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Cumulative Time</span>
            <Clock className="w-4 h-4 text-blue-700 dark:text-blue-400" />
          </div>
          <p className="text-2xl font-bold font-mono-num text-slate-900 dark:text-white mt-2">
            {totalCumulativeHours} hrs
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 font-mono-num">
            Today: {todayMinutes}m / {dailyGoal}m goal
          </p>
        </div>

        <div className="glass-surface glass-card-3d rounded-2xl p-4">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Exam Performance</span>
            <TrendingUp className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
          </div>
          <p className="text-2xl font-bold font-mono-num text-slate-900 dark:text-white mt-2">
            {assessments.length > 0 ? `${avgQuizPct}%` : '—'}
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 font-mono-num">
            {assessments.length} attempt{assessments.length === 1 ? '' : 's'} logged
          </p>
        </div>

        <div className="glass-surface glass-card-3d rounded-2xl p-4 col-span-2 lg:col-span-1">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Certificates</span>
            <Award className="w-4 h-4 text-blue-700 dark:text-blue-400" />
          </div>
          <p className="text-2xl font-bold font-mono-num text-slate-900 dark:text-white mt-2">
            {certificates.length}
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            {earnedBadges.length} badge{earnedBadges.length === 1 ? '' : 's'} unlocked
          </p>
        </div>
      </div>

      {/* Live Daily Study Timer & 7-Day Activity + Skill Matrix */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Live Study Focus Timer + 7-Day History */}
        <div className="lg:col-span-5 glass-surface rounded-2xl p-6 flex flex-col justify-between space-y-5">
          <div className="space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                  Daily Active Study Timer
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Tracks your real-time platform study hours every day
                </p>
              </div>
              <button
                type="button"
                onClick={toggleTimer}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-xl cursor-pointer transition-colors ${
                  timerRunning
                    ? 'bg-amber-100 text-amber-900 dark:bg-amber-950/60 dark:text-amber-300 border border-amber-300 dark:border-amber-800'
                    : 'bg-emerald-700 text-white hover:bg-emerald-800'
                }`}
              >
                {timerRunning ? (
                  <>
                    <Pause className="w-3.5 h-3.5" /> Pause
                  </>
                ) : (
                  <>
                    <Play className="w-3.5 h-3.5" /> Resume
                  </>
                )}
              </button>
            </div>

            <div className="p-4 rounded-xl bg-slate-950 text-white border border-slate-800 flex items-center justify-between">
              <div>
                <p className="text-[11px] uppercase tracking-wider text-slate-400">
                  Today&apos;s Session ({timerRunning ? 'Tracking Active' : 'Paused'})
                </p>
                <p className="text-3xl font-bold font-mono-num text-emerald-400 mt-1">
                  {formatHMS(todayStudySeconds)}
                </p>
              </div>
              <div className="text-right">
                <p className="text-[11px] text-slate-400">Daily Target</p>
                <p className="text-sm font-bold font-mono-num">{dailyGoal} mins</p>
                <p className="text-xs font-mono-num text-blue-400 mt-0.5">{dailyProgressPct}% done</p>
              </div>
            </div>

            <div className="h-2 w-full bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-blue-600 to-emerald-500 rounded-full transition-all"
                style={{ width: `${dailyProgressPct}%` }}
              />
            </div>

            <div>
              <p className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
                7-Day Study Minutes History
              </p>
              <div className="h-32 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={last7DaysData} margin={{ top: 4, right: 6, left: -24, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                    <XAxis dataKey="day" tick={{ fontSize: 11, fill: '#64748b' }} />
                    <YAxis tick={{ fontSize: 11, fill: '#64748b' }} />
                    <Tooltip formatter={(v: unknown) => [`${Number(v)} mins`, 'Studied']} />
                    <Bar dataKey="minutes" fill="#059669" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          <div className="pt-3 border-t border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
            Badges:{' '}
            <span className="text-slate-900 dark:text-white font-medium">
              {earnedBadges.length > 0 ? earnedBadges.join(' · ') : 'Complete 1 lesson or quiz to unlock'}
            </span>
          </div>
        </div>

        {/* Skill Proficiency + Quick Launch 3D Grid */}
        <div className="lg:col-span-7 glass-surface rounded-2xl p-6 space-y-6">
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              Skill Proficiency Across Finance Domains
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Calculated dynamically from completed 20-part lessons, practice sets, and proctored exam scores
            </p>
            <div className="h-52 w-full mt-3">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={skillChartData} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                  <XAxis dataKey="skill" tick={{ fontSize: 12, fill: '#64748b' }} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 12, fill: '#64748b' }} />
                  <Tooltip
                    formatter={(value: unknown) => [`${Math.round(Number(value))}%`, 'Proficiency']}
                    contentStyle={{ borderRadius: '10px', fontSize: '12px' }}
                  />
                  <Bar dataKey="score" fill="#1d4ed8" radius={[5, 5, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-3">
              Quick-Launch Labs, Quant &amp; Financial Tech
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {[
                { id: 'accounting-lab' as NavSectionId, title: 'Accounting Lab', sub: 'Journals, GST & TB', icon: Calculator },
                { id: 'modelling-lab' as NavSectionId, title: 'DCF & WACC Lab', sub: '3-Statement & Scenarios', icon: TrendingUp },
                { id: 'stock-simulator' as NavSectionId, title: 'Market Simulator', sub: '₹10L + Brokerage & SL', icon: Briefcase },
                { id: 'quant-lab' as NavSectionId, title: 'Quant Speed Math', sub: '5 Papers & Drills', icon: Zap },
                { id: 'tech-finance' as NavSectionId, title: 'Excel · SQL · Python', sub: 'Interactive Sandboxes', icon: Code2 },
                { id: 'quizzes-exams' as NavSectionId, title: 'Proctored Exams', sub: '9 Tiers + 30 Finals', icon: BookOpen },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onNavigate(item.id)}
                    className="glass-surface glass-card-3d p-3 text-left rounded-xl cursor-pointer"
                  >
                    <Icon className="w-4 h-4 text-blue-700 dark:text-blue-400 mb-1.5" />
                    <p className="text-xs font-semibold text-slate-900 dark:text-white">{item.title}</p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">{item.sub}</p>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Finance News & Historical Fun Fact Teaser Strip */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="glass-surface glass-card-3d rounded-2xl p-6 flex flex-col justify-between space-y-3">
          <div className="space-y-1.5">
            <p className="text-xs font-semibold text-blue-700 dark:text-blue-400 flex items-center gap-1.5">
              <Newspaper className="w-3.5 h-3.5" /> Daily Finance Wire · {headlineTeaser.source}
            </p>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">{headlineTeaser.title}</h3>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{headlineTeaser.summary}</p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('finance-news')}
            className="w-fit text-xs font-semibold text-blue-700 dark:text-blue-400 hover:underline inline-flex items-center gap-1 cursor-pointer"
          >
            Open Live Finance News Desk <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="glass-surface glass-card-3d rounded-2xl p-6 flex flex-col justify-between space-y-3">
          <div className="space-y-1.5">
            <p className="text-xs font-semibold text-amber-700 dark:text-amber-400 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" /> Who Did What in Finance · {spotlightFact.yearLabel}
            </p>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">{spotlightFact.title}</h3>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{spotlightFact.funFact}</p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('finance-facts')}
            className="w-fit text-xs font-semibold text-blue-700 dark:text-blue-400 hover:underline inline-flex items-center gap-1 cursor-pointer"
          >
            Explore Finance History Timeline <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Bottom Split: Recommended Courses & Recent Assessments */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="glass-surface rounded-2xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              Recommended Pathways (All 32 Chapters Ready)
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('explore-courses')}
              className="text-xs font-medium text-blue-700 dark:text-blue-400 hover:underline cursor-pointer"
            >
              View All Courses
            </button>
          </div>
          <div className="divide-y divide-slate-200 dark:divide-slate-800">
            {CURRICULUM_COURSES.slice(0, 4).map((course) => (
              <div key={course.id} className="py-3 flex items-center justify-between gap-4">
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {course.educationLevel} · {course.difficulty}
                  </p>
                  <p className="text-sm font-semibold text-slate-900 dark:text-white mt-0.5">
                    {course.title}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('explore-courses')}
                  className="px-3 py-1.5 text-xs font-medium border border-slate-200 dark:border-slate-700 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Open
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="glass-surface rounded-2xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              Recent Assessments &amp; Proctored Finals
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('quizzes-exams')}
              className="text-xs font-medium text-blue-700 dark:text-blue-400 hover:underline cursor-pointer"
            >
              Open Exam Engine
            </button>
          </div>

          {assessments.length === 0 ? (
            <div className="py-6 text-center">
              <p className="text-sm text-slate-600 dark:text-slate-400">
                No exam attempts recorded yet. Choose from 9 timed tiers or 30 proctored subject finals.
              </p>
              <button
                type="button"
                onClick={() => onNavigate('quizzes-exams')}
                className="mt-3 px-4 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg cursor-pointer"
              >
                Launch First Quiz ({QUIZZES[0].title})
              </button>
            </div>
          ) : (
            <div className="divide-y divide-slate-200 dark:divide-slate-800">
              {assessments.slice(0, 5).map((attempt, idx) => (
                <div key={attempt.id || idx} className="py-3 flex items-center justify-between gap-4">
                  <div>
                    <p className="text-sm font-medium text-slate-900 dark:text-white">{attempt.title}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {attempt.category} · {attempt.correctCount} correct / {attempt.incorrectCount} wrong
                      {attempt.examMode === 'proctored_final'
                        ? ` · Proctored (${attempt.proctorViolations ?? 0} alerts)`
                        : ''}
                    </p>
                  </div>
                  <span
                    className={`text-sm font-bold font-mono-num ${
                      attempt.percentage >= 70
                        ? 'text-emerald-700 dark:text-emerald-400'
                        : 'text-amber-700 dark:text-amber-400'
                    }`}
                  >
                    {attempt.percentage.toFixed(0)}%
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
