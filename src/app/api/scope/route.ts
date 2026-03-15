import { NextResponse } from 'next/server';
import { callGemini, sanitizeJSON } from '../../../lib/gemini';

type ScopeRequestBody = {
  columns: string[];
  sampleRows: object[];
};

const SYSTEM_PROMPT =
  'You are a senior product analyst. Your job is to ask clarifying questions before performing a root cause analysis on product metrics data.';

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as ScopeRequestBody;
    const { columns, sampleRows } = body;

    const safeColumns = Array.isArray(columns) ? columns : [];
    const safeRows = Array.isArray(sampleRows) ? sampleRows : [];

    const sampleSlice = safeRows.slice(0, 3);
    const sampleJson = JSON.stringify(sampleSlice, null, 2);

    const userPrompt = [
      `Here are the columns in this dataset: [${safeColumns.join(', ')}].`,
      `Here are sample rows: ${sampleJson}.`,
      'Generate 3-4 scoping questions to help focus the root cause analysis.',
      'Questions must reference actual column names from the data.',
      "Return only valid raw JSON in this exact shape: { questions: [{ id: string, question: string, type: 'text' | 'select', options?: string[] }] }. No markdown, no code fences, no explanation.",
    ].join(' ');

    const rawResponse = await callGemini(userPrompt, SYSTEM_PROMPT);
    const sanitized = sanitizeJSON(rawResponse);

    const parsed = JSON.parse(sanitized) as {
      questions: unknown;
    };

    return NextResponse.json(parsed.questions, { status: 200 });
  } catch (err) {
    console.error('Scope route error:', err);
    return NextResponse.json(
      { error: 'Failed to generate scoping questions' },
      { status: 500 },
    );
  }
}

