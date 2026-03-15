'use client';

import React, { useCallback, useState } from 'react';
import type { ScopingQuestion } from '../types';

type ScopingFormProps = {
  questions: ScopingQuestion[];
  onSubmit: (answers: Record<string, string>) => void;
};

export function ScopingForm({ questions, onSubmit }: ScopingFormProps) {
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleChange = useCallback(
    (id: string, value: string) => {
      setAnswers((prev) => ({ ...prev, [id]: value }));
      setErrors((prev) => {
        const next = { ...prev };
        if (value && next[id]) {
          delete next[id];
        }
        return next;
      });
    },
    [],
  );

  const handleSubmit = useCallback(
    (event: React.FormEvent) => {
      event.preventDefault();

      const newErrors: Record<string, string> = {};
      for (const q of questions) {
        const value = (answers[q.id] ?? '').trim();
        if (!value) {
          newErrors[q.id] = 'This field is required.';
        }
      }

      if (Object.keys(newErrors).length > 0) {
        setErrors(newErrors);
        return;
      }

      onSubmit(answers);
    },
    [answers, onSubmit, questions],
  );

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {questions.map((question) => {
        const value = answers[question.id] ?? '';
        const error = errors[question.id];

        return (
          <div key={question.id} className="space-y-2">
            <label
              htmlFor={question.id}
              className="block text-sm font-medium text-white"
            >
              {question.question}
            </label>

            {question.type === 'text' ? (
              <textarea
                id={question.id}
                value={value}
                onChange={(e) => handleChange(question.id, e.target.value)}
                className="block w-full rounded-md border border-[#2a2a3a] bg-[#0f0f17] px-3 py-2 text-sm text-white shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                rows={3}
              />
            ) : (
              <select
                id={question.id}
                value={value}
                onChange={(e) => handleChange(question.id, e.target.value)}
                className="block w-full rounded-md border border-[#2a2a3a] bg-[#0f0f17] px-3 py-2 text-sm text-white shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
              >
                <option value="" className="bg-[#0f0f17] text-[#9090aa]">
                  Select an option
                </option>
                {(question.options ?? []).map((opt) => (
                  <option
                    key={opt}
                    value={opt}
                    className="bg-[#0f0f17] text-white"
                  >
                    {opt}
                  </option>
                ))}
              </select>
            )}

            {error && (
              <p className="text-sm text-red-400" role="alert">
                {error}
              </p>
            )}
          </div>
        );
      })}

      {questions.length > 0 && (
        <div className="pt-2">
          <button
            type="submit"
            className="inline-flex items-center rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition-colors hover:bg-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 focus:ring-offset-[#0a0a0f]"
          >
            Analyze →
          </button>
        </div>
      )}
    </form>
  );
}

