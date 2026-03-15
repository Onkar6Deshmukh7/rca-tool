'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { FrameworkCard } from '../../components/FrameworkCard';
import { useSessionStore } from '../../store/useSession';

type FrameworkResponse = {
  recommendedFramework: string;
  justification: string;
  alternativeFrameworks: string[];
};

export default function FrameworkPage() {
  const router = useRouter();
  const columns = useSessionStore((state) => state.columns);
  const rawData = useSessionStore((state) => state.rawData);
  const scopingAnswers = useSessionStore((state) => state.scopingAnswers);
  const setConfirmedFramework = useSessionStore(
    (state) => state.setConfirmedFramework,
  );

  const [result, setResult] = useState<FrameworkResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const hasScopingAnswers = Object.keys(scopingAnswers ?? {}).length > 0;
    if (!hasScopingAnswers || !columns.length) {
      router.replace('/');
    }
  }, [columns.length, router, scopingAnswers]);

  const fetchFramework = useCallback(async () => {
    const hasScopingAnswers = Object.keys(scopingAnswers ?? {}).length > 0;
    if (!columns.length || !rawData.length || !hasScopingAnswers) return;

    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/framework', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          columns,
          sampleRows: rawData.slice(0, 20),
          scopingAnswers,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to recommend framework.');
      }

      const data = (await response.json()) as FrameworkResponse;
      setResult(data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Something went wrong while recommending a framework.',
      );
    } finally {
      setIsLoading(false);
    }
  }, [columns, rawData, scopingAnswers]);

  useEffect(() => {
    fetchFramework();
  }, [fetchFramework]);

  const handleConfirm = (framework: string) => {
    setConfirmedFramework(framework);
    router.push('/report');
  };

  return (
    <main className="relative min-h-screen bg-[#0a0a0f] px-4 py-12 text-white">
      <div className="pointer-events-none absolute inset-x-1/2 top-0 -translate-x-1/2">
        <div className="mx-auto h-96 w-96 rounded-full bg-indigo-600/10 blur-3xl" />
      </div>

      <div className="relative mx-auto flex max-w-2xl flex-col gap-8">
        <header className="text-center">
          <div className="mb-3 inline-flex items-center rounded-full border border-indigo-500/40 bg-indigo-500/10 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-indigo-200">
            Step 3 of 4
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-white">
            Choose Your Framework
          </h1>
          <p className="mt-3 text-sm text-[var(--text-secondary)]">
            Based on your data and answers, we recommend the following approach.
          </p>
        </header>

        <section className="rounded-xl border border-[#2a2a3a] bg-[#16161f] px-6 py-6 shadow-[0_18px_45px_rgba(0,0,0,0.55)]">
          {isLoading && !error && (
            <div className="flex items-center gap-3 text-sm">
              <span className="inline-flex h-4 w-4 animate-spin rounded-full border-2 border-indigo-400 border-t-transparent" />
              <span className="text-white">Selecting best framework…</span>
            </div>
          )}

          {!isLoading && error && (
            <div className="space-y-4 text-sm">
              <div className="rounded-md border border-red-500/30 bg-red-500/10 px-4 py-3 text-red-300">
                {error}
              </div>
              <button
                type="button"
                onClick={fetchFramework}
                className="inline-flex items-center rounded-md border border-red-500/60 bg-transparent px-4 py-2 text-sm font-medium text-red-300 shadow-sm transition-colors hover:bg-red-500/10"
              >
                Try Again
              </button>
            </div>
          )}

          {!isLoading && !error && result && (
            <FrameworkCard
              recommendedFramework={result.recommendedFramework}
              justification={result.justification}
              alternativeFrameworks={result.alternativeFrameworks}
              onConfirm={handleConfirm}
            />
          )}
        </section>
      </div>
    </main>
  );
}

