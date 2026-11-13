import React from "react";
import {
  GraduationCap,
  BookOpen,
  CalendarCheck,
  Award,
  WalletCards,
  Library,
  BellRing,
  Clock
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";

const UPCOMING_STUDENT_FEATURES = [
  {
    title: "My Courses",
    description:
      "View your registered semester subjects, credits, and assigned course faculty.",
    icon: BookOpen
  },
  {
    title: "My Attendance",
    description:
      "Track your personal subject-wise attendance logs (read-only student access).",
    icon: CalendarCheck
  },
  {
    title: "My Examination Results",
    description:
      "View your verified internal marks, semester grade cards, and SGPA/CGPA progression.",
    icon: Award
  },
  {
    title: "My Fees",
    description:
      "Review your personal semester fee invoices, payment history, and receipts.",
    icon: WalletCards
  },
  {
    title: "Library Information",
    description:
      "Check your issued books, due dates, and digital library resources.",
    icon: Library
  },
  {
    title: "College Notices",
    description:
      "Read official academic announcements, examination schedules, and campus circulars.",
    icon: BellRing
  }
];

export default function StudentDashboardPage() {
  const { user } = useAuth();

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Student Welcome Header Card */}
      <div className="rounded-2xl bg-white dark:bg-slate-900/90 border border-cyan-500/30 p-6 sm:p-8 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-600 dark:text-cyan-400 text-xs font-bold">
              <GraduationCap className="w-3.5 h-3.5" />
              <span>Authenticated Role: {user?.role || "Student"}</span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              Welcome, {user?.name || "Student"}
            </h1>

            <p className="text-sm text-slate-600 dark:text-slate-400">
              {user?.designation || "Undergraduate Student"} • {user?.department || "Academic Department"}
              {user?.employeeCode ? ` • Roll / Reg No: ${user.employeeCode}` : ""}
            </p>
          </div>

          <div className="self-start sm:self-center px-4 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800/90 border border-slate-200 dark:border-slate-700 text-xs text-slate-600 dark:text-slate-300">
            <span className="block font-bold text-cyan-600 dark:text-cyan-400">
              Student Campus Portal
            </span>
            <span>Email: {user?.email || "Not specified"}</span>
          </div>
        </div>
      </div>

      {/* Upcoming Student Features Section */}
      <div className="rounded-2xl bg-white dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800 p-6 sm:p-8 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              Upcoming Student Portal Modules
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              These read-only personal academic modules will be enabled in Phase 4 & Phase 5 with strict student record-ownership enforcement.
            </p>
          </div>

          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 border border-cyan-500/20 text-xs font-bold self-start">
            <Clock className="w-3.5 h-3.5" />
            Scheduled for Phase 4
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {UPCOMING_STUDENT_FEATURES.map((feature) => {
            const Icon = feature.icon;
            return (
              <div
                key={feature.title}
                className="rounded-xl bg-slate-50 dark:bg-slate-950/70 border border-slate-200/70 dark:border-slate-800/90 p-5 flex flex-col justify-between gap-3"
              >
                <div className="space-y-2.5">
                  <div className="w-9 h-9 rounded-xl bg-cyan-500/10 border border-cyan-500/25 flex items-center justify-center text-cyan-600 dark:text-cyan-400">
                    <Icon className="w-4 h-4" />
                  </div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                    {feature.title}
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    {feature.description}
                  </p>
                </div>

                <div className="pt-2 border-t border-slate-200/60 dark:border-slate-800/60 flex items-center justify-between text-[11px] font-semibold text-cyan-600 dark:text-cyan-400">
                  <span>Personal Record Ownership</span>
                  <span>Upcoming</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}