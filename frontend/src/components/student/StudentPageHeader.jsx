// frontend/src/components/student/StudentPageHeader.jsx

import React from "react";
import { Database, ShieldCheck, Sparkles } from "lucide-react";

export default function StudentPageHeader({
  title,
  subtitle,
  moduleLabel = "Smart Campus OS • Student Portal",
  icon: Icon,
  isDemo = true,
  badgeText,
  actions,
}) {
  return (
    <div className="relative overflow-hidden rounded-2xl border border-slate-200/80 dark:border-slate-800/90 bg-gradient-to-br from-slate-900 via-slate-900 to-cyan-950 text-white p-6 shadow-lg print:border-slate-300 print:bg-white print:text-slate-900 print:shadow-none">
      {/* Decorative Mesh Glow */}
      <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-cyan-500/15 blur-3xl print:hidden" />
      <div className="pointer-events-none absolute -bottom-20 left-1/3 h-48 w-48 rounded-full bg-blue-600/15 blur-3xl print:hidden" />

      <div className="relative z-10 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-cyan-400/30 bg-cyan-500/10 px-3 py-1 text-xs font-semibold tracking-wide text-cyan-300 print:border-slate-400 print:text-slate-700">
              <Sparkles className="h-3.5 w-3.5" />
              {moduleLabel}
            </span>

            {isDemo ? (
              <span
                title="Explicit Demo Mode enabled for University DBMS Presentation. All metrics are internally consistent across modules."
                className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/40 bg-amber-500/15 px-3 py-1 text-xs font-semibold text-amber-300 print:border-amber-600 print:text-amber-800"
              >
                <Database className="h-3.5 w-3.5" />
                Demo Data
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/40 bg-emerald-500/15 px-3 py-1 text-xs font-semibold text-emerald-300">
                <ShieldCheck className="h-3.5 w-3.5" />
                Live SQLite API
              </span>
            )}

            {badgeText && (
              <span className="inline-flex items-center rounded-full border border-slate-700 bg-slate-800/80 px-3 py-1 text-xs font-medium text-slate-300">
                {badgeText}
              </span>
            )}
          </div>

          <div className="flex items-center gap-3 pt-1">
            {Icon && (
              <div className="hidden sm:flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-cyan-500/30 bg-cyan-500/15 text-cyan-300 print:hidden">
                <Icon className="h-6 w-6" />
              </div>
            )}
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white print:text-slate-900">
                {title}
              </h1>
              {subtitle && (
                <p className="mt-1 text-sm text-slate-300 max-w-3xl print:text-slate-600">
                  {subtitle}
                </p>
              )}
            </div>
          </div>
        </div>

        {actions && (
          <div className="flex flex-wrap items-center gap-2.5 shrink-0 print:hidden">
            {actions}
          </div>
        )}
      </div>
    </div>
  );
}