'use client';

import React, { useState, useCallback } from 'react';
import {
  Newspaper,
  History,
  RefreshCw,
  ExternalLink,
  Bot,
  Sparkles,
  Globe,
  Landmark,
  Info,
} from 'lucide-react';
import { FINANCE_HISTORY_FACTS, FALLBACK_FINANCE_NEWS } from '@/lib/quant-tech-library-data';
import { FinanceNewsArticle } from '@/lib/types';

interface NewsAndFactsViewProps {
  mode: 'finance-news' | 'finance-facts';
  onAskTutor: (prompt: string, topic: string) => void;
}

const DEFAULT_FINANCE_SOURCES: { title: string; url: string }[] = [
  { title: 'Reserve Bank of India (RBI)', url: 'https://www.rbi.org.in/' },
  { title: 'SEBI Official Releases', url: 'https://www.sebi.gov.in/' },
  { title: 'NSE India Market Data', url: 'https://www.nseindia.com/' },
  { title: 'Mint Markets', url: 'https://www.livemint.com/market' },
  { title: 'Reuters Finance', url: 'https://www.reuters.com/finance/' },
];

export default function NewsAndFactsView({ mode, onAskTutor }: NewsAndFactsViewProps) {
  // Finance News state (initialized with Editorial Digest; user triggers live search manually to preserve API quota)
  const [articles, setArticles] = useState<FinanceNewsArticle[]>(FALLBACK_FINANCE_NEWS);
  const [groundedSources, setGroundedSources] = useState<{ title: string; url: string }[]>(
    DEFAULT_FINANCE_SOURCES
  );
  const [newsModeLabel, setNewsModeLabel] = useState<string>('Editorial Digest');
  const [statusNotice, setStatusNotice] = useState<string | null>(null);
  const [loadingNews, setLoadingNews] = useState(false);
  const [newsCategory, setNewsCategory] = useState<string>('All');

  // History & Fun Facts filters
  const [eraFilter, setEraFilter] = useState<string>('All');
  const [regionFilter, setRegionFilter] = useState<'All' | 'India' | 'Global'>('All');

  const fetchLiveNews = useCallback(async () => {
    setLoadingNews(true);
    setStatusNotice(null);
    try {
      const res = await fetch('/api/finance-news', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ category: newsCategory }),
      });
      const data = await res.json();
      if (Array.isArray(data.articles) && data.articles.length > 0) {
        setArticles(data.articles);
      }
      if (Array.isArray(data.groundedSources) && data.groundedSources.length > 0) {
        setGroundedSources(data.groundedSources);
      }
      setNewsModeLabel(data.mode === 'live_grounded' ? 'Live Grounded Wire' : 'Editorial Digest');
      if (data.message) {
        setStatusNotice(String(data.message));
      }
    } catch {
      setNewsModeLabel('Editorial Digest');
      setStatusNotice('Could not reach live wire; displaying curated Editorial Digest.');
    } finally {
      setLoadingNews(false);
    }
  }, [newsCategory]);

  if (mode === 'finance-news') {
    const categories = [
      'All',
      'Indian Markets & RBI',
      'Global Macro & Fed',
      'Corporate & M&A',
      'Personal Finance & Tax',
    ];
    const visibleArticles =
      newsCategory === 'All'
        ? articles
        : articles.filter((a) => a.category === newsCategory);

    return (
      <div className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-5 border-b border-slate-200 dark:border-slate-800">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Newspaper className="w-6 h-6 text-blue-700 dark:text-blue-400" />
              Daily Finance News &amp; Market Intelligence
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
              Grounded briefings from top financial outlets (Reuters, Mint, ET, FT, RBI, SEBI) connected directly to what you learn in FINVERSE.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-xs font-mono-num text-emerald-700 dark:text-emerald-400 font-semibold">
              {newsModeLabel}
            </span>
            <button
              type="button"
              disabled={loadingNews}
              onClick={fetchLiveNews}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 disabled:opacity-60 rounded-lg cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loadingNews ? 'animate-spin' : ''}`} />
              {loadingNews ? 'Fetching Headlines...' : 'Refresh Live Wire'}
            </button>
          </div>
        </div>

        {statusNotice && (
          <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900 text-xs text-amber-900 dark:text-amber-200 flex items-center gap-2">
            <Info className="w-4 h-4 shrink-0 text-amber-600" />
            <span>{statusNotice}</span>
          </div>
        )}

        {/* Category Filter Tabs */}
        <div className="flex flex-wrap gap-1.5 p-1 bg-slate-100 dark:bg-slate-900 rounded-lg w-fit">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setNewsCategory(cat)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md cursor-pointer ${
                newsCategory === cat
                  ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* News Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {visibleArticles.map((art) => (
            <article
              key={art.id}
              className="glass-surface glass-card-3d rounded-2xl p-6 flex flex-col justify-between space-y-4"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                  <span className="font-semibold text-blue-700 dark:text-blue-400">{art.source}</span>
                  <span>
                    {art.category} · {art.publishedLabel}
                  </span>
                </div>
                <h2 className="text-base font-bold text-slate-900 dark:text-white leading-snug">
                  {art.title}
                </h2>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {art.summary}
                </p>
                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs text-slate-700 dark:text-slate-300">
                  <span className="font-semibold text-emerald-700 dark:text-emerald-400">FINVERSE Study Link: </span>
                  {art.keyTakeaway}
                </div>
              </div>

              <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() =>
                    onAskTutor(
                      `Analyze this financial news headline and explain its impact on equity valuations, interest rates, and corporate cash flows: "${art.title} — ${art.summary}"`,
                      art.category
                    )
                  }
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 dark:text-blue-400 hover:underline cursor-pointer"
                >
                  <Bot className="w-3.5 h-3.5" />
                  Analyze Impact with AI Tutor
                </button>
                {art.url && (
                  <a
                    href={art.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-blue-700"
                  >
                    Read Source <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>
            </article>
          ))}
        </div>

        {/* Grounded Verification Links */}
        {groundedSources.length > 0 && (
          <div className="glass-surface rounded-2xl p-5 space-y-2.5">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Verified Financial Outlets &amp; Official Releases
            </h3>
            <div className="flex flex-wrap gap-3 text-xs">
              {groundedSources.map((src, idx) => (
                <a
                  key={idx}
                  href={src.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-blue-700 dark:text-blue-400 hover:underline"
                >
                  {src.title} <ExternalLink className="w-3 h-3" />
                </a>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  }

  // FINANCE HISTORY & FUN FACTS ("Who Did What From Ancient Times to Present")
  const eras = [
    'All',
    'Ancient & Medieval',
    'Early Exchanges (1600–1900)',
    'Modern Markets (1900–1999)',
    'Digital & Quant Era (2000–Now)',
  ];

  const visibleFacts = FINANCE_HISTORY_FACTS.filter(
    (f) =>
      (eraFilter === 'All' || f.era === eraFilter) &&
      (regionFilter === 'All' || f.region === regionFilter)
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-5 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <History className="w-6 h-6 text-blue-700 dark:text-blue-400" />
            Finance History, Pioneers &amp; Fun Facts
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Who invented what in finance — from Babylon clay tablets &amp; Kautilya (300 BCE) through Pacioli (1494), BSE (1875), Black-Scholes (1973), to UPI &amp; Algorithmic Finance.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {(['All', 'India', 'Global'] as const).map((reg) => (
            <button
              key={reg}
              type="button"
              onClick={() => setRegionFilter(reg)}
              className={`inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold rounded-lg border cursor-pointer ${
                regionFilter === reg
                  ? 'bg-blue-700 text-white border-blue-700'
                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700'
              }`}
            >
              {reg === 'India' ? <Landmark className="w-3.5 h-3.5" /> : <Globe className="w-3.5 h-3.5" />}
              {reg}
            </button>
          ))}
        </div>
      </div>

      {/* Era Filter Strip */}
      <div className="flex flex-wrap gap-1.5 p-1 bg-slate-100 dark:bg-slate-900 rounded-lg w-fit">
        {eras.map((e) => (
          <button
            key={e}
            type="button"
            onClick={() => setEraFilter(e)}
            className={`px-3 py-1.5 text-xs font-medium rounded-md cursor-pointer ${
              eraFilter === e
                ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            {e}
          </button>
        ))}
      </div>

      {/* Chronological Timeline Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {visibleFacts.map((fact) => (
          <div
            key={fact.id}
            className="glass-surface glass-card-3d rounded-2xl p-6 flex flex-col justify-between space-y-4"
          >
            <div className="space-y-2.5">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-mono-num font-bold text-blue-700 dark:text-blue-400">
                  {fact.yearLabel} · {fact.era}
                </span>
                <span className="text-slate-500 font-medium">{fact.region}</span>
              </div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">{fact.title}</h2>
              <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Pioneer: {fact.personOrEntity}
              </p>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {fact.whatHappened}
              </p>

              <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900 text-xs text-amber-900 dark:text-amber-200 flex items-start gap-2">
                <Sparkles className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
                <div>
                  <span className="font-bold">Fun Fact: </span>
                  {fact.funFact}
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="text-slate-500">
                <strong>Modern Impact:</strong> {fact.modernImpact}
              </span>
              <button
                type="button"
                onClick={() =>
                  onAskTutor(
                    `Tell me more fascinating historical details about "${fact.title}" (${fact.yearLabel}) by ${fact.personOrEntity} and how it shaped modern finance.`,
                    fact.title
                  )
                }
                className="inline-flex items-center gap-1 font-semibold text-blue-700 dark:text-blue-400 hover:underline cursor-pointer shrink-0"
              >
                <Bot className="w-3.5 h-3.5" /> Explore Deeper
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
