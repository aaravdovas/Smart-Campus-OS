import React from "react";
import { Link } from "react-router-dom";
import {
  BookOpen,
  Users,
  CalendarCheck,
  Award,
  FileSpreadsheet,
  BellRing,
  UserCheck,
  Clock
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";

const UPCOMING_FACULTY_FEATURES = [
  {
    title: "Assigned Courses",
    description:
      "View your allotted semester subjects, syllabus modules, and lecture schedules.",
    icon: BookOpen
  },
  {
    title: "Assigned Students",
    description:
      "Access the roster of students enrolled in your assigned courses and sections.",
    icon: Users
  },
  {
    title: "Attendance Management",
    description:
      "Record and review session-wise attendance exclusively for your allotted classes.",
    icon: CalendarCheck
  },
  {
    title: "Marks Entry & Student Performance",
    description:
      "Submit internal assessment marks and track academic performance for your courses.",
    icon: Award
  },
  {
    title: "Examination Schedule",
    description:
      "Review invigilation duties, exam timetables, and assessment deadlines.",
    icon: FileSpreadsheet
  },
  {
    title: "Academic Notices",
    description:
      "Publish course announcements and view departmental circulars.",
    icon: BellRing
  }
];

export default function FacultyDashboardPage() {
  const { user } = useAuth();

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Faculty Welcome Header Card */}
      <div className="rounded-2xl bg-white dark:bg-slate-900/90 border border-emerald-500/30 p-6 sm:p-8 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 text-xs font-bold">
              <UserCheck className="w-3.5 h-3.5" />
              <span>Authenticated Role: {user?.role || "Faculty"}</span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              Welcome, {user?.name || "Faculty Member"}
            </h1>

            <p className="text-sm text-slate-600 dark:text-slate-400">
              {user?.designation || "Faculty"} • {user?.department || "Academic Department"}
              {user?.employeeCode ? ` • ID: ${user.employeeCode}` : ""}
            </p>
          </div>

          <div className="self-start sm:self-center px-4 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800/90 border border-slate-200 dark:border-slate-700 text-xs text-slate-600 dark:text-slate-300">
            <span className="block font-bold text-emerald-600 dark:text-emerald-400">
              Faculty Academic Portal
            </span>
            <span>Email: {user?.email || "Not specified"}</span>
          </div>
        </div>
      </div>

      {/* Upcoming Faculty Features Section */}
      <div className="rounded-2xl bg-white dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800 p-6 sm:p-8 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              Faculty Academic Modules
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Explore academic tools with sample records in presentation demo mode.
            </p>
          </div>

          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 text-xs font-bold self-start">
            <Clock className="w-3.5 h-3.5" />
            Presentation Demo
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {UPCOMING_FACULTY_FEATURES.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <div
                key={feature.title}
                className="rounded-xl bg-slate-50 dark:bg-slate-950/70 border border-slate-200/70 dark:border-slate-800/90 p-5 flex flex-col justify-between gap-3"
              >
                <div className="space-y-2.5">
                  <div className="w-9 h-9 rounded-xl bg-emerald-500/10 border border-emerald-500/25 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
                    <Icon className="w-4 h-4" />
                  </div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                    {feature.title}
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    {feature.description}
                  </p>
                </div>

                <div className="pt-2 border-t border-slate-200/60 dark:border-slate-800/60 flex items-center justify-between text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                  <span>Demo Module</span>
                  <Link
  to={`/app/faculty/demo/${[
    "courses",
    "students",
    "attendance",
    "marks",
    "examinations",
    "notices"
  ][index]}`}
  className="font-bold hover:underline"
>
  Open Module
</Link>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}