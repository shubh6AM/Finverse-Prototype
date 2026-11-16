'use client';

import React, { useState } from 'react';
import { Check, ArrowRight, Compass } from 'lucide-react';
import { useFinverse } from './FinverseProvider';
import { ExperienceLevel, LanguageOption } from '@/lib/types';

const BACKGROUNDS = [
  'School student',
  'Commerce student',
  'Science student',
  'Arts student',
  'B.Com student',
  'BBA student',
  'MBA student',
  'CA student',
  'CFA candidate',
  'Finance professional',
  'Non-finance professional',
  'Business owner',
  'Other',
];

const EXPERIENCE_LEVELS: ExperienceLevel[] = [
  'Complete beginner',
  'Basic knowledge',
  'Intermediate',
  'Advanced',
  'Professional',
];

const OBJECTIVES = [
  'Understand basic finance',
  'Learn accounting',
  'Prepare for professional examinations',
  'Learn stock market investing',
  'Become a financial analyst',
  'Enter investment banking',
  'Learn financial modelling',
  'Become a corporate finance professional',
  'Become a finance manager',
  'Develop CFO-level capabilities',
  'Manage personal finances',
];

const LANGUAGES: LanguageOption[] = ['English', 'Hinglish', 'Hindi'];
const DAILY_GOALS = [15, 30, 45, 60, 90];

export default function OnboardingModal() {
  const { profile, saveOnboarding } = useFinverse();
  const [educationBackground, setEducationBackground] = useState(
    profile?.educationBackground || 'Commerce student'
  );
  const [experienceLevel, setExperienceLevel] = useState<ExperienceLevel>(
    profile?.experienceLevel || 'Basic knowledge'
  );
  const [learningObjectives, setLearningObjectives] = useState<string[]>(
    profile?.learningObjectives?.length ? profile.learningObjectives : ['Learn accounting']
  );
  const [languagePreference, setLanguagePreference] = useState<LanguageOption>(
    profile?.languagePreference || 'English'
  );
  const [dailyGoalMinutes, setDailyGoalMinutes] = useState<number>(
    profile?.dailyGoalMinutes || 30
  );
  const [saving, setSaving] = useState(false);

  const toggleObjective = (obj: string) => {
    setLearningObjectives((prev) =>
      prev.includes(obj)
        ? prev.length > 1
          ? prev.filter((item) => item !== obj)
          : prev
        : prev.length < 6
          ? [...prev, obj]
          : prev
    );
  };

  const recommendedPath = (() => {
    if (educationBackground === 'School student' || experienceLevel === 'Complete beginner') {
      return 'Class 11–12 Foundations + Accounting Practice Lab + Personal Finance';
    }
    if (educationBackground === 'CA student' || educationBackground === 'CFA candidate') {
      return 'Professional Certifications Track (CFA / CA) + Valuation & Timed Exam Engine';
    }
    if (educationBackground === 'MBA student' || learningObjectives.includes('Enter investment banking')) {
      return 'MBA Finance + Financial Modelling Studio + Investment Banking M&A Simulator';
    }
    return 'B.Com / BBA Corporate Finance Core + Stock Market Simulator';
  })();

  const handleComplete = async () => {
    setSaving(true);
    try {
      await saveOnboarding({
        educationBackground,
        experienceLevel,
        learningObjectives,
        languagePreference,
        dailyGoalMinutes,
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl max-w-3xl w-full p-6 sm:p-8 my-8">
        <div className="flex items-start justify-between gap-4 pb-5 border-b border-slate-200 dark:border-slate-800">
          <div>
            <p className="text-xs font-medium text-blue-700 dark:text-blue-400">
              Personalize Your Learning Roadmap
            </p>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white mt-1">
              Welcome to FUCK
            </h2>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Financial Understanding through Concepts &amp; Know-how · Don&apos;t Just Learn Finance. Experience It.
            </p>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
              Tell us your background and goals. You can update all preferences anytime in Settings.
            </p>
          </div>
          <Compass className="w-6 h-6 text-blue-700 dark:text-blue-400 shrink-0" />
        </div>

        <div className="mt-6 space-y-6">
          {/* 1. Background */}
          <div>
            <label className="block text-sm font-semibold text-slate-900 dark:text-white mb-2">
              1. Educational or Professional Background
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {BACKGROUNDS.map((bg) => (
                <button
                  key={bg}
                  type="button"
                  onClick={() => setEducationBackground(bg)}
                  className={`px-3 py-2 text-xs font-medium rounded-lg border text-left transition-colors cursor-pointer ${
                    educationBackground === bg
                      ? 'bg-blue-700 text-white border-blue-700'
                      : 'bg-slate-50 dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:border-slate-400'
                  }`}
                >
                  {bg}
                </button>
              ))}
            </div>
          </div>

          {/* 2. Experience */}
          <div>
            <label className="block text-sm font-semibold text-slate-900 dark:text-white mb-2">
              2. Current Finance Experience Level
            </label>
            <div className="flex flex-wrap gap-2">
              {EXPERIENCE_LEVELS.map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setExperienceLevel(lvl)}
                  className={`px-3.5 py-2 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                    experienceLevel === lvl
                      ? 'bg-blue-700 text-white border-blue-700'
                      : 'bg-slate-50 dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:border-slate-400'
                  }`}
                >
                  {lvl}
                </button>
              ))}
            </div>
          </div>

          {/* 3. Objectives */}
          <div>
            <label className="block text-sm font-semibold text-slate-900 dark:text-white mb-2">
              3. Learning Objectives (Select up to 6)
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {OBJECTIVES.map((obj) => {
                const selected = learningObjectives.includes(obj);
                return (
                  <button
                    key={obj}
                    type="button"
                    onClick={() => toggleObjective(obj)}
                    className={`px-3 py-2 text-xs font-medium rounded-lg border flex items-center justify-between gap-2 text-left transition-colors cursor-pointer ${
                      selected
                        ? 'bg-blue-50 dark:bg-blue-950/50 text-blue-900 dark:text-blue-200 border-blue-600'
                        : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:border-slate-400'
                    }`}
                  >
                    <span>{obj}</span>
                    {selected && <Check className="w-3.5 h-3.5 text-blue-700 dark:text-blue-400 shrink-0" />}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 4 & 5. Language + Daily Goal */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label className="block text-sm font-semibold text-slate-900 dark:text-white mb-2">
                4. Preferred Lesson Language
              </label>
              <div className="flex gap-2">
                {LANGUAGES.map((lang) => (
                  <button
                    key={lang}
                    type="button"
                    onClick={() => setLanguagePreference(lang)}
                    className={`flex-1 py-2 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                      languagePreference === lang
                        ? 'bg-blue-700 text-white border-blue-700'
                        : 'bg-slate-50 dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800'
                    }`}
                  >
                    {lang}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-900 dark:text-white mb-2">
                5. Daily Study Goal
              </label>
              <div className="flex gap-2">
                {DAILY_GOALS.map((mins) => (
                  <button
                    key={mins}
                    type="button"
                    onClick={() => setDailyGoalMinutes(mins)}
                    className={`flex-1 py-2 text-xs font-medium font-mono-num rounded-lg border transition-colors cursor-pointer ${
                      dailyGoalMinutes === mins
                        ? 'bg-blue-700 text-white border-blue-700'
                        : 'bg-slate-50 dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800'
                    }`}
                  >
                    {mins}m
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Recommended Roadmap Preview */}
          <div className="p-4 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg">
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Recommended Starting Roadmap
            </p>
            <p className="text-sm font-semibold text-slate-900 dark:text-white mt-1">
              {recommendedPath}
            </p>
          </div>
        </div>

        <div className="mt-6 pt-5 border-t border-slate-200 dark:border-slate-800 flex justify-end">
          <button
            type="button"
            disabled={saving}
            onClick={handleComplete}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 disabled:opacity-60 rounded-lg transition-colors cursor-pointer"
          >
            {saving ? 'Saving Roadmap...' : 'Build My Dashboard'}
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
