'use client';

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { FileUpload } from '../components/FileUpload';
import { useSessionStore } from '../store/useSession';

export default function Home() {
  const router = useRouter();
  const loadPastSessions = useSessionStore((state) => state.loadPastSessions);
  const pastSessions = useSessionStore((state) => state.pastSessions);
  const setRawData = useSessionStore((state) => state.setRawData);

  useEffect(() => {
    loadPastSessions();
  }, [loadPastSessions]);

  const handleUploadSuccess = () => {
    router.push('/analyze');
  };

  const handleSampleData = () => {
    const columns = [
      'date',
      'dau',
      'wau',
      'mau',
      'retention_7d',
      'retention_30d',
      'session_length_mins',
      'feature_adoption_pct',
      'support_tickets',
      'conversion_rate',
      'funnel_step_1',
      'funnel_step_2',
      'funnel_step_3',
      'funnel_step_4',
      'industry',
    ];

    const rows = [
      {
        date: '2024-01-01',
        dau: 12400,
        wau: 54000,
        mau: 180000,
        retention_7d: 42,
        retention_30d: 28,
        session_length_mins: 8.2,
        feature_adoption_pct: 61,
        support_tickets: 320,
        conversion_rate: 3.8,
        funnel_step_1: 100,
        funnel_step_2: 72,
        funnel_step_3: 45,
        funnel_step_4: 18,
        industry: 'SaaS',
      },
      {
        date: '2024-02-05',
        dau: 10800,
        wau: 50100,
        mau: 176500,
        retention_7d: 36,
        retention_30d: 24,
        session_length_mins: 7.2,
        feature_adoption_pct: 55,
        support_tickets: 423,
        conversion_rate: 3.2,
        funnel_step_1: 100,
        funnel_step_2: 67,
        funnel_step_3: 39,
        funnel_step_4: 14,
        industry: 'SaaS',
      },
      {
        date: '2024-03-04',
        dau: 8800,
        wau: 45100,
        mau: 169900,
        retention_7d: 26,
        retention_30d: 17,
        session_length_mins: 5.7,
        feature_adoption_pct: 45,
        support_tickets: 556,
        conversion_rate: 2.2,
        funnel_step_1: 100,
        funnel_step_2: 58,
        funnel_step_3: 29,
        funnel_step_4: 10,
        industry: 'SaaS',
      },
      {
        date: '2024-04-01',
        dau: 6700,
        wau: 36600,
        mau: 158200,
        retention_7d: 16,
        retention_30d: 10,
        session_length_mins: 4.0,
        feature_adoption_pct: 33,
        support_tickets: 731,
        conversion_rate: 1.3,
        funnel_step_1: 100,
        funnel_step_2: 46,
        funnel_step_3: 18,
        funnel_step_4: 6,
        industry: 'SaaS',
      },
      {
        date: '2024-05-13',
        dau: 6000,
        wau: 29600,
        mau: 139800,
        retention_7d: 12,
        retention_30d: 7,
        session_length_mins: 3.2,
        feature_adoption_pct: 26,
        support_tickets: 785,
        conversion_rate: 1.0,
        funnel_step_1: 100,
        funnel_step_2: 39,
        funnel_step_3: 13,
        funnel_step_4: 4,
        industry: 'SaaS',
      },
    ];

    setRawData(rows, columns);
    router.push('/analyze');
  };

  return (
    <main className="relative min-h-screen bg-[#0a0a0f] px-4 py-12 text-white">
      <div className="pointer-events-none absolute inset-x-1/2 top-0 -translate-x-1/2">
        <div className="mx-auto h-96 w-96 rounded-full bg-indigo-600/10 blur-3xl" />
      </div>

      <div className="relative mx-auto flex max-w-2xl flex-col gap-10">
        <header className="text-center">
          <div className="mb-3 inline-flex items-center rounded-full border border-indigo-500/40 bg-indigo-500/10 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-indigo-200">
            AI-Powered
          </div>
          <h1 className="text-4xl font-bold tracking-tight text-white">
            RCA Tool
          </h1>
          <p className="mt-3 text-sm text-[var(--text-secondary)]">
            Upload your product metrics to get a guided, AI-powered root cause
            analysis in minutes.
          </p>
        </header>

        <section className="space-y-4 rounded-xl border border-[#2a2a3a] bg-[#16161f] p-6 shadow-[0_18px_45px_rgba(0,0,0,0.55)]">
          <FileUpload onSuccess={handleUploadSuccess} />

          <div className="flex items-center justify-center gap-4 text-[11px] text-[var(--text-muted)]">
            <span className="h-px flex-1 bg-[#2a2a3a]" />
            <span>or</span>
            <span className="h-px flex-1 bg-[#2a2a3a]" />
          </div>

          <button
            type="button"
            onClick={handleSampleData}
            className="w-full rounded-md border border-dashed border-[#2a2a3a] bg-transparent px-4 py-2 text-sm font-medium text-[var(--text-secondary)] shadow-sm transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
          >
            Try with sample data →
          </button>
        </section>

        {pastSessions.length > 0 && (
          <section className="space-y-3">
            <h2 className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--text-secondary)]">
              Past Analyses
            </h2>
            <div className="overflow-hidden rounded-xl border border-[#2a2a3a] bg-[#111118]">
              {pastSessions.map((session) => (
                <button
                  key={session.id}
                  type="button"
                  onClick={() => router.push('/report')}
                  className="flex w-full items-center justify-between gap-4 px-4 py-3 text-left text-sm text-[var(--text-primary)] transition-colors hover:bg-[#1c1c28]"
                >
                  <div className="flex items-start gap-3">
                    <span className="mt-1 h-2 w-2 rounded-full bg-indigo-400" />
                    <div>
                      <p className="font-medium">{session.problemStatement}</p>
                      <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                        {session.date}
                      </p>
                    </div>
                  </div>
                  <span className="text-xs text-[var(--text-secondary)]">
                    View report →
                  </span>
                </button>
              ))}
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
