import { NextResponse } from 'next/server';
import { FRAMEWORKS } from '../../../lib/frameworks';
import { callGemini, sanitizeJSON } from '../../../lib/gemini';

type FrameworkRequestBody = {
  columns: string[];
  sampleRows: object[];
  scopingAnswers: Record<string, string>;
};

const SYSTEM_PROMPT =
  'You are a senior product analyst. You recommend the most appropriate root cause analysis framework based on the data and context provided.';

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as FrameworkRequestBody;
    const { columns, sampleRows, scopingAnswers } = body;

    const safeColumns = Array.isArray(columns) ? columns : [];
    const safeRows = Array.isArray(sampleRows) ? sampleRows : [];

    const sampleSlice = safeRows.slice(0, 3);
    const sampleJson = JSON.stringify(sampleSlice, null, 2);
    const answersJson = JSON.stringify(scopingAnswers ?? {}, null, 2);

    const frameworkNames = FRAMEWORKS.map((f) => f.name);

    const userPrompt = [
      `Here are the columns: [${safeColumns.join(', ')}].`,
      `Sample rows: ${sampleJson}.`,
      `The analyst has provided these context answers: ${answersJson}.`,
      `Choose the single best framework from this list: [${frameworkNames.join(', ')}].`,
      'Return only valid raw JSON in this exact shape: { recommendedFramework: string, justification: string, alternativeFrameworks: string[] }. No markdown, no code fences, no explanation.',
    ].join(' ');

    const rawResponse = await callGemini(userPrompt, SYSTEM_PROMPT);
    const sanitized = sanitizeJSON(rawResponse);

    const parsed = JSON.parse(sanitized) as {
      recommendedFramework: string;
      justification: string;
      alternativeFrameworks: string[];
    };

    return NextResponse.json(parsed, { status: 200 });
  } catch {
    return NextResponse.json(
      { error: 'Failed to recommend framework' },
      { status: 500 },
    );
  }
}

