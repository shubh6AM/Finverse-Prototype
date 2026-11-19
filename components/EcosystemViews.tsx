'use client';

import React, { useEffect, useRef, useState } from 'react';
import {
  collection,
  addDoc,
  query,
  where,
  onSnapshot,
  updateDoc,
  doc,
  serverTimestamp,
  limit,
} from 'firebase/firestore';
import {
  Award,
  ThumbsUp,
  CheckCircle2,
  Printer,
  Briefcase,
  Trophy,
  MessageSquare,
  BookOpen,
  Headphones,
  Upload,
  Play,
  Pause,
  Square,
  RotateCcw,
  RotateCw,
  FileText,
  X,
} from 'lucide-react';
import { db, OperationType, handleFirestoreError } from '@/lib/firebase';
import { useFinverse } from './FinverseProvider';
import { CASE_STUDIES_DATA, CAREER_ROLES_DATA } from '@/lib/simulations-data';
import { CURATED_FINANCE_LIBRARY } from '@/lib/quant-tech-library-data';
import { ExperienceLevel, LanguageOption, LibraryBookItem, NavSectionId } from '@/lib/types';

interface EcosystemProps {
  section: 'case-studies' | 'finance-arena' | 'career-centre' | 'community' | 'certificates' | 'settings';
  onNavigate: (sec: NavSectionId) => void;
}

const ACHIEVEMENT_LEVELS = [
  { level: 'Finance Explorer', minXp: 0 },
  { level: 'Accounting Apprentice', minXp: 250 },
  { level: 'Finance Analyst', minXp: 600 },
  { level: 'Investment Strategist', minXp: 1200 },
  { level: 'Valuation Specialist', minXp: 2200 },
  { level: 'Corporate Finance Expert', minXp: 3500 },
  { level: 'Finance Master', minXp: 5000 },
];

function formatAudioClock(sec: number): string {
  const safe = Math.max(0, Math.floor(sec));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export default function EcosystemViews({ section, onNavigate }: EcosystemProps) {
  const {
    user,
    profile,
    progressMap,
    assessments,
    certificates,
    leaderboard,
    theme,
    toggleTheme,
    language,
    setLanguage,
    saveOnboarding,
    signOutUser,
    signInWithGoogle,
    awardXP,
    showToast,
  } = useFinverse();

  // Case Studies state
  const [revealedCaseIds, setRevealedCaseIds] = useState<Record<string, boolean>>({});

  // Career Centre state
  const [selectedRoleIdx, setSelectedRoleIdx] = useState(0);
  const [mockAnswer, setMockAnswer] = useState('');
  const [showCompetency, setShowCompetency] = useState(false);

  // Community & Library state
  const [communityTab, setCommunityTab] = useState<'forum' | 'books' | 'audiobooks'>('forum');
  const [posts, setPosts] = useState<
    { id: string; authorId: string; authorName: string; category: string; title: string; body: string; upvotes: number }[]
  >([]);
  const [postTitle, setPostTitle] = useState('');
  const [postCategory, setPostCategory] = useState('Accounting & Tax');
  const [postBody, setPostBody] = useState('');

  // Library items from Firestore + local session file URLs
  const [libraryItems, setLibraryItems] = useState<LibraryBookItem[]>([]);
  const [localMediaUrls, setLocalMediaUrls] = useState<Record<string, string>>({});
  const [libTitle, setLibTitle] = useState('');
  const [libAuthor, setLibAuthor] = useState('');
  const [libCategory, setLibCategory] = useState('Corporate Finance & Accounting');
  const [libDuration, setLibDuration] = useState(60);
  const [libSummary, setLibSummary] = useState('');
  const [libContentText, setLibContentText] = useState('');
  const [libFileUrl, setLibFileUrl] = useState<string | null>(null);
  const [libFileName, setLibFileName] = useState<string>('');
  const [uploadingLib, setUploadingLib] = useState(false);

  // Book reader modal
  const [readingBook, setReadingBook] = useState<LibraryBookItem | null>(null);

  // Audiobook Player state (supports both HTML5 Audio file & Multi-Chapter SpeechSynthesis)
  const [activeAudio, setActiveAudio] = useState<LibraryBookItem>(
    CURATED_FINANCE_LIBRARY.find((i) => i.itemType === 'audiobook') || CURATED_FINANCE_LIBRARY[0]
  );
  const [activeChapterIdx, setActiveChapterIdx] = useState(0);
  const [playbackSpeed, setPlaybackSpeed] = useState(1);
  const [isPlayingSpeech, setIsPlayingSpeech] = useState(false);
  const [htmlAudioPlaying, setHtmlAudioPlaying] = useState(false);
  const [htmlAudioTime, setHtmlAudioTime] = useState(0);
  const [htmlAudioDuration, setHtmlAudioDuration] = useState(0);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Certificate verification lookup
  const [verifyInput, setVerifyInput] = useState('');

  // Settings form
  const [settingsBg, setSettingsBg] = useState(profile?.educationBackground || 'Commerce student');
  const [settingsExp, setSettingsExp] = useState<ExperienceLevel>(profile?.experienceLevel || 'Intermediate');
  const [settingsGoal, setSettingsGoal] = useState(profile?.dailyGoalMinutes || 30);

  useEffect(() => {
    if (section !== 'community' || !user) return;
    const unsubPosts = onSnapshot(
      query(collection(db, 'community_posts'), where('upvotes', '>=', 0), limit(30)),
      (snap) => {
        setPosts(
          snap.docs.map((d) => ({
            id: d.id,
            ...(d.data() as {
              authorId: string;
              authorName: string;
              category: string;
              title: string;
              body: string;
              upvotes: number;
            }),
          }))
        );
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'community_posts')
    );

    const unsubLib = onSnapshot(
      query(collection(db, 'library_items'), where('upvotes', '>=', 0), limit(40)),
      (snap) => {
        setLibraryItems(
          snap.docs.map((d) => ({
            id: d.id,
            ...(d.data() as Omit<LibraryBookItem, 'id'>),
          }))
        );
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'library_items')
    );

    return () => {
      unsubPosts();
      unsubLib();
    };
  }, [section, user]);

  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  // 1. Case Studies
  if (section === 'case-studies') {
    return (
      <div className="space-y-6">
        <div className="pb-5 border-b border-slate-200 dark:border-slate-800">
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Real-World Finance Case Studies</h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Analyze working capital crunches, SaaS unit economics, and fixed-income treasury shocks.
          </p>
        </div>

        <div className="space-y-5">
          {CASE_STUDIES_DATA.map((cs) => (
            <div key={cs.id} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
              <div>
                <p className="text-xs text-slate-500">{cs.domain} · {cs.difficulty}</p>
                <h2 className="text-lg font-bold text-slate-900 dark:text-white mt-0.5">{cs.title}</h2>
                <p className="text-sm text-slate-600 dark:text-slate-300 mt-1.5">{cs.summary}</p>
              </div>
              <div className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg p-4">
                <p className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">Financial Exhibits</p>
                <ul className="space-y-1 text-xs font-mono-num text-slate-600 dark:text-slate-300 list-disc pl-4">
                  {cs.exhibits.map((ex, i) => (
                    <li key={i}>{ex}</li>
                  ))}
                </ul>
              </div>
              <p className="text-xs font-medium text-slate-900 dark:text-white">
                <strong>Challenge:</strong> {cs.analysisPrompt}
              </p>
              <button
                type="button"
                onClick={() => setRevealedCaseIds((p) => ({ ...p, [cs.id]: !p[cs.id] }))}
                className="px-3.5 py-2 text-xs font-semibold text-blue-700 dark:text-blue-400 border border-blue-200 dark:border-blue-800 rounded-lg cursor-pointer"
              >
                {revealedCaseIds[cs.id] ? 'Hide Boardroom Solution' : 'Compare With Boardroom Solution'}
              </button>
              {revealedCaseIds[cs.id] && (
                <div className="p-4 bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900 rounded-lg text-xs text-emerald-900 dark:text-emerald-200 leading-relaxed">
                  {cs.modelSolution}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    );
  }

  // 2. Finance Arena & Gamification
  if (section === 'finance-arena') {
    const completedCount = Object.values(progressMap).filter((p) => p.status === 'completed').length;
    const dailyChallenges = [
      { title: 'Complete 1 Practical Finance Lesson', done: completedCount >= 1, action: () => onNavigate('explore-courses'), cta: 'Go to Lessons' },
      { title: 'Score 70%+ in Any Timed Exam', done: assessments.some((a) => a.percentage >= 70), action: () => onNavigate('quizzes-exams'), cta: 'Take Quiz' },
      { title: 'Post a Balanced Journal Entry in Accounting Lab', done: (profile?.xp || 0) >= 25, action: () => onNavigate('accounting-lab'), cta: 'Open Lab' },
      { title: 'Build a Diversified Portfolio in Stock Simulator', done: (profile?.xp || 0) >= 45, action: () => onNavigate('stock-simulator'), cta: 'Trade Virtual' },
    ];

    return (
      <div className="space-y-6">
        <div className="pb-5 border-b border-slate-200 dark:border-slate-800">
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Finance Arena &amp; Mastery Ladder</h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Earn XP through genuine problem-solving, maintain learning streaks, and climb from Finance Explorer to Finance Master.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-6 space-y-6">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-3">
              <h2 className="text-base font-semibold flex items-center gap-2">
                <Trophy className="w-4 h-4 text-amber-600" /> Daily &amp; Weekly Learning Challenges
              </h2>
              {dailyChallenges.map((ch) => (
                <div key={ch.title} className="p-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg flex items-center justify-between gap-3 text-xs">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className={`w-4 h-4 ${ch.done ? 'text-emerald-600' : 'text-slate-300'}`} />
                    <span className="font-medium">{ch.title}</span>
                  </div>
                  <button type="button" onClick={ch.action} className="text-blue-700 dark:text-blue-400 font-semibold hover:underline cursor-pointer">
                    {ch.cta}
                  </button>
                </div>
              ))}
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-3">
              <h2 className="text-base font-semibold">7 Achievement Levels</h2>
              <div className="space-y-2 text-xs">
                {ACHIEVEMENT_LEVELS.map((lvl) => {
                  const unlocked = (profile?.xp || 0) >= lvl.minXp;
                  return (
                    <div key={lvl.level} className="flex items-center justify-between py-1.5 border-b border-slate-100 dark:border-slate-800 last:border-0">
                      <span className={unlocked ? 'font-semibold text-slate-900 dark:text-white' : 'text-slate-400'}>
                        {lvl.level}
                      </span>
                      <span className="font-mono-num text-slate-500">{lvl.minXp} XP</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="lg:col-span-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
            <h2 className="text-base font-semibold">Global Learner Leaderboard</h2>
            {!user ? (
              <p className="text-xs text-slate-500">Sign in with Google to appear on the live leaderboard.</p>
            ) : leaderboard.length === 0 ? (
              <p className="text-xs text-slate-500">No leaderboard entries yet.</p>
            ) : (
              <table className="w-full text-xs text-left">
                <thead className="bg-slate-50 dark:bg-slate-950 text-slate-500">
                  <tr>
                    <th className="px-3 py-2">#</th>
                    <th className="px-3 py-2">Learner</th>
                    <th className="px-3 py-2">Rank</th>
                    <th className="px-3 py-2 text-right">XP</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                  {leaderboard.map((row, idx) => (
                    <tr key={row.userId} className={row.userId === user?.uid ? 'bg-blue-50/60 dark:bg-blue-950/30 font-semibold' : ''}>
                      <td className="px-3 py-2.5 font-mono-num">{idx + 1}</td>
                      <td className="px-3 py-2.5">{row.displayName}</td>
                      <td className="px-3 py-2.5 text-slate-500">{row.levelTitle}</td>
                      <td className="px-3 py-2.5 text-right font-mono-num">{row.xp}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>
    );
  }

  // 3. Career Development Centre
  if (section === 'career-centre') {
    const activeRole = CAREER_ROLES_DATA[selectedRoleIdx] || CAREER_ROLES_DATA[0];
    const completedLessons = Object.values(progressMap).filter((p) => p.status === 'completed').length;
    const avgScore =
      assessments.length > 0
        ? Math.round(assessments.reduce((s, a) => s + a.percentage, 0) / assessments.length)
        : 0;

    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4 pb-5 border-b border-slate-200 dark:border-slate-800">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Career Development Centre</h1>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
              Job-ready skill roadmaps, portfolio projects, mock interview banks, and competency reports.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowCompetency((v) => !v)}
            className="px-4 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg cursor-pointer"
          >
            {showCompetency ? 'Hide Competency Report' : 'Generate Skill Competency Report'}
          </button>
        </div>

        {showCompetency && (
          <div className="bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-2 text-xs">
            <p className="text-sm font-bold text-slate-900 dark:text-white">
              FINVERSE Skill Competency Report — {profile?.displayName || 'Learner'}
            </p>
            <p>
              Target Role Readiness: <strong>{activeRole.role}</strong> · Lessons Completed: <strong className="font-mono-num">{completedLessons}</strong> · Average Exam Score: <strong className="font-mono-num">{avgScore}%</strong> · Verified XP: <strong className="font-mono-num">{profile?.xp || 0}</strong>
            </p>
            <p className="text-slate-500">
              Recommended Next Step: Complete the portfolio project below and pass the Valuation &amp; Accounting timed exams with 75%+.
            </p>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-4 space-y-2">
            {CAREER_ROLES_DATA.map((r, idx) => (
              <button
                key={r.role}
                type="button"
                onClick={() => setSelectedRoleIdx(idx)}
                className={`w-full p-3.5 text-left rounded-xl border transition-colors cursor-pointer ${
                  selectedRoleIdx === idx
                    ? 'bg-blue-700 text-white border-blue-700'
                    : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-slate-400'
                }`}
              >
                <p className={`text-[11px] ${selectedRoleIdx === idx ? 'text-blue-100' : 'text-slate-500'}`}>{r.track}</p>
                <p className="text-sm font-semibold mt-0.5">{r.role}</p>
              </button>
            ))}
          </div>

          <div className="lg:col-span-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-5">
            <div>
              <p className="text-xs text-slate-500">{activeRole.track}</p>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2 mt-0.5">
                <Briefcase className="w-5 h-5 text-blue-700" />
                {activeRole.role}
              </h2>
              <p className="text-xs text-slate-600 dark:text-slate-300 mt-2">
                <strong>Prerequisites:</strong> {activeRole.prerequisites}
              </p>
            </div>

            <div>
              <h3 className="text-sm font-semibold mb-2">Core Competency Checklist</h3>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                {activeRole.skills.map((s) => (
                  <li key={s} className="p-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg">
                    {s}
                  </li>
                ))}
              </ul>
            </div>

            <div className="p-4 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-xs">
              <p className="font-semibold text-slate-900 dark:text-white">Portfolio-Building Capstone Project</p>
              <p className="text-slate-600 dark:text-slate-300 mt-1">{activeRole.project}</p>
            </div>

            <div className="space-y-3">
              <h3 className="text-sm font-semibold">Technical Interview Practice</h3>
              {activeRole.interviewQAs.map((qa, i) => (
                <div key={i} className="p-4 border border-slate-200 dark:border-slate-800 rounded-lg space-y-2 text-xs">
                  <p className="font-semibold text-slate-900 dark:text-white">Q: {qa.q}</p>
                  <p className="text-slate-600 dark:text-slate-300"><strong>Model Answer:</strong> {qa.a}</p>
                </div>
              ))}
              <textarea
                rows={2}
                value={mockAnswer}
                onChange={(e) => setMockAnswer(e.target.value)}
                placeholder="Draft your own 30-second verbal interview pitch..."
                className="w-full p-3 text-xs border border-slate-200 dark:border-slate-700 rounded-lg bg-slate-50 dark:bg-slate-950"
              />
            </div>
          </div>
        </div>
      </div>
    );
  }

  // 4. Community Forum + Finance Book Library + 60-Min Audiobooks Studio
  if (section === 'community') {
    const mergedLibrary: LibraryBookItem[] = [
      ...CURATED_FINANCE_LIBRARY,
      ...libraryItems.map((it) => ({
        ...it,
        localAudioUrl: localMediaUrls[it.id],
      })),
    ];
    const allBooks = mergedLibrary.filter((item) => item.itemType === 'book');
    const allAudiobooks = mergedLibrary.filter((item) => item.itemType === 'audiobook');

    const handlePost = async (e: React.FormEvent) => {
      e.preventDefault();
      if (!user || !profile) {
        showToast('Sign in with Google to publish community posts');
        return;
      }
      if (postTitle.trim().length < 3 || postBody.trim().length < 5) {
        showToast('Enter a clear title and question body');
        return;
      }
      try {
        await addDoc(collection(db, 'community_posts'), {
          authorId: user.uid,
          authorName: profile.displayName.slice(0, 100),
          category: postCategory,
          title: postTitle.trim().slice(0, 200),
          body: postBody.trim().slice(0, 4000),
          upvotes: 0,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        setPostTitle('');
        setPostBody('');
        showToast('Question posted to Community');
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, 'community_posts');
      }
    };

    const handleUpvotePost = async (postId: string, currentUpvotes: number) => {
      if (!user) return;
      try {
        await updateDoc(doc(db, 'community_posts', postId), {
          upvotes: currentUpvotes + 1,
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `community_posts/${postId}`);
      }
    };

    const handleLibraryFilePick = (e: React.ChangeEvent<HTMLInputElement>, expectedType: 'book' | 'audiobook') => {
      const file = e.target.files?.[0];
      if (!file) return;
      const objUrl = URL.createObjectURL(file);
      setLibFileUrl(objUrl);
      setLibFileName(file.name);
      if (!libTitle.trim()) {
        setLibTitle(file.name.replace(/\.[^/.]+$/, '').replace(/[_-]+/g, ' '));
      }
      if (expectedType === 'book' && (file.type.startsWith('text') || file.name.endsWith('.txt') || file.name.endsWith('.md'))) {
        const reader = new FileReader();
        reader.onload = () => {
          if (typeof reader.result === 'string') {
            setLibContentText(reader.result.slice(0, 19500));
          }
        };
        reader.readAsText(file);
      }
    };

    const handlePublishLibraryItem = async (itemType: 'book' | 'audiobook', e: React.FormEvent) => {
      e.preventDefault();
      if (!user || !profile) {
        showToast('Sign in with Google to contribute to the Finance Library');
        return;
      }
      if (libTitle.trim().length < 2 || libAuthor.trim().length < 2 || libSummary.trim().length < 10) {
        showToast('Please enter Title, Author, and at least a 10-character summary');
        return;
      }
      setUploadingLib(true);
      try {
        const payload: Record<string, unknown> = {
          authorId: user.uid,
          authorName: profile.displayName.slice(0, 100),
          itemType,
          title: libTitle.trim().slice(0, 200),
          bookAuthor: libAuthor.trim().slice(0, 120),
          category: libCategory.slice(0, 64),
          durationMinutes: Math.max(1, Math.min(600, Math.round(Number(libDuration) || 60))),
          summary: libSummary.trim().slice(0, 2000),
          upvotes: 0,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        };
        if (libContentText.trim()) {
          payload.contentText = libContentText.trim().slice(0, 20000);
        }
        const docRef = await addDoc(collection(db, 'library_items'), payload);
        if (libFileUrl) {
          setLocalMediaUrls((prev) => ({ ...prev, [docRef.id]: libFileUrl }));
        }
        await awardXP(30);
        setLibTitle('');
        setLibAuthor('');
        setLibSummary('');
        setLibContentText('');
        setLibFileUrl(null);
        setLibFileName('');
        showToast(`${itemType === 'book' ? 'Finance Book' : 'Audiobook'} published to Library (+30 XP)`);
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, 'library_items');
      } finally {
        setUploadingLib(false);
      }
    };

    const handleUpvoteLib = async (item: LibraryBookItem) => {
      if (item.isCurated || !user) return;
      try {
        await updateDoc(doc(db, 'library_items', item.id), {
          upvotes: item.upvotes + 1,
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `library_items/${item.id}`);
      }
    };

    const playSpeechChapter = (book: LibraryBookItem, chapterIdx: number) => {
      if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
        showToast('Text-to-Speech narrator unavailable in this browser');
        return;
      }
      window.speechSynthesis.cancel();
      const chapter = book.chapters?.[chapterIdx];
      const spoken = chapter ? `${chapter.title}. ${chapter.narrationText}` : `${book.title}. ${book.summary}`;
      const utter = new SpeechSynthesisUtterance(spoken);
      utter.rate = playbackSpeed;
      utter.onend = () => setIsPlayingSpeech(false);
      utter.onerror = () => setIsPlayingSpeech(false);
      setIsPlayingSpeech(true);
      window.speechSynthesis.speak(utter);
    };

    const stopSpeech = () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
      setIsPlayingSpeech(false);
    };

    const toggleHtmlAudio = () => {
      if (!audioRef.current) return;
      if (htmlAudioPlaying) {
        audioRef.current.pause();
        setHtmlAudioPlaying(false);
      } else {
        audioRef.current.playbackRate = playbackSpeed;
        void audioRef.current.play();
        setHtmlAudioPlaying(true);
      }
    };

    const skipHtmlAudio = (deltaSec: number) => {
      if (!audioRef.current) return;
      audioRef.current.currentTime = Math.max(0, Math.min(audioRef.current.duration || 0, audioRef.current.currentTime + deltaSec));
    };

    return (
      <div className="max-w-5xl mx-auto space-y-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-5 border-b border-slate-200 dark:border-slate-800">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <MessageSquare className="w-6 h-6 text-blue-700 dark:text-blue-400" /> Community Forum &amp; Finance Library
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
              Peer Q&amp;A, downloadable/readable Finance Books, and full 60-minute+ Audiobook Studio.
            </p>
          </div>

          <div className="flex flex-wrap gap-1 p-1 bg-slate-100 dark:bg-slate-900 rounded-lg">
            {[
              { id: 'forum', label: 'Discussion Forum', icon: MessageSquare },
              { id: 'books', label: `Book Library (${allBooks.length})`, icon: BookOpen },
              { id: 'audiobooks', label: `60m+ Audiobooks (${allAudiobooks.length})`, icon: Headphones },
            ].map((t) => {
              const Icon = t.icon;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setCommunityTab(t.id as typeof communityTab)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md cursor-pointer ${
                    communityTab === t.id
                      ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {t.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Sub-tab 1: Peer Forum */}
        {communityTab === 'forum' && (
          !user ? (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-8 text-center">
              <p className="text-sm font-medium mb-3">Sign in with Google to read and publish threads in the Community Forum.</p>
              <button type="button" onClick={signInWithGoogle} className="px-4 py-2 text-xs font-semibold text-white bg-blue-700 rounded-lg cursor-pointer">
                Sign in with Google
              </button>
            </div>
          ) : (
            <div className="space-y-5">
              <form onSubmit={handlePost} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <input
                    type="text"
                    value={postTitle}
                    onChange={(e) => setPostTitle(e.target.value)}
                    placeholder="Question or discussion title..."
                    className="sm:col-span-2 px-3 py-2 text-xs border border-slate-200 dark:border-slate-700 rounded-lg bg-slate-50 dark:bg-slate-950"
                  />
                  <select
                    value={postCategory}
                    onChange={(e) => setPostCategory(e.target.value)}
                    className="px-3 py-2 text-xs border border-slate-200 dark:border-slate-700 rounded-lg bg-slate-50 dark:bg-slate-950"
                  >
                    <option>Accounting &amp; Tax</option>
                    <option>Valuation &amp; Modelling</option>
                    <option>Exams (CA / CFA / FRM)</option>
                    <option>Career &amp; Interviews</option>
                  </select>
                </div>
                <textarea
                  rows={3}
                  value={postBody}
                  onChange={(e) => setPostBody(e.target.value)}
                  placeholder="Share your calculation, assumption question, or study insight..."
                  className="w-full p-3 text-xs border border-slate-200 dark:border-slate-700 rounded-lg bg-slate-50 dark:bg-slate-950"
                />
                <button type="submit" className="px-4 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg cursor-pointer">
                  Publish Discussion
                </button>
              </form>

              <div className="space-y-3">
                {posts.length === 0 ? (
                  <p className="text-xs text-slate-500 text-center py-6">No discussions yet. Start the first thread above.</p>
                ) : (
                  posts.map((p) => (
                    <div key={p.id} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 flex justify-between gap-4">
                      <div>
                        <p className="text-xs text-slate-500">{p.category} · Posted by {p.authorName}</p>
                        <h3 className="text-sm font-semibold text-slate-900 dark:text-white mt-0.5">{p.title}</h3>
                        <p className="text-xs text-slate-600 dark:text-slate-300 mt-1.5 leading-relaxed">{p.body}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleUpvotePost(p.id, p.upvotes)}
                        className="h-fit inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-mono-num border border-slate-200 dark:border-slate-700 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 shrink-0 cursor-pointer"
                      >
                        <ThumbsUp className="w-3.5 h-3.5" /> {p.upvotes}
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          )
        )}

        {/* Sub-tab 2: Finance Book Library */}
        {communityTab === 'books' && (
          <div className="space-y-6">
            <form onSubmit={(e) => handlePublishLibraryItem('book', e)} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold flex items-center gap-2">
                  <Upload className="w-4 h-4 text-blue-700 dark:text-blue-400" />
                  Upload Finance Book, Monograph, or Study Notes
                </h2>
                {!user && (
                  <button type="button" onClick={signInWithGoogle} className="text-xs font-semibold text-blue-700 hover:underline cursor-pointer">
                    Sign in to upload
                  </button>
                )}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs">
                <input
                  type="text"
                  value={libTitle}
                  onChange={(e) => setLibTitle(e.target.value)}
                  placeholder="Book / Notes Title"
                  className="sm:col-span-2 px-3 py-2 border border-slate-200 dark:border-slate-700 rounded-lg bg-slate-50 dark:bg-slate-950"
                />
                <input
                  type="text"
                  value={libAuthor}
                  onChange={(e) => setLibAuthor(e.target.value)}
                  placeholder="Author Name"
                  className="px-3 py-2 border border-slate-200 dark:border-slate-700 rounded-lg bg-slate-50 dark:bg-slate-950"
                />
                <select
                  value={libCategory}
                  onChange={(e) => setLibCategory(e.target.value)}
                  className="px-3 py-2 border border-slate-200 dark:border-slate-700 rounded-lg bg-slate-50 dark:bg-slate-950"
                >
                  <option>Corporate Finance &amp; Accounting</option>
                  <option>Valuation &amp; Investment Banking</option>
                  <option>Investing &amp; Personal Wealth</option>
                  <option>Quant &amp; Derivatives</option>
                </select>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs">
                <input
                  type="text"
                  value={libSummary}
                  onChange={(e) => setLibSummary(e.target.value)}
                  placeholder="Short book abstract / key takeaways (min 10 chars)..."
                  className="sm:col-span-3 px-3 py-2 border border-slate-200 dark:border-slate-700 rounded-lg bg-slate-50 dark:bg-slate-950"
                />
                <label className="px-3 py-2 border border-dashed border-slate-300 dark:border-slate-700 rounded-lg bg-slate-50 dark:bg-slate-950 flex items-center justify-center gap-1.5 cursor-pointer hover:border-blue-600 truncate">
                  <FileText className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">{libFileName || 'Attach PDF / TXT / MD'}</span>
                  <input type="file" accept=".pdf,.txt,.md" onChange={(e) => handleLibraryFilePick(e, 'book')} className="hidden" />
                </label>
              </div>
              <textarea
                rows={3}
                value={libContentText}
                onChange={(e) => setLibContentText(e.target.value)}
                placeholder="Paste readable chapters or study notes (auto-populated if you attach a .txt / .md file)..."
                className="w-full p-3 text-xs border border-slate-200 dark:border-slate-700 rounded-lg bg-slate-50 dark:bg-slate-950"
              />
              <button
                type="submit"
                disabled={uploadingLib || !user}
                className="px-4 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 disabled:opacity-40 rounded-lg cursor-pointer"
              >
                {uploadingLib ? 'Publishing...' : 'Publish to Finance Book Library (+30 XP)'}
              </button>
            </form>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {allBooks.map((book) => (
                <div key={book.id} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 flex flex-col justify-between gap-4">
                  <div className="space-y-1.5">
                    <p className="text-[11px] text-slate-500">
                      {book.category} · ~{book.durationMinutes} min read · Shared by {book.authorName}
                    </p>
                    <h3 className="text-base font-bold text-slate-900 dark:text-white">{book.title}</h3>
                    <p className="text-xs font-medium text-blue-700 dark:text-blue-400">By {book.bookAuthor}</p>
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed pt-1">{book.summary}</p>
                  </div>
                  <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-slate-800">
                    <button
                      type="button"
                      onClick={() => setReadingBook(book)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg cursor-pointer"
                    >
                      <BookOpen className="w-3.5 h-3.5" /> Read Inside Library
                    </button>
                    {!book.isCurated && (
                      <button
                        type="button"
                        onClick={() => handleUpvoteLib(book)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-mono-num border border-slate-200 dark:border-slate-700 rounded-lg cursor-pointer"
                      >
                        <ThumbsUp className="w-3 h-3" /> {book.upvotes}
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {readingBook && (
              <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
                <div className="bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl max-w-2xl w-full max-h-[85vh] flex flex-col">
                  <div className="p-5 border-b border-slate-200 dark:border-slate-800 flex items-start justify-between gap-4">
                    <div>
                      <p className="text-xs text-slate-500">{readingBook.category} · {readingBook.bookAuthor}</p>
                      <h3 className="text-lg font-bold text-slate-900 dark:text-white mt-0.5">{readingBook.title}</h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => setReadingBook(null)}
                      className="p-1.5 text-slate-500 hover:text-slate-900 dark:hover:text-white cursor-pointer"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>
                  <div className="p-6 overflow-y-auto space-y-4 text-sm leading-relaxed text-slate-700 dark:text-slate-200 whitespace-pre-line">
                    {readingBook.localAudioUrl && (
                      <a
                        href={readingBook.localAudioUrl}
                        download={`${readingBook.title}.pdf`}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-blue-700 border border-blue-200 rounded-lg"
                      >
                        Open / Download Attached File
                      </a>
                    )}
                    <p className="text-xs italic text-slate-500">{readingBook.summary}</p>
                    <div>{readingBook.contentText || 'Full text preview not pasted for this upload — read summary above or download attached document.'}</div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Sub-tab 3: 60-Min+ Audiobooks Studio */}
        {communityTab === 'audiobooks' && (
          <div className="space-y-6">
            {/* Active Audiobook Player Deck */}
            <div className="glass-surface rounded-2xl p-6 space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold text-blue-700 dark:text-blue-400">
                    Active Audiobook Studio · {activeAudio.durationMinutes} Minutes · {activeAudio.category}
                  </p>
                  <h2 className="text-lg font-bold text-slate-900 dark:text-white mt-0.5">{activeAudio.title}</h2>
                  <p className="text-xs text-slate-500 mt-0.5">{activeAudio.bookAuthor}</p>
                </div>

                {/* Speed Control */}
                <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-900 p-1 rounded-lg text-xs font-mono-num">
                  {[0.75, 1, 1.25, 1.5, 2].map((spd) => (
                    <button
                      key={spd}
                      type="button"
                      onClick={() => {
                        setPlaybackSpeed(spd);
                        if (audioRef.current) audioRef.current.playbackRate = spd;
                      }}
                      className={`px-2 py-1 rounded cursor-pointer ${
                        playbackSpeed === spd ? 'bg-blue-700 text-white font-semibold' : 'text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {spd}x
                    </button>
                  ))}
                </div>
              </div>

              {activeAudio.localAudioUrl ? (
                <div className="space-y-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl p-4">
                  <audio
                    ref={audioRef}
                    src={activeAudio.localAudioUrl}
                    onTimeUpdate={(e) => setHtmlAudioTime(e.currentTarget.currentTime)}
                    onLoadedMetadata={(e) => setHtmlAudioDuration(e.currentTarget.duration)}
                    onEnded={() => setHtmlAudioPlaying(false)}
                    className="hidden"
                  />
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <button type="button" onClick={() => skipHtmlAudio(-15)} className="p-2 border border-slate-200 dark:border-slate-700 rounded-lg cursor-pointer text-xs inline-flex items-center gap-1">
                        <RotateCcw className="w-3.5 h-3.5" /> 15s
                      </button>
                      <button type="button" onClick={toggleHtmlAudio} className="px-4 py-2 bg-blue-700 text-white rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer">
                        {htmlAudioPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                        {htmlAudioPlaying ? 'Pause' : 'Play Audio'}
                      </button>
                      <button type="button" onClick={() => skipHtmlAudio(15)} className="p-2 border border-slate-200 dark:border-slate-700 rounded-lg cursor-pointer text-xs inline-flex items-center gap-1">
                        15s <RotateCw className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <span className="text-xs font-mono-num text-slate-500">
                      {formatAudioClock(htmlAudioTime)} / {formatAudioClock(htmlAudioDuration)}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={Math.max(1, htmlAudioDuration)}
                    value={htmlAudioTime}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      if (audioRef.current) audioRef.current.currentTime = val;
                      setHtmlAudioTime(val);
                    }}
                    className="w-full accent-blue-700"
                  />
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => (isPlayingSpeech ? stopSpeech() : playSpeechChapter(activeAudio, activeChapterIdx))}
                      className="px-4 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      {isPlayingSpeech ? <Square className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                      {isPlayingSpeech ? 'Stop Narrator' : 'Listen With Voice Narrator'}
                    </button>
                    <span className="text-xs text-slate-500">
                      Full 60-Minute Multi-Chapter Syllabus — Jump to any 12–15 min chapter below
                    </span>
                  </div>

                  {activeAudio.chapters && (
                    <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                      <div className="md:col-span-5 space-y-1.5">
                        {activeAudio.chapters.map((ch, idx) => (
                          <button
                            key={ch.title}
                            type="button"
                            onClick={() => {
                              setActiveChapterIdx(idx);
                              stopSpeech();
                            }}
                            className={`w-full text-left px-3 py-2 rounded-lg text-xs border cursor-pointer ${
                              activeChapterIdx === idx
                                ? 'bg-blue-50 dark:bg-blue-950/40 border-blue-600 font-semibold text-blue-800 dark:text-blue-200'
                                : 'bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800'
                            }`}
                          >
                            {ch.title}
                          </button>
                        ))}
                      </div>
                      <div className="md:col-span-7 p-4 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs leading-relaxed text-slate-700 dark:text-slate-300 space-y-2">
                        <p className="font-semibold text-slate-900 dark:text-white">
                          Synchronized Audio Script — {activeAudio.chapters[activeChapterIdx]?.title}
                        </p>
                        <p>{activeAudio.chapters[activeChapterIdx]?.narrationText}</p>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Upload Local Audiobook Form */}
            <form onSubmit={(e) => handlePublishLibraryItem('audiobook', e)} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold flex items-center gap-2">
                  <Upload className="w-4 h-4 text-blue-700 dark:text-blue-400" />
                  Upload 60-Min+ Finance Audiobook (MP3 / WAV / M4A / OGG)
                </h3>
                {!user && (
                  <button type="button" onClick={signInWithGoogle} className="text-xs font-semibold text-blue-700 hover:underline cursor-pointer">
                    Sign in to upload
                  </button>
                )}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs">
                <input
                  type="text"
                  value={libTitle}
                  onChange={(e) => setLibTitle(e.target.value)}
                  placeholder="Audiobook Title"
                  className="sm:col-span-2 px-3 py-2 border border-slate-200 dark:border-slate-700 rounded-lg bg-slate-50 dark:bg-slate-950"
                />
                <input
                  type="text"
                  value={libAuthor}
                  onChange={(e) => setLibAuthor(e.target.value)}
                  placeholder="Speaker / Author"
                  className="px-3 py-2 border border-slate-200 dark:border-slate-700 rounded-lg bg-slate-50 dark:bg-slate-950"
                />
                <input
                  type="number"
                  min={1}
                  max={600}
                  value={libDuration}
                  onChange={(e) => setLibDuration(Math.max(1, Number(e.target.value)))}
                  placeholder="Duration (min)"
                  className="px-3 py-2 font-mono-num border border-slate-200 dark:border-slate-700 rounded-lg bg-slate-50 dark:bg-slate-950"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs">
                <input
                  type="text"
                  value={libSummary}
                  onChange={(e) => setLibSummary(e.target.value)}
                  placeholder="Audiobook overview & topics covered..."
                  className="sm:col-span-3 px-3 py-2 border border-slate-200 dark:border-slate-700 rounded-lg bg-slate-50 dark:bg-slate-950"
                />
                <label className="px-3 py-2 border border-dashed border-slate-300 dark:border-slate-700 rounded-lg bg-slate-50 dark:bg-slate-950 flex items-center justify-center gap-1.5 cursor-pointer hover:border-blue-600 truncate">
                  <Headphones className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">{libFileName || 'Choose Audio File'}</span>
                  <input type="file" accept="audio/*" onChange={(e) => handleLibraryFilePick(e, 'audiobook')} className="hidden" />
                </label>
              </div>
              <button
                type="submit"
                disabled={uploadingLib || !user}
                className="px-4 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 disabled:opacity-40 rounded-lg cursor-pointer"
              >
                {uploadingLib ? 'Uploading...' : 'Publish Audiobook to Studio (+30 XP)'}
              </button>
            </form>

            {/* Audiobooks Shelf */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {allAudiobooks.map((ab) => (
                <div
                  key={ab.id}
                  className={`bg-white dark:bg-slate-900 border rounded-xl p-5 space-y-3 ${
                    activeAudio.id === ab.id ? 'border-blue-600' : 'border-slate-200 dark:border-slate-800'
                  }`}
                >
                  <p className="text-[11px] font-mono-num text-slate-500">
                    {ab.durationMinutes} MIN AUDIOBOOK · {ab.category}
                  </p>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">{ab.title}</h3>
                  <p className="text-xs text-slate-600 dark:text-slate-300">{ab.summary}</p>
                  <div className="flex items-center justify-between pt-2">
                    <button
                      type="button"
                      onClick={() => {
                        stopSpeech();
                        setActiveAudio(ab);
                        setActiveChapterIdx(0);
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg cursor-pointer"
                    >
                      <Headphones className="w-3.5 h-3.5" /> Load in Player
                    </button>
                    {!ab.isCurated && (
                      <button
                        type="button"
                        onClick={() => handleUpvoteLib(ab)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-mono-num border border-slate-200 dark:border-slate-700 rounded-lg cursor-pointer"
                      >
                        <ThumbsUp className="w-3 h-3" /> {ab.upvotes}
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  }

  // 5. Certificates
  if (section === 'certificates') {
    const matchedCert = certificates.find(
      (c) => c.verificationCode.toLowerCase() === verifyInput.trim().toLowerCase()
    );

    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4 pb-5 border-b border-slate-200 dark:border-slate-800 no-print">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Verifiable Course Certificates</h1>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
              Earned automatically when you complete published course lessons. Note: FINVERSE certificates are platform completion credentials, not statutory degrees.
            </p>
          </div>
          {certificates.length > 0 && (
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-blue-700 rounded-lg cursor-pointer"
            >
              <Printer className="w-4 h-4" /> Print Certificate
            </button>
          )}
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 flex flex-wrap items-center gap-3 no-print">
          <input
            type="text"
            value={verifyInput}
            onChange={(e) => setVerifyInput(e.target.value)}
            placeholder="Verify a Certificate ID (e.g. FINV-2026-...)"
            className="flex-1 min-w-[220px] px-3 py-2 text-xs font-mono-num border border-slate-200 dark:border-slate-700 rounded-lg bg-slate-50 dark:bg-slate-950"
          />
          {verifyInput.trim() && (
            <span className={`text-xs font-medium ${matchedCert ? 'text-emerald-700' : 'text-slate-500'}`}>
              {matchedCert ? `Verified: ${matchedCert.recipientName} — ${matchedCert.courseTitle}` : 'No matching certificate in your records'}
            </span>
          )}
        </div>

        {certificates.length === 0 ? (
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-10 text-center">
            <Award className="w-8 h-8 text-slate-400 mx-auto mb-3" />
            <p className="text-sm font-medium">No certificates earned yet</p>
            <p className="text-xs text-slate-500 mt-1">Complete any course lesson in Explore Courses to unlock your first verified FINVERSE certificate.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {certificates.map((cert) => (
              <div key={cert.verificationCode} className="bg-white dark:bg-slate-950 border-2 border-slate-900 dark:border-slate-300 rounded-xl p-8 space-y-4">
                <div className="flex justify-between items-start">
                  <span className="text-sm font-bold tracking-wider">FINVERSE ACADEMY</span>
                  <Award className="w-6 h-6 text-blue-700 dark:text-blue-400" />
                </div>
                <p className="text-xs text-slate-500">Certificate of Practical Completion</p>
                <p className="text-2xl font-bold text-slate-900 dark:text-white">{cert.recipientName}</p>
                <p className="text-sm text-slate-600 dark:text-slate-300">
                  has successfully completed <strong>{cert.courseTitle}</strong>
                </p>
                <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex justify-between text-xs font-mono-num text-slate-500">
                  <span>ID: {cert.verificationCode}</span>
                  <span>FINVERSE · The World of Practical Finance</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  // 6. Settings
  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="pb-5 border-b border-slate-200 dark:border-slate-800">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Preferences &amp; Account Settings</h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
          Update your educational background, language preference, daily goal, and display theme.
        </p>
      </div>

      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-5 text-sm">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1">Educational Background</label>
            <input
              type="text"
              value={settingsBg}
              onChange={(e) => setSettingsBg(e.target.value)}
              className="w-full px-3 py-2 text-xs border border-slate-200 dark:border-slate-700 rounded-lg bg-slate-50 dark:bg-slate-950"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1">Experience Level</label>
            <select
              value={settingsExp}
              onChange={(e) => setSettingsExp(e.target.value as ExperienceLevel)}
              className="w-full px-3 py-2 text-xs border border-slate-200 dark:border-slate-700 rounded-lg bg-slate-50 dark:bg-slate-950"
            >
              {(['Complete beginner', 'Basic knowledge', 'Intermediate', 'Advanced', 'Professional'] as ExperienceLevel[]).map((e) => (
                <option key={e} value={e}>{e}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1">Preferred Language</label>
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value as LanguageOption)}
              className="w-full px-3 py-2 text-xs border border-slate-200 dark:border-slate-700 rounded-lg bg-slate-50 dark:bg-slate-950"
            >
              <option value="English">English</option>
              <option value="Hinglish">Hinglish</option>
              <option value="Hindi">Hindi</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1">Daily Goal (Minutes)</label>
            <select
              value={settingsGoal}
              onChange={(e) => setSettingsGoal(Number(e.target.value))}
              className="w-full px-3 py-2 text-xs border border-slate-200 dark:border-slate-700 rounded-lg bg-slate-50 dark:bg-slate-950 font-mono-num"
            >
              {[15, 30, 45, 60, 90].map((m) => (
                <option key={m} value={m}>{m} minutes</option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-slate-200 dark:border-slate-800">
          <button
            type="button"
            onClick={toggleTheme}
            className="px-4 py-2 text-xs font-medium border border-slate-200 dark:border-slate-700 rounded-lg cursor-pointer"
          >
            Theme: {theme === 'light' ? 'White-First Light Mode' : 'Slate Dark Mode'} (Switch)
          </button>

          <div className="flex items-center gap-3">
            {user && (
              <>
                <button
                  type="button"
                  onClick={() =>
                    saveOnboarding({
                      educationBackground: settingsBg,
                      experienceLevel: settingsExp,
                      learningObjectives: profile?.learningObjectives || ['Learn accounting'],
                      languagePreference: language,
                      dailyGoalMinutes: settingsGoal,
                    })
                  }
                  className="px-4 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg cursor-pointer"
                >
                  Save Preferences
                </button>
                <button
                  type="button"
                  onClick={signOutUser}
                  className="px-4 py-2 text-xs font-medium text-red-700 border border-red-300 rounded-lg cursor-pointer"
                >
                  Sign Out
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
