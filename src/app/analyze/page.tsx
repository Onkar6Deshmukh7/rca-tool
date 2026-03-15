'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { ScopingForm } from '../../components/ScopingForm';
import type { ScopingQuestion } from '../../types';
import { useSessionStore } from '../../store/useSession';

export default function AnalyzePage() {
  const router = useRouter();
  const columns = useSessionStore((state) => state.columns);
  const rawData = useSessionStore((state) => state.rawData);
  const setScopingAnswers = useSessionStore((state) => state.setScopingAnswers);

  const [questions, setQuestions] = useState<ScopingQuestion[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!columns.length || !rawData.length) {
      router.replace('/');
    }
  }, [columns.length, rawData.length, router]);

  const fetchQuestions = useCallback(async () => {
    if (!columns.length || !rawData.length) return;

    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/scope', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          columns,
          sampleRows: rawData.slice(0, 20),
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to fetch scoping questions.');
      }

      const data = (await response.json()) as ScopingQuestion[];
      setQuestions(data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Something went wrong while generating questions.',
      );
    } finally {
      setIsLoading(false);
    }
  }, [columns, rawData]);

  useEffect(() => {
    fetchQuestions();
  }, [fetchQuestions]);

  const handleSubmit = (answers: Record<string, string>) => {
    setScopingAnswers(answers);
    router.push('/framework');
  };

  return (
    <main className="relative min-h-screen bg-[#0a0a0f] px-4 py-12 text-white">
      <div className="pointer-events-none absolute inset-x-1/2 top-0 -translate-x-1/2">
        <div className="mx-auto h-96 w-96 rounded-full bg-indigo-600/10 blur-3xl" />
      </div>

      <div className="relative mx-auto flex max-w-2xl flex-col gap-8">
        <header className="text-center">
          <div className="mb-3 inline-flex items-center rounded-full border border-indigo-500/40 bg-indigo-500/10 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-indigo-200">
            Step 2 of 4
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-white">
            Scoping Questions
          </h1>
          <p className="mt-3 text-sm text-[var(--text-secondary)]">
            Help us focus the analysis by answering a few questions about your
            data.
          </p>
        </header>

        <section className="rounded-xl border border-[#2a2a3a] bg-[#16161f] px-6 py-6 shadow-[0_18px_45px_rgba(0,0,0,0.55)]">
          {isLoading && !error && (
            <div className="flex items-center gap-3 text-sm">
              <span className="inline-flex h-4 w-4 animate-spin rounded-full border-2 border-indigo-400 border-t-transparent" />
              <span className="text-white">Reading your data…</span>
            </div>
          )}

          {!isLoading && error && (
            <div className="space-y-4 text-sm">
              <div className="rounded-md border border-red-500/30 bg-red-500/10 px-4 py-3 text-red-300">
                {error}
              </div>
              <button
                type="button"
                onClick={fetchQuestions}
                className="inline-flex items-center rounded-md border border-red-500/60 bg-transparent px-4 py-2 text-sm font-medium text-red-300 shadow-sm transition-colors hover:bg-red-500/10"
              >
                Try Again
              </button>
            </div>
          )}

          {!isLoading && !error && questions.length > 0 && (
            <ScopingForm questions={questions} onSubmit={handleSubmit} />
          )}
        </section>
      </div>
    </main>
  );
}

