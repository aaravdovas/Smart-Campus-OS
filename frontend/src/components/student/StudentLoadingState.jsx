// frontend/src/components/student/StudentLoadingState.jsx

import React from "react";
import { Loader2 } from "lucide-react";

export default function StudentLoadingState({
  label = "Loading Student Portal records...",
  cardsCount = 4,
}) {
  return (
    <div className="space-y-6 animate-pulse" aria-busy="true" aria-live="polite">
      {/* Header Banner Skeleton */}
      <div className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-slate-900/90 p-6">
        <div className="flex items-center gap-2 mb-3">
          <div className="h-5 w-44 rounded-full bg-slate-800" />
          <div className="h-5 w-24 rounded-full bg-slate-800" />
        </div>
        <div className="h-8 w-72 rounded-lg bg-slate-800 mb-2" />
        <div className="h-4 w-96 max-w-full rounded-lg bg-slate-800/80" />
      </div>

      {/* Stat Cards Skeleton */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: cardsCount }).map((_, idx) => (
          <div
            key={idx}
            className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-900/70 p-5"
          >
            <div className="flex items-start justify-between">
              <div className="space-y-2.5 flex-1">
                <div className="h-3.5 w-24 rounded bg-slate-200 dark:bg-slate-800" />
                <div className="h-7 w-20 rounded bg-slate-300 dark:bg-slate-700" />
              </div>
              <div className="h-10 w-10 rounded-xl bg-slate-200 dark:bg-slate-800" />
            </div>
            <div className="mt-4 h-3 w-36 rounded bg-slate-200 dark:bg-slate-800" />
          </div>
        ))}
      </div>

      {/* Main Content Skeleton */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-900/70 p-8 flex flex-col items-center justify-center gap-3">
        <Loader2 className="h-7 w-7 animate-spin text-cyan-500" />
        <p className="text-sm font-medium text-slate-600 dark:text-slate-400">
          {label}
        </p>
      </div>
    </div>
  );
}