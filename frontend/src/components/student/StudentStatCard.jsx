// frontend/src/components/student/StudentStatCard.jsx

import React from "react";
import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";

const ACCENT_STYLES = {
  cyan: {
    iconBg: "bg-cyan-500/15 text-cyan-600 dark:text-cyan-400 border-cyan-500/30",
    badge: "bg-cyan-500/15 text-cyan-700 dark:text-cyan-300 border-cyan-500/30",
    bar: "bg-gradient-to-r from-cyan-500 to-blue-500",
    glow: "hover:border-cyan-500/50 dark:hover:border-cyan-400/50",
  },
  blue: {
    iconBg: "bg-blue-500/15 text-blue-600 dark:text-blue-400 border-blue-500/30",
    badge: "bg-blue-500/15 text-blue-700 dark:text-blue-300 border-blue-500/30",
    bar: "bg-gradient-to-r from-blue-500 to-indigo-500",
    glow: "hover:border-blue-500/50 dark:hover:border-blue-400/50",
  },
  emerald: {
    iconBg: "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30",
    badge: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30",
    bar: "bg-gradient-to-r from-emerald-500 to-teal-400",
    glow: "hover:border-emerald-500/50 dark:hover:border-emerald-400/50",
  },
  amber: {
    iconBg: "bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/30",
    badge: "bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30",
    bar: "bg-gradient-to-r from-amber-500 to-orange-500",
    glow: "hover:border-amber-500/50 dark:hover:border-amber-400/50",
  },
  rose: {
    iconBg: "bg-rose-500/15 text-rose-600 dark:text-rose-400 border-rose-500/30",
    badge: "bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/30",
    bar: "bg-gradient-to-r from-rose-500 to-pink-500",
    glow: "hover:border-rose-500/50 dark:hover:border-rose-400/50",
  },
  violet: {
    iconBg: "bg-violet-500/15 text-violet-600 dark:text-violet-400 border-violet-500/30",
    badge: "bg-violet-500/15 text-violet-700 dark:text-violet-300 border-violet-500/30",
    bar: "bg-gradient-to-r from-violet-500 to-purple-500",
    glow: "hover:border-violet-500/50 dark:hover:border-violet-400/50",
  },
};

export default function StudentStatCard({
  title,
  value,
  subtitle,
  icon: Icon,
  accent = "cyan",
  badgeText,
  progress,
  onClick,
  actionLabel,
}) {
  const palette = ACCENT_STYLES[accent] || ACCENT_STYLES.cyan;
  const isInteractive = typeof onClick === "function";

  const handleKeyDown = (e) => {
    if (isInteractive && (e.key === "Enter" || e.key === " ")) {
      e.preventDefault();
      onClick();
    }
  };

  return (
    <motion.div
      whileHover={{ y: -3 }}
      transition={{ duration: 0.18 }}
      onClick={isInteractive ? onClick : undefined}
      onKeyDown={handleKeyDown}
      role={isInteractive ? "button" : undefined}
      tabIndex={isInteractive ? 0 : undefined}
      className={`group relative overflow-hidden rounded-2xl border border-slate-200/80 dark:border-slate-800/90 bg-white/90 dark:bg-slate-900/80 backdrop-blur-md p-5 shadow-sm transition-all duration-200 ${
        palette.glow
      } ${
        isInteractive
          ? "cursor-pointer focus:outline-none focus:ring-2 focus:ring-cyan-500/50"
          : ""
      }`}
    >
      {/* Subtle Top Gradient Accent Line */}
      <div className={`absolute inset-x-0 top-0 h-1 ${palette.bar} opacity-80`} />

      <div className="flex items-start justify-between gap-3">
        <div className="space-y-1 min-w-0">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 truncate">
            {title}
          </p>
          <div className="flex items-baseline gap-2 flex-wrap">
            <h3 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
              {value}
            </h3>
            {badgeText && (
              <span
                className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-semibold ${palette.badge}`}
              >
                {badgeText}
              </span>
            )}
          </div>
        </div>

        {Icon && (
          <div
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border ${palette.iconBg} transition-transform duration-200 group-hover:scale-105`}
          >
            <Icon className="h-5 w-5" />
          </div>
        )}
      </div>

      {typeof progress === "number" && (
        <div className="mt-3.5">
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
            <div
              className={`h-full rounded-full transition-all duration-500 ${palette.bar}`}
              style={{ width: `${Math.min(100, Math.max(0, progress))}%` }}
            />
          </div>
        </div>
      )}

      {(subtitle || actionLabel) && (
        <div className="mt-3 flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
          <span className="truncate">{subtitle}</span>
          {isInteractive && (
            <span className="inline-flex items-center gap-0.5 font-medium text-cyan-600 dark:text-cyan-400 shrink-0 group-hover:translate-x-0.5 transition-transform">
              {actionLabel || "View"}
              <ArrowUpRight className="h-3.5 w-3.5" />
            </span>
          )}
        </div>
      )}
    </motion.div>
  );
}