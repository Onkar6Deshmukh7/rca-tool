'use client';

import React, {
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react';
import { useRouter } from 'next/navigation';
import { RCAReportView } from '../../components/RCAReport';
import { PDFExport } from '../../components/PDFExport';
import { useSessionStore } from '../../store/useSession';
import { sanitizeJSON } from '../../lib/gemini';
import type { RCAReport } from '../../types';

export default function ReportPage() {
  const router = useRouter();

  const rawData = useSessionStore((state) => state.rawData);
  const scopingAnswers = useSessionStore((state) => state.scopingAnswers);
  const confirmedFramework = useSessionStore(
    (state) => state.confirmedFramework,
  );
  const pastSessions = useSessionStore((state) => state.pastSessions);
  const setRcaReport = useSessionStore((state) => state.setRcaReport);
  const saveSession = useSessionStore((state) => state.saveSession);
  const resetSession = useSessionStore((state) => state.resetSession);

  const [report, setReport] = useState<RCAReport | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [messageIndex, setMessageIndex] = useState(0);
  const [progress, setProgress] = useState(0);

  const reportRef = useRef<HTMLDivElement | null>(null);
  const hasRun = useRef(false);

  useEffect(() => {
    if (!confirmedFramework) {
      router.replace('/');
    }
  }, [confirmedFramework, router]);

  const runAnalysis = useCallback(async () => {
    if (!confirmedFramework) return;

    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          fullData: rawData,
          scopingAnswers,
          confirmedFramework,
          pastSessions,
        }),
      });

      if (!response.ok || !response.body) {
        throw new Error('Failed to run analysis.');
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let result = '';

      // Read the stream to completion
      // eslint-disable-next-line no-constant-condition
      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        result += decoder.decode(value, { stream: true });
      }
      result += decoder.decode();

      const cleaned = sanitizeJSON(result);
      const parsed = JSON.parse(cleaned) as RCAReport;

      setReport(parsed);
      setRcaReport(parsed);

      const answerValues = Object.values(scopingAnswers ?? {});
      const metricType =
        (answerValues[0] as string | undefined)?.toString() ?? 'Unknown';
      const industry =
        (answerValues[answerValues.length - 1] as string | undefined)?.toString() ??
        'Unknown';

      const session = {
        id: Date.now().toString(),
        date: new Date().toLocaleDateString(),
        metricType,
        problemStatement: parsed.problemStatement,
        frameworkUsed: confirmedFramework,
        topRootCause: parsed.rootCauses[0]?.cause ?? '',
        industry,
      };

      saveSession(session);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Something went wrong while generating the report.',
      );
    } finally {
      setIsLoading(false);
    }
  }, [
    confirmedFramework,
    pastSessions,
    rawData,
    saveSession,
    scopingAnswers,
    setRcaReport,
  ]);

  useEffect(() => {
    if (hasRun.current) return;
    hasRun.current = true;
    runAnalysis();
  }, [runAnalysis]);

  useEffect(() => {
    if (!isLoading || error) return;

    const LOADING_MESSAGES = [
      'Reading your dataset…',
      `Applying ${confirmedFramework} framework…`,
      'Identifying patterns and anomalies…',
      'Generating root causes…',
      'Grounding evidence in your data…',
      'Almost there…',
    ];

    setMessageIndex(0);
    setProgress(0);

    const messageInterval = setInterval(() => {
      setMessageIndex((prev) => (prev + 1) % LOADING_MESSAGES.length);
    }, 3000);

    const progressInterval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 90) return prev;
        return Math.min(prev + 6, 90);
      });
    }, 1000);

    return () => {
      clearInterval(messageInterval);
      clearInterval(progressInterval);
    };
  }, [confirmedFramework, error, isLoading]);

  const handleStartOver = () => {
    resetSession();
    router.push('/');
  };

  return (
    <main className="relative min-h-screen bg-[#0a0a0f] px-4 py-12 text-white">
      <div className="pointer-events-none absolute inset-x-1/2 top-0 -translate-x-1/2">
        <div className="mx-auto h-96 w-96 rounded-full bg-indigo-600/10 blur-3xl" />
      </div>

      <div className="relative mx-auto flex max-w-4xl flex-col gap-6">
        <header className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="mb-2 inline-flex items-center rounded-full border border-indigo-500/40 bg-indigo-500/10 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-indigo-200">
              Step 4 of 4
            </div>
            <h1 className="text-3xl font-bold tracking-tight text-white">
              RCA Report
            </h1>
            {confirmedFramework && (
              <p className="mt-1 text-sm text-[var(--text-secondary)]">
                Applying the{' '}
                <span className="font-medium text-white">
                  {confirmedFramework}
                </span>{' '}
                framework to your data.
              </p>
            )}
          </div>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={handleStartOver}
              className="inline-flex items-center rounded-md border border-[#2a2a3a] bg-[#16161f] px-4 py-2 text-sm font-medium text-[var(--text-secondary)] shadow-sm transition-colors hover:bg-[#1c1c28]"
            >
              Start Over
            </button>
            {report && (
              <PDFExport
                reportRef={reportRef}
                fileName="rca-report.pdf"
              />
            )}
          </div>
        </header>

        <section className="rounded-xl border border-[#2a2a3a] bg-[#16161f] px-6 py-6 shadow-[0_18px_45px_rgba(0,0,0,0.55)]">
          {isLoading && !error && (
            <div className="space-y-6">
              <div className="flex items-center gap-3">
                <div className="h-5 w-5 animate-pulse rounded-full bg-indigo-500" />
                <p className="text-sm font-medium text-white">
                  Analyzing your data…
                </p>
              </div>

              <p className="text-sm text-[var(--text-secondary)]">
                {[
                  'Reading your dataset…',
                  `Applying ${confirmedFramework} framework…`,
                  'Identifying patterns and anomalies…',
                  'Generating root causes…',
                  'Grounding evidence in your data…',
                  'Almost there…',
                ][messageIndex]}
              </p>

              <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#2a2a3a]">
                <div
                  className="h-full rounded-full bg-indigo-500 transition-[width] duration-500 ease-out"
                  style={{ width: `${progress}%` }}
                />
              </div>

              <p className="text-xs text-[var(--text-muted)]">
                This usually takes 10–15 seconds.
              </p>
            </div>
          )}

          {!isLoading && error && (
            <div className="space-y-4 text-sm">
              <div className="rounded-md border border-red-500/30 bg-red-500/10 px-4 py-3 text-red-300">
                {error}
              </div>
              <button
                type="button"
                onClick={runAnalysis}
                className="inline-flex items-center rounded-md border border-red-500/60 bg-transparent px-4 py-2 text-sm font-medium text-red-300 shadow-sm transition-colors hover:bg-red-500/10"
              >
                Try Again
              </button>
            </div>
          )}

          {!isLoading && !error && report && (
            <RCAReportView
              ref={reportRef}
              report={report}
              frameworkUsed={confirmedFramework}
            />
          )}
        </section>
      </div>
    </main>
  );
}

