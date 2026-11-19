'use client';

import React, { useCallback, useEffect, useState } from 'react';
import {
  AlertTriangle,
  Bookmark,
  Calendar,
  CheckCircle2,
  CheckSquare,
  Circle,
  ExternalLink,
  FileSpreadsheet,
  FolderOpen,
  HardDrive,
  Loader2,
  Mail,
  Plus,
  RefreshCw,
  Search,
  Send,
  Square,
  Table2,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { useFinverse } from './FinverseProvider';

type WorkspaceTab = 'drive' | 'gmail' | 'calendar' | 'tasks' | 'sheets' | 'ledger';

interface DriveFileItem {
  id: string;
  name: string;
  mimeType: string;
  modifiedTime?: string;
  webViewLink?: string;
  size?: string;
}

interface GmailItem {
  id: string;
  threadId: string;
  subject: string;
  from: string;
  date: string;
  snippet: string;
}

interface CalendarEventItem {
  id: string;
  summary?: string;
  description?: string;
  htmlLink?: string;
  start?: { dateTime?: string; date?: string };
  end?: { dateTime?: string; date?: string };
}

interface TaskListItem {
  id: string;
  title: string;
}

interface TaskItem {
  id: string;
  title: string;
  notes?: string;
  due?: string;
  status: 'needsAction' | 'completed';
}

interface SheetFileItem {
  id: string;
  name: string;
  modifiedTime?: string;
  webViewLink?: string;
}

interface SheetPreviewData {
  spreadsheetId: string;
  title: string;
  spreadsheetUrl: string;
  sheetTitles: string[];
  activeSheet: string;
  values: string[][];
}

interface StudyRecordRow {
  id: number;
  moduleCode: string;
  title: string;
  score: number;
  maxScore: number;
  studyMinutes: number;
  notes: string;
  recordedDate: string;
}

interface WorkspaceLinkRow {
  id: number;
  provider: string;
  externalId: string;
  title: string;
  url: string;
  summary: string;
}

interface PendingConfirmAction {
  title: string;
  description: string;
  confirmLabel: string;
  destructive?: boolean;
  onConfirm: () => Promise<void>;
}

function formatIsoDate(iso?: string): string {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function formatBytes(sizeStr?: string): string {
  if (!sizeStr) return 'Google Doc';
  const bytes = Number(sizeStr);
  if (!Number.isFinite(bytes) || bytes <= 0) return '—';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default function WorkspaceHubView() {
  const {
    user,
    profile,
    assessments,
    todayStudySeconds,
    workspaceAccessToken,
    connectGoogleWorkspace,
    showToast,
  } = useFinverse();

  const [activeTab, setActiveTab] = useState<WorkspaceTab>('drive');
  const [isConnecting, setIsConnecting] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);
  const [pendingAction, setPendingAction] = useState<PendingConfirmAction | null>(null);
  const [executingConfirm, setExecutingConfirm] = useState(false);

  // Drive state
  const [driveFiles, setDriveFiles] = useState<DriveFileItem[]>([]);
  const [driveQuery, setDriveQuery] = useState('');
  const [newDriveName, setNewDriveName] = useState('FINVERSE_NISM_XV_Notes.txt');
  const [newDriveContent, setNewDriveContent] = useState(
    'NISM Series-XV Key Revision Notes:\n- Pass score: 60% (60/100 marks), Negative marking: -0.25.\n- WACC = (E/V)*Ke + (D/V)*Kd*(1-t).\n- PEG Ratio = (P/E) / Expected EPS Growth Rate.'
  );

  // Gmail state
  const [gmailMessages, setGmailMessages] = useState<GmailItem[]>([]);
  const [gmailQuery, setGmailQuery] = useState('');
  const [mailToDraft, setMailToDraft] = useState<string | null>(null);
  const [mailSubject, setMailSubject] = useState('FINVERSE Study & NISM XV Progress Report');
  const [mailBodyDraft, setMailBodyDraft] = useState<string | null>(null);

  const mailTo = mailToDraft ?? user?.email ?? '';
  const defaultMailBody = `FINVERSE Learning Summary\n\nLearner: ${profile?.displayName || user?.displayName || 'FINVERSE Learner'}\nCurrent Level: ${profile?.levelTitle || 'Finance Explorer'} (${profile?.xp || 0} XP)\nStudy Time Today: ${Math.round(todayStudySeconds / 60)} min\nAssessments Completed: ${assessments.length}\n\nNext Goal: Complete NISM Series-XV CBT Mock Exam and review Valuation Formulas.`;
  const mailBody = mailBodyDraft ?? defaultMailBody;

  // Calendar state
  const [calendarEvents, setCalendarEvents] = useState<CalendarEventItem[]>([]);
  const [eventTitle, setEventTitle] = useState('NISM Series-XV Full Mock Exam Session');
  const [eventStart, setEventStart] = useState(() => {
    const d = new Date(Date.now() + 2 * 60 * 60 * 1000);
    return d.toISOString().slice(0, 16);
  });
  const [eventDurationMin, setEventDurationMin] = useState(120);
  const [eventDescription, setEventDescription] = useState(
    '100-mark CBT Mock Exam practice inside FINVERSE NISM Series-XV Academy.'
  );

  // Tasks state
  const [taskLists, setTaskLists] = useState<TaskListItem[]>([]);
  const [selectedTaskListId, setSelectedTaskListId] = useState('');
  const [tasks, setTasks] = useState<TaskItem[]>([]);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskNotes, setNewTaskNotes] = useState('');
  const [newTaskDue, setNewTaskDue] = useState('');

  // Sheets state
  const [sheetFiles, setSheetFiles] = useState<SheetFileItem[]>([]);
  const [selectedSheet, setSelectedSheet] = useState<SheetPreviewData | null>(null);
  const [newSheetTitle, setNewSheetTitle] = useState('FINVERSE Finance & NISM XV Tracker');
  const [appendModule, setAppendModule] = useState('NISM-XV Ch 10');
  const [appendTopic, setAppendTopic] = useState('DCF & Relative Valuation');
  const [appendScore, setAppendScore] = useState('84');
  const [appendNotes, setAppendNotes] = useState('Completed practice set with calculator');

  // Relational Study Ledger state (backed by Cloud SQL PostgreSQL)
  const [studyRecords, setStudyRecords] = useState<StudyRecordRow[]>([]);
  const [pinnedLinks, setPinnedLinks] = useState<WorkspaceLinkRow[]>([]);
  const [ledgerModule, setLedgerModule] = useState('NISM-XV Ch 8');
  const [ledgerTitle, setLedgerTitle] = useState('');
  const [ledgerScore, setLedgerScore] = useState('80');
  const [ledgerMaxScore, setLedgerMaxScore] = useState('100');
  const [ledgerMinutes, setLedgerMinutes] = useState('45');
  const [ledgerNotes, setLedgerNotes] = useState('');

  const handleGoogleSignIn = async () => {
    setIsConnecting(true);
    setErrorBanner(null);
    try {
      await connectGoogleWorkspace();
    } finally {
      setIsConnecting(false);
    }
  };

  const getFirebaseIdToken = useCallback(async (): Promise<string | null> => {
    if (!user) return null;
    try {
      return await user.getIdToken();
    } catch {
      return null;
    }
  }, [user]);

  const loadDrive = useCallback(async () => {
    if (!workspaceAccessToken) return;
    setLoading(true);
    setErrorBanner(null);
    try {
      const qs = driveQuery.trim() ? `?q=${encodeURIComponent(driveQuery.trim())}` : '';
      const res = await fetch(`/api/workspace/drive${qs}`, {
        headers: { Authorization: `Bearer ${workspaceAccessToken}` },
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error?.message || data?.error || 'Unable to load Google Drive files.');
      }
      setDriveFiles(Array.isArray(data.files) ? data.files : []);
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Unable to load Google Drive.');
    } finally {
      setLoading(false);
    }
  }, [workspaceAccessToken, driveQuery]);

  const loadGmail = useCallback(async () => {
    if (!workspaceAccessToken) return;
    setLoading(true);
    setErrorBanner(null);
    try {
      const qs = gmailQuery.trim() ? `?q=${encodeURIComponent(gmailQuery.trim())}` : '';
      const res = await fetch(`/api/workspace/gmail${qs}`, {
        headers: { Authorization: `Bearer ${workspaceAccessToken}` },
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error?.message || data?.error || 'Unable to load Gmail messages.');
      }
      setGmailMessages(Array.isArray(data.messages) ? data.messages : []);
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Unable to load Gmail.');
    } finally {
      setLoading(false);
    }
  }, [workspaceAccessToken, gmailQuery]);

  const loadCalendar = useCallback(async () => {
    if (!workspaceAccessToken) return;
    setLoading(true);
    setErrorBanner(null);
    try {
      const res = await fetch('/api/workspace/calendar', {
        headers: { Authorization: `Bearer ${workspaceAccessToken}` },
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error?.message || data?.error || 'Unable to load Google Calendar.');
      }
      setCalendarEvents(Array.isArray(data.items) ? data.items : []);
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Unable to load Google Calendar.');
    } finally {
      setLoading(false);
    }
  }, [workspaceAccessToken]);

  const loadTasks = useCallback(
    async (listIdOverride?: string) => {
      if (!workspaceAccessToken) return;
      setLoading(true);
      setErrorBanner(null);
      try {
        const listId = listIdOverride ?? selectedTaskListId;
        const qs = listId ? `?taskListId=${encodeURIComponent(listId)}` : '';
        const res = await fetch(`/api/workspace/tasks${qs}`, {
          headers: { Authorization: `Bearer ${workspaceAccessToken}` },
        });
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data?.error?.message || data?.error || 'Unable to load Google Tasks.');
        }
        setTaskLists(Array.isArray(data.lists) ? data.lists : []);
        if (data.activeListId) setSelectedTaskListId(data.activeListId);
        setTasks(Array.isArray(data.tasks) ? data.tasks : []);
      } catch (err) {
        setErrorBanner(err instanceof Error ? err.message : 'Unable to load Google Tasks.');
      } finally {
        setLoading(false);
      }
    },
    [workspaceAccessToken, selectedTaskListId]
  );

  const loadSheetsList = useCallback(async () => {
    if (!workspaceAccessToken) return;
    setLoading(true);
    setErrorBanner(null);
    try {
      const res = await fetch('/api/workspace/sheets', {
        headers: { Authorization: `Bearer ${workspaceAccessToken}` },
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error?.message || data?.error || 'Unable to load Google Sheets.');
      }
      setSheetFiles(Array.isArray(data.files) ? data.files : []);
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Unable to load Google Sheets.');
    } finally {
      setLoading(false);
    }
  }, [workspaceAccessToken]);

  const openSpreadsheet = useCallback(
    async (spreadsheetId: string, sheetName?: string) => {
      if (!workspaceAccessToken) return;
      setLoading(true);
      setErrorBanner(null);
      try {
        const params = new URLSearchParams({ spreadsheetId });
        if (sheetName) params.set('sheetName', sheetName);
        const res = await fetch(`/api/workspace/sheets?${params.toString()}`, {
          headers: { Authorization: `Bearer ${workspaceAccessToken}` },
        });
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data?.error?.message || data?.error || 'Unable to read spreadsheet.');
        }
        setSelectedSheet(data as SheetPreviewData);
      } catch (err) {
        setErrorBanner(err instanceof Error ? err.message : 'Unable to preview spreadsheet.');
      } finally {
        setLoading(false);
      }
    },
    [workspaceAccessToken]
  );

  const loadLedgerData = useCallback(async () => {
    const idToken = await getFirebaseIdToken();
    if (!idToken) return;
    setLoading(true);
    setErrorBanner(null);
    try {
      const [recRes, linkRes] = await Promise.all([
        fetch('/api/sql/records', { headers: { Authorization: `Bearer ${idToken}` } }),
        fetch('/api/sql/links', { headers: { Authorization: `Bearer ${idToken}` } }),
      ]);
      const recData = await recRes.json();
      const linkData = await linkRes.json();
      if (!recRes.ok) throw new Error(recData.error || 'Unable to load study ledger.');
      if (!linkRes.ok) throw new Error(linkData.error || 'Unable to load pinned items.');
      setStudyRecords(Array.isArray(recData.records) ? recData.records : []);
      setPinnedLinks(Array.isArray(linkData.links) ? linkData.links : []);
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Unable to load Study Ledger.');
    } finally {
      setLoading(false);
    }
  }, [getFirebaseIdToken]);

  useEffect(() => {
    let cancelled = false;
    const timer = setTimeout(() => {
      if (cancelled) return;
      if (activeTab === 'ledger') {
        if (user) void loadLedgerData();
        return;
      }
      if (!workspaceAccessToken) return;
      if (activeTab === 'drive') void loadDrive();
      if (activeTab === 'gmail') void loadGmail();
      if (activeTab === 'calendar') void loadCalendar();
      if (activeTab === 'tasks') void loadTasks();
      if (activeTab === 'sheets') void loadSheetsList();
    }, 0);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [
    activeTab,
    workspaceAccessToken,
    user,
    loadDrive,
    loadGmail,
    loadCalendar,
    loadTasks,
    loadSheetsList,
    loadLedgerData,
  ]);

  const pinResourceToLedger = async (item: {
    provider: string;
    externalId: string;
    title: string;
    url: string;
    summary: string;
  }) => {
    const idToken = await getFirebaseIdToken();
    if (!idToken) {
      showToast('Sign in with Google to save pinned items');
      return;
    }
    try {
      const res = await fetch('/api/sql/links', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${idToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(item),
      });
      if (!res.ok) {
        const d = await res.json().catch(() => ({}));
        throw new Error(d.error || 'Could not pin item');
      }
      showToast(`Pinned "${item.title}" to Study Ledger`);
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Failed to pin item.');
    }
  };

  const handleConfirmExecution = async () => {
    if (!pendingAction) return;
    setExecutingConfirm(true);
    setErrorBanner(null);
    try {
      await pendingAction.onConfirm();
      setPendingAction(null);
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Action failed.');
      setPendingAction(null);
    } finally {
      setExecutingConfirm(false);
    }
  };

  const needsWorkspaceSignIn = activeTab !== 'ledger' && !workspaceAccessToken;

  const tabs: { id: WorkspaceTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'drive', label: 'Google Drive', icon: HardDrive },
    { id: 'gmail', label: 'Gmail', icon: Mail },
    { id: 'calendar', label: 'Calendar', icon: Calendar },
    { id: 'tasks', label: 'Tasks', icon: CheckSquare },
    { id: 'sheets', label: 'Google Sheets', icon: FileSpreadsheet },
    { id: 'ledger', label: 'Study Ledger', icon: Bookmark },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Google Workspace &amp; Study Ledger
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Connect Google Drive, Gmail, Calendar, Tasks, and Sheets to organize your finance notes,
            schedule NISM Series-XV mocks, track valuation spreadsheets, and save study records.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {!workspaceAccessToken ? (
            <button
              type="button"
              onClick={handleGoogleSignIn}
              disabled={isConnecting}
              className="inline-flex items-center gap-3 px-4 py-2.5 bg-white hover:bg-slate-50 text-slate-800 border border-slate-300 rounded-lg text-sm font-medium shadow-xs transition-colors cursor-pointer disabled:opacity-60"
            >
              <span className="w-5 h-5 flex items-center justify-center shrink-0">
                <svg version="1.1" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" className="w-5 h-5 block">
                  <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
                  <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
                  <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
                  <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
                  <path fill="none" d="M0 0h48v48H0z" />
                </svg>
              </span>
              <span>{isConnecting ? 'Connecting...' : 'Sign in with Google'}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                if (activeTab === 'drive') void loadDrive();
                if (activeTab === 'gmail') void loadGmail();
                if (activeTab === 'calendar') void loadCalendar();
                if (activeTab === 'tasks') void loadTasks();
                if (activeTab === 'sheets') void loadSheetsList();
                if (activeTab === 'ledger') void loadLedgerData();
              }}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              Refresh
            </button>
          )}
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 dark:border-slate-800 pb-3">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setErrorBanner(null);
                setActiveTab(tab.id);
              }}
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                active
                  ? 'bg-blue-700 text-white'
                  : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
              }`}
            >
              <Icon className="w-4 h-4" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Localized Error Banner */}
      {errorBanner && (
        <div className="bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/60 text-red-800 dark:text-red-300 rounded-xl p-4 flex items-start justify-between gap-3 text-xs">
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold">Action could not be completed</p>
              <p className="mt-0.5">{errorBanner}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setErrorBanner(null)}
            className="p-1 hover:bg-red-100 dark:hover:bg-red-900/40 rounded cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Workspace Auth Gate */}
      {needsWorkspaceSignIn ? (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-10 text-center max-w-xl mx-auto space-y-4">
          <div className="w-12 h-12 rounded-xl bg-blue-50 dark:bg-blue-950/50 text-blue-700 dark:text-blue-400 flex items-center justify-center mx-auto">
            <FolderOpen className="w-6 h-6" />
          </div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            Connect Google Workspace to Access Your Files &amp; Tools
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Sign in with Google to browse Google Drive files, read or send Gmail study reports,
            schedule exam blocks on Google Calendar, manage Google Tasks, and sync Google Sheets
            trackers. Every edit, send, or delete always asks for your explicit confirmation first.
          </p>
          <div className="pt-2 flex justify-center">
            <button
              type="button"
              onClick={handleGoogleSignIn}
              disabled={isConnecting}
              className="inline-flex items-center gap-3 px-5 py-2.5 bg-white hover:bg-slate-50 text-slate-800 border border-slate-300 rounded-lg text-sm font-medium shadow-xs transition-colors cursor-pointer disabled:opacity-60"
            >
              <span className="w-5 h-5 flex items-center justify-center shrink-0">
                <svg version="1.1" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" className="w-5 h-5 block">
                  <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
                  <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
                  <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
                  <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
                  <path fill="none" d="M0 0h48v48H0z" />
                </svg>
              </span>
              <span>{isConnecting ? 'Authorizing...' : 'Sign in with Google'}</span>
            </button>
          </div>
        </div>
      ) : (
        <>
          {/* GOOGLE DRIVE TAB */}
          {activeTab === 'drive' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <h2 className="text-base font-bold">Your Google Drive Files</h2>
                  <div className="flex items-center gap-2">
                    <div className="relative">
                      <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
                      <input
                        type="text"
                        value={driveQuery}
                        onChange={(e) => setDriveQuery(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') void loadDrive();
                        }}
                        placeholder="Search Drive files..."
                        className="pl-8 pr-3 py-1.5 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg focus:outline-none focus:border-blue-600"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => void loadDrive()}
                      className="px-3 py-1.5 bg-blue-700 text-white text-xs font-semibold rounded-lg cursor-pointer"
                    >
                      Search
                    </button>
                  </div>
                </div>

                {loading ? (
                  <div className="py-12 flex items-center justify-center gap-2 text-xs text-slate-500">
                    <Loader2 className="w-4 h-4 animate-spin" /> Loading Drive files...
                  </div>
                ) : driveFiles.length === 0 ? (
                  <p className="py-10 text-center text-xs text-slate-500">
                    No files matched your query. Upload a study note on the right to get started.
                  </p>
                ) : (
                  <div className="divide-y divide-slate-100 dark:divide-slate-800">
                    {driveFiles.map((file) => (
                      <div key={file.id} className="py-3 flex items-center justify-between gap-3">
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                            {file.name}
                          </p>
                          <p className="text-[11px] text-slate-500 mt-0.5">
                            Modified {formatIsoDate(file.modifiedTime)} · {formatBytes(file.size)}
                          </p>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() =>
                              void pinResourceToLedger({
                                provider: 'drive',
                                externalId: file.id,
                                title: file.name,
                                url: file.webViewLink || '',
                                summary: `Drive file (${formatBytes(file.size)})`,
                              })
                            }
                            title="Pin to Study Ledger"
                            className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                          >
                            <Bookmark className="w-3.5 h-3.5" />
                          </button>
                          {file.webViewLink && (
                            <a
                              href={file.webViewLink}
                              target="_blank"
                              rel="noopener noreferrer"
                              title="Open in Google Drive"
                              className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-blue-700 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/40"
                            >
                              <ExternalLink className="w-3.5 h-3.5" />
                            </a>
                          )}
                          <button
                            type="button"
                            onClick={() =>
                              setPendingAction({
                                title: 'Delete file from Google Drive?',
                                description: `Are you sure you want to permanently delete "${file.name}" from your Google Drive?`,
                                confirmLabel: 'Delete File',
                                destructive: true,
                                onConfirm: async () => {
                                  const res = await fetch(
                                    `/api/workspace/drive?fileId=${encodeURIComponent(file.id)}`,
                                    {
                                      method: 'DELETE',
                                      headers: { Authorization: `Bearer ${workspaceAccessToken}` },
                                    }
                                  );
                                  if (!res.ok) throw new Error('Failed to delete file from Google Drive.');
                                  showToast(`Deleted "${file.name}" from Drive`);
                                  await loadDrive();
                                },
                              })
                            }
                            title="Delete file"
                            className="p-1.5 rounded-lg border border-red-200 dark:border-red-900/50 text-red-700 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-3 h-fit">
                <h3 className="text-sm font-bold flex items-center gap-2">
                  <Upload className="w-4 h-4 text-blue-700 dark:text-blue-400" />
                  Save Finance Note to Drive
                </h3>
                <div>
                  <label className="text-xs font-medium text-slate-600 dark:text-slate-400 block mb-1">
                    File Name
                  </label>
                  <input
                    type="text"
                    value={newDriveName}
                    onChange={(e) => setNewDriveName(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg"
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-slate-600 dark:text-slate-400 block mb-1">
                    Study Note Content
                  </label>
                  <textarea
                    rows={6}
                    value={newDriveContent}
                    onChange={(e) => setNewDriveContent(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg"
                  />
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setPendingAction({
                      title: 'Upload note to Google Drive?',
                      description: `Create a new file named "${newDriveName.trim() || 'FINVERSE_Note.txt'}" in your Google Drive?`,
                      confirmLabel: 'Upload to Drive',
                      onConfirm: async () => {
                        const res = await fetch('/api/workspace/drive', {
                          method: 'POST',
                          headers: {
                            Authorization: `Bearer ${workspaceAccessToken}`,
                            'Content-Type': 'application/json',
                          },
                          body: JSON.stringify({
                            name: newDriveName.trim() || 'FINVERSE_Note.txt',
                            content: newDriveContent,
                          }),
                        });
                        const data = await res.json();
                        if (!res.ok) throw new Error(data?.error?.message || 'Drive upload failed.');
                        showToast(`Uploaded "${data.name}" to Google Drive`);
                        await loadDrive();
                      },
                    })
                  }
                  className="w-full py-2 px-4 bg-blue-700 hover:bg-blue-800 text-white text-xs font-semibold rounded-lg cursor-pointer"
                >
                  Save Note to Google Drive
                </button>
              </div>
            </div>
          )}

          {/* GMAIL TAB */}
          {activeTab === 'gmail' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <h2 className="text-base font-bold">Recent Gmail Messages</h2>
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={gmailQuery}
                      onChange={(e) => setGmailQuery(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') void loadGmail();
                      }}
                      placeholder="Filter emails (e.g. NISM, finance)..."
                      className="px-3 py-1.5 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg"
                    />
                    <button
                      type="button"
                      onClick={() => void loadGmail()}
                      className="px-3 py-1.5 bg-blue-700 text-white text-xs font-semibold rounded-lg cursor-pointer"
                    >
                      Search
                    </button>
                  </div>
                </div>

                {loading ? (
                  <div className="py-12 flex items-center justify-center gap-2 text-xs text-slate-500">
                    <Loader2 className="w-4 h-4 animate-spin" /> Loading Gmail messages...
                  </div>
                ) : gmailMessages.length === 0 ? (
                  <p className="py-10 text-center text-xs text-slate-500">No messages found.</p>
                ) : (
                  <div className="divide-y divide-slate-100 dark:divide-slate-800">
                    {gmailMessages.map((msg) => (
                      <div key={msg.id} className="py-3 flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                            {msg.subject}
                          </p>
                          <p className="text-[11px] text-slate-500 mt-0.5 truncate">
                            {msg.from} · {msg.date}
                          </p>
                          <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 line-clamp-2">
                            {msg.snippet}
                          </p>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() =>
                              void pinResourceToLedger({
                                provider: 'gmail',
                                externalId: msg.id,
                                title: msg.subject,
                                url: `https://mail.google.com/mail/u/0/#inbox/${msg.threadId || msg.id}`,
                                summary: `From ${msg.from}`,
                              })
                            }
                            title="Pin to Study Ledger"
                            className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                          >
                            <Bookmark className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setPendingAction({
                                title: 'Move email to Gmail Trash?',
                                description: `Move "${msg.subject}" from ${msg.from} to Trash in your Gmail account?`,
                                confirmLabel: 'Move to Trash',
                                destructive: true,
                                onConfirm: async () => {
                                  const res = await fetch(
                                    `/api/workspace/gmail?messageId=${encodeURIComponent(msg.id)}`,
                                    {
                                      method: 'DELETE',
                                      headers: { Authorization: `Bearer ${workspaceAccessToken}` },
                                    }
                                  );
                                  if (!res.ok) throw new Error('Unable to move email to Trash.');
                                  showToast('Email moved to Trash');
                                  await loadGmail();
                                },
                              })
                            }
                            title="Move to Trash"
                            className="p-1.5 rounded-lg border border-red-200 dark:border-red-900/50 text-red-700 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-3 h-fit">
                <h3 className="text-sm font-bold flex items-center gap-2">
                  <Send className="w-4 h-4 text-blue-700 dark:text-blue-400" />
                  Send Study Report via Gmail
                </h3>
                <div>
                  <label className="text-xs font-medium text-slate-600 dark:text-slate-400 block mb-1">
                    Recipient Email
                  </label>
                  <input
                    type="email"
                    value={mailTo}
                    onChange={(e) => setMailToDraft(e.target.value)}
                    placeholder="name@example.com"
                    className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg"
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-slate-600 dark:text-slate-400 block mb-1">
                    Subject
                  </label>
                  <input
                    type="text"
                    value={mailSubject}
                    onChange={(e) => setMailSubject(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg"
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-slate-600 dark:text-slate-400 block mb-1">
                    Message
                  </label>
                  <textarea
                    rows={6}
                    value={mailBody}
                    onChange={(e) => setMailBodyDraft(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg"
                  />
                </div>
                <button
                  type="button"
                  disabled={!mailTo.trim() || !mailBody.trim()}
                  onClick={() =>
                    setPendingAction({
                      title: 'Send email from your Gmail account?',
                      description: `Send an email to "${mailTo.trim()}" with subject "${mailSubject.trim()}"?`,
                      confirmLabel: 'Send Email',
                      onConfirm: async () => {
                        const res = await fetch('/api/workspace/gmail', {
                          method: 'POST',
                          headers: {
                            Authorization: `Bearer ${workspaceAccessToken}`,
                            'Content-Type': 'application/json',
                          },
                          body: JSON.stringify({
                            to: mailTo.trim(),
                            subject: mailSubject.trim(),
                            message: mailBody,
                          }),
                        });
                        const data = await res.json();
                        if (!res.ok) throw new Error(data?.error?.message || 'Failed to send email.');
                        showToast(`Email sent to ${mailTo.trim()}`);
                        await loadGmail();
                      },
                    })
                  }
                  className="w-full py-2 px-4 bg-blue-700 hover:bg-blue-800 disabled:opacity-50 text-white text-xs font-semibold rounded-lg cursor-pointer"
                >
                  Send Email
                </button>
              </div>
            </div>
          )}

          {/* GOOGLE CALENDAR TAB */}
          {activeTab === 'calendar' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4">
                <h2 className="text-base font-bold">Upcoming Google Calendar Events</h2>
                {loading ? (
                  <div className="py-12 flex items-center justify-center gap-2 text-xs text-slate-500">
                    <Loader2 className="w-4 h-4 animate-spin" /> Loading calendar events...
                  </div>
                ) : calendarEvents.length === 0 ? (
                  <p className="py-10 text-center text-xs text-slate-500">
                    No upcoming events found. Schedule a study or NISM mock session on the right.
                  </p>
                ) : (
                  <div className="divide-y divide-slate-100 dark:divide-slate-800">
                    {calendarEvents.map((ev) => (
                      <div key={ev.id} className="py-3 flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-slate-900 dark:text-white">
                            {ev.summary || '(Untitled Event)'}
                          </p>
                          <p className="text-[11px] text-slate-500 mt-0.5">
                            {formatIsoDate(ev.start?.dateTime || ev.start?.date)} →{' '}
                            {formatIsoDate(ev.end?.dateTime || ev.end?.date)}
                          </p>
                          {ev.description && (
                            <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 line-clamp-2">
                              {ev.description}
                            </p>
                          )}
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          {ev.htmlLink && (
                            <a
                              href={ev.htmlLink}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-blue-700 dark:text-blue-400"
                            >
                              <ExternalLink className="w-3.5 h-3.5" />
                            </a>
                          )}
                          <button
                            type="button"
                            onClick={() =>
                              setPendingAction({
                                title: 'Delete Calendar Event?',
                                description: `Remove "${ev.summary || 'Untitled Event'}" from your primary Google Calendar?`,
                                confirmLabel: 'Delete Event',
                                destructive: true,
                                onConfirm: async () => {
                                  const res = await fetch(
                                    `/api/workspace/calendar?eventId=${encodeURIComponent(ev.id)}`,
                                    {
                                      method: 'DELETE',
                                      headers: { Authorization: `Bearer ${workspaceAccessToken}` },
                                    }
                                  );
                                  if (!res.ok) throw new Error('Failed to delete calendar event.');
                                  showToast('Calendar event deleted');
                                  await loadCalendar();
                                },
                              })
                            }
                            className="p-1.5 rounded-lg border border-red-200 dark:border-red-900/50 text-red-700 dark:text-red-400 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-3 h-fit">
                <h3 className="text-sm font-bold flex items-center gap-2">
                  <Plus className="w-4 h-4 text-blue-700 dark:text-blue-400" />
                  Schedule Study / Mock Session
                </h3>
                <div>
                  <label className="text-xs font-medium text-slate-600 dark:text-slate-400 block mb-1">
                    Session Title
                  </label>
                  <input
                    type="text"
                    value={eventTitle}
                    onChange={(e) => setEventTitle(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg"
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-slate-600 dark:text-slate-400 block mb-1">
                    Start Date &amp; Time
                  </label>
                  <input
                    type="datetime-local"
                    value={eventStart}
                    onChange={(e) => setEventStart(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg"
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-slate-600 dark:text-slate-400 block mb-1">
                    Duration (Minutes)
                  </label>
                  <select
                    value={eventDurationMin}
                    onChange={(e) => setEventDurationMin(Number(e.target.value))}
                    className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg"
                  >
                    <option value={30}>30 minutes</option>
                    <option value={60}>60 minutes</option>
                    <option value={90}>90 minutes</option>
                    <option value={120}>120 minutes (Full NISM XV Mock)</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-medium text-slate-600 dark:text-slate-400 block mb-1">
                    Notes
                  </label>
                  <textarea
                    rows={3}
                    value={eventDescription}
                    onChange={(e) => setEventDescription(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg"
                  />
                </div>
                <button
                  type="button"
                  disabled={!eventTitle.trim() || !eventStart}
                  onClick={() => {
                    const startDate = new Date(eventStart);
                    const endDate = new Date(startDate.getTime() + eventDurationMin * 60 * 1000);
                    setPendingAction({
                      title: 'Create Google Calendar Event?',
                      description: `Add "${eventTitle.trim()}" (${eventDurationMin} min starting ${startDate.toLocaleString()}) to your primary Google Calendar?`,
                      confirmLabel: 'Create Event',
                      onConfirm: async () => {
                        const res = await fetch('/api/workspace/calendar', {
                          method: 'POST',
                          headers: {
                            Authorization: `Bearer ${workspaceAccessToken}`,
                            'Content-Type': 'application/json',
                          },
                          body: JSON.stringify({
                            summary: eventTitle.trim(),
                            description: eventDescription,
                            startDateTime: startDate.toISOString(),
                            endDateTime: endDate.toISOString(),
                          }),
                        });
                        const data = await res.json();
                        if (!res.ok) throw new Error(data?.error?.message || 'Failed to create event.');
                        showToast('Study session scheduled on Google Calendar');
                        await loadCalendar();
                      },
                    });
                  }}
                  className="w-full py-2 px-4 bg-blue-700 hover:bg-blue-800 disabled:opacity-50 text-white text-xs font-semibold rounded-lg cursor-pointer"
                >
                  Add to Google Calendar
                </button>
              </div>
            </div>
          )}

          {/* GOOGLE TASKS TAB */}
          {activeTab === 'tasks' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h2 className="text-base font-bold">Google Tasks Checklist</h2>
                  {taskLists.length > 0 && (
                    <select
                      value={selectedTaskListId}
                      onChange={(e) => {
                        const nextId = e.target.value;
                        setSelectedTaskListId(nextId);
                        void loadTasks(nextId);
                      }}
                      className="px-3 py-1.5 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg"
                    >
                      {taskLists.map((list) => (
                        <option key={list.id} value={list.id}>
                          {list.title}
                        </option>
                      ))}
                    </select>
                  )}
                </div>

                {loading ? (
                  <div className="py-12 flex items-center justify-center gap-2 text-xs text-slate-500">
                    <Loader2 className="w-4 h-4 animate-spin" /> Loading Google Tasks...
                  </div>
                ) : tasks.length === 0 ? (
                  <p className="py-10 text-center text-xs text-slate-500">
                    No tasks in this list yet. Add a finance revision task on the right.
                  </p>
                ) : (
                  <div className="divide-y divide-slate-100 dark:divide-slate-800">
                    {tasks.map((task) => {
                      const isDone = task.status === 'completed';
                      return (
                        <div key={task.id} className="py-3 flex items-start justify-between gap-3">
                          <button
                            type="button"
                            onClick={() =>
                              setPendingAction({
                                title: isDone ? 'Mark task as incomplete?' : 'Mark task as completed?',
                                description: `Update Google Task "${task.title}" status to ${
                                  isDone ? 'Needs Action' : 'Completed'
                                }?`,
                                confirmLabel: 'Update Task',
                                onConfirm: async () => {
                                  const res = await fetch('/api/workspace/tasks', {
                                    method: 'PATCH',
                                    headers: {
                                      Authorization: `Bearer ${workspaceAccessToken}`,
                                      'Content-Type': 'application/json',
                                    },
                                    body: JSON.stringify({
                                      taskListId: selectedTaskListId || '@default',
                                      taskId: task.id,
                                      status: isDone ? 'needsAction' : 'completed',
                                    }),
                                  });
                                  if (!res.ok) throw new Error('Failed to update task.');
                                  showToast('Google Task updated');
                                  await loadTasks();
                                },
                              })
                            }
                            className="flex items-start gap-2.5 text-left min-w-0 cursor-pointer"
                          >
                            {isDone ? (
                              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                            ) : (
                              <Circle className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                            )}
                            <div className="min-w-0">
                              <p
                                className={`text-sm font-medium ${
                                  isDone
                                    ? 'line-through text-slate-400'
                                    : 'text-slate-900 dark:text-white'
                                }`}
                              >
                                {task.title}
                              </p>
                              {task.notes && (
                                <p className="text-xs text-slate-500 mt-0.5">{task.notes}</p>
                              )}
                              {task.due && (
                                <p className="text-[11px] text-blue-700 dark:text-blue-400 mt-0.5">
                                  Due: {task.due.slice(0, 10)}
                                </p>
                              )}
                            </div>
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setPendingAction({
                                title: 'Delete Google Task?',
                                description: `Permanently delete "${task.title}" from Google Tasks?`,
                                confirmLabel: 'Delete Task',
                                destructive: true,
                                onConfirm: async () => {
                                  const res = await fetch(
                                    `/api/workspace/tasks?taskListId=${encodeURIComponent(
                                      selectedTaskListId || '@default'
                                    )}&taskId=${encodeURIComponent(task.id)}`,
                                    {
                                      method: 'DELETE',
                                      headers: { Authorization: `Bearer ${workspaceAccessToken}` },
                                    }
                                  );
                                  if (!res.ok) throw new Error('Failed to delete task.');
                                  showToast('Task deleted');
                                  await loadTasks();
                                },
                              })
                            }
                            className="p-1.5 rounded-lg border border-red-200 dark:border-red-900/50 text-red-700 dark:text-red-400 cursor-pointer shrink-0"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-3 h-fit">
                <h3 className="text-sm font-bold flex items-center gap-2">
                  <Square className="w-4 h-4 text-blue-700 dark:text-blue-400" />
                  Add Finance Study Task
                </h3>
                <div>
                  <label className="text-xs font-medium text-slate-600 dark:text-slate-400 block mb-1">
                    Task Title
                  </label>
                  <input
                    type="text"
                    value={newTaskTitle}
                    onChange={(e) => setNewTaskTitle(e.target.value)}
                    placeholder="e.g. Complete NISM XV Ch 10 Valuation Practice Paper"
                    className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg"
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-slate-600 dark:text-slate-400 block mb-1">
                    Due Date (Optional)
                  </label>
                  <input
                    type="date"
                    value={newTaskDue}
                    onChange={(e) => setNewTaskDue(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg"
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-slate-600 dark:text-slate-400 block mb-1">
                    Notes
                  </label>
                  <textarea
                    rows={3}
                    value={newTaskNotes}
                    onChange={(e) => setNewTaskNotes(e.target.value)}
                    placeholder="Key formulas or topics to review..."
                    className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg"
                  />
                </div>
                <button
                  type="button"
                  disabled={!newTaskTitle.trim()}
                  onClick={() =>
                    setPendingAction({
                      title: 'Create Google Task?',
                      description: `Add "${newTaskTitle.trim()}" to your selected Google Tasks list?`,
                      confirmLabel: 'Add Task',
                      onConfirm: async () => {
                        const res = await fetch('/api/workspace/tasks', {
                          method: 'POST',
                          headers: {
                            Authorization: `Bearer ${workspaceAccessToken}`,
                            'Content-Type': 'application/json',
                          },
                          body: JSON.stringify({
                            taskListId: selectedTaskListId || '@default',
                            title: newTaskTitle.trim(),
                            notes: newTaskNotes,
                            dueDate: newTaskDue || undefined,
                          }),
                        });
                        if (!res.ok) throw new Error('Failed to create task.');
                        setNewTaskTitle('');
                        setNewTaskNotes('');
                        showToast('Task added to Google Tasks');
                        await loadTasks();
                      },
                    })
                  }
                  className="w-full py-2 px-4 bg-blue-700 hover:bg-blue-800 disabled:opacity-50 text-white text-xs font-semibold rounded-lg cursor-pointer"
                >
                  Add to Google Tasks
                </button>
              </div>
            </div>
          )}

          {/* GOOGLE SHEETS TAB */}
          {activeTab === 'sheets' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 space-y-4">
                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4">
                  <h2 className="text-base font-bold">Your Google Sheets</h2>
                  {loading && !selectedSheet ? (
                    <div className="py-10 flex items-center justify-center gap-2 text-xs text-slate-500">
                      <Loader2 className="w-4 h-4 animate-spin" /> Loading spreadsheets...
                    </div>
                  ) : sheetFiles.length === 0 ? (
                    <p className="py-8 text-center text-xs text-slate-500">
                      No Google Sheets found yet. Create a FINVERSE Study Tracker spreadsheet on the right.
                    </p>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {sheetFiles.map((sheet) => (
                        <div
                          key={sheet.id}
                          className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2 hover:border-blue-500 transition-colors"
                        >
                          <button
                            type="button"
                            onClick={() => void openSpreadsheet(sheet.id)}
                            className="text-left min-w-0 flex-1 cursor-pointer"
                          >
                            <p className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                              {sheet.name}
                            </p>
                            <p className="text-[11px] text-slate-500 mt-0.5">
                              Updated {formatIsoDate(sheet.modifiedTime)}
                            </p>
                          </button>
                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              onClick={() =>
                                void pinResourceToLedger({
                                  provider: 'sheets',
                                  externalId: sheet.id,
                                  title: sheet.name,
                                  url: sheet.webViewLink || '',
                                  summary: 'Google Sheets financial model / study tracker',
                                })
                              }
                              title="Pin to Study Ledger"
                              className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 cursor-pointer"
                            >
                              <Bookmark className="w-3.5 h-3.5" />
                            </button>
                            {sheet.webViewLink && (
                              <a
                                href={sheet.webViewLink}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-blue-700 dark:text-blue-400"
                              >
                                <ExternalLink className="w-3.5 h-3.5" />
                              </a>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Live Spreadsheet Preview + Append Row */}
                {selectedSheet && (
                  <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <h3 className="text-sm font-bold flex items-center gap-2">
                          <Table2 className="w-4 h-4 text-emerald-600" />
                          {selectedSheet.title}
                        </h3>
                        <div className="flex flex-wrap gap-1.5 mt-2">
                          {selectedSheet.sheetTitles.map((tabName) => (
                            <button
                              key={tabName}
                              type="button"
                              onClick={() => void openSpreadsheet(selectedSheet.spreadsheetId, tabName)}
                              className={`px-2.5 py-1 rounded-md text-[11px] font-semibold cursor-pointer ${
                                selectedSheet.activeSheet === tabName
                                  ? 'bg-emerald-700 text-white'
                                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                              }`}
                            >
                              {tabName}
                            </button>
                          ))}
                        </div>
                      </div>
                      {selectedSheet.spreadsheetUrl && (
                        <a
                          href={selectedSheet.spreadsheetUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 dark:text-blue-400 hover:underline"
                        >
                          Open in Sheets <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      )}
                    </div>

                    <div className="overflow-x-auto border border-slate-200 dark:border-slate-800 rounded-xl">
                      {selectedSheet.values.length === 0 ? (
                        <p className="p-6 text-center text-xs text-slate-500">
                          This tab is currently empty. Append a row below.
                        </p>
                      ) : (
                        <table className="w-full text-xs">
                          <tbody>
                            {selectedSheet.values.map((row, rIdx) => (
                              <tr
                                key={rIdx}
                                className={
                                  rIdx === 0
                                    ? 'bg-slate-50 dark:bg-slate-950 font-semibold border-b border-slate-200 dark:border-slate-800'
                                    : 'border-b last:border-b-0 border-slate-100 dark:border-slate-800'
                                }
                              >
                                {row.map((cell, cIdx) => (
                                  <td key={cIdx} className="px-3 py-2 whitespace-nowrap">
                                    {cell}
                                  </td>
                                ))}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      )}
                    </div>

                    {/* Append study row to active tab */}
                    <div className="pt-2 border-t border-slate-200 dark:border-slate-800 grid grid-cols-1 sm:grid-cols-4 gap-2">
                      <input
                        type="text"
                        value={appendModule}
                        onChange={(e) => setAppendModule(e.target.value)}
                        placeholder="Module"
                        className="px-2.5 py-1.5 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg"
                      />
                      <input
                        type="text"
                        value={appendTopic}
                        onChange={(e) => setAppendTopic(e.target.value)}
                        placeholder="Topic"
                        className="px-2.5 py-1.5 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg"
                      />
                      <input
                        type="text"
                        value={appendScore}
                        onChange={(e) => setAppendScore(e.target.value)}
                        placeholder="Score"
                        className="px-2.5 py-1.5 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setPendingAction({
                            title: 'Append row to Google Sheet?',
                            description: `Append a new progress row to tab "${selectedSheet.activeSheet}" of "${selectedSheet.title}"?`,
                            confirmLabel: 'Append Row',
                            onConfirm: async () => {
                              const row = [
                                new Date().toISOString().slice(0, 10),
                                appendModule,
                                appendTopic,
                                Number(appendScore) || 0,
                                100,
                                Math.max(15, Math.round(todayStudySeconds / 60)),
                                appendNotes,
                              ];
                              const res = await fetch('/api/workspace/sheets', {
                                method: 'POST',
                                headers: {
                                  Authorization: `Bearer ${workspaceAccessToken}`,
                                  'Content-Type': 'application/json',
                                },
                                body: JSON.stringify({
                                  action: 'append',
                                  spreadsheetId: selectedSheet.spreadsheetId,
                                  sheetName: selectedSheet.activeSheet,
                                  rows: [row],
                                }),
                              });
                              if (!res.ok) throw new Error('Failed to append row.');
                              showToast(`Appended row to "${selectedSheet.title}"`);
                              await openSpreadsheet(selectedSheet.spreadsheetId, selectedSheet.activeSheet);
                            },
                          })
                        }
                        className="px-3 py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold rounded-lg cursor-pointer"
                      >
                        Append Row
                      </button>
                    </div>
                  </div>
                )}
              </div>

              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-3 h-fit">
                <h3 className="text-sm font-bold flex items-center gap-2">
                  <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
                  Create Study Tracker Sheet
                </h3>
                <p className="text-xs text-slate-500">
                  Creates a structured Google Sheet pre-populated with FINVERSE columns and your
                  recent assessment history.
                </p>
                <div>
                  <label className="text-xs font-medium text-slate-600 dark:text-slate-400 block mb-1">
                    Spreadsheet Title
                  </label>
                  <input
                    type="text"
                    value={newSheetTitle}
                    onChange={(e) => setNewSheetTitle(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg"
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-slate-600 dark:text-slate-400 block mb-1">
                    Default Row Note
                  </label>
                  <input
                    type="text"
                    value={appendNotes}
                    onChange={(e) => setAppendNotes(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg"
                  />
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setPendingAction({
                      title: 'Create new Google Spreadsheet?',
                      description: `Create a new spreadsheet titled "${newSheetTitle.trim() || 'FINVERSE Study Tracker'}" in your Google Drive?`,
                      confirmLabel: 'Create Spreadsheet',
                      onConfirm: async () => {
                        const exportRows: (string | number)[][] = [
                          ['Date', 'Module / Chapter', 'Topic', 'Score', 'Max Marks', 'Study Minutes', 'Notes'],
                          ...(assessments.slice(0, 10).map((a) => [
                            new Date().toISOString().slice(0, 10),
                            a.category,
                            a.title,
                            a.score,
                            a.totalMarks,
                            Math.round((a.timeTakenSeconds || 0) / 60),
                            `${a.percentage}% accuracy`,
                          ])),
                        ];
                        if (exportRows.length === 1) {
                          exportRows.push([
                            new Date().toISOString().slice(0, 10),
                            'NISM-XV Ch 1',
                            'Introduction to Research Analyst Profession',
                            85,
                            100,
                            45,
                            appendNotes,
                          ]);
                        }
                        const res = await fetch('/api/workspace/sheets', {
                          method: 'POST',
                          headers: {
                            Authorization: `Bearer ${workspaceAccessToken}`,
                            'Content-Type': 'application/json',
                          },
                          body: JSON.stringify({
                            action: 'create',
                            title: newSheetTitle.trim() || 'FINVERSE Study Tracker',
                            rows: exportRows,
                          }),
                        });
                        const data = await res.json();
                        if (!res.ok) throw new Error(data?.error?.message || 'Could not create spreadsheet.');
                        showToast(`Created Google Sheet "${data.title}"`);
                        await loadSheetsList();
                        if (data.spreadsheetId) {
                          await openSpreadsheet(data.spreadsheetId);
                        }
                      },
                    })
                  }
                  className="w-full py-2 px-4 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold rounded-lg cursor-pointer"
                >
                  Create Google Sheet
                </button>
              </div>
            </div>
          )}

          {/* STUDY LEDGER TAB (Cloud SQL PostgreSQL) */}
          {activeTab === 'ledger' && (
            <div className="space-y-6">
              {!user ? (
                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-10 text-center max-w-lg mx-auto space-y-3">
                  <h2 className="text-base font-bold">Sign in to Access Your Study Ledger</h2>
                  <p className="text-xs text-slate-600 dark:text-slate-400">
                    Sign in with Google to record structured study logs, mock exam scores, and
                    pinned Drive, Sheets, and Gmail study resources across sessions.
                  </p>
                  <button
                    type="button"
                    onClick={handleGoogleSignIn}
                    className="px-4 py-2 bg-blue-700 text-white text-xs font-semibold rounded-lg cursor-pointer"
                  >
                    Sign in with Google
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  <div className="lg:col-span-2 space-y-6">
                    {/* Study Records Table */}
                    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4">
                      <h2 className="text-base font-bold">Personal Finance &amp; NISM Study Ledger</h2>
                      {loading ? (
                        <div className="py-10 flex items-center justify-center gap-2 text-xs text-slate-500">
                          <Loader2 className="w-4 h-4 animate-spin" /> Loading study ledger...
                        </div>
                      ) : studyRecords.length === 0 ? (
                        <p className="py-8 text-center text-xs text-slate-500">
                          No study entries logged yet. Add your first chapter milestone or mock score on the right.
                        </p>
                      ) : (
                        <div className="overflow-x-auto">
                          <table className="w-full text-xs">
                            <thead>
                              <tr className="border-b border-slate-200 dark:border-slate-800 text-left text-slate-500">
                                <th className="py-2 pr-3">Date</th>
                                <th className="py-2 pr-3">Module</th>
                                <th className="py-2 pr-3">Milestone</th>
                                <th className="py-2 pr-3">Score</th>
                                <th className="py-2 pr-3">Time</th>
                                <th className="py-2 text-right">Action</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                              {studyRecords.map((rec) => (
                                <tr key={rec.id}>
                                  <td className="py-2.5 pr-3 font-mono-num whitespace-nowrap">
                                    {rec.recordedDate}
                                  </td>
                                  <td className="py-2.5 pr-3 font-semibold text-blue-700 dark:text-blue-400 whitespace-nowrap">
                                    {rec.moduleCode}
                                  </td>
                                  <td className="py-2.5 pr-3">
                                    <p className="font-medium text-slate-900 dark:text-white">{rec.title}</p>
                                    {rec.notes && (
                                      <p className="text-[11px] text-slate-500 mt-0.5">{rec.notes}</p>
                                    )}
                                  </td>
                                  <td className="py-2.5 pr-3 font-mono-num whitespace-nowrap">
                                    {rec.score}/{rec.maxScore}
                                  </td>
                                  <td className="py-2.5 pr-3 font-mono-num whitespace-nowrap">
                                    {rec.studyMinutes}m
                                  </td>
                                  <td className="py-2.5 text-right">
                                    <button
                                      type="button"
                                      onClick={async () => {
                                        const idToken = await getFirebaseIdToken();
                                        if (!idToken) return;
                                        const res = await fetch(`/api/sql/records?id=${rec.id}`, {
                                          method: 'DELETE',
                                          headers: { Authorization: `Bearer ${idToken}` },
                                        });
                                        if (res.ok) {
                                          showToast('Study record removed');
                                          await loadLedgerData();
                                        }
                                      }}
                                      className="p-1.5 text-red-700 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 rounded cursor-pointer"
                                    >
                                      <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      )}
                    </div>

                    {/* Pinned Workspace Resources */}
                    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-3">
                      <h3 className="text-sm font-bold">Pinned Workspace Resources</h3>
                      {pinnedLinks.length === 0 ? (
                        <p className="text-xs text-slate-500">
                          Click the bookmark icon on any Google Drive file, Google Sheet, or Gmail
                          thread to pin it here for quick revision access.
                        </p>
                      ) : (
                        <div className="divide-y divide-slate-100 dark:divide-slate-800">
                          {pinnedLinks.map((lnk) => (
                            <div key={lnk.id} className="py-2.5 flex items-center justify-between gap-3">
                              <div className="min-w-0">
                                <p className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                                  [{lnk.provider.toUpperCase()}] {lnk.title}
                                </p>
                                <p className="text-[11px] text-slate-500 truncate">{lnk.summary}</p>
                              </div>
                              <div className="flex items-center gap-1.5 shrink-0">
                                {lnk.url && (
                                  <a
                                    href={lnk.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="p-1.5 text-blue-700 dark:text-blue-400"
                                  >
                                    <ExternalLink className="w-3.5 h-3.5" />
                                  </a>
                                )}
                                <button
                                  type="button"
                                  onClick={async () => {
                                    const idToken = await getFirebaseIdToken();
                                    if (!idToken) return;
                                    const res = await fetch(`/api/sql/links?id=${lnk.id}`, {
                                      method: 'DELETE',
                                      headers: { Authorization: `Bearer ${idToken}` },
                                    });
                                    if (res.ok) {
                                      showToast('Removed pinned item');
                                      await loadLedgerData();
                                    }
                                  }}
                                  className="p-1.5 text-red-700 dark:text-red-400 cursor-pointer"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Add Study Ledger Entry Form */}
                  <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-3 h-fit">
                    <h3 className="text-sm font-bold flex items-center gap-2">
                      <Plus className="w-4 h-4 text-blue-700 dark:text-blue-400" />
                      Log Study Milestone
                    </h3>
                    <div>
                      <label className="text-xs font-medium text-slate-600 dark:text-slate-400 block mb-1">
                        Module / Subject Code
                      </label>
                      <input
                        type="text"
                        value={ledgerModule}
                        onChange={(e) => setLedgerModule(e.target.value)}
                        className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-medium text-slate-600 dark:text-slate-400 block mb-1">
                        Topic / Assessment Title
                      </label>
                      <input
                        type="text"
                        value={ledgerTitle}
                        onChange={(e) => setLedgerTitle(e.target.value)}
                        placeholder="e.g. DuPont ROE & Cash Flow Quality Drill"
                        className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg"
                      />
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      <div>
                        <label className="text-[11px] font-medium text-slate-600 dark:text-slate-400 block mb-1">
                          Score
                        </label>
                        <input
                          type="number"
                          value={ledgerScore}
                          onChange={(e) => setLedgerScore(e.target.value)}
                          className="w-full px-2.5 py-2 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] font-medium text-slate-600 dark:text-slate-400 block mb-1">
                          Max
                        </label>
                        <input
                          type="number"
                          value={ledgerMaxScore}
                          onChange={(e) => setLedgerMaxScore(e.target.value)}
                          className="w-full px-2.5 py-2 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] font-medium text-slate-600 dark:text-slate-400 block mb-1">
                          Minutes
                        </label>
                        <input
                          type="number"
                          value={ledgerMinutes}
                          onChange={(e) => setLedgerMinutes(e.target.value)}
                          className="w-full px-2.5 py-2 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="text-xs font-medium text-slate-600 dark:text-slate-400 block mb-1">
                        Revision Takeaways
                      </label>
                      <textarea
                        rows={3}
                        value={ledgerNotes}
                        onChange={(e) => setLedgerNotes(e.target.value)}
                        placeholder="Formulas, weak areas, or key SEBI rules..."
                        className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg"
                      />
                    </div>
                    <button
                      type="button"
                      disabled={!ledgerTitle.trim()}
                      onClick={async () => {
                        const idToken = await getFirebaseIdToken();
                        if (!idToken) return;
                        setErrorBanner(null);
                        try {
                          const res = await fetch('/api/sql/records', {
                            method: 'POST',
                            headers: {
                              Authorization: `Bearer ${idToken}`,
                              'Content-Type': 'application/json',
                            },
                            body: JSON.stringify({
                              moduleCode: ledgerModule.trim() || 'NISM-XV',
                              title: ledgerTitle.trim(),
                              score: Number(ledgerScore) || 0,
                              maxScore: Number(ledgerMaxScore) || 100,
                              studyMinutes: Number(ledgerMinutes) || 30,
                              notes: ledgerNotes,
                            }),
                          });
                          const data = await res.json();
                          if (!res.ok) throw new Error(data.error || 'Could not save study record.');
                          setLedgerTitle('');
                          setLedgerNotes('');
                          showToast('Saved to Study Ledger');
                          await loadLedgerData();
                        } catch (err) {
                          setErrorBanner(err instanceof Error ? err.message : 'Save failed.');
                        }
                      }}
                      className="w-full py-2 px-4 bg-blue-700 hover:bg-blue-800 disabled:opacity-50 text-white text-xs font-semibold rounded-lg cursor-pointer"
                    >
                      Save Entry
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </>
      )}

      {/* Mandatory Explicit Confirmation Modal for Workspace Mutations */}
      {pendingAction && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-md w-full p-6 space-y-4 shadow-xl">
            <div className="flex items-start gap-3">
              <div
                className={`p-2 rounded-xl shrink-0 ${
                  pendingAction.destructive
                    ? 'bg-red-50 dark:bg-red-950/40 text-red-700 dark:text-red-400'
                    : 'bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-400'
                }`}
              >
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  {pendingAction.title}
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-300 mt-1.5 leading-relaxed">
                  {pendingAction.description}
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                disabled={executingConfirm}
                onClick={() => setPendingAction(null)}
                className="px-4 py-2 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-900 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={executingConfirm}
                onClick={() => void handleConfirmExecution()}
                className={`px-4 py-2 text-xs font-semibold rounded-lg text-white cursor-pointer inline-flex items-center gap-2 disabled:opacity-60 ${
                  pendingAction.destructive
                    ? 'bg-red-700 hover:bg-red-800'
                    : 'bg-blue-700 hover:bg-blue-800'
                }`}
              >
                {executingConfirm && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                {pendingAction.confirmLabel}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
