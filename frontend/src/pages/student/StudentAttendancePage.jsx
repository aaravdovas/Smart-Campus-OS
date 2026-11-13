// frontend/src/pages/student/StudentAttendancePage.jsx

import React, { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
  Cell,
} from "recharts";
import {
  CalendarCheck,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Clock,
  Filter,
  Search,
  Printer,
  RefreshCw,
  BookOpen,
  Info,
  ShieldAlert,
  TrendingUp,
  Calendar,
  User,
  ArrowUpRight,
  RotateCcw,
  Lock,
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";
import studentPortalService from "../../services/studentPortalService";
import StudentPageHeader from "../../components/student/StudentPageHeader";
import StudentStatCard from "../../components/student/StudentStatCard";
import StudentLoadingState from "../../components/student/StudentLoadingState";
import StudentEmptyState from "../../components/student/StudentEmptyState";

export default function StudentAttendancePage() {
  const auth = useAuth?.() || {};
  const user = auth.user || null;
  const navigate = useNavigate();

  const [payload, setPayload] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Chart view toggle: "percentage" | "classes"
  const [subjectChartMode, setSubjectChartMode] = useState("percentage");

  // Attendance History Log Filters
  const [selectedSubject, setSelectedSubject] = useState("ALL");
  const [selectedStatus, setSelectedStatus] = useState("ALL");
  const [selectedSessionType, setSelectedSessionType] = useState("ALL");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [searchQuery, setSearchQuery] = useState("");

  const loadAttendance = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await studentPortalService.getAttendance(user);
      setPayload(response);
    } catch (err) {
      setError(err.message || "Failed to load student attendance records.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAttendance();
  }, [user]);

  const attendanceData = payload?.attendanceData || null;
  const profile = payload?.profile || {};
  const activeSemester =
    profile.semester || user?.semester || payload?.courses?.[0]?.semester || "Current";

  const threshold =
    attendanceData?.thresholdPercentage ??
    studentPortalService.getAttendanceThreshold();

  const subjectBreakdown = attendanceData?.subjectBreakdown || [];
  const recentLogs = attendanceData?.recentLogs || [];
  const monthlyTrend = attendanceData?.monthlyTrend || [];

  // Derive unique session types dynamically from logs
  const sessionTypes = useMemo(() => {
    const set = new Set(recentLogs.map((log) => log.sessionType).filter(Boolean));
    return ["ALL", ...Array.from(set)];
  }, [recentLogs]);

  // Identify subjects below the demo attendance threshold
  const warningSubjects = useMemo(() => {
    return subjectBreakdown.filter((sub) => sub.percentage < threshold);
  }, [subjectBreakdown, threshold]);

  // Filter attendance logs based on active filter controls
  const filteredLogs = useMemo(() => {
    return recentLogs.filter((log) => {
      const matchesSubject =
        selectedSubject === "ALL" || log.courseCode === selectedSubject;

      const matchesStatus =
        selectedStatus === "ALL" ||
        log.status.toLowerCase() === selectedStatus.toLowerCase();

      const matchesSession =
        selectedSessionType === "ALL" || log.sessionType === selectedSessionType;

      const matchesDateFrom = !dateFrom || log.date >= dateFrom;
      const matchesDateTo = !dateTo || log.date <= dateTo;

      const q = searchQuery.trim().toLowerCase();
      const matchesSearch =
        !q ||
        log.courseCode.toLowerCase().includes(q) ||
        log.courseName.toLowerCase().includes(q) ||
        (log.markedBy && log.markedBy.toLowerCase().includes(q)) ||
        (log.id && log.id.toLowerCase().includes(q));

      return (
        matchesSubject &&
        matchesStatus &&
        matchesSession &&
        matchesDateFrom &&
        matchesDateTo &&
        matchesSearch
      );
    });
  }, [
    recentLogs,
    selectedSubject,
    selectedStatus,
    selectedSessionType,
    dateFrom,
    dateTo,
    searchQuery,
  ]);

  // Compute summary stats for the currently filtered log table
  const filteredLogsSummary = useMemo(() => {
    const total = filteredLogs.length;
    const present = filteredLogs.filter((l) => l.status === "Present").length;
    const absent = filteredLogs.filter((l) => l.status === "Absent").length;
    const rate = total > 0 ? ((present / total) * 100).toFixed(1) : "0.0";
    return { total, present, absent, rate };
  }, [filteredLogs]);

  const handleResetFilters = () => {
    setSelectedSubject("ALL");
    setSelectedStatus("ALL");
    setSelectedSessionType("ALL");
    setDateFrom("");
    setDateTo("");
    setSearchQuery("");
  };

  if (loading) {
    return (
      <div className="p-4 sm:p-6 lg:p-8">
        <StudentLoadingState
          label="Loading Subject-Wise Attendance & Session Logs..."
          cardsCount={4}
        />
      </div>
    );
  }

  if (error || !attendanceData) {
    return (
      <div className="p-4 sm:p-6 lg:p-8">
        <StudentEmptyState
          variant="error"
          title="Unable to Load Attendance Records"
          description={
            error ||
            "Attendance records could not be retrieved from the service."
          }
          actionLabel="Retry Loading"
          onAction={loadAttendance}
        />
      </div>
    );
  }

  const overall = attendanceData.overall || {
    totalClasses: 0,
    presentClasses: 0,
    absentClasses: 0,
    percentage: 0,
  };

  return (
    <div className="space-y-6 p-4 sm:p-6 lg:p-8 text-slate-900 dark:text-slate-100">
      {/* 1. Module Header */}
      <StudentPageHeader
        title="My Attendance & Session Register"
        subtitle="Track cumulative and subject-wise lecture/laboratory attendance, monthly progression trends, and verified session logs."
        moduleLabel="Module 3 • Attendance Register"
        icon={CalendarCheck}
        isDemo={payload.isDemo}
        badgeText={`Semester ${activeSemester} • Read-Only`}
        actions={
          <>
            <button
              type="button"
              onClick={loadAttendance}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-800/90 px-3.5 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-700 transition-all"
            >
              <RefreshCw className="h-3.5 w-3.5 text-cyan-400" />
              Refresh
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 px-4 py-2 text-xs font-semibold text-white shadow-sm hover:from-cyan-400 hover:to-blue-500 transition-all"
            >
              <Printer className="h-3.5 w-3.5" />
              Print Statement
            </button>
          </>
        }
      />

      {/* 2. Explicit Read-Only & Demo Threshold Disclaimer Banner */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between rounded-2xl border border-cyan-500/30 bg-cyan-500/10 px-4 py-3.5 text-xs text-slate-700 dark:text-slate-200">
        <div className="flex items-start sm:items-center gap-2.5">
          <Info className="h-4 w-4 shrink-0 text-cyan-600 dark:text-cyan-400 mt-0.5 sm:mt-0" />
          <span>
            <strong>Demonstration Benchmark Notice:</strong>{" "}
            {attendanceData.thresholdDisclaimer ||
              `The ${threshold}% attendance threshold is an explicitly labeled example benchmark for this DBMS demonstration and does not claim to be official university policy.`}
          </span>
        </div>
        <span className="inline-flex items-center gap-1.5 self-start sm:self-auto shrink-0 rounded-full border border-slate-300 dark:border-slate-700 bg-white/80 dark:bg-slate-900 px-3 py-1 text-[11px] font-semibold text-slate-600 dark:text-slate-300">
          <Lock className="h-3 w-3 text-cyan-500" />
          Student Read-Only View
        </span>
      </div>

      {/* 3. Four KPI Stat Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StudentStatCard
          title="Overall Attendance"
          value={`${overall.percentage}%`}
          badgeText={
            overall.percentage >= threshold ? "Above Benchmark" : "Needs Attention"
          }
          subtitle={`Example Demo Benchmark: ${threshold}%`}
          icon={CalendarCheck}
          accent={overall.percentage >= threshold ? "emerald" : "amber"}
          progress={overall.percentage}
        />

        <StudentStatCard
          title="Total Classes Conducted"
          value={overall.totalClasses}
          badgeText={`${subjectBreakdown.length} Subjects`}
          subtitle={`Semester ${activeSemester} Cumulative Sessions`}
          icon={BookOpen}
          accent="cyan"
          progress={100}
        />

        <StudentStatCard
          title="Classes Present"
          value={overall.presentClasses}
          badgeText="Verified"
          subtitle="Marked by Course Faculty"
          icon={CheckCircle2}
          accent="blue"
          progress={
            overall.totalClasses > 0
              ? (overall.presentClasses / overall.totalClasses) * 100
              : 0
          }
        />

        <StudentStatCard
          title="Classes Absent"
          value={overall.absentClasses}
          badgeText={
            warningSubjects.length > 0
              ? `${warningSubjects.length} Alert`
              : "Within Margin"
          }
          subtitle={
            warningSubjects.length > 0
              ? `Low in ${warningSubjects.map((w) => w.courseCode).join(", ")}`
              : "All subjects above benchmark"
          }
          icon={XCircle}
          accent={warningSubjects.length > 0 ? "amber" : "violet"}
          progress={
            overall.totalClasses > 0
              ? (overall.absentClasses / overall.totalClasses) * 100
              : 0
          }
        />
      </div>

      {/* 4. Attendance Warning Banner (If any subject is below threshold) */}
      {warningSubjects.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-2xl border border-amber-500/40 bg-amber-500/10 p-4 sm:p-5"
        >
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-500/20 text-amber-500">
                <ShieldAlert className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-amber-900 dark:text-amber-200">
                  Subject Attendance Warning ({warningSubjects.length}{" "}
                  {warningSubjects.length === 1 ? "Subject" : "Subjects"} Below{" "}
                  {threshold}% Example Threshold)
                </h3>
                <div className="mt-1.5 space-y-1 text-xs text-amber-800 dark:text-amber-300/90">
                  {warningSubjects.map((sub) => (
                    <p key={sub.courseCode}>
                      • <strong>{sub.courseCode} — {sub.courseName}:</strong>{" "}
                      Currently at <strong>{sub.percentage}%</strong> (
                      {sub.presentClasses}/{sub.totalClasses} classes). Attend
                      the next{" "}
                      <strong>{sub.classesNeededForThreshold} consecutive classes</strong>{" "}
                      to reach the {threshold}% example benchmark.
                    </p>
                  ))}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                setSelectedSubject(warningSubjects[0].courseCode);
                const el = document.getElementById("attendance-history-section");
                el?.scrollIntoView({ behavior: "smooth" });
              }}
              className="self-start lg:self-center shrink-0 rounded-xl bg-amber-500 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-amber-400 transition-all"
            >
              Filter {warningSubjects[0].courseCode} Logs
            </button>
          </div>
        </motion.div>
      )}

      {/* 5. Interactive Attendance Charts */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Subject-Wise Comparison Chart (7 Cols) */}
        <div className="xl:col-span-7 rounded-2xl border border-slate-200/80 dark:border-slate-800/90 bg-white/90 dark:bg-slate-900/80 backdrop-blur-md p-5 sm:p-6 shadow-sm">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between mb-5">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <CalendarCheck className="h-5 w-5 text-cyan-500" />
                Subject-Wise Attendance Comparison
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {subjectChartMode === "percentage"
                  ? `Attendance percentage per course vs ${threshold}% example threshold`
                  : "Comparison of Present vs Absent class counts per course"}
              </p>
            </div>

            <div className="inline-flex rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-950 p-1">
              <button
                type="button"
                onClick={() => setSubjectChartMode("percentage")}
                className={`rounded-lg px-3 py-1 text-xs font-semibold transition-all ${
                  subjectChartMode === "percentage"
                    ? "bg-cyan-500 text-white shadow-sm"
                    : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                }`}
              >
                Percentage (%)
              </button>
              <button
                type="button"
                onClick={() => setSubjectChartMode("classes")}
                className={`rounded-lg px-3 py-1 text-xs font-semibold transition-all ${
                  subjectChartMode === "classes"
                    ? "bg-cyan-500 text-white shadow-sm"
                    : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                }`}
              >
                Class Counts
              </button>
            </div>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              {subjectChartMode === "percentage" ? (
                <BarChart
                  data={subjectBreakdown}
                  margin={{ top: 10, right: 16, left: -10, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.25} />
                  <XAxis dataKey="courseCode" stroke="#94a3b8" fontSize={12} />
                  <YAxis domain={[0, 100]} stroke="#94a3b8" fontSize={12} unit="%" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#0f172a",
                      borderColor: "#1e293b",
                      borderRadius: "12px",
                      color: "#f8fafc",
                      fontSize: "12px",
                    }}
                    formatter={(value, _name, props) => [
                      `${value}% (${props.payload.presentClasses}/${props.payload.totalClasses} classes)`,
                      props.payload.courseName,
                    ]}
                  />
                  <ReferenceLine
                    y={threshold}
                    stroke="#f59e0b"
                    strokeDasharray="4 4"
                    label={{
                      value: `${threshold}% Demo Benchmark`,
                      fill: "#f59e0b",
                      fontSize: 11,
                      position: "insideBottomRight",
                    }}
                  />
                  <Bar dataKey="percentage" radius={[8, 8, 0, 0]} maxBarSize={52}>
                    {subjectBreakdown.map((entry, idx) => (
                      <Cell
                        key={`cell-${idx}`}
                        fill={entry.percentage < threshold ? "#f59e0b" : "#06b6d4"}
                      />
                    ))}
                  </Bar>
                </BarChart>
              ) : (
                <BarChart
                  data={subjectBreakdown}
                  margin={{ top: 10, right: 16, left: -10, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.25} />
                  <XAxis dataKey="courseCode" stroke="#94a3b8" fontSize={12} />
                  <YAxis stroke="#94a3b8" fontSize={12} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#0f172a",
                      borderColor: "#1e293b",
                      borderRadius: "12px",
                      color: "#f8fafc",
                      fontSize: "12px",
                    }}
                  />
                  <Bar
                    dataKey="presentClasses"
                    name="Present Classes"
                    stackId="a"
                    fill="#10b981"
                    maxBarSize={52}
                  />
                  <Bar
                    dataKey="absentClasses"
                    name="Absent Classes"
                    stackId="a"
                    fill="#f43f5e"
                    radius={[8, 8, 0, 0]}
                    maxBarSize={52}
                  />
                </BarChart>
              )}
            </ResponsiveContainer>
          </div>
        </div>

        {/* Monthly Attendance Trend Chart (5 Cols) */}
        <div className="xl:col-span-5 rounded-2xl border border-slate-200/80 dark:border-slate-800/90 bg-white/90 dark:bg-slate-900/80 backdrop-blur-md p-5 sm:p-6 shadow-sm">
          <div className="mb-5">
            <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-emerald-500" />
              Monthly Attendance Progression
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Month-over-month attendance consistency across the semester
            </p>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={monthlyTrend}
                margin={{ top: 10, right: 16, left: -10, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="attMonthGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.25} />
                <XAxis dataKey="month" stroke="#94a3b8" fontSize={12} />
                <YAxis domain={[60, 100]} stroke="#94a3b8" fontSize={12} unit="%" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#0f172a",
                    borderColor: "#1e293b",
                    borderRadius: "12px",
                    color: "#f8fafc",
                    fontSize: "12px",
                  }}
                  formatter={(value, _name, props) => [
                    `${value}% (${props.payload.present}/${props.payload.conducted})`,
                    "Monthly Attendance",
                  ]}
                />
                <ReferenceLine
                  y={threshold}
                  stroke="#f59e0b"
                  strokeDasharray="4 4"
                />
                <Area
                  type="monotone"
                  dataKey="percentage"
                  stroke="#10b981"
                  strokeWidth={3}
                  fillOpacity={1}
                  fill="url(#attMonthGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* 6. Subject-Wise Attendance Cards */}
      <div className="rounded-2xl border border-slate-200/80 dark:border-slate-800/90 bg-white/90 dark:bg-slate-900/80 backdrop-blur-md p-5 sm:p-6 shadow-sm">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between mb-5">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Subject-Wise Attendance Breakdown
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Click any subject card to filter the attendance log register below, or open its curriculum page
            </p>
          </div>
          {selectedSubject !== "ALL" && (
            <button
              type="button"
              onClick={() => setSelectedSubject("ALL")}
              className="self-start sm:self-auto inline-flex items-center gap-1.5 rounded-xl border border-cyan-500/40 bg-cyan-500/10 px-3 py-1.5 text-xs font-semibold text-cyan-600 dark:text-cyan-300"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Showing {selectedSubject} Only — Show All
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-5">
          {subjectBreakdown.map((sub) => {
            const isBelow = sub.percentage < threshold;
            const isSelected = selectedSubject === sub.courseCode;

            return (
              <div
                key={sub.courseCode}
                onClick={() =>
                  setSelectedSubject(isSelected ? "ALL" : sub.courseCode)
                }
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setSelectedSubject(isSelected ? "ALL" : sub.courseCode);
                  }
                }}
                className={`group flex flex-col justify-between rounded-2xl border p-4 cursor-pointer transition-all ${
                  isSelected
                    ? "border-cyan-500 bg-cyan-500/10 shadow-md"
                    : isBelow
                    ? "border-amber-500/40 bg-amber-500/5 hover:border-amber-500"
                    : "border-slate-200/80 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 hover:border-cyan-500/50"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-lg bg-cyan-500/15 px-2.5 py-0.5 text-xs font-extrabold text-cyan-600 dark:text-cyan-300">
                      {sub.courseCode}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-bold ${
                        isBelow
                          ? "bg-amber-500/20 text-amber-600 dark:text-amber-300"
                          : "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
                      }`}
                    >
                      {isBelow ? (
                        <>
                          <AlertTriangle className="h-3 w-3" />
                          Alert
                        </>
                      ) : (
                        <>
                          <CheckCircle2 className="h-3 w-3" />
                          Safe
                        </>
                      )}
                    </span>
                  </div>

                  <h4 className="mt-2.5 text-sm font-bold text-slate-900 dark:text-white line-clamp-2">
                    {sub.courseName}
                  </h4>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 truncate">
                    {sub.faculty}
                  </p>

                  {/* Percentage & Progress Bar */}
                  <div className="mt-4">
                    <div className="flex items-baseline justify-between">
                      <span className="text-xs text-slate-500 dark:text-slate-400">
                        Attendance
                      </span>
                      <span
                        className={`text-lg font-extrabold ${
                          isBelow
                            ? "text-amber-500"
                            : "text-emerald-600 dark:text-emerald-400"
                        }`}
                      >
                        {sub.percentage}%
                      </span>
                    </div>
                    <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                      <div
                        className={`h-full rounded-full transition-all ${
                          isBelow
                            ? "bg-gradient-to-r from-amber-500 to-orange-500"
                            : "bg-gradient-to-r from-cyan-500 to-emerald-500"
                        }`}
                        style={{ width: `${Math.min(100, sub.percentage)}%` }}
                      />
                    </div>
                  </div>

                  {/* Present / Absent / Total Counters */}
                  <div className="mt-3 grid grid-cols-3 gap-1.5 text-center text-[11px]">
                    <div className="rounded-lg border border-slate-200/70 dark:border-slate-800 bg-white dark:bg-slate-900 py-1.5">
                      <span className="block text-slate-400">Total</span>
                      <strong className="text-slate-800 dark:text-slate-200">
                        {sub.totalClasses}
                      </strong>
                    </div>
                    <div className="rounded-lg border border-emerald-500/20 bg-emerald-500/5 py-1.5">
                      <span className="block text-emerald-500">Present</span>
                      <strong className="text-emerald-600 dark:text-emerald-400">
                        {sub.presentClasses}
                      </strong>
                    </div>
                    <div className="rounded-lg border border-rose-500/20 bg-rose-500/5 py-1.5">
                      <span className="block text-rose-400">Absent</span>
                      <strong className="text-rose-600 dark:text-rose-400">
                        {sub.absentClasses}
                      </strong>
                    </div>
                  </div>
                </div>

                {/* Threshold Margin Note & Course Link */}
                <div className="mt-3 pt-3 border-t border-slate-200/70 dark:border-slate-800 flex items-center justify-between gap-2 text-[11px]">
                  <span
                    className={
                      isBelow
                        ? "font-semibold text-amber-600 dark:text-amber-300"
                        : "text-slate-500 dark:text-slate-400"
                    }
                  >
                    {isBelow
                      ? `Need ${sub.classesNeededForThreshold} classes for ${threshold}%`
                      : `Margin: ${sub.safeBunksRemaining} classes above ${threshold}%`}
                  </span>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      navigate(`/app/student/courses/${sub.courseCode}`);
                    }}
                    className="inline-flex items-center gap-0.5 font-bold text-cyan-600 dark:text-cyan-400 hover:underline shrink-0"
                  >
                    Course
                    <ArrowUpRight className="h-3 w-3" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 7. Attendance History Log Table & Filters */}
      <div
        id="attendance-history-section"
        className="rounded-2xl border border-slate-200/80 dark:border-slate-800/90 bg-white/90 dark:bg-slate-900/80 backdrop-blur-md p-5 sm:p-6 shadow-sm"
      >
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between mb-5">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Clock className="h-5 w-5 text-cyan-500" />
              Verified Attendance Session History
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Showing {filteredLogsSummary.total} matching session logs •{" "}
              <span className="text-emerald-500 font-semibold">
                {filteredLogsSummary.present} Present
              </span>{" "}
              •{" "}
              <span className="text-rose-500 font-semibold">
                {filteredLogsSummary.absent} Absent
              </span>{" "}
              ({filteredLogsSummary.rate}% in current filter view)
            </p>
          </div>

          <button
            type="button"
            onClick={handleResetFilters}
            className="self-start lg:self-auto inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-950 px-3 py-2 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:border-cyan-500/40 transition-all print:hidden"
          >
            <RotateCcw className="h-3.5 w-3.5 text-cyan-500" />
            Reset Filters
          </button>
        </div>

        {/* Multi-Filter Controls Bar */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-6 mb-5 print:hidden">
          {/* Search Input */}
          <div className="relative sm:col-span-2">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search subject, faculty, or session ID..."
              className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 pl-9 pr-3 py-2 text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:border-cyan-500 focus:outline-none"
            />
          </div>

          {/* Subject Filter */}
          <div>
            <select
              value={selectedSubject}
              onChange={(e) => setSelectedSubject(e.target.value)}
              aria-label="Filter by Subject"
              className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-xs font-semibold text-slate-800 dark:text-slate-200 focus:border-cyan-500 focus:outline-none"
            >
              <option value="ALL">All Subjects</option>
              {subjectBreakdown.map((sub) => (
                <option key={sub.courseCode} value={sub.courseCode}>
                  {sub.courseCode} — {sub.courseName}
                </option>
              ))}
            </select>
          </div>

          {/* Status Filter */}
          <div>
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              aria-label="Filter by Attendance Status"
              className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-xs font-semibold text-slate-800 dark:text-slate-200 focus:border-cyan-500 focus:outline-none"
            >
              <option value="ALL">All Statuses (Present & Absent)</option>
              <option value="Present">Present Only</option>
              <option value="Absent">Absent Only</option>
            </select>
          </div>

          {/* Session Type Filter */}
          <div>
            <select
              value={selectedSessionType}
              onChange={(e) => setSelectedSessionType(e.target.value)}
              aria-label="Filter by Session Type"
              className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-xs font-semibold text-slate-800 dark:text-slate-200 focus:border-cyan-500 focus:outline-none"
            >
              {sessionTypes.map((type) => (
                <option key={type} value={type}>
                  {type === "ALL" ? "All Session Types" : type}
                </option>
              ))}
            </select>
          </div>

          {/* Date Range Filter (From Date) */}
          <div className="flex items-center gap-1.5">
            <input
              type="date"
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
              title="Filter From Date"
              className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 px-2.5 py-2 text-xs text-slate-800 dark:text-slate-200 focus:border-cyan-500 focus:outline-none"
            />
            <input
              type="date"
              value={dateTo}
              onChange={(e) => setDateTo(e.target.value)}
              title="Filter To Date"
              className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 px-2.5 py-2 text-xs text-slate-800 dark:text-slate-200 focus:border-cyan-500 focus:outline-none"
            />
          </div>
        </div>

        {/* Attendance Log Table */}
        {filteredLogs.length === 0 ? (
          <StudentEmptyState
            title="No Matching Attendance Sessions"
            description="No session logs matched your active subject, date, or status filters."
            actionLabel="Reset All Filters"
            onAction={handleResetFilters}
          />
        ) : (
          <div className="overflow-x-auto rounded-xl border border-slate-200/80 dark:border-slate-800">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-100/80 dark:bg-slate-950/90 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  <th className="py-3.5 px-4">Log ID</th>
                  <th className="py-3.5 px-4">Date & Time Slot</th>
                  <th className="py-3.5 px-4">Subject</th>
                  <th className="py-3.5 px-4">Session Type</th>
                  <th className="py-3.5 px-4">Marked By Faculty</th>
                  <th className="py-3.5 px-4 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/70 dark:divide-slate-800/80 text-xs sm:text-sm">
                {filteredLogs.map((log) => {
                  const isPresent = log.status === "Present";
                  return (
                    <tr
                      key={log.id}
                      className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors"
                    >
                      <td className="py-3 px-4 font-mono text-xs text-slate-500 dark:text-slate-400">
                        {log.id}
                      </td>
                      <td className="py-3 px-4">
                        <div className="font-semibold text-slate-900 dark:text-white flex items-center gap-1.5">
                          <Calendar className="h-3.5 w-3.5 text-cyan-500" />
                          {log.date}
                        </div>
                        <div className="text-xs text-slate-500 dark:text-slate-400">
                          {log.slot}
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <span className="inline-block rounded bg-cyan-500/15 px-2 py-0.5 text-xs font-bold text-cyan-600 dark:text-cyan-300 mr-2">
                          {log.courseCode}
                        </span>
                        <span className="font-semibold text-slate-800 dark:text-slate-200">
                          {log.courseName}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <span className="rounded-full border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 px-2.5 py-0.5 text-xs font-medium text-slate-700 dark:text-slate-300">
                          {log.sessionType}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-slate-600 dark:text-slate-300">
                        <span className="inline-flex items-center gap-1.5">
                          <User className="h-3.5 w-3.5 text-slate-400" />
                          {log.markedBy}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold ${
                            isPresent
                              ? "border-emerald-500/30 bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
                              : "border-rose-500/30 bg-rose-500/15 text-rose-600 dark:text-rose-400"
                          }`}
                        >
                          {isPresent ? (
                            <CheckCircle2 className="h-3.5 w-3.5" />
                          ) : (
                            <XCircle className="h-3.5 w-3.5" />
                          )}
                          {log.status}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}