'use client';

import React, { useMemo, useState } from 'react';
import { FRAMEWORKS } from '../lib/frameworks';

type FrameworkCardProps = {
  recommendedFramework: string;
  justification: string;
  alternativeFrameworks: string[];
  onConfirm: (framework: string) => void;
};

export function FrameworkCard({
  recommendedFramework,
  justification,
  alternativeFrameworks,
  onConfirm,
}: FrameworkCardProps) {
  const [selectedFramework, setSelectedFramework] = useState<string | null>(
    recommendedFramework,
  );
  const [showAlternatives, setShowAlternatives] = useState(false);

  const frameworkByName = useMemo(
    () =>
      FRAMEWORKS.reduce<Record<string, (typeof FRAMEWORKS)[number]>>(
        (acc, fw) => {
          acc[fw.name] = fw;
          return acc;
        },
        {},
      ),
    [],
  );

  const current = selectedFramework
    ? frameworkByName[selectedFramework] ?? {
        id: selectedFramework,
        name: selectedFramework,
        description: '',
        bestFor: '',
      }
    : null;

  const visibleAlternatives = alternativeFrameworks.filter(
    (name) => name !== selectedFramework,
  );

  return (
    <div className="space-y-4">
      <div className="rounded-lg border border-blue-200 bg-blue-50 px-5 py-4 shadow-sm">
        <div className="flex items-center justify-between gap-2">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-blue-700">
              Recommended framework
            </p>
            <h2 className="mt-1 text-xl font-bold text-gray-900">
              {current?.name ?? recommendedFramework}
            </h2>
          </div>
          <span className="inline-flex items-center rounded-full bg-blue-600 px-3 py-1 text-xs font-medium text-white">
            Recommended
          </span>
        </div>

        {current?.bestFor && (
          <p className="mt-2 text-sm text-blue-900">
            <span className="font-semibold">Best for:</span> {current.bestFor}
          </p>
        )}

        <p className="mt-3 text-sm text-gray-900">{justification}</p>

        <div className="mt-4">
          <button
            type="button"
            onClick={() =>
              onConfirm(current?.name ?? recommendedFramework)
            }
            className="inline-flex items-center rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
          >
            Use This Framework
          </button>
        </div>
      </div>

      {alternativeFrameworks.length > 0 && (
        <div className="space-y-2">
          <button
            type="button"
            onClick={() => setShowAlternatives((prev) => !prev)}
            className="text-sm font-medium text-blue-700 hover:text-blue-800"
          >
            {showAlternatives
              ? 'Hide other frameworks'
              : 'Choose a different framework'}
          </button>

          {showAlternatives && (
            <div className="grid gap-3 md:grid-cols-2">
              {visibleAlternatives.map((name) => {
                const fw = frameworkByName[name];
                const isSelected = selectedFramework === name;

                return (
                  <button
                    key={name}
                    type="button"
                    onClick={() => setSelectedFramework(name)}
                    className={`flex h-full flex-col items-start rounded-lg border px-4 py-3 text-left text-sm shadow-sm transition-colors ${
                      isSelected
                        ? 'border-blue-600 bg-blue-50'
                        : 'border-gray-200 bg-white hover:border-blue-400 hover:bg-blue-50'
                    }`}
                  >
                    <span className="font-semibold text-gray-900">
                      {fw?.name ?? name}
                    </span>
                    {fw?.bestFor && (
                      <span className="mt-1 text-xs text-gray-600">
                        Best for: {fw.bestFor}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

