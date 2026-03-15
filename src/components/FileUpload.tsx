'use client';

import React, { useCallback, useState } from 'react';
import { parseSheet } from '../lib/parseSheet';
import { useSessionStore } from '../store/useSession';

type FileUploadProps = {
  onSuccess: () => void;
};

export function FileUpload({ onSuccess }: FileUploadProps) {
  const setRawData = useSessionStore((state) => state.setRawData);

  const [isDragging, setIsDragging] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const [summary, setSummary] = useState<{
    columns: number;
    rows: number;
  } | null>(null);

  const handleFiles = useCallback(
    async (files: FileList | null) => {
      const file = files?.[0];
      if (!file) return;

      setError(null);
      setIsLoading(true);

      try {
        const { columns, rows } = await parseSheet(file);
        setRawData(rows, columns);
        setFileName(file.name);
        setSummary({ columns: columns.length, rows: rows.length });
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : 'Failed to parse file. Please check the format.',
        );
      } finally {
        setIsLoading(false);
      }
    },
    [onSuccess, setRawData],
  );

  const onDrop = useCallback(
    (event: React.DragEvent<HTMLElement>) => {
      event.preventDefault();
      event.stopPropagation();
      setIsDragging(false);
      handleFiles(event.dataTransfer.files);
    },
    [handleFiles],
  );

  const onDragOver = useCallback((event: React.DragEvent<HTMLElement>) => {
    event.preventDefault();
    event.stopPropagation();
    setIsDragging(true);
  }, []);

  const onDragLeave = useCallback((event: React.DragEvent<HTMLElement>) => {
    event.preventDefault();
    event.stopPropagation();
    setIsDragging(false);
  }, []);

  const onChange = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      handleFiles(event.target.files);
    },
    [handleFiles],
  );

  return (
    <div className="w-full max-w-xl space-y-4">
      <label
        htmlFor="file-upload"
        onDrop={onDrop}
        onDragOver={onDragOver}
        onDragLeave={onDragLeave}
        className={`flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed px-6 py-10 text-center transition-colors ${
          isDragging
            ? 'border-indigo-500 bg-indigo-500/5'
            : 'border-[#2a2a3a] bg-[#0f0f17] hover:border-[#3a3a50] hover:bg-[#13131c]'
        }`}
      >
        <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-indigo-500/10">
          <svg
            aria-hidden="true"
            className="h-6 w-6 text-indigo-400"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M12 3v12" />
            <path d="m7 8 5-5 5 5" />
            <path d="M5 17v2.5A1.5 1.5 0 0 0 6.5 21h11A1.5 1.5 0 0 0 19 19.5V17" />
          </svg>
        </div>
        <p className="text-lg font-semibold text-white">
          Drag and drop your data file
        </p>
        <p className="mt-1 text-sm text-[#9090aa]">
          or click to browse .xlsx, .xls, .csv files
        </p>
        <input
          id="file-upload"
          type="file"
          accept=".xlsx,.xls,.csv"
          className="hidden"
          onChange={onChange}
        />
        {isLoading && (
          <div className="mt-4 flex items-center gap-2 text-sm text-indigo-400">
            <span className="inline-flex h-4 w-4 animate-spin rounded-full border-2 border-indigo-400 border-t-transparent" />
            <span>Parsing file…</span>
          </div>
        )}
      </label>

      {fileName && summary && !isLoading && (
        <div className="space-y-3">
          <div className="rounded-md border border-[#2a2a3a] border-l-4 border-l-green-500 bg-[#16161f] px-4 py-3 text-sm">
            <p className="font-medium text-white">{fileName}</p>
            <p className="mt-1 text-xs text-[#9090aa]">
              {summary.columns} columns • {summary.rows} rows
            </p>
          </div>
          <button
            type="button"
            onClick={onSuccess}
            className="inline-flex w-full items-center justify-center rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition-colors hover:bg-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 focus:ring-offset-[#0a0a0f]"
          >
            Continue
          </button>
        </div>
      )}

      {error && (
        <div className="rounded-md border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-400">
          {error}
        </div>
      )}
    </div>
  );
}

