import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenAI } from '@google/genai';
import { FALLBACK_FINANCE_NEWS } from '@/lib/quant-tech-library-data';
import { FinanceNewsArticle } from '@/lib/types';

interface GroundedSourceItem {
  title: string;
  url: string;
}

interface NewsResponsePayload {
  articles: FinanceNewsArticle[];
  groundedSources: GroundedSourceItem[];
  mode: 'live_grounded' | 'editorial_digest';
  quotaLimited?: boolean;
  message?: string;
}

const OFFICIAL_FINANCE_SOURCES: GroundedSourceItem[] = [
  { title: 'Reserve Bank of India (RBI)', url: 'https://www.rbi.org.in/' },
  { title: 'SEBI Official Releases', url: 'https://www.sebi.gov.in/' },
  { title: 'NSE India Market Data', url: 'https://www.nseindia.com/' },
  { title: 'Mint Markets', url: 'https://www.livemint.com/market' },
  { title: 'Reuters Finance', url: 'https://www.reuters.com/finance/' },
];

// 30-minute in-memory server cache to avoid repeated quota consumption
const CACHE_TTL_MS = 30 * 60 * 1000;
const newsCache = new Map<string, { timestamp: number; payload: NewsResponsePayload }>();

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const category = typeof body.category === 'string' && body.category.trim() ? body.category.trim() : 'All';

    const cached = newsCache.get(category);
    if (cached && Date.now() - cached.timestamp < CACHE_TTL_MS) {
      return NextResponse.json(cached.payload);
    }

    if (!process.env.GEMINI_API_KEY) {
      return NextResponse.json({
        articles: FALLBACK_FINANCE_NEWS,
        groundedSources: OFFICIAL_FINANCE_SOURCES,
        mode: 'editorial_digest',
        message: 'Showing curated Editorial Digest. Configure GEMINI_API_KEY in Secrets for live search.',
      } satisfies NewsResponsePayload);
    }

    const ai = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });

    const todayStr = new Date().toISOString().slice(0, 10);
    const topicFilter =
      category === 'All'
        ? 'Indian stock markets, RBI monetary policy, global macro/Fed, corporate M&A, and personal finance'
        : category;

    const prompt = `Today is ${todayStr}. Search reliable financial news platforms (Reuters, Bloomberg, Financial Times, Wall Street Journal, Mint, Economic Times, Business Standard, RBI, SEBI) for 5 major recent finance & market developments in: ${topicFilter}.

Return ONLY a valid JSON array (no markdown fences) of 5 objects with keys:
- "title": concise headline
- "source": outlet name (e.g. "Reuters", "Mint", "Financial Times", "Economic Times", "Bloomberg")
- "category": one of "Indian Markets & RBI", "Global Macro & Fed", "Corporate & M&A", "Personal Finance & Tax"
- "publishedLabel": e.g. "Recent Briefing" or date
- "summary": 2-sentence factual summary
- "keyTakeaway": 1-sentence analytical takeaway connecting the news to finance concepts (WACC, Duration, Cash Flow, Valuation, or Personal Finance)`;

    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
      },
    });

    const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
    const groundedSources: GroundedSourceItem[] = chunks
      .map((c) => (c.web?.uri ? { title: c.web.title || c.web.uri, url: c.web.uri } : null))
      .filter((x): x is GroundedSourceItem => Boolean(x))
      .slice(0, 10);

    let parsedArticles: FinanceNewsArticle[] = [];
    const raw = (response.text || '').trim();
    const jsonMatch = raw.match(/\[[\s\S]*\]/);
    if (jsonMatch) {
      try {
        const arr = JSON.parse(jsonMatch[0]) as Partial<FinanceNewsArticle>[];
        parsedArticles = arr.slice(0, 6).map((item, idx) => ({
          id: `live-news-${idx + 1}`,
          title: item.title || 'Market Development Briefing',
          source: item.source || 'Financial Press',
          category:
            item.category === 'Indian Markets & RBI' ||
            item.category === 'Global Macro & Fed' ||
            item.category === 'Corporate & M&A' ||
            item.category === 'Personal Finance & Tax'
              ? item.category
              : 'Indian Markets & RBI',
          publishedLabel: item.publishedLabel || todayStr,
          summary: item.summary || '',
          keyTakeaway: item.keyTakeaway || '',
          url: groundedSources[idx]?.url,
        }));
      } catch {
        parsedArticles = [];
      }
    }

    const payload: NewsResponsePayload =
      parsedArticles.length > 0
        ? {
            articles: parsedArticles,
            groundedSources: groundedSources.length > 0 ? groundedSources : OFFICIAL_FINANCE_SOURCES,
            mode: 'live_grounded',
          }
        : {
            articles: FALLBACK_FINANCE_NEWS,
            groundedSources: OFFICIAL_FINANCE_SOURCES,
            mode: 'editorial_digest',
          };

    if (payload.mode === 'live_grounded') {
      newsCache.set(category, { timestamp: Date.now(), payload });
    }

    return NextResponse.json(payload);
  } catch (error) {
    const rawMessage = error instanceof Error ? error.message : String(error);
    const isQuotaError =
      rawMessage.includes('429') ||
      rawMessage.includes('RESOURCE_EXHAUSTED') ||
      rawMessage.toLowerCase().includes('quota');

    console.warn(
      isQuotaError
        ? 'Finance news live search quota reached; serving Editorial Digest fallback.'
        : `Finance news fallback activated: ${rawMessage.slice(0, 160)}`
    );

    return NextResponse.json({
      articles: FALLBACK_FINANCE_NEWS,
      groundedSources: OFFICIAL_FINANCE_SOURCES,
      mode: 'editorial_digest',
      quotaLimited: isQuotaError,
      message: isQuotaError
        ? 'Live Gemini Search API quota reached. Showing curated Editorial Digest and official RBI/SEBI/NSE links.'
        : 'Live wire temporarily unavailable. Showing curated Editorial Digest.',
    } satisfies NewsResponsePayload);
  }
}
