import { GoogleGenAI } from '@google/genai';
import { NextRequest, NextResponse } from 'next/server';

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

interface TutorRequestBody {
  message: string;
  mode?: 'explain' | 'numerical' | 'quiz_gen' | 'revision_notes' | 'explain_mistake' | 'recommend_next';
  educationBackground?: string;
  experienceLevel?: string;
  language?: 'English' | 'Hinglish' | 'Hindi';
  history?: { role: 'user' | 'model'; text: string }[];
  contextTopic?: string;
}

export async function POST(req: NextRequest) {
  try {
    if (!process.env.GEMINI_API_KEY) {
      return NextResponse.json(
        { error: 'GEMINI_API_KEY is not configured on the server. Please add it in Settings > Secrets.' },
        { status: 500 }
      );
    }

    const body = (await req.json()) as TutorRequestBody;
    const message = (body.message || '').trim();
    if (!message || message.length > 4000) {
      return NextResponse.json(
        { error: 'Please provide a valid question (1–4000 characters).' },
        { status: 400 }
      );
    }

    const educationBackground = body.educationBackground || 'Undergraduate / General';
    const experienceLevel = body.experienceLevel || 'Intermediate';
    const language = body.language || 'English';
    const mode = body.mode || 'explain';
    const contextTopic = body.contextTopic ? `Current topic context: ${body.contextTopic}.` : '';

    const languageDirective =
      language === 'Hinglish'
        ? 'Respond in natural, clear Hinglish (Hindi written in Roman script mixed with standard English finance terms like Debit, Credit, EBITDA, NPV, WACC). Keep formulas and calculations crisp.'
        : language === 'Hindi'
          ? 'Respond in clear Hindi (Devanagari script) while keeping standard international financial acronyms/formulas (like EBITDA, ROE, NPV, DCF, P/E) in English alongside their Hindi explanation.'
          : 'Respond in crisp, professional English.';

    const modeDirectiveMap: Record<string, string> = {
      explain:
        'Provide a structured explanation: (1) Intuition/Simple Meaning, (2) Core Mechanics & Formula, (3) Practical Indian & Global Example, (4) Common Mistake to Avoid.',
      numerical:
        'Provide a complete step-by-step numerical solution. Show every formula, substitution, intermediate step, and final answer clearly with units (INR ₹ or USD $).',
      quiz_gen:
        'Generate 3 high-quality practice questions (with 4 options each, the correct answer clearly separated at the bottom under an Answer Key heading, and step-by-step explanations).',
      revision_notes:
        'Create concise, high-yield exam revision notes with bullet points, key formulas, decision rules, and memory triggers.',
      explain_mistake:
        'Diagnose why the learner may have chosen the wrong answer, clarify the underlying conceptual trap, and walk through the correct reasoning.',
      recommend_next:
        'Identify probable knowledge gaps from the user query and recommend the next 3 practical topics and labs inside FUCK (Financial Understanding through Concepts & Know-how) to master.',
    };

    const systemInstruction = `You are the FUCK (Financial Understanding through Concepts & Know-how) AI Finance Tutor — a practical, rigorous, and approachable financial educator.
Learner Profile:
- Educational Background: ${educationBackground}
- Experience Level: ${experienceLevel}
- Preferred Language: ${language}
${contextTopic}

Adaptation Rule:
- If School / Class 11-12 or Complete Beginner: use everyday analogies, avoid jargon overload, and build intuition step-by-step.
- If B.Com / BBA / CA / CFA candidate: emphasize accounting standards concepts, exam precision, ratios, and numerical accuracy.
- If MBA Finance / Finance Professional / CFO track: emphasize capital allocation, valuation trade-offs, sensitivity, risk-adjusted returns, and boardroom decision-making.

Language Rule:
- ${languageDirective}

Task Mode:
- ${modeDirectiveMap[mode] || modeDirectiveMap.explain}

Integrity & Safety Guardrails:
- NEVER invent live stock prices, current tax slabs beyond general illustrative examples, or claim official accreditation by ICAI, CFA Institute, GARP, or regulators.
- Label illustrative numbers clearly as "Illustrative Example".
- Distinguish educational explanations from personalized investment, legal, or tax advice.
- Keep formatting clean with Markdown headings, lists, and clear tabular blocks where helpful.`;

    const recentHistory = (body.history || []).slice(-6).map((h) => ({
      role: h.role,
      parts: [{ text: h.text.slice(0, 2000) }],
    }));

    const contents = [
      ...recentHistory,
      {
        role: 'user',
        parts: [{ text: message }],
      },
    ];

    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents,
      config: {
        systemInstruction,
      },
    });

    const text = response.text;
    if (!text) {
      return NextResponse.json(
        { error: 'The AI Tutor did not return a response. Please try rephrasing your question.' },
        { status: 502 }
      );
    }

    return NextResponse.json({ reply: text });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unexpected server error';
    if (message.includes('PERMISSION_DENIED') || message.includes('API_KEY_INVALID')) {
      console.warn('AI Tutor API key warning');
      return NextResponse.json(
        { error: 'Gemini API key issue detected. Please verify GEMINI_API_KEY in Settings > Secrets.' },
        { status: 403 }
      );
    }
    if (message.includes('RESOURCE_EXHAUSTED') || message.includes('429')) {
      console.warn('AI Tutor rate limit / quota reached');
      return NextResponse.json(
        { error: 'AI Tutor API quota reached. Please wait a moment or check your Gemini API plan & billing.' },
        { status: 429 }
      );
    }
    console.warn('AI Tutor fallback warning:', message.slice(0, 160));
    return NextResponse.json({ error: 'Unable to reach AI Tutor right now. Please try again.' }, { status: 500 });
  }
}
