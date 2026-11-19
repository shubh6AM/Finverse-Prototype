'use client';

import React, { createContext, useContext, useEffect, useState, useCallback, useRef } from 'react';
import {
  GoogleAuthProvider,
  User,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
} from 'firebase/auth';
import {
  doc,
  getDoc,
  setDoc,
  updateDoc,
  collection,
  query,
  where,
  onSnapshot,
  addDoc,
  serverTimestamp,
  orderBy,
  limit,
} from 'firebase/firestore';
import {
  auth,
  db,
  googleProvider,
  BOOTSTRAPPED_ADMIN_EMAIL,
  OperationType,
  handleFirestoreError,
  testFirestoreConnection,
  setWorkspaceAccessToken,
  clearWorkspaceAccessToken,
} from '@/lib/firebase';
import {
  AssessmentAttemptRecord,
  CertificateRecord,
  ExperienceLevel,
  LanguageOption,
  LessonProgressRecord,
  UserProfile,
} from '@/lib/types';
import { getLevelTitleFromXP } from '@/lib/finance-math';

interface LeaderboardRow {
  userId: string;
  displayName: string;
  xp: number;
  streakDays: number;
  levelTitle: string;
}

interface AnnouncementRow {
  id: string;
  title: string;
  body: string;
  priority: 'info' | 'important';
}

export interface StudyLogRow {
  dateKey: string;
  secondsSpent: number;
}

export interface AdminCurriculumRow {
  id: string;
  itemType: 'course' | 'lesson' | 'question';
  title: string;
  parentId: string;
  status: 'draft' | 'review' | 'published' | 'archived';
  educationLevel: string;
  qualification: string;
  difficulty: 'Beginner' | 'Elementary' | 'Intermediate' | 'Advanced' | 'Expert';
  sourceVersion: string;
  contentSummary: string;
  authorId: string;
}

interface FinverseContextValue {
  user: User | null;
  authReady: boolean;
  isAdmin: boolean;
  guestMode: boolean;
  setGuestMode: (val: boolean) => void;
  profile: UserProfile | null;
  progressMap: Record<string, LessonProgressRecord>;
  assessments: AssessmentAttemptRecord[];
  certificates: CertificateRecord[];
  leaderboard: LeaderboardRow[];
  announcements: AnnouncementRow[];
  adminCurriculumItems: AdminCurriculumRow[];
  studyLogs: StudyLogRow[];
  todayStudySeconds: number;
  timerRunning: boolean;
  toggleTimer: () => void;
  theme: 'light' | 'dark';
  toggleTheme: () => void;
  language: LanguageOption;
  setLanguage: (lang: LanguageOption) => Promise<void>;
  workspaceAccessToken: string | null;
  connectGoogleWorkspace: () => Promise<string | null>;
  signInWithGoogle: () => Promise<void>;
  signOutUser: () => Promise<void>;
  saveOnboarding: (data: {
    educationBackground: string;
    experienceLevel: ExperienceLevel;
    learningObjectives: string[];
    languagePreference: LanguageOption;
    dailyGoalMinutes: number;
  }) => Promise<void>;
  updateLessonProgress: (params: {
    lessonId: string;
    courseId: string;
    status: 'not_started' | 'in_progress' | 'completed';
    minutesToAdd?: number;
    notes?: string;
  }) => Promise<void>;
  recordAssessment: (attempt: Omit<AssessmentAttemptRecord, 'userId' | 'createdAt' | 'id'>) => Promise<void>;
  awardXP: (xpDelta: number) => Promise<void>;
  saveSimulationSnapshot: (
    simType: 'stock_market' | 'business_game' | 'accounting_lab' | 'modelling' | 'ib_ma',
    cashBalance: number,
    equityValue: number,
    turnOrQuarter: number,
    data: Record<string, unknown>
  ) => Promise<void>;
  issueCertificateIfEligible: (courseId: string, courseTitle: string) => Promise<void>;
  toastMessage: string | null;
  showToast: (msg: string) => void;
}

const FinverseContext = createContext<FinverseContextValue | undefined>(undefined);

function getTodayDateKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function FinverseProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [guestMode, setGuestMode] = useState(false);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [progressMap, setProgressMap] = useState<Record<string, LessonProgressRecord>>({});
  const [assessments, setAssessments] = useState<AssessmentAttemptRecord[]>([]);
  const [certificates, setCertificates] = useState<CertificateRecord[]>([]);
  const [leaderboard, setLeaderboard] = useState<LeaderboardRow[]>([]);
  const [announcements, setAnnouncements] = useState<AnnouncementRow[]>([]);
  const [adminCurriculumItems, setAdminCurriculumItems] = useState<AdminCurriculumRow[]>([]);
  const [studyLogs, setStudyLogs] = useState<StudyLogRow[]>([]);
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [guestLanguage, setGuestLanguage] = useState<LanguageOption>('English');
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [workspaceAccessToken, setWorkspaceTokenState] = useState<string | null>(null);

  // Daily Active Study Timer (with Pause & Resume)
  const [timerRunning, setTimerRunning] = useState<boolean>(true);
  const [todayStudySeconds, setTodayStudySeconds] = useState<number>(() => {
    if (typeof window === 'undefined') return 0;
    const saved = window.localStorage.getItem(`finverse_study_${getTodayDateKey()}`);
    const parsed = saved ? Number(saved) : 0;
    return Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
  });
  const unsyncedMinutesSecondsRef = useRef<number>(0);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 3600);
  }, []);

  useEffect(() => {
    testFirestoreConnection();
  }, []);

  const syncStudyTimeToFirestore = useCallback(
    async (totalSecondsToday: number, minutesDelta: number) => {
      if (!user || !user.emailVerified) return;
      const dateKey = getTodayDateKey();
      const logRef = doc(db, 'users', user.uid, 'study_logs', dateKey);
      try {
        const snap = await getDoc(logRef);
        const bounded = Math.min(86400, Math.max(0, Math.round(totalSecondsToday)));
        if (!snap.exists()) {
          await setDoc(logRef, {
            userId: user.uid,
            dateKey,
            secondsSpent: bounded,
            updatedAt: serverTimestamp(),
          });
        } else {
          const existingSecs = (snap.data().secondsSpent as number) || 0;
          await updateDoc(logRef, {
            secondsSpent: Math.max(existingSecs, bounded),
            updatedAt: serverTimestamp(),
          });
        }

        if (minutesDelta > 0 && profile) {
          await updateDoc(doc(db, 'users', user.uid), {
            studyMinutesTotal: profile.studyMinutesTotal + minutesDelta,
            updatedAt: serverTimestamp(),
          });
        }
      } catch (err) {
        console.error('Study log sync warning:', err);
      }
    },
    [user, profile]
  );

  // Active 1-second study timer ticker
  useEffect(() => {
    if (!timerRunning) return;
    const interval = setInterval(() => {
      setTodayStudySeconds((prev) => {
        const next = Math.min(86400, prev + 1);
        if (typeof window !== 'undefined') {
          window.localStorage.setItem(`finverse_study_${getTodayDateKey()}`, String(next));
        }
        unsyncedMinutesSecondsRef.current += 1;
        if (unsyncedMinutesSecondsRef.current >= 60) {
          unsyncedMinutesSecondsRef.current = 0;
          void syncStudyTimeToFirestore(next, 1);
        }
        return next;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [timerRunning, syncStudyTimeToFirestore]);

  const toggleTimer = useCallback(() => {
    setTimerRunning((prev) => {
      const next = !prev;
      if (!next) {
        void syncStudyTimeToFirestore(todayStudySeconds, 0);
        showToast('Study timer paused');
      } else {
        showToast('Study timer resumed');
      }
      return next;
    });
  }, [todayStudySeconds, syncStudyTimeToFirestore, showToast]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => {
      const next = prev === 'light' ? 'dark' : 'light';
      if (typeof document !== 'undefined') {
        document.documentElement.classList.toggle('dark', next === 'dark');
      }
      return next;
    });
  }, []);

  // Auth listener & initial profile bootstrap
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      if (!firebaseUser) {
        clearWorkspaceAccessToken();
        setWorkspaceTokenState(null);
        setProfile(null);
        setIsAdmin(false);
        setProgressMap({});
        setAssessments([]);
        setCertificates([]);
        setStudyLogs([]);
        setAuthReady(true);
        return;
      }

      setGuestMode(false);
      let adminFlag =
        Boolean(firebaseUser.emailVerified) &&
        firebaseUser.email?.toLowerCase() === BOOTSTRAPPED_ADMIN_EMAIL.toLowerCase();

      if (!adminFlag) {
        try {
          const adminDoc = await getDoc(doc(db, 'admins', firebaseUser.uid));
          if (adminDoc.exists()) adminFlag = true;
        } catch {
          // Non-admin user
        }
      }
      setIsAdmin(adminFlag);

      const profileRef = doc(db, 'users', firebaseUser.uid);
      try {
        const snap = await getDoc(profileRef);
        if (!snap.exists()) {
          const displayName = (firebaseUser.displayName || 'FINVERSE Learner').slice(0, 100);
          const initialProfile = {
            userId: firebaseUser.uid,
            displayName,
            educationBackground: 'Undergraduate',
            experienceLevel: 'Basic knowledge' as ExperienceLevel,
            languagePreference: 'English' as LanguageOption,
            learningObjectives: ['Learn accounting', 'Learn stock market investing'],
            dailyGoalMinutes: 30,
            xp: 0,
            streakDays: 1,
            levelTitle: 'Finance Explorer',
            onboardingCompleted: false,
            studyMinutesTotal: 0,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          };
          await setDoc(profileRef, initialProfile);

          const privateRef = doc(db, 'users', firebaseUser.uid, 'private', 'info');
          await setDoc(privateRef, {
            userId: firebaseUser.uid,
            email: firebaseUser.email || 'unknown@finverse.edu',
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });

          const lbRef = doc(db, 'leaderboard', firebaseUser.uid);
          await setDoc(lbRef, {
            userId: firebaseUser.uid,
            displayName,
            xp: 0,
            streakDays: 1,
            levelTitle: 'Finance Explorer',
            updatedAt: serverTimestamp(),
          });
        }
      } catch (err) {
        console.error('Bootstrap profile warning:', err);
      }

      setAuthReady(true);
    });

    return () => unsub();
  }, []);

  // Firestore real-time listeners when authenticated
  useEffect(() => {
    if (!authReady || !user) return;

    const profilePath = `users/${user.uid}`;
    const unsubProfile = onSnapshot(
      doc(db, 'users', user.uid),
      (snap) => {
        if (snap.exists()) {
          setProfile(snap.data() as UserProfile);
        }
      },
      (err) => handleFirestoreError(err, OperationType.GET, profilePath)
    );

    const progressPath = `users/${user.uid}/progress`;
    const unsubProgress = onSnapshot(
      query(collection(db, 'users', user.uid, 'progress'), where('userId', '==', user.uid)),
      (snap) => {
        const nextMap: Record<string, LessonProgressRecord> = {};
        snap.docs.forEach((d) => {
          const data = d.data() as LessonProgressRecord;
          nextMap[data.lessonId] = data;
        });
        setProgressMap(nextMap);
      },
      (err) => handleFirestoreError(err, OperationType.LIST, progressPath)
    );

    const assessPath = `users/${user.uid}/assessments`;
    const unsubAssess = onSnapshot(
      query(
        collection(db, 'users', user.uid, 'assessments'),
        where('userId', '==', user.uid),
        limit(50)
      ),
      (snap) => {
        const rows = snap.docs.map((d) => ({ id: d.id, ...(d.data() as AssessmentAttemptRecord) }));
        setAssessments(rows);
      },
      (err) => handleFirestoreError(err, OperationType.LIST, assessPath)
    );

    const certPath = `users/${user.uid}/certificates`;
    const unsubCerts = onSnapshot(
      query(collection(db, 'users', user.uid, 'certificates'), where('userId', '==', user.uid)),
      (snap) => {
        setCertificates(snap.docs.map((d) => ({ id: d.id, ...(d.data() as CertificateRecord) })));
      },
      (err) => handleFirestoreError(err, OperationType.LIST, certPath)
    );

    const studyLogsPath = `users/${user.uid}/study_logs`;
    const unsubStudyLogs = onSnapshot(
      query(collection(db, 'users', user.uid, 'study_logs'), where('userId', '==', user.uid), limit(14)),
      (snap) => {
        const rows = snap.docs.map((d) => d.data() as StudyLogRow);
        setStudyLogs(rows);
        const todayKey = getTodayDateKey();
        const todayEntry = rows.find((r) => r.dateKey === todayKey);
        if (todayEntry) {
          setTodayStudySeconds((prev) => Math.max(prev, todayEntry.secondsSpent));
        }
      },
      (err) => handleFirestoreError(err, OperationType.LIST, studyLogsPath)
    );

    const unsubLeaderboard = onSnapshot(
      query(collection(db, 'leaderboard'), where('xp', '>=', 0), orderBy('xp', 'desc'), limit(20)),
      (snap) => {
        setLeaderboard(snap.docs.map((d) => d.data() as LeaderboardRow));
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'leaderboard')
    );

    const unsubAnnouncements = onSnapshot(
      query(collection(db, 'announcements'), where('priority', 'in', ['info', 'important']), limit(10)),
      (snap) => {
        setAnnouncements(
          snap.docs.map((d) => ({
            id: d.id,
            ...(d.data() as Omit<AnnouncementRow, 'id'>),
          }))
        );
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'announcements')
    );

    const curriculumQuery = isAdmin
      ? query(collection(db, 'curriculum_items'), limit(100))
      : query(collection(db, 'curriculum_items'), where('status', '==', 'published'), limit(100));

    const unsubCurriculum = onSnapshot(
      curriculumQuery,
      (snap) => {
        setAdminCurriculumItems(
          snap.docs.map((d) => ({
            id: d.id,
            ...(d.data() as Omit<AdminCurriculumRow, 'id'>),
          }))
        );
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'curriculum_items')
    );

    return () => {
      unsubProfile();
      unsubProgress();
      unsubAssess();
      unsubCerts();
      unsubStudyLogs();
      unsubLeaderboard();
      unsubAnnouncements();
      unsubCurriculum();
    };
  }, [authReady, user, isAdmin]);

  const connectGoogleWorkspace = useCallback(async (): Promise<string | null> => {
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const credential = GoogleAuthProvider.credentialFromResult(result);
      const token = credential?.accessToken || null;
      setWorkspaceAccessToken(token);
      setWorkspaceTokenState(token);
      if (token) {
        showToast('Connected to Google Workspace');
      } else {
        showToast('Signed in to FINVERSE');
      }
      return token;
    } catch (error) {
      const code =
        typeof error === 'object' && error !== null && 'code' in error
          ? String((error as { code?: unknown }).code)
          : '';
      if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
        showToast('Sign-in cancelled. Click Sign in with Google whenever you are ready.');
        return null;
      }
      if (code === 'auth/popup-blocked') {
        console.warn('Google sign-in popup blocked by browser:', code);
        showToast('Popup was blocked by your browser. Allow popups for this site and try again.');
        return null;
      }
      console.warn('Google sign-in failed:', code || error);
      showToast('Unable to complete Google sign-in right now. Please try again.');
      return null;
    }
  }, [showToast]);

  const signInWithGoogle = useCallback(async () => {
    await connectGoogleWorkspace();
  }, [connectGoogleWorkspace]);

  const signOutUser = useCallback(async () => {
    clearWorkspaceAccessToken();
    setWorkspaceTokenState(null);
    await signOut(auth);
    setGuestMode(false);
    showToast('Signed out');
  }, [showToast]);

  const language: LanguageOption = profile?.languagePreference || guestLanguage;

  const setLanguage = useCallback(
    async (lang: LanguageOption) => {
      setGuestLanguage(lang);
      if (!user || !profile) return;
      const path = `users/${user.uid}`;
      try {
        await updateDoc(doc(db, 'users', user.uid), {
          languagePreference: lang,
          updatedAt: serverTimestamp(),
        });
        showToast(`Language switched to ${lang}`);
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, path);
      }
    },
    [user, profile, showToast]
  );

  const awardXP = useCallback(
    async (xpDelta: number) => {
      if (!user || !profile || xpDelta <= 0) return;
      const clampedDelta = Math.min(2000, Math.round(xpDelta));
      const newXP = profile.xp + clampedDelta;
      const newLevel = getLevelTitleFromXP(newXP);
      try {
        await updateDoc(doc(db, 'users', user.uid), {
          xp: newXP,
          levelTitle: newLevel,
          updatedAt: serverTimestamp(),
        });
        await updateDoc(doc(db, 'leaderboard', user.uid), {
          xp: newXP,
          levelTitle: newLevel,
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `users/${user.uid}`);
      }
    },
    [user, profile]
  );

  const saveOnboarding = useCallback(
    async (data: {
      educationBackground: string;
      experienceLevel: ExperienceLevel;
      learningObjectives: string[];
      languagePreference: LanguageOption;
      dailyGoalMinutes: number;
    }) => {
      if (!user || !profile) return;
      const path = `users/${user.uid}`;
      const nextXP = profile.xp + (profile.onboardingCompleted ? 0 : 50);
      try {
        await updateDoc(doc(db, 'users', user.uid), {
          educationBackground: data.educationBackground.slice(0, 64),
          experienceLevel: data.experienceLevel,
          learningObjectives: data.learningObjectives.slice(0, 12),
          languagePreference: data.languagePreference,
          dailyGoalMinutes: data.dailyGoalMinutes,
          onboardingCompleted: true,
          xp: nextXP,
          levelTitle: getLevelTitleFromXP(nextXP),
          updatedAt: serverTimestamp(),
        });
        await updateDoc(doc(db, 'leaderboard', user.uid), {
          xp: nextXP,
          levelTitle: getLevelTitleFromXP(nextXP),
          updatedAt: serverTimestamp(),
        });
        showToast('Personalized learning roadmap saved');
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, path);
      }
    },
    [user, profile, showToast]
  );

  const updateLessonProgress = useCallback(
    async ({
      lessonId,
      courseId,
      status,
      minutesToAdd = 0,
      notes,
    }: {
      lessonId: string;
      courseId: string;
      status: 'not_started' | 'in_progress' | 'completed';
      minutesToAdd?: number;
      notes?: string;
    }) => {
      if (!user) {
        showToast('Sign in with Google to persist lesson progress');
        return;
      }
      const existing = progressMap[lessonId];
      const docPath = `users/${user.uid}/progress/${lessonId}`;
      const nextMinutes = (existing?.timeSpentMinutes || 0) + Math.max(0, Math.round(minutesToAdd));
      const safeNotes = (notes !== undefined ? notes : existing?.notes || '').slice(0, 4000);

      try {
        if (!existing) {
          await setDoc(doc(db, 'users', user.uid, 'progress', lessonId), {
            userId: user.uid,
            lessonId,
            courseId,
            status,
            timeSpentMinutes: nextMinutes,
            notes: safeNotes,
            ...(status === 'completed' ? { completedAt: serverTimestamp() } : {}),
            updatedAt: serverTimestamp(),
          });
        } else {
          await updateDoc(doc(db, 'users', user.uid, 'progress', lessonId), {
            status,
            timeSpentMinutes: nextMinutes,
            notes: safeNotes,
            ...(status === 'completed' ? { completedAt: serverTimestamp() } : {}),
            updatedAt: serverTimestamp(),
          });
        }

        if (profile) {
          const wasCompleted = existing?.status === 'completed';
          const xpReward = status === 'completed' && !wasCompleted ? 100 : 0;
          const nextXP = profile.xp + xpReward;
          const nextStudy = profile.studyMinutesTotal + Math.max(0, Math.round(minutesToAdd));
          await updateDoc(doc(db, 'users', user.uid), {
            xp: nextXP,
            studyMinutesTotal: nextStudy,
            levelTitle: getLevelTitleFromXP(nextXP),
            updatedAt: serverTimestamp(),
          });
          if (xpReward > 0) {
            await updateDoc(doc(db, 'leaderboard', user.uid), {
              xp: nextXP,
              levelTitle: getLevelTitleFromXP(nextXP),
              updatedAt: serverTimestamp(),
            });
            showToast('Lesson completed! +100 XP earned');
          }
        }
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, docPath);
      }
    },
    [user, profile, progressMap, showToast]
  );

  const issueCertificateIfEligible = useCallback(
    async (courseId: string, courseTitle: string) => {
      if (!user || !profile) return;
      const alreadyIssued = certificates.some((c) => c.courseId === courseId);
      if (alreadyIssued) return;
      const certId = `cert_${courseId}_${user.uid.slice(0, 8)}`;
      const code = `FINV-${new Date().getFullYear()}-${user.uid.slice(0, 4).toUpperCase()}-${courseId.slice(0, 4).toUpperCase()}`;
      try {
        await setDoc(doc(db, 'users', user.uid, 'certificates', certId), {
          userId: user.uid,
          courseId,
          courseTitle: courseTitle.slice(0, 200),
          recipientName: profile.displayName.slice(0, 100),
          verificationCode: code,
          issuedAt: serverTimestamp(),
        });
        showToast(`Certificate issued for ${courseTitle}`);
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, `users/${user.uid}/certificates/${certId}`);
      }
    },
    [user, profile, certificates, showToast]
  );

  const recordAssessment = useCallback(
    async (attempt: Omit<AssessmentAttemptRecord, 'userId' | 'createdAt' | 'id'>) => {
      if (!user) {
        showToast('Sign in to save quiz results to your transcript');
        return;
      }
      const path = `users/${user.uid}/assessments`;
      try {
        await addDoc(collection(db, 'users', user.uid, 'assessments'), {
          userId: user.uid,
          quizId: attempt.quizId,
          title: attempt.title.slice(0, 200),
          category: attempt.category.slice(0, 80),
          score: attempt.score,
          totalMarks: attempt.totalMarks,
          percentage: attempt.percentage,
          correctCount: attempt.correctCount,
          incorrectCount: attempt.incorrectCount,
          unattemptedCount: attempt.unattemptedCount,
          timeTakenSeconds: attempt.timeTakenSeconds,
          weakTopics: attempt.weakTopics.slice(0, 20),
          ...(attempt.examMode ? { examMode: attempt.examMode } : {}),
          ...(attempt.proctorViolations !== undefined
            ? { proctorViolations: attempt.proctorViolations }
            : {}),
          createdAt: serverTimestamp(),
        });

        const xpEarned = attempt.examMode === 'proctored_final' ? 300 : attempt.percentage >= 70 ? 150 : 60;
        await awardXP(xpEarned);
        showToast(`Assessment saved! +${xpEarned} XP`);
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, path);
      }
    },
    [user, awardXP, showToast]
  );

  const saveSimulationSnapshot = useCallback(
    async (
      simType: 'stock_market' | 'business_game' | 'accounting_lab' | 'modelling' | 'ib_ma',
      cashBalance: number,
      equityValue: number,
      turnOrQuarter: number,
      data: Record<string, unknown>
    ) => {
      if (!user) return;
      const simDocRef = doc(db, 'users', user.uid, 'simulations', simType);
      const path = `users/${user.uid}/simulations/${simType}`;
      try {
        const snap = await getDoc(simDocRef);
        if (!snap.exists()) {
          await setDoc(simDocRef, {
            userId: user.uid,
            simType,
            cashBalance,
            equityValue,
            turnOrQuarter,
            data,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } else {
          await updateDoc(simDocRef, {
            cashBalance,
            equityValue,
            turnOrQuarter,
            data,
            updatedAt: serverTimestamp(),
          });
        }
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, path);
      }
    },
    [user]
  );

  return (
    <FinverseContext.Provider
      value={{
        user,
        authReady,
        isAdmin,
        guestMode,
        setGuestMode,
        profile,
        progressMap,
        assessments,
        certificates,
        leaderboard,
        announcements,
        adminCurriculumItems,
        studyLogs,
        todayStudySeconds,
        timerRunning,
        toggleTimer,
        theme,
        toggleTheme,
        language,
        setLanguage,
        workspaceAccessToken,
        connectGoogleWorkspace,
        signInWithGoogle,
        signOutUser,
        saveOnboarding,
        updateLessonProgress,
        recordAssessment,
        awardXP,
        saveSimulationSnapshot,
        issueCertificateIfEligible,
        toastMessage,
        showToast,
      }}
    >
      {children}
    </FinverseContext.Provider>
  );
}

export function useFinverse() {
  const ctx = useContext(FinverseContext);
  if (!ctx) {
    throw new Error('useFinverse must be used inside FinverseProvider');
  }
  return ctx;
}
