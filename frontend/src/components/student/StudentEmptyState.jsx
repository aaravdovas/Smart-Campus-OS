// frontend/src/components/student/StudentEmptyState.jsx

import React from "react";
import { AlertTriangle, Inbox, RefreshCw } from "lucide-react";

export default function StudentEmptyState({
  title = "No matching records found",
  description = "Try adjusting your search query or filter criteria.",
  icon: CustomIcon,
  variant = "empty", // "empty" | "error"
  actionLabel,
  onAction,
  secondaryActionLabel,
  onSecondaryAction,
}) {
  const isError = variant === "error";
  const IconComponent = CustomIcon || (isError ? AlertTriangle : Inbox);

  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 dark:border-slate-800 bg-white/70 dark:bg-slate-900/60 backdrop-blur-sm px-6 py-12 text-center">
      <div
        className={`flex h-14 w-14 items-center justify-center rounded-2xl border ${
          isError
            ? "border-rose-500/30 bg-rose-500/10 text-rose-500 dark:text-rose-400"
            : "border-cyan-500/30 bg-cyan-500/10 text-cyan-600 dark:text-cyan-400"
        }`}
      >
        <IconComponent className="h-7 w-7" />
      </div>

      <h3 className="mt-4 text-lg font-bold text-slate-900 dark:text-white">
        {title}
      </h3>
      <p className="mt-1.5 max-w-md text-sm text-slate-600 dark:text-slate-400">
        {description}
      </p>

      {(actionLabel || secondaryActionLabel) && (
        <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
          {actionLabel && typeof onAction === "function" && (
            <button
              type="button"
              onClick={onAction}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 px-4 py-2 text-xs font-semibold text-white shadow-sm hover:from-cyan-400 hover:to-blue-500 focus:outline-none focus:ring-2 focus:ring-cyan-500/50 transition-all"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              {actionLabel}
            </button>
          )}

          {secondaryActionLabel && typeof onSecondaryAction === "function" && (
            <button
              type="button"
              onClick={onSecondaryAction}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 px-4 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 transition-all"
            >
              {secondaryActionLabel}
            </button>
          )}
        </div>
      )}
    </div>
  );
}