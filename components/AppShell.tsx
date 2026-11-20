'use client';

import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  LayoutDashboard,
  BookOpen,
  Compass,
  GraduationCap,
  Calculator,
  FileSpreadsheet,
  TrendingUp,
  PieChart,
  Building2,
  Briefcase,
  Landmark,
  Wallet,
  ClipboardCheck,
  FileText,
  Trophy,
  Bot,
  Award,
  Users,
  Settings,
  Shield,
  Menu,
  X,
  Search,
  Bell,
  HelpCircle,
  Sun,
  Moon,
  ChevronDown,
  ChevronRight,
  LogOut,
  CheckCircle2,
  PanelLeftClose,
  PanelLeftOpen,
  Zap,
  Code2,
  Newspaper,
  History,
  Clock,
  Play,
  Pause,
  ExternalLink,
  FlaskConical,
  ShieldCheck,
  Cloud,
} from 'lucide-react';
import { useFinverse } from './FinverseProvider';
import { LanguageOption, NavSectionId } from '@/lib/types';
import { CURRICULUM_COURSES, LESSONS } from '@/lib/curriculum-data';
import { QUIZZES } from '@/lib/quiz-data';
import { COMPANY_ANALYSIS_DATASET } from '@/lib/simulations-data';
import { FINANCE_HISTORY_FACTS, QUANT_PRACTICE_PAPERS } from '@/lib/quant-tech-library-data';
import { NISM15_CHAPTERS } from '@/lib/nism15-curriculum-data';

import dynamic from 'next/dynamic';
import DashboardView from './DashboardView';

function ViewLoadingFallback() {
  return (
    <div className="flex min-h-[320px] items-center justify-center rounded-2xl border border-slate-200/80 bg-white/80 p-8 dark:border-slate-800 dark:bg-slate-900/60">
      <div className="flex flex-col items-center gap-3 text-center">
        <div className="h-7 w-7 animate-spin rounded-full border-2 border-slate-300 border-t-emerald-500 dark:border-slate-700 dark:border-t-emerald-400" />
        <p className="text-sm font-medium text-slate-600 dark:text-slate-300">Loading module…</p>
      </div>
    </div>
  );
}

const CurriculumAndLessonView = dynamic(() => import('./CurriculumAndLessonView'), { loading: ViewLoadingFallback });
const QuizEngineView = dynamic(() => import('./QuizEngineView'), { loading: ViewLoadingFallback });
const AccountingLabView = dynamic(() => import('./AccountingLabView'), { loading: ViewLoadingFallback });
const FinancialModellingLabView = dynamic(() => import('./FinancialModellingLabView'), { loading: ViewLoadingFallback });
const StockMarketSimView = dynamic(() => import('./StockMarketSimView'), { loading: ViewLoadingFallback });
const BusinessSimView = dynamic(() => import('./BusinessSimView'), { loading: ViewLoadingFallback });
const CompanyAndInvestmentView = dynamic(() => import('./CompanyAndInvestmentView'), { loading: ViewLoadingFallback });
const PersonalFinanceView = dynamic(() => import('./PersonalFinanceView'), { loading: ViewLoadingFallback });
const AITutorView = dynamic(() => import('./AITutorView'), { loading: ViewLoadingFallback });
const EcosystemViews = dynamic(() => import('./EcosystemViews'), { loading: ViewLoadingFallback });
const AdminPanelView = dynamic(() => import('./AdminPanelView'), { loading: ViewLoadingFallback });
const QuantAndTechView = dynamic(() => import('./QuantAndTechView'), { loading: ViewLoadingFallback });
const NewsAndFactsView = dynamic(() => import('./NewsAndFactsView'), { loading: ViewLoadingFallback });
const NismHubAndLearnView = dynamic(() => import('./NismHubAndLearnView'), { loading: ViewLoadingFallback });
const NismPracticeAndQuizView = dynamic(() => import('./NismPracticeAndQuizView'), { loading: ViewLoadingFallback });
const NismCbtExamView = dynamic(() => import('./NismCbtExamView'), { loading: ViewLoadingFallback });
const NismAnalystLabView = dynamic(() => import('./NismAnalystLabView'), { loading: ViewLoadingFallback });
const WorkspaceHubView = dynamic(() => import('./WorkspaceHubView'), { loading: ViewLoadingFallback });

interface NavItem {
  id: NavSectionId;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

interface NavCategory {
  id: string;
  label: string;
  items: NavItem[];
}

const NAV_CATEGORIES: NavCategory[] = [
  {
    id: 'overview',
    label: 'Overview',
    items: [
      { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    ],
  },
  {
    id: 'curriculum',
    label: 'Curriculum',
    items: [
      { id: 'explore-courses', label: 'Explore Courses', icon: BookOpen },
      { id: 'learning-paths', label: 'Learning Paths', icon: Compass },
      { id: 'my-learning', label: 'My Learning', icon: GraduationCap },
    ],
  },
  {
    id: 'nism',
    label: 'NISM Certifications',
    items: [
      { id: 'nism-15-hub', label: 'NISM XV Hub & Vault', icon: Award },
      { id: 'nism-15-learn', label: 'NISM XV Topic Learning', icon: BookOpen },
      { id: 'nism-15-practice', label: 'NISM XV 730+ Q-Bank', icon: ClipboardCheck },
      { id: 'nism-15-exam', label: 'NISM XV CBT Mock Exams', icon: ShieldCheck },
      { id: 'nism-15-lab', label: 'NISM XV Analyst Lab', icon: FlaskConical },
    ],
  },
  {
    id: 'labs',
    label: 'Labs & Quant Tech',
    items: [
      { id: 'accounting-lab', label: 'Accounting Lab', icon: Calculator },
      { id: 'modelling-lab', label: 'Financial Modelling Lab', icon: FileSpreadsheet },
      { id: 'stock-simulator', label: 'Stock Market Simulator', icon: TrendingUp },
      { id: 'investment-lab', label: 'Investment Lab', icon: PieChart },
      { id: 'company-analysis', label: 'Company Analysis', icon: Building2 },
      { id: 'business-simulation', label: 'Business Simulation', icon: Briefcase },
      { id: 'investment-banking', label: 'Banking & IB', icon: Landmark },
      { id: 'personal-finance', label: 'Personal Finance', icon: Wallet },
      { id: 'quant-lab', label: 'Quant & Speed Math', icon: Zap },
      { id: 'tech-finance', label: 'Excel, SQL & Python', icon: Code2 },
    ],
  },
  {
    id: 'assessments',
    label: 'Practice, News & AI',
    items: [
      { id: 'quizzes-exams', label: 'Quizzes & Proctored Exams', icon: ClipboardCheck },
      { id: 'case-studies', label: 'Case Studies', icon: FileText },
      { id: 'finance-news', label: 'Daily Finance News', icon: Newspaper },
      { id: 'finance-facts', label: 'History & Fun Facts', icon: History },
      { id: 'finance-arena', label: 'Finance Arena', icon: Trophy },
      { id: 'ai-tutor', label: 'AI Finance Tutor', icon: Bot },
    ],
  },
  {
    id: 'growth',
    label: 'Library & Account',
    items: [
      { id: 'workspace-hub', label: 'Google Workspace', icon: Cloud },
      { id: 'community', label: 'Forum, Books & Audio', icon: Users },
      { id: 'career-centre', label: 'Career Centre', icon: Briefcase },
      { id: 'certificates', label: 'Certificates', icon: Award },
      { id: 'settings', label: 'Settings', icon: Settings },
    ],
  },
];

interface SearchEntry {
  label: string;
  subtitle: string;
  section: NavSectionId;
  lessonId?: string;
  quizId?: string;
}

function formatTimerShort(totalSec: number): string {
  const hrs = Math.floor(totalSec / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  const secs = totalSec % 60;
  if (hrs > 0) {
    return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export default function AppShell() {
  const {
    user,
    isAdmin,
    profile,
    progressMap,
    announcements,
    todayStudySeconds,
    timerRunning,
    toggleTimer,
    theme,
    toggleTheme,
    language,
    setLanguage,
    signInWithGoogle,
    signOutUser,
    setGuestMode,
    toastMessage,
  } = useFinverse();

  const [activeSection, setActiveSection] = useState<NavSectionId>('dashboard');
  const [selectedLessonId, setSelectedLessonId] = useState<string | null>(null);
  const [selectedQuizId, setSelectedQuizId] = useState<string | null>(null);
  const [nismChapterTarget, setNismChapterTarget] = useState<number | null>(null);
  const [tutorPrefillPrompt, setTutorPrefillPrompt] = useState<string | null>(null);
  const [tutorPrefillTopic, setTutorPrefillTopic] = useState<string | null>(null);

  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [expandedGroups, setExpandedGroups] = useState<Record<string, boolean>>({
    overview: true,
    curriculum: true,
    nism: true,
    labs: true,
    assessments: true,
    growth: true,
    admin: true,
  });

  const [searchQuery, setSearchQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);

  const completedCount = Object.values(progressMap).filter((p) => p.status === 'completed').length;

  const categories = useMemo(() => {
    if (!isAdmin) return NAV_CATEGORIES;
    return [
      ...NAV_CATEGORIES,
      {
        id: 'admin',
        label: 'Administration',
        items: [{ id: 'admin-panel' as NavSectionId, label: 'Admin CMS', icon: Shield }],
      },
    ];
  }, [isAdmin]);

  const searchIndex: SearchEntry[] = useMemo(() => {
    const items: SearchEntry[] = [];
    categories.forEach((cat) => {
      cat.items.forEach((item) => {
        items.push({
          label: item.label,
          subtitle: `${cat.label} Workspace`,
          section: item.id,
        });
      });
    });
    LESSONS.forEach((l) => {
      items.push({
        label: l.title,
        subtitle: `Lesson · ${l.chapterName}`,
        section: 'explore-courses',
        lessonId: l.id,
      });
    });
    CURRICULUM_COURSES.forEach((c) => {
      items.push({
        label: c.title,
        subtitle: `Course · ${c.qualification}`,
        section: 'explore-courses',
      });
    });
    QUIZZES.forEach((q) => {
      items.push({
        label: q.title,
        subtitle: `Quiz · ${q.category}`,
        section: 'quizzes-exams',
        quizId: q.id,
      });
    });
    COMPANY_ANALYSIS_DATASET.forEach((co) => {
      items.push({
        label: `${co.name} (${co.ticker})`,
        subtitle: `Company Analysis · ${co.sector}`,
        section: 'company-analysis',
      });
    });
    QUANT_PRACTICE_PAPERS.forEach((qp) => {
      items.push({
        label: qp.title,
        subtitle: `Quant Paper · ${qp.level}`,
        section: 'quant-lab',
      });
    });
    FINANCE_HISTORY_FACTS.forEach((hf) => {
      items.push({
        label: `${hf.yearLabel}: ${hf.title}`,
        subtitle: `Finance History · ${hf.personOrEntity}`,
        section: 'finance-facts',
      });
    });
    NISM15_CHAPTERS.forEach((ch) => {
      items.push({
        label: `NISM XV Ch ${ch.chapterNumber}: ${ch.shortTitle}`,
        subtitle: `NISM Series-XV · ${ch.weightageMarks} Marks Weightage`,
        section: 'nism-15-learn',
      });
    });
    return items;
  }, [categories]);

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return searchIndex
      .filter(
        (entry) =>
          entry.label.toLowerCase().includes(q) || entry.subtitle.toLowerCase().includes(q)
      )
      .slice(0, 8);
  }, [searchQuery, searchIndex]);

  const navigateTo = (section: NavSectionId, lessonId?: string) => {
    setActiveSection(section);
    setSelectedLessonId(lessonId || null);
    if (section !== 'quizzes-exams') {
      setSelectedQuizId(null);
    }
    setMobileDrawerOpen(false);
    setNotifOpen(false);
  };

  const launchQuiz = (quizId: string) => {
    setSelectedQuizId(quizId);
    setActiveSection('quizzes-exams');
    setMobileDrawerOpen(false);
  };

  const openLesson = (lessonId: string) => {
    setSelectedLessonId(lessonId);
    setActiveSection('explore-courses');
    setMobileDrawerOpen(false);
  };

  const askTutor = (prompt: string, topic: string) => {
    setTutorPrefillPrompt(prompt);
    setTutorPrefillTopic(topic);
    setActiveSection('ai-tutor');
    setMobileDrawerOpen(false);
  };

  const toggleGroup = (groupId: string) => {
    setExpandedGroups((prev) => ({ ...prev, [groupId]: !prev[groupId] }));
  };

  const renderSidebarContent = (isMobile: boolean) => (
    <div className="flex flex-col h-full bg-white/95 dark:bg-slate-950/95 backdrop-blur-md border-r border-slate-200 dark:border-slate-800">
      {/* Brand header */}
      <div className="h-16 px-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between shrink-0">
        {(!sidebarCollapsed || isMobile) ? (
          <button
            type="button"
            onClick={() => navigateTo('dashboard')}
            className="text-left cursor-pointer min-w-0 pr-2"
          >
            <span className="text-base font-bold tracking-tight text-slate-900 dark:text-white block">
              FINVERSE
            </span>
            <span className="text-[10px] text-slate-500 dark:text-slate-400 block leading-tight mt-0.5 truncate">
              The World of Practical Finance
            </span>
          </button>
        ) : (
          <button
            type="button"
            onClick={() => navigateTo('dashboard')}
            className="mx-auto text-xs font-bold text-blue-700 dark:text-blue-400 cursor-pointer"
            title="FINVERSE — The World of Practical Finance"
          >
            FV
          </button>
        )}

        {isMobile ? (
          <button
            type="button"
            onClick={() => setMobileDrawerOpen(false)}
            aria-label="Close navigation"
            className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-900 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setSidebarCollapsed((c) => !c)}
            aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-900 cursor-pointer"
          >
            {sidebarCollapsed ? (
              <PanelLeftOpen className="w-4 h-4" />
            ) : (
              <PanelLeftClose className="w-4 h-4" />
            )}
          </button>
        )}
      </div>

      {/* Navigation Categories */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-4">
        {categories.map((cat) => {
          const isOpen = expandedGroups[cat.id] ?? true;
          return (
            <div key={cat.id}>
              {(!sidebarCollapsed || isMobile) && (
                <button
                  type="button"
                  onClick={() => toggleGroup(cat.id)}
                  className="w-full flex items-center justify-between px-2 py-1 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 cursor-pointer"
                >
                  <span>{cat.label}</span>
                  {isOpen ? (
                    <ChevronDown className="w-3.5 h-3.5" />
                  ) : (
                    <ChevronRight className="w-3.5 h-3.5" />
                  )}
                </button>
              )}

              {(isOpen || (sidebarCollapsed && !isMobile)) && (
                <div className="mt-1 space-y-0.5">
                  {cat.items.map((item) => {
                    const Icon = item.icon;
                    const active = activeSection === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => navigateTo(item.id)}
                        title={sidebarCollapsed && !isMobile ? item.label : undefined}
                        className={`w-full flex items-center gap-3 px-2.5 py-2 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                          active
                            ? 'bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300'
                            : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-900'
                        } ${sidebarCollapsed && !isMobile ? 'justify-center' : ''}`}
                      >
                        <Icon className="w-4 h-4 shrink-0" />
                        {(!sidebarCollapsed || isMobile) && (
                          <span className="truncate">{item.label}</span>
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </nav>

      {/* Bottom Profile Footer */}
      <div className="p-3 border-t border-slate-200 dark:border-slate-800 shrink-0">
        {(!sidebarCollapsed || isMobile) ? (
          user ? (
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                  {profile?.displayName || user.displayName || 'FINVERSE Learner'}
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                  {profile?.levelTitle || 'Finance Explorer'} · <span className="font-mono-num">{profile?.xp || 0} XP</span>
                </p>
              </div>
              <button
                type="button"
                onClick={signOutUser}
                title="Sign out"
                className="p-1.5 rounded-lg text-slate-500 hover:text-red-700 hover:bg-slate-100 dark:hover:bg-slate-900 cursor-pointer shrink-0"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="space-y-2">
              <button
                type="button"
                onClick={signInWithGoogle}
                className="w-full py-2 px-3 bg-blue-700 hover:bg-blue-800 text-white text-xs font-semibold rounded-lg cursor-pointer"
              >
                Sign in with Google
              </button>
              <button
                type="button"
                onClick={() => setGuestMode(false)}
                className="w-full py-1.5 px-3 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 text-xs rounded-lg hover:bg-slate-50 dark:hover:bg-slate-900 cursor-pointer"
              >
                Back to Landing Page
              </button>
            </div>
          )
        ) : (
          <button
            type="button"
            onClick={user ? signOutUser : signInWithGoogle}
            title={user ? 'Sign out' : 'Sign in with Google'}
            className="w-full flex justify-center p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-900 cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex">
      {/* Desktop Collapsible Sidebar */}
      <aside
        className={`hidden lg:block shrink-0 sticky top-0 h-screen transition-all duration-200 ${
          sidebarCollapsed ? 'w-[72px]' : 'w-[260px]'
        }`}
      >
        {renderSidebarContent(false)}
      </aside>

      {/* Mobile Slide-in Drawer */}
      <AnimatePresence>
        {mobileDrawerOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileDrawerOpen(false)}
              className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs"
            />
            <motion.aside
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ type: 'spring', stiffness: 360, damping: 34 }}
              className="relative z-10 w-[272px] h-full"
            >
              {renderSidebarContent(true)}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Utility Bar */}
        <header className="h-16 bg-white/90 dark:bg-slate-950/90 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 sticky top-0 z-30 px-4 sm:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 flex-1 min-w-0">
            <button
              type="button"
              onClick={() => setMobileDrawerOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden p-2 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-900 cursor-pointer shrink-0"
            >
              <Menu className="w-5 h-5" />
            </button>

            {/* Search Input */}
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onFocus={() => setSearchFocused(true)}
                onBlur={() => setTimeout(() => setSearchFocused(false), 180)}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search NISM XV, courses, quant, Excel/SQL/Python, quizzes..."
                className="w-full pl-9 pr-3 py-1.5 text-sm bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg focus:outline-none focus:border-blue-600"
              />
              {searchFocused && searchResults.length > 0 && (
                <div className="absolute left-0 right-0 mt-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-lg overflow-hidden z-40">
                  {searchResults.map((res, idx) => (
                    <button
                      key={`${res.label}-${idx}`}
                      type="button"
                      onMouseDown={() => {
                        if (res.quizId) {
                          launchQuiz(res.quizId);
                        } else if (res.lessonId) {
                          openLesson(res.lessonId);
                        } else {
                          navigateTo(res.section);
                        }
                        setSearchQuery('');
                      }}
                      className="w-full text-left px-3.5 py-2.5 hover:bg-slate-50 dark:hover:bg-slate-800 border-b last:border-b-0 border-slate-100 dark:border-slate-800 cursor-pointer"
                    >
                      <p className="text-xs font-semibold text-slate-900 dark:text-white">{res.label}</p>
                      <p className="text-[11px] text-slate-500">{res.subtitle}</p>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            {/* Compact Daily Active Study Timer + Pause/Resume */}
            <div className="flex items-center gap-1.5 px-2.5 py-1 border border-slate-200 dark:border-slate-800 rounded-lg bg-slate-50 dark:bg-slate-900 text-xs">
              <Clock className="w-3.5 h-3.5 text-blue-700 dark:text-blue-400 shrink-0" />
              <span className="font-mono-num font-semibold text-slate-900 dark:text-white">
                {formatTimerShort(todayStudySeconds)}
              </span>
              <button
                type="button"
                onClick={toggleTimer}
                title={timerRunning ? 'Pause daily study timer' : 'Resume daily study timer'}
                className={`p-1 rounded cursor-pointer ${
                  timerRunning
                    ? 'text-amber-700 dark:text-amber-400 hover:bg-amber-50 dark:hover:bg-amber-950/40'
                    : 'text-emerald-700 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/40'
                }`}
              >
                {timerRunning ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
              </button>
            </div>

            {/* Language Switcher */}
            <div className="hidden xl:flex items-center border border-slate-200 dark:border-slate-800 rounded-lg overflow-hidden">
              {(['English', 'Hinglish', 'Hindi'] as LanguageOption[]).map((lang) => (
                <button
                  key={lang}
                  type="button"
                  onClick={() => setLanguage(lang)}
                  className={`px-2 py-1 text-xs font-medium cursor-pointer transition-colors ${
                    language === lang
                      ? 'bg-blue-700 text-white'
                      : 'bg-white dark:bg-slate-950 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-900'
                  }`}
                >
                  {lang}
                </button>
              ))}
            </div>

            {/* Compact Progress Readout */}
            <div className="hidden md:flex items-center gap-2.5 px-2.5 py-1 border border-slate-200 dark:border-slate-800 rounded-lg text-xs">
              <span className="font-mono-num font-semibold text-blue-700 dark:text-blue-400">
                {profile?.xp || 0} XP
              </span>
              <span className="text-slate-300 dark:text-slate-700">|</span>
              <span className="font-mono-num text-slate-600 dark:text-slate-300">
                {completedCount}/{LESSONS.length}
              </span>
            </div>

            {/* About Us External Link */}
            <a
              href="https://www.logivon.in"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              About Us
              <ExternalLink className="w-3 h-3" />
            </a>

            {/* Notifications */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setNotifOpen((o) => !o)}
                aria-label="Notifications"
                className="p-2 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-900 cursor-pointer relative"
              >
                <Bell className="w-4 h-4" />
                {announcements.length > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-blue-700 text-white text-[10px] font-mono-num flex items-center justify-center">
                    {announcements.length}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-lg p-4 z-40 space-y-3">
                  <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-2">
                    <span className="text-xs font-semibold">Notifications &amp; Announcements</span>
                    <button
                      type="button"
                      onClick={() => setNotifOpen(false)}
                      className="text-xs text-slate-500 hover:text-slate-800 cursor-pointer"
                    >
                      Close
                    </button>
                  </div>
                  {announcements.length === 0 ? (
                    <p className="text-xs text-slate-500">
                      Daily goal: {profile?.dailyGoalMinutes || 30} min/day. Keep your study streak active!
                    </p>
                  ) : (
                    <div className="space-y-2 max-h-60 overflow-y-auto">
                      {announcements.map((a) => (
                        <div key={a.id} className="p-2.5 bg-slate-50 dark:bg-slate-950 rounded-lg border border-slate-200 dark:border-slate-800">
                          <p className="text-xs font-semibold">{a.title}</p>
                          <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">{a.body}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Help Centre */}
            <button
              type="button"
              onClick={() => setHelpOpen(true)}
              aria-label="Help Centre"
              className="p-2 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-900 cursor-pointer"
            >
              <HelpCircle className="w-4 h-4" />
            </button>

            {/* Theme Toggle */}
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle theme"
              className="p-2 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-900 cursor-pointer"
            >
              {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
            </button>
          </div>
        </header>

        {/* Active View Body */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          <motion.div
            key={`${activeSection}-${selectedLessonId || ''}-${selectedQuizId || ''}`}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.16 }}
          >
            {activeSection === 'dashboard' && (
              <DashboardView onNavigate={navigateTo} />
            )}

            {(activeSection === 'explore-courses' ||
              activeSection === 'learning-paths' ||
              activeSection === 'my-learning') && (
              <CurriculumAndLessonView
                key={`${activeSection}-${selectedLessonId || 'list'}`}
                mode={activeSection}
                initialLessonId={selectedLessonId}
                onLaunchQuiz={launchQuiz}
                onAskTutor={askTutor}
                onNavigate={navigateTo}
              />
            )}

            {activeSection === 'quizzes-exams' && (
              <QuizEngineView
                key={`quiz-${selectedQuizId || 'hub'}`}
                initialQuizId={selectedQuizId}
                onOpenLesson={openLesson}
                onAskTutor={askTutor}
              />
            )}

            {activeSection === 'accounting-lab' && <AccountingLabView />}
            {activeSection === 'modelling-lab' && <FinancialModellingLabView />}
            {activeSection === 'stock-simulator' && <StockMarketSimView />}
            {activeSection === 'business-simulation' && <BusinessSimView />}

            {(activeSection === 'company-analysis' ||
              activeSection === 'investment-lab' ||
              activeSection === 'investment-banking') && (
              <CompanyAndInvestmentView viewMode={activeSection} />
            )}

            {activeSection === 'personal-finance' && <PersonalFinanceView />}

            {(activeSection === 'quant-lab' || activeSection === 'tech-finance') && (
              <QuantAndTechView mode={activeSection} />
            )}

            {(activeSection === 'finance-news' || activeSection === 'finance-facts') && (
              <NewsAndFactsView mode={activeSection} onAskTutor={askTutor} />
            )}

            {activeSection === 'ai-tutor' && (
              <AITutorView
                key={`tutor-${tutorPrefillPrompt || 'default'}`}
                prefillPrompt={tutorPrefillPrompt}
                prefillTopic={tutorPrefillTopic}
                onClearPrefill={() => {
                  setTutorPrefillPrompt(null);
                  setTutorPrefillTopic(null);
                }}
              />
            )}

            {(activeSection === 'case-studies' ||
              activeSection === 'finance-arena' ||
              activeSection === 'career-centre' ||
              activeSection === 'community' ||
              activeSection === 'certificates' ||
              activeSection === 'settings') && (
              <EcosystemViews section={activeSection} onNavigate={navigateTo} />
            )}

            {(activeSection === 'nism-15-hub' || activeSection === 'nism-15-learn') && (
              <NismHubAndLearnView
                key={`nism-hub-${activeSection}-${nismChapterTarget || 0}`}
                mode={activeSection}
                initialChapter={nismChapterTarget}
                onNavigate={navigateTo}
                onOpenChapterPractice={(chNum) => {
                  setNismChapterTarget(chNum);
                  navigateTo('nism-15-practice');
                }}
                onAskTutor={askTutor}
              />
            )}

            {activeSection === 'nism-15-practice' && (
              <NismPracticeAndQuizView
                key={`nism-practice-${nismChapterTarget || 0}`}
                initialChapter={nismChapterTarget}
                onAskTutor={askTutor}
              />
            )}

            {activeSection === 'nism-15-exam' && <NismCbtExamView />}

            {activeSection === 'nism-15-lab' && <NismAnalystLabView />}

            {activeSection === 'workspace-hub' && <WorkspaceHubView />}

            {activeSection === 'admin-panel' && <AdminPanelView />}
          </motion.div>
        </main>
      </div>

      {/* Help Centre Modal */}
      {helpOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl max-w-lg w-full p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
              <h2 className="text-base font-bold">FINVERSE Help &amp; Learning Guide</h2>
              <button
                type="button"
                onClick={() => setHelpOpen(false)}
                className="p-1 text-slate-500 hover:text-slate-900 dark:hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-2.5 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              <p className="font-semibold text-slate-900 dark:text-white">
                FINVERSE — The World of Practical Finance · Don&apos;t Just Learn Finance. Experience It.
              </p>
              <p>
                <strong>NISM Series-XV Certification Academy:</strong> Master all 15 official Nov-2025 workbook chapters, 40 formulas, 730+ verified questions, 25 case studies, 5 real 100-mark CBT mock exams (with built-in Excel/Calc), and the interactive Research Analyst Lab.
              </p>
              <p>
                <strong>20-Part Lessons &amp; 10 Practice Sets/Chapter:</strong> Master all 32 core chapters across 6 finance tracks in English, Hinglish, or Hindi with 200 multi-format practice questions per chapter.
              </p>
              <p>
                <strong>9-Tier Quizzes &amp; Proctored Final Exams:</strong> Every quiz includes a built-in BA-II Plus Financial Calculator and reshuffles questions &amp; choices on retake.
              </p>
              <p>
                <strong>Quant, Excel, SQL &amp; Python + 60-Min Audiobooks:</strong> Practice speed math, interactive SQL/Excel/Python queries, live grounded daily finance news, and upload or listen to 60-minute finance audiobooks.
              </p>
            </div>
            <div className="flex items-center justify-between pt-2">
              <a
                href="https://www.logivon.in"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 dark:text-blue-400 hover:underline"
              >
                About Us (logivon.in) <ExternalLink className="w-3.5 h-3.5" />
              </a>
              <button
                type="button"
                onClick={() => setHelpOpen(false)}
                className="px-4 py-2 bg-blue-700 text-white text-xs font-semibold rounded-lg cursor-pointer"
              >
                Got it
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Global Toast Notification */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            className="fixed bottom-5 right-5 z-50 bg-slate-900 dark:bg-white text-white dark:text-slate-900 px-4 py-2.5 rounded-lg shadow-lg text-xs font-medium flex items-center gap-2 border border-slate-700 dark:border-slate-200"
          >
            <CheckCircle2 className="w-4 h-4 text-emerald-400 dark:text-emerald-600 shrink-0" />
            <span>{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
