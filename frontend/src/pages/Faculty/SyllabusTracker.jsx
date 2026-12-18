
import React from "react";
import { motion } from "framer-motion";

import {
  BookOpen,
  CheckCircle2,
  Circle,
  Clock3,
  Save,
  ListChecks
} from "lucide-react";

const STATUS_OPTIONS = [
  "Pending",
  "In Progress",
  "Completed"
];

const STATUS_STYLES = {
  Completed: {
    icon: CheckCircle2,
    color: "text-emerald-500",
    background: "bg-emerald-500/10"
  },
  "In Progress": {
    icon: Clock3,
    color: "text-amber-500",
    background: "bg-amber-500/10"
  },
  Pending: {
    icon: Circle,
    color: "text-slate-400",
    background: "bg-slate-500/10"
  }
};

export default function SyllabusTracker({
  syllabus = [],
  progress = 0,
  onChangeStatus,
  onSave,
  saved = false,
  saveError = ""
}) {
  const total = syllabus.length;

  const completed = syllabus.filter(
    unit => unit.status === "Completed"
  ).length;

  const inProgress = syllabus.filter(
    unit => unit.status === "In Progress"
  ).length;

  const pending = total - completed - inProgress;

  return (
    <section className="space-y-6 rounded-2xl border border-slate-200 bg-white p-6 text-slate-900 dark:border-slate-800 dark:bg-slate-900 dark:text-white">

      {/* HEADER */}

      <div className="flex flex-wrap items-start justify-between gap-4">

        <div>
          <div className="mb-3 flex items-center gap-2 text-emerald-500">
            <ListChecks size={21} />
            <span className="text-xs font-bold uppercase tracking-wider">
              Curriculum Management
            </span>
          </div>

          <h2 className="text-xl font-extrabold">
            Syllabus Progress Tracker
          </h2>

          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
            Monitor and update the teaching progress
            of individual syllabus modules.
          </p>
        </div>

        <div className="rounded-xl bg-emerald-500/10 px-4 py-3 text-center">
          <p className="text-2xl font-extrabold text-emerald-500">
            {progress}%
          </p>

          <p className="text-xs text-emerald-600 dark:text-emerald-400">
            Completed
          </p>
        </div>
      </div>

      {/* STATISTICS */}

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">

        {[
          ["Total Modules", total],
          ["Completed", completed],
          ["In Progress", inProgress],
          ["Pending", pending]
        ].map(([label, value]) => (

          <div
            key={label}
            className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-800/50"
          >
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {label}
            </p>

            <p className="mt-2 text-2xl font-extrabold">
              {value}
            </p>
          </div>

        ))}
      </div>

      {/* PROGRESS BAR */}

      <div>
        <div className="mb-3 flex items-center justify-between">
          <span className="text-sm font-bold">
            Overall Completion
          </span>

          <span className="text-sm font-bold text-emerald-500">
            {completed} / {total} Modules
          </span>
        </div>

        <div
          className="h-3 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800"
          role="progressbar"
          aria-valuenow={progress}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Syllabus completion"
        >
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.5 }}
            className="h-full rounded-full bg-gradient-to-r from-emerald-600 to-teal-400"
          />
        </div>
      </div>

      {/* MODULE LIST */}

      <div className="space-y-3">

        <div className="flex items-center gap-2">
          <BookOpen size={19} className="text-emerald-500" />
          <h3 className="font-bold">
            Teaching Modules
          </h3>
        </div>

        {syllabus.map((unit, index) => {
          const style =
            STATUS_STYLES[unit.status] ||
            STATUS_STYLES.Pending;

          const Icon = style.icon;

          return (
            <motion.div
              key={unit.name}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.04 }}
              className="flex flex-col gap-4 rounded-xl border border-slate-200 p-4 transition-colors hover:border-emerald-500/40 dark:border-slate-800 sm:flex-row sm:items-center sm:justify-between"
            >

              <div className="flex items-center gap-3">

                <div className={`rounded-xl p-3 ${style.background}`}>
                  <Icon
                    size={21}
                    className={style.color}
                  />
                </div>

                <div>
                  <p className="text-xs font-bold text-emerald-500">
                    MODULE {String(index + 1).padStart(2, "0")}
                  </p>

                  <h4 className="mt-1 text-sm font-bold">
                    {unit.name}
                  </h4>
                </div>
              </div>

              <select
                value={unit.status}
                aria-label={`Status for ${unit.name}`}
                onChange={e =>
                  onChangeStatus?.(index, e.target.value)
                }
                className="rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-950"
              >
                {STATUS_OPTIONS.map(status => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>

            </motion.div>
          );
        })}

        {total === 0 && (
          <p className="py-8 text-center text-sm text-slate-500">
            No syllabus modules available.
          </p>
        )}
      </div>

      {/* SAVE ACTION */}

      <div className="border-t border-slate-200 pt-5 dark:border-slate-800">

        {saved && (
          <p
            role="status"
            className="mb-4 text-sm font-semibold text-emerald-500"
          >
            Syllabus progress saved successfully.
          </p>
        )}

        {saveError && (
          <p
            role="alert"
            className="mb-4 text-sm text-rose-500"
          >
            {saveError}
          </p>
        )}

        <button
          type="button"
          onClick={onSave}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-6 py-3 text-sm font-bold text-white transition-colors hover:bg-emerald-500"
        >
          <Save size={18} />
          Save Syllabus Progress
        </button>

        <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
          Demo mode: progress is saved in browser
          localStorage when connected to Course Workspace.
        </p>
      </div>
    </section>
  );
}
