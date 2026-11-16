'use client';

import React, { useState } from 'react';
import Markdown from 'react-markdown';
import { Send, Bot, Loader2, Sparkles } from 'lucide-react';
import { useFinverse } from './FinverseProvider';
import { LanguageOption } from '@/lib/types';

interface MessageItem {
  role: 'user' | 'model';
  text: string;
}

interface AITutorViewProps {
  prefillPrompt?: string | null;
  prefillTopic?: string | null;
  onClearPrefill?: () => void;
}

type TutorMode = 'explain' | 'numerical' | 'quiz_gen' | 'revision_notes' | 'explain_mistake' | 'recommend_next';

export default function AITutorView({
  prefillPrompt,
  prefillTopic,
  onClearPrefill,
}: AITutorViewProps) {
  const { profile, language, setLanguage } = useFinverse();
  const [mode, setMode] = useState<TutorMode>('explain');
  const [input, setInput] = useState(prefillPrompt || '');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [messages, setMessages] = useState<MessageItem[]>([
    {
      role: 'model',
      text: `Welcome to the **FUCK (Financial Understanding through Concepts & Know-how) AI Finance Tutor**. I automatically adapt my explanations to your profile (**${profile?.educationBackground || 'All Levels'} · ${profile?.experienceLevel || 'Intermediate'}**) in **${language}**.\n\nAsk me to explain any finance concept, walk through a numerical problem step-by-step, generate practice questions, or create revision notes.`,
    },
  ]);

  const sendMessage = async (textToSend: string, activeMode: TutorMode = mode) => {
    const trimmed = textToSend.trim();
    if (!trimmed || loading) return;
    setError(null);
    const updatedHistory: MessageItem[] = [...messages, { role: 'user', text: trimmed }];
    setMessages(updatedHistory);
    setInput('');
    setLoading(true);

    try {
      const res = await fetch('/api/ai-tutor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: trimmed,
          mode: activeMode,
          educationBackground: profile?.educationBackground || 'Undergraduate / General',
          experienceLevel: profile?.experienceLevel || 'Intermediate',
          language,
          contextTopic: prefillTopic || undefined,
          history: updatedHistory.slice(-6),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Failed to get AI Tutor response.');
      } else {
        setMessages((prev) => [...prev, { role: 'model', text: data.reply }]);
      }
    } catch {
      setError('Network error reaching AI Tutor. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Input is initialized directly from prefillPrompt on mount

  const quickPrompts = [
    'Explain WACC and why debt is cheaper than equity with an Indian company example.',
    'Solve an NPV problem: Outlay ₹8,00,000, Year 1-3 inflows ₹3,50,000 each at 12% discount rate.',
    'Compare Cash Flow Statement vs Profit & Loss Statement simply.',
    'Create 3 CFA/MBA level questions on EV/EBITDA vs P/E multiples.',
  ];

  return (
    <div className="max-w-5xl mx-auto space-y-5">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Bot className="w-6 h-6 text-blue-700 dark:text-blue-400" />
            AI Finance Tutor
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Adapts to {profile?.educationBackground || 'your background'} ({profile?.experienceLevel || 'Intermediate'}). Educational use only.
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-900 rounded-lg">
          {(['English', 'Hinglish', 'Hindi'] as LanguageOption[]).map((lang) => (
            <button
              key={lang}
              type="button"
              onClick={() => setLanguage(lang)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md cursor-pointer ${
                language === lang
                  ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              {lang}
            </button>
          ))}
        </div>
      </div>

      {/* Mode Selector */}
      <div className="flex flex-wrap gap-1.5">
        {[
          { id: 'explain', label: 'Explain Concept' },
          { id: 'numerical', label: 'Step-by-Step Numerical' },
          { id: 'quiz_gen', label: 'Practice Questions' },
          { id: 'revision_notes', label: 'Revision Notes' },
          { id: 'explain_mistake', label: 'Diagnose Mistake' },
          { id: 'recommend_next', label: 'Recommend Next Lesson' },
        ].map((m) => (
          <button
            key={m.id}
            type="button"
            onClick={() => setMode(m.id as TutorMode)}
            className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
              mode === m.id
                ? 'bg-blue-700 text-white border-blue-700'
                : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
            }`}
          >
            {m.label}
          </button>
        ))}
      </div>

      {/* Quick Prompts */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        {quickPrompts.map((qp) => (
          <button
            key={qp}
            type="button"
            onClick={() => sendMessage(qp)}
            className="p-2.5 text-left text-xs text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg hover:border-blue-500 transition-colors flex items-start gap-2 cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5 text-blue-700 dark:text-blue-400 shrink-0 mt-0.5" />
            <span>{qp}</span>
          </button>
        ))}
      </div>

      {/* Chat Transcript */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4 min-h-[340px] max-h-[520px] overflow-y-auto">
        {messages.map((msg, idx) => (
          <div
            key={idx}
            className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-[88%] rounded-xl px-4 py-3 text-sm ${
                msg.role === 'user'
                  ? 'bg-blue-700 text-white'
                  : 'bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200'
              }`}
            >
              <div className="prose prose-sm dark:prose-invert max-w-none leading-relaxed">
                <Markdown>{msg.text}</Markdown>
              </div>
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <Loader2 className="w-4 h-4 animate-spin text-blue-700" />
            <span>Preparing adapted explanation in {language}...</span>
          </div>
        )}
      </div>

      {error && (
        <div className="p-3 text-xs text-red-700 dark:text-red-400 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 rounded-lg">
          {error}
        </div>
      )}

      {/* Input Box */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          sendMessage(input);
        }}
        className="flex gap-2"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={`Ask a finance question in ${language}...`}
          className="flex-1 px-4 py-2.5 text-sm border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
        />
        <button
          type="submit"
          disabled={loading || !input.trim()}
          className="px-5 py-2.5 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 disabled:opacity-50 rounded-xl inline-flex items-center gap-1.5 cursor-pointer"
        >
          <Send className="w-4 h-4" />
          Ask Tutor
        </button>
      </form>
    </div>
  );
}
