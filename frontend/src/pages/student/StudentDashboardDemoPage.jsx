import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";

import {
  GraduationCap,
  BookOpen,
  CalendarCheck,
  Award,
  TrendingUp,
  CreditCard,
  CalendarDays,
  Bell,
  ArrowRight,
  RefreshCw,
  AlertTriangle,
  Loader2,
  X,
  FileText,
  Clock3,
  Layers,
  UserRound,
  Sparkles,
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";
import studentPortalService from "../../services/studentPortalService";

// ============================================
// DESIGN CONFIGURATION
// ============================================

const COLORS = {
  cyan: {
    background: "bg-cyan-500/10",
    text: "text-cyan-400",
    border: "border-cyan-500/20",
  },
  green: {
    background: "bg-emerald-500/10",
    text: "text-emerald-400",
    border: "border-emerald-500/20",
  },
  blue: {
    background: "bg-blue-500/10",
    text: "text-blue-400",
    border: "border-blue-500/20",
  },
  purple: {
    background: "bg-violet-500/10",
    text: "text-violet-400",
    border: "border-violet-500/20",
  },
  amber: {
    background: "bg-amber-500/10",
    text: "text-amber-400",
    border: "border-amber-500/20",
  },
};

const PANEL =
  "rounded-2xl border border-slate-700/60 bg-[#111d31] shadow-sm";

const money = (value) =>
  `₹${Number(value || 0).toLocaleString("en-IN")}`;

const decimal = (value) => Number(value || 0).toFixed(2);

function formatDate(value) {
  if (!value) return "Not specified";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return String(value);
  }

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

// ============================================
// ACADEMIC METRIC CARD
// ============================================

function MetricCard({
  title,
  value,
  subtitle,
  icon: Icon,
  color = "cyan",
  onClick,
}) {
  const theme = COLORS[color] || COLORS.cyan;
  const clickable = typeof onClick === "function";
  const Component = clickable ? "button" : "div";

  return (
    <Component
      type={clickable ? "button" : undefined}
      onClick={onClick}
      className={`
        group flex w-full min-w-0 items-center gap-4
        rounded-2xl border border-slate-700/60
        bg-[#111d31] p-5 text-left shadow-sm
        transition-all duration-200
        ${
          clickable
            ? "cursor-pointer hover:border-cyan-500/50 hover:bg-[#16263e] focus:outline-none focus:ring-2 focus:ring-cyan-500"
            : ""
        }
      `}
    >
      <div
        className={`
          flex h-14 w-14 shrink-0 items-center justify-center
          rounded-2xl border
          ${theme.background}
          ${theme.text}
          ${theme.border}
        `}
      >
        <Icon size={25} strokeWidth={2} />
      </div>

      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium leading-5 text-slate-300">
          {title}
        </p>

        <h3 className="mt-1 break-words text-2xl font-bold tracking-tight text-white sm:text-3xl">
          {value}
        </h3>

        <p className="mt-1 text-xs leading-5 text-slate-400">
          {subtitle}
        </p>
      </div>

      {clickable && (
        <ArrowRight
          size={17}
          className="shrink-0 text-slate-500 transition-colors group-hover:text-cyan-400"
        />
      )}
    </Component>
  );
}

// ============================================
// SECTION HEADER
// ============================================

function SectionHeader({ icon: Icon, title, action }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="flex items-center gap-3">
        <Icon size={19} className="text-cyan-400" />

        <h2 className="text-lg font-semibold text-white">
          {title}
        </h2>
      </div>

      {action}
    </div>
  );
}

// ============================================
// NOTICE PRIORITY BADGE
// ============================================

function PriorityBadge({ priority }) {
  const level = String(priority || "Normal").toLowerCase();

  let style =
    "border-slate-600 bg-slate-700/40 text-slate-300";

  if (level === "high" || level === "urgent") {
    style =
      "border-red-500/40 bg-red-500/15 text-red-300";
  } else if (level === "medium") {
    style =
      "border-amber-500/40 bg-amber-500/15 text-amber-300";
  } else if (level === "low") {
    style =
      "border-emerald-500/40 bg-emerald-500/15 text-emerald-300";
  }

  return (
    <span
      className={`inline-flex rounded-full border px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide ${style}`}
    >
      {priority || "Normal"}
    </span>
  );
}

// ============================================
// NOTICE DETAILS PREVIEW
// ============================================

function NoticePreview({ notice, onClose, isDemo }) {
  useEffect(() => {
    if (!notice) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") onClose();
    };

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [notice, onClose]);

  if (!notice) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
      role="dialog"
      aria-modal="true"
      aria-label={notice.title}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-700 bg-[#111d31] shadow-2xl">
        <div className="flex items-start justify-between gap-4 border-b border-slate-700 p-6">
          <div className="space-y-3">
            <div className="flex flex-wrap gap-2">
              <PriorityBadge priority={notice.priority} />

              <span className="rounded-full border border-violet-500/30 bg-violet-500/10 px-3 py-1 text-xs font-medium text-violet-300">
                {notice.category || "General"}
              </span>

              {isDemo && (
                <span className="rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3 py-1 text-xs font-medium text-cyan-300">
                  Demo Notice
                </span>
              )}
            </div>

            <h2 className="text-xl font-bold leading-snug text-white sm:text-2xl">
              {notice.title}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close notice"
            className="rounded-lg border border-slate-700 p-2 text-slate-300 hover:bg-slate-800"
          >
            <X size={18} />
          </button>
        </div>

        <div className="space-y-5 p-6">
          <div className="grid gap-3 rounded-xl border border-slate-700 bg-[#0b1424] p-4 text-sm sm:grid-cols-2">
            <div>
              <p className="text-xs text-slate-400">
                Published By
              </p>

              <p className="mt-1 font-medium text-slate-100">
                {notice.issuedBy ||
                  notice.publishedBy ||
                  "Campus Administration"}
              </p>
            </div>

            <div>
              <p className="text-xs text-slate-400">
                Publication Date
              </p>

              <p className="mt-1 font-medium text-slate-100">
                {formatDate(
                  notice.date || notice.publishDate
                )}
              </p>
            </div>

            <div className="sm:col-span-2">
              <p className="text-xs text-slate-400">
                Target Audience
              </p>

              <p className="mt-1 font-medium text-slate-100">
                {notice.targetAudience ||
                  notice.department ||
                  "All Students"}
              </p>
            </div>
          </div>

          <div className="space-y-3">
            <h3 className="flex items-center gap-2 font-semibold text-white">
              <FileText size={18} className="text-cyan-400" />
              Notice Details
            </h3>

            <p className="whitespace-pre-line break-words text-sm leading-7 text-slate-200">
              {notice.content ||
                notice.summary ||
                "No additional notice details available."}
            </p>
          </div>

          {notice.actionNote && (
            <div className="rounded-xl border border-cyan-500/30 bg-cyan-500/10 p-4 text-sm leading-6 text-cyan-100">
              {notice.actionNote}
            </div>
          )}

          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-600 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800"
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    </div>
  );
}

// ============================================
// MAIN STUDENT DASHBOARD
// ============================================

export default function StudentDashboardDemoPage() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedNotice, setSelectedNotice] = useState(null);

  const loadDashboard = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response =
        await studentPortalService.getDashboardOverview(user);

      setDashboard(response);
    } catch (err) {
      setError(
        err?.message || "Unable to load student records."
      );
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const profile = dashboard?.profile || {};
  const summary = dashboard?.summaryMetrics || {};

  const courses = dashboard?.courses || [];
  const notices = dashboard?.notices || [];

  const attendance = dashboard?.attendanceData || {};
  const results = dashboard?.resultsData || {};

  const attendanceTrend = useMemo(() => {
    return (attendance.monthlyTrend || []).map((item) => ({
      month: item.month,
      attendance: Number(item.percentage || 0),
    }));
  }, [attendance.monthlyTrend]);

  const performanceData = useMemo(() => {
    return (results.semesters || [])
      .map((item) => ({
        semester: `Sem ${item.semester}`,
        sgpa: Number(item.sgpa || 0),
      }))
      .sort((a, b) =>
        Number(a.semester.replace("Sem ", "")) -
        Number(b.semester.replace("Sem ", ""))
      );
  }, [results.semesters]);

  if (loading) {
    return (
      <div className="flex min-h-[65vh] items-center justify-center bg-[#0b1424] text-slate-300">
        <div className="flex flex-col items-center gap-3">
          <Loader2
            size={32}
            className="animate-spin text-cyan-400"
          />

          <p className="text-sm">
            Loading Academic Overview...
          </p>
        </div>
      </div>
    );
  }

  if (error || !dashboard) {
    return (
      <div className="p-6">
        <div className={`${PANEL} mx-auto max-w-xl p-8 text-center`}>
          <AlertTriangle
            size={32}
            className="mx-auto text-amber-400"
          />

          <h2 className="mt-4 text-xl font-bold text-white">
            Unable to Load Academic Overview
          </h2>

          <p className="mt-2 text-sm text-slate-400">
            {error || "No records available."}
          </p>

          <button
            type="button"
            onClick={loadDashboard}
            className="mt-5 rounded-xl bg-cyan-500 px-5 py-2.5 text-sm font-semibold text-slate-950 hover:bg-cyan-400"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  const isDemo = Boolean(dashboard.isDemo);

  const studentName =
    user?.name ||
    profile.name ||
    "Student";

  const metrics = [
    {
      title: "Enrolled Courses",
      value: summary.enrolledCoursesCount ?? courses.length,
      subtitle: `Total courses in Semester ${profile.semester || "—"}`,
      icon: BookOpen,
      color: "cyan",
      onClick: () => navigate("/app/student/courses"),
    },
    {
      title: "Overall Attendance",
      value: `${decimal(
        summary.overallAttendancePercentage
      )}%`,
      subtitle: "Attendance across enrolled courses",
      icon: CalendarCheck,
      color: "green",
    },
    {
      title: "Current SGPA",
      value: decimal(summary.currentSGPA),
      subtitle: `Semester ${profile.semester || "—"} performance`,
      icon: GraduationCap,
      color: "blue",
    },
    {
      title: "Overall CGPA",
      value: decimal(summary.overallCGPA),
      subtitle: "Cumulative grade point average",
      icon: Award,
      color: "purple",
    },
    {
      title: "Pending Fees",
      value: money(summary.pendingFeesAmount),
      subtitle: "Outstanding academic fees",
      icon: CreditCard,
      color: "amber",
    },
    {
      title: "Upcoming Exams",
      value:
        summary.upcomingExamsCount ??
        dashboard.upcomingExams?.length ??
        0,
      subtitle: "Scheduled upcoming examinations",
      icon: CalendarDays,
      color: "blue",
    },
  ];

  const lowAttendance = (attendance.subjectBreakdown || [])
    .filter((subject) => Number(subject.percentage) < 75);

  return (
    <div className="min-h-screen bg-[#0b1424] px-4 py-6 text-slate-100 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-[1600px] space-y-6">

        {/* ==================================
            PAGE TITLE
        ================================== */}

        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-3">
              <span className="h-10 w-1.5 rounded-full bg-cyan-400" />

              <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
                Academic Overview
              </h1>
            </div>

            <p className="mt-2 pl-4 text-sm text-slate-400">
              Your academic journey, at a glance
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <span
              className={`
                rounded-full border px-3 py-1.5
                text-xs font-semibold
                ${
                  isDemo
                    ? "border-cyan-500/30 bg-cyan-500/10 text-cyan-300"
                    : "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
                }
              `}
            >
              {isDemo
                ? "Sample Academic Data"
                : "Student Academic Records"}
            </span>

            <button
              type="button"
              onClick={loadDashboard}
              className="flex items-center gap-2 rounded-xl border border-slate-700 bg-[#111d31] px-4 py-2 text-xs font-semibold text-slate-200 hover:border-cyan-500/50"
            >
              <RefreshCw size={14} />
              Refresh
            </button>
          </div>
        </div>

        {/* ==================================
            STUDENT IDENTITY BAR
        ================================== */}

        <div className={`${PANEL} p-5`}>
          <div className="grid grid-cols-1 items-center gap-5 md:grid-cols-2 xl:grid-cols-4">

            <div className="flex min-w-0 items-center gap-3">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-cyan-500/15 text-cyan-400">
                <UserRound size={24} />
              </div>

              <div className="min-w-0">
                <p className="text-xs text-slate-400">
                  Student
                </p>

                <h2 className="break-words text-base font-semibold text-white">
                  {studentName}
                </h2>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <GraduationCap
                size={21}
                className="shrink-0 text-cyan-400"
              />

              <div>
                <p className="text-xs text-slate-400">
                  Degree / Department
                </p>

                <p className="text-sm font-medium text-white">
                  {profile.degree || "B.Tech"}
                </p>

                <p className="text-xs text-slate-400">
                  {profile.department || "—"}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <Layers
                size={21}
                className="shrink-0 text-cyan-400"
              />

              <div>
                <p className="text-xs text-slate-400">
                  Academic Details
                </p>

                <p className="text-sm font-medium text-white">
                  Semester {profile.semester || "—"}
                </p>

                <p className="text-xs text-slate-400">
                  Section {profile.section || "—"}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <Sparkles
                size={21}
                className="shrink-0 text-cyan-400"
              />

              <div className="min-w-0">
                <p className="text-xs text-slate-400">
                  Student ID
                </p>

                <p className="break-all text-sm font-semibold text-white">
                  {profile.studentId || "—"}
                </p>

                <p className="text-xs text-slate-400">
                  Session {profile.academicSession || "—"}
                </p>
              </div>
            </div>

          </div>
        </div>

        {/* ==================================
            SIX ACADEMIC METRICS
        ================================== */}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {metrics.map((metric) => (
            <MetricCard
              key={metric.title}
              {...metric}
            />
          ))}
        </div>

        {/* ==================================
            ATTENDANCE ADVISORY
        ================================== */}

        {lowAttendance.length > 0 && (
          <div className="flex items-start gap-3 rounded-xl border border-amber-500/30 bg-amber-500/10 p-4">
            <AlertTriangle
              size={19}
              className="mt-0.5 shrink-0 text-amber-400"
            />

            <div>
              <h3 className="text-sm font-semibold text-amber-300">
                Attendance Advisory
                {isDemo ? " — Sample Threshold" : ""}
              </h3>

              <p className="mt-1 text-xs leading-6 text-amber-100/80">
                {lowAttendance
                  .map(
                    (subject) =>
                      `${subject.courseCode}: ${subject.percentage}%`
                  )
                  .join(" • ")}
                {" "}
                — Below the example 75% benchmark.
              </p>
            </div>
          </div>
        )}

        {/* ==================================
            ANALYTICS CHARTS
        ================================== */}

        <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">

          {/* ATTENDANCE CHART */}

          <div className={`${PANEL} min-w-0 p-5 sm:p-6`}>
            <SectionHeader
              icon={TrendingUp}
              title="Attendance Trend"
            />

            <p className="mt-2 text-xs text-slate-400">
              Monthly attendance percentage
            </p>

            <div className="mt-6 h-64 w-full">
              {attendanceTrend.length > 0 ? (
                <ResponsiveContainer
                  width="100%"
                  height="100%"
                >
                  <AreaChart
                    data={attendanceTrend}
                    margin={{
                      top: 10,
                      right: 12,
                      left: -22,
                      bottom: 0,
                    }}
                  >
                    <defs>
                      <linearGradient
                        id="studentAttendanceGradient"
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="1"
                      >
                        <stop
                          offset="0%"
                          stopColor="#22d3ee"
                          stopOpacity={0.25}
                        />

                        <stop
                          offset="100%"
                          stopColor="#22d3ee"
                          stopOpacity={0}
                        />
                      </linearGradient>
                    </defs>

                    <CartesianGrid
                      stroke="#334155"
                      strokeDasharray="3 3"
                      vertical={false}
                    />

                    <XAxis
                      dataKey="month"
                      stroke="#94a3b8"
                      tick={{ fontSize: 10 }}
                      tickLine={false}
                    />

                    <YAxis
                      stroke="#94a3b8"
                      domain={[0, 100]}
                      tickFormatter={(value) => `${value}%`}
                      tick={{ fontSize: 11 }}
                      tickLine={false}
                    />

                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#0f172a",
                        border: "1px solid #334155",
                        borderRadius: "10px",
                        color: "#fff",
                      }}
                      formatter={(value) => [
                        `${value}%`,
                        "Attendance",
                      ]}
                    />

                    <Area
                      type="monotone"
                      dataKey="attendance"
                      stroke="#22d3ee"
                      strokeWidth={3}
                      fill="url(#studentAttendanceGradient)"
                      dot={{
                        fill: "#22d3ee",
                        r: 3,
                      }}
                      activeDot={{ r: 5 }}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex h-full items-center justify-center text-sm text-slate-400">
                  No attendance trend available
                </div>
              )}
            </div>
          </div>

          {/* PERFORMANCE CHART */}

          <div className={`${PANEL} min-w-0 p-5 sm:p-6`}>
            <SectionHeader
              icon={Award}
              title="Academic Performance"
            />

            <p className="mt-2 text-xs text-slate-400">
              SGPA across completed semester records
            </p>

            <div className="mt-6 h-64 w-full">
              {performanceData.length > 0 ? (
                <ResponsiveContainer
                  width="100%"
                  height="100%"
                >
                  <BarChart
                    data={performanceData}
                    margin={{
                      top: 10,
                      right: 12,
                      left: -22,
                      bottom: 0,
                    }}
                  >
                    <CartesianGrid
                      stroke="#334155"
                      strokeDasharray="3 3"
                      vertical={false}
                    />

                    <XAxis
                      dataKey="semester"
                      stroke="#94a3b8"
                      tick={{ fontSize: 11 }}
                      tickLine={false}
                    />

                    <YAxis
                      stroke="#94a3b8"
                      domain={[0, 10]}
                      tick={{ fontSize: 11 }}
                      tickLine={false}
                    />

                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#0f172a",
                        border: "1px solid #334155",
                        borderRadius: "10px",
                        color: "#fff",
                      }}
                    />

                    <Bar
                      dataKey="sgpa"
                      name="SGPA"
                      fill="#8b5cf6"
                      radius={[6, 6, 0, 0]}
                      maxBarSize={75}
                    />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex h-full items-center justify-center text-sm text-slate-400">
                  No performance records available
                </div>
              )}
            </div>
          </div>
        </div>

        {/* ==================================
            COURSES AND NOTICES
        ================================== */}

        <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">

          {/* MY COURSES */}

          <div className={`${PANEL} min-w-0 p-5 sm:p-6`}>
            <SectionHeader
              icon={BookOpen}
              title="My Courses"
              action={
                <button
                  type="button"
                  onClick={() =>
                    navigate("/app/student/courses")
                  }
                  className="flex items-center gap-1 text-xs font-semibold text-cyan-400 hover:text-cyan-300"
                >
                  View All Courses
                  <ArrowRight size={15} />
                </button>
              }
            />

            <div className="mt-5 overflow-x-auto">
              {courses.length > 0 ? (
                <table className="w-full min-w-[430px] text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-700 bg-[#1a2a40] text-xs text-slate-300">
                      <th className="rounded-l-lg px-3 py-3 font-semibold">
                        Code
                      </th>

                      <th className="px-3 py-3 font-semibold">
                        Course Title
                      </th>

                      <th className="px-3 py-3 font-semibold">
                        Credits
                      </th>

                      <th className="rounded-r-lg px-3 py-3 font-semibold">
                        Type
                      </th>
                    </tr>
                  </thead>

                  <tbody>
                    {courses.slice(0, 5).map((course) => (
                      <tr
                        key={course.id || course.code}
                        className="border-b border-slate-800/70 text-slate-200 last:border-0"
                      >
                        <td className="px-3 py-3 font-medium text-cyan-300">
                          {course.code}
                        </td>

                        <td className="px-3 py-3">
                          {course.name}
                        </td>

                        <td className="px-3 py-3">
                          {course.credits}
                        </td>

                        <td className="px-3 py-3 text-xs text-slate-400">
                          {course.subjectType || "Core"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <p className="py-8 text-center text-sm text-slate-400">
                  No enrolled courses available
                </p>
              )}
            </div>
          </div>

          {/* LATEST NOTICES */}

          <div className={`${PANEL} min-w-0 p-5 sm:p-6`}>
            <SectionHeader
              icon={Bell}
              title="Latest Notices"
              action={
                isDemo ? (
                  <span className="rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3 py-1 text-[11px] font-semibold text-cyan-300">
                    Demo Preview
                  </span>
                ) : null
              }
            />

            <div className="mt-5 space-y-3">
              {notices.length > 0 ? (
                notices.slice(0, 3).map((notice) => (
                  <button
                    key={notice.id}
                    type="button"
                    onClick={() =>
                      setSelectedNotice(notice)
                    }
                    className="group w-full rounded-xl border border-slate-700/70 bg-[#0b1424] p-4 text-left transition-colors hover:border-cyan-500/50 hover:bg-[#14243a] focus:outline-none focus:ring-2 focus:ring-cyan-500"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <PriorityBadge
                        priority={notice.priority}
                      />

                      <span className="flex items-center gap-1 text-[11px] text-slate-400">
                        <Clock3 size={12} />

                        {formatDate(
                          notice.date ||
                            notice.publishDate
                        )}
                      </span>
                    </div>

                    <h3 className="mt-3 text-sm font-semibold leading-6 text-white transition-colors group-hover:text-cyan-300">
                      {notice.title}
                    </h3>

                    <p className="mt-1 line-clamp-2 text-xs leading-5 text-slate-400">
                      {notice.summary ||
                        notice.content ||
                        "Select to read full notice."}
                    </p>

                    <div className="mt-3 flex items-center justify-between gap-3">
                      <span className="min-w-0 truncate text-[11px] text-slate-400">
                        {notice.issuedBy ||
                          notice.publishedBy ||
                          "Campus Administration"}
                      </span>

                      <span className="flex shrink-0 items-center gap-1 text-[11px] font-semibold text-cyan-400">
                        Read Notice
                        <ArrowRight size={13} />
                      </span>
                    </div>
                  </button>
                ))
              ) : (
                <div className="rounded-xl border border-dashed border-slate-700 px-4 py-10 text-center">
                  <Bell
                    size={24}
                    className="mx-auto text-slate-500"
                  />

                  <p className="mt-3 text-sm text-slate-400">
                    No notices available
                  </p>
                </div>
              )}
            </div>
          </div>

        </div>

        {/* DEMO DATA DISCLOSURE */}

        {isDemo && (
          <p className="pb-2 text-center text-xs leading-5 text-slate-500">
            Academic metrics and notices on this page are
            presentation samples. They are not verified
            student records or live administrative notices.
          </p>
        )}

      </div>

      {/* NOTICE FULL PREVIEW */}

      <NoticePreview
        notice={selectedNotice}
        isDemo={isDemo}
        onClose={() => setSelectedNotice(null)}
      />
    </div>
  );
}