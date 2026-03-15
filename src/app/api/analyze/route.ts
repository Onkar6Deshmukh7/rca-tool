import { NextResponse } from 'next/server';
import { streamGemini } from '../../../lib/gemini';

type AnalyzeRequestBody = {
  fullData: object[];
  scopingAnswers: Record<string, string>;
  confirmedFramework: string;
  pastSessions?: {
    problemStatement?: string;
    topRootCause?: string;
  }[];
};

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as AnalyzeRequestBody;
    const { fullData, scopingAnswers, confirmedFramework, pastSessions } = body;

    const answersJson = JSON.stringify(scopingAnswers ?? {}, null, 2);

    let systemPrompt =
      'You are a senior product analyst. ' +
      `Perform a root cause analysis using the ${confirmedFramework} framework. ` +
      `The analyst has told you: ${answersJson}. ` +
      'Analyze the data carefully. Identify patterns, anomalies, and drops. ' +
      'Generate root causes grounded in the data — not generic best guesses. ' +
      'Each root cause must cite specific numbers or trends from the data as evidence. ';

    if (Array.isArray(pastSessions) && pastSessions.length > 0) {
      const history = pastSessions
        .map((s) => {
          const problem = s.problemStatement ?? '';
          const cause = s.topRootCause ?? '';
          return problem || cause ? `${problem} — ${cause}` : null;
        })
        .filter((entry): entry is string => Boolean(entry))
        .join('; ');

      if (history) {
        systemPrompt +=
          `This analyst has previously investigated: ${history}. ` +
          'Avoid repeating the same root causes unless the data strongly supports them. ';
      }
    }

    systemPrompt +=
      "Return only valid raw JSON in this exact shape: { problemStatement: string, dataObservations: string[], rootCauses: [{ cause: string, evidence: string, likelihood: 'High'|'Medium'|'Low', recommendation: string }], frameworkSummary: string }. No markdown, no code fences, no explanation.";

    const fullDataJson = JSON.stringify(fullData ?? [], null, 2);
    const userPrompt = `Here is the full dataset: ${fullDataJson}. Perform the root cause analysis now.`;

    const encoder = new TextEncoder();

    const stream = new ReadableStream<Uint8Array>({
      async start(controller) {
        try {
          await streamGemini(userPrompt, systemPrompt, (chunk) => {
            controller.enqueue(encoder.encode(chunk));
          });
          controller.close();
        } catch (err) {
          controller.error(err);
        }
      },
    });

    return new Response(stream, {
      headers: {
        'Content-Type': 'text/plain',
      },
    });
  } catch {
    return NextResponse.json(
      { error: 'Failed to perform analysis' },
      { status: 500 },
    );
  }
}

