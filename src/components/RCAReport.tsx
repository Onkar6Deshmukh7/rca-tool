'use client';

import React, { forwardRef } from 'react';
import type { RCAReport } from '../types';

type RCAReportProps = {
  report: RCAReport;
  frameworkUsed: string;
};

function likelihoodClasses(likelihood: RCAReport['rootCauses'][number]['likelihood']) {
  switch (likelihood) {
    case 'High':
      return 'bg-green-100 text-green-800';
    case 'Medium':
      return 'bg-yellow-100 text-yellow-800';
    case 'Low':
    default:
      return 'bg-red-100 text-red-800';
  }
}

export const RCAReportView = forwardRef<HTMLDivElement, RCAReportProps>(
  ({ report, frameworkUsed }, ref) => {
    return (
      <div
        ref={ref}
        className="mx-auto max-w-4xl rounded-lg bg-white px-8 py-8 text-gray-900 shadow-sm print:shadow-none"
      >
        {/* Header */}
        <header className="border-b border-gray-200 pb-5">
          <p className="text-xs font-semibold uppercase tracking-wide text-blue-700">
            {frameworkUsed}
          </p>
          <h1 className="mt-2 text-2xl font-bold leading-tight text-gray-900">
            {report.problemStatement}
          </h1>
        </header>

        <main className="mt-6 space-y-8">
          {/* Data Observations */}
          <section>
            <h2 className="text-sm font-semibold uppercase tracking-wide text-gray-700">
              What the Data Shows
            </h2>
            <div className="mt-3 rounded-md bg-gray-50 px-4 py-3">
              <ul className="list-disc space-y-1 pl-5 text-sm text-gray-900">
                {report.dataObservations.map((obs, index) => (
                  <li key={index}>{obs}</li>
                ))}
              </ul>
            </div>
          </section>

          {/* Root Causes */}
          <section>
            <h2 className="text-sm font-semibold uppercase tracking-wide text-gray-700">
              Root Causes
            </h2>
            <div className="mt-3 grid gap-4 md:grid-cols-2">
              {report.rootCauses.map((rc, index) => (
                <article
                  key={`${rc.cause}-${index}`}
                  className="flex h-full flex-col rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm shadow-sm"
                >
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-sm font-semibold text-gray-900">
                      {rc.cause}
                    </h3>
                    <span
                      className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${likelihoodClasses(
                        rc.likelihood,
                      )}`}
                    >
                      {rc.likelihood} likelihood
                    </span>
                  </div>
                  <p className="mt-2 text-sm text-gray-700">{rc.evidence}</p>
                  <p className="mt-3 text-sm italic text-gray-600">
                    {rc.recommendation}
                  </p>
                </article>
              ))}
            </div>
          </section>

          {/* Framework Summary */}
          <section>
            <h2 className="text-sm font-semibold uppercase tracking-wide text-gray-700">
              Analysis Summary
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-gray-800">
              {report.frameworkSummary}
            </p>
          </section>
        </main>
      </div>
    );
  },
);

RCAReportView.displayName = 'RCAReportView';

