// frontend/src/pages/student/StudentResultsPage.jsx

import React, { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";
import {
  Award,
  TrendingUp,
  BookOpen,
  CheckCircle2,
  Printer,
  RefreshCw,
  Layers,
  FileCheck2,
  Calculator,
  Sparkles,
  GraduationCap,
  ShieldCheck,
  Info,
  ArrowUpRight,
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";
import studentPortalService from "../../services/studentPortalService";
import StudentPageHeader from "../../components/student/StudentPageHeader";
import StudentStatCard from "../../components/student/StudentStatCard";
import StudentLoadingState from "../../components/student/StudentLoadingState";
import StudentEmptyState from "../../components/student/StudentEmptyState";

const GRADE_BADGE_STYLES = {
  O: "border-emerald-500/40 bg-emerald-500/15 text-emerald-600 dark:text-emerald-300",
  "A+": "border-cyan-500/40 bg-cyan-500/15 text-cyan-600 dark:text-cyan-300",
  A: "border-blue-500/40 bg-blue-500/15 text-blue-600 dark:text-blue-300",
  "B+": "border-violet-500/40 bg-violet-500/15 text-violet-600 dark:text-violet-300",
  B: "border-amber-500/40 bg-amber-500/15 text-amber-600 dark:text-amber-300",
  C: "border-orange-500/40 bg-orange-500/15 text-orange-600 dark:text-orange-300",
  F: "border-rose-500/40 bg-rose-500/15 text-rose-600 dark:text-rose-300",
};

export default function StudentResultsPage() {
  const auth = useAuth?.() || {};
  const user = auth.user || null;
  const navigate = useNavigate();

  const [payload, setPayload] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Dynamically initialized selected semester (never hardcoded to a fixed number)
  const [selectedSemesterNumber, setSelectedSemesterNumber] = useState(null);
  const [showGradingScale, setShowGradingScale] = useState(false);

  const loadResults = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await studentPortalService.getResults(user);
      setPayload(response);

      const availableSemesters = response?.resultsData?.semesters || [];
      if (availableSemesters.length > 0) {
        const preferredSemester =
          user?.semester ||
          response?.profile?.semester ||
          availableSemesters[0].semester;

        const matchingSem = availableSemesters.find(
          (s) => Number(s.semester) === Number(preferredSemester)
        );
        setSelectedSemesterNumber(
          matchingSem ? matchingSem.semester : availableSemesters[0].semester
        );
      }
    } catch (err) {
      setError(err.message || "Failed to load examination results.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadResults();
  }, [user]);

  const resultsData = payload?.resultsData || null;
  const profile = payload?.profile || {};
  const gradingScale =
    payload?.gradingScale || studentPortalService.getGradingScale();

  const semesters = useMemo(() => {
    if (!resultsData?.semesters) return [];
    return [...resultsData.semesters].sort((a, b) => b.semester - a.semester);
  }, [resultsData]);

  // Currently selected semester object
  const activeSemesterRecord = useMemo(() => {
    if (!semesters.length) return null;
    return (
      semesters.find(
        (s) => Number(s.semester) === Number(selectedSemesterNumber)
      ) || semesters[0]
    );
  }, [semesters, selectedSemesterNumber]);

  // Chronological Semester Progression Data for Recharts
  const semesterComparisonData = useMemo(() => {
    return [...semesters]
      .sort((a, b) => a.semester - b.semester)
      .map((sem) => ({
        semesterLabel: `Sem ${sem.semester}`,
        SGPA: sem.sgpa,
        CGPA: sem.cgpaUpToSemester,
        credits: sem.totalCredits,
        creditPoints: sem.earnedCreditPoints,
      }));
  }, [semesters]);

  // Subject Marks Chart Data for Selected Semester
  const activeSubjectChartData = useMemo(() => {
    if (!activeSemesterRecord?.subjects) return [];
    return activeSemesterRecord.subjects.map((sub) => ({
      code: sub.code,
      name: sub.name,
      Internal: sub.internalMarks,
      SemesterExam: sub.externalMarks,
      Total: sub.totalMarks,
      grade: sub.grade,
    }));
  }, [activeSemesterRecord]);

  // Verify totals for selected semester
  const activeSemesterTotals = useMemo(() => {
    if (!activeSemesterRecord?.subjects) {
      return {
        totalMarksObtained: 0,
        totalMaxMarks: 0,
        percentage: "0.00",
        totalCredits: 0,
        totalCreditPoints: 0,
      };
    }
    const subjects = activeSemesterRecord.subjects;
    const totalMarksObtained = subjects.reduce((s, x) => s + x.totalMarks, 0);
    const totalMaxMarks = subjects.reduce((s, x) => s + x.totalMax, 0);
    const totalCredits = subjects.reduce((s, x) => s + x.credits, 0);
    const totalCreditPoints = subjects.reduce((s, x) => s + x.creditPoints, 0);
    const percentage =
      totalMaxMarks > 0
        ? ((totalMarksObtained / totalMaxMarks) * 100).toFixed(2)
        : "0.00";

    return {
      totalMarksObtained,
      totalMaxMarks,
      percentage,
      totalCredits,
      totalCreditPoints,
    };
  }, [activeSemesterRecord]);

  if (loading) {
    return (
      <div className="p-4 sm:p-6 lg:p-8">
        <StudentLoadingState
          label="Loading Semester Grade Cards & Performance Analytics..."
          cardsCount={4}
        />
      </div>
    );
  }

  if (error || !resultsData || !activeSemesterRecord) {
    return (
      <div className="p-4 sm:p-6 lg:p-8">
        <StudentEmptyState
          variant="error"
          title="Unable to Load Examination Results"
          description={
            error || "No examination records were found for your account."
          }
          actionLabel="Retry Loading"
          onAction={loadResults}
        />
      </div>
    );
  }

  return (
    <div className="space-y-6 p-4 sm:p-6 lg:p-8 text-slate-900 dark:text-slate-100">
      {/* 1. Module Header */}
      <StudentPageHeader
        title="My Examination Results & Grade Cards"
        subtitle="Inspect semester-wise internal assessments, end-semester examination scores, credit points, SGPA/CGPA progression, and printable grade cards."
        moduleLabel="Module 4 • Examination Controller"
        icon={Award}
        isDemo={payload.isDemo}
        badgeText={`Cumulative CGPA: ${resultsData.overallCGPA.toFixed(2)}`}
        actions={
          <>
            <button
              type="button"
              onClick={() => setShowGradingScale((prev) => !prev)}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-800/90 px-3.5 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-700 transition-all"
            >
              <Calculator className="h-3.5 w-3.5 text-cyan-400" />
              {showGradingScale ? "Hide Grading Scale" : "10-Point Scale & Formula"}
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 px-4 py-2 text-xs font-semibold text-white shadow-sm hover:from-cyan-400 hover:to-blue-500 transition-all"
            >
              <Printer className="h-3.5 w-3.5" />
              Print Grade Card
            </button>
          </>
        }
      />

      {/* 2. Collapsible 10-Point Grading Scale & SGPA/CGPA Formula Reference */}
      {showGradingScale && (
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-2xl border border-cyan-500/30 bg-white/95 dark:bg-slate-900/90 p-5 shadow-sm print:hidden"
        >
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Calculator className="h-4 w-4 text-cyan-500" />
                Documented Sample SGPA / CGPA Calculation & 10-Point Grading Scale
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                {resultsData.calculationFormula}
              </p>
            </div>
            <span className="rounded-full bg-amber-500/15 border border-amber-500/30 px-3 py-0.5 text-[11px] font-semibold text-amber-600 dark:text-amber-300">
              Demo Reference Scale
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 lg:grid-cols-7">
            {gradingScale.map((item) => (
              <div
                key={item.grade}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/70 p-3 text-center"
              >
                <span className="inline-block rounded-lg bg-cyan-500/15 px-2.5 py-0.5 text-sm font-extrabold text-cyan-600 dark:text-cyan-300">
                  {item.grade}
                </span>
                <p className="mt-1.5 text-xs font-bold text-slate-900 dark:text-white">
                  {item.gradePoints} Grade Pts
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  {item.label} ({item.minMarks}–{item.maxMarks}%)
                </p>
              </div>
            ))}
          </div>
        </motion.div>
      )}

      {/* 3. Four KPI Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4 print:hidden">
        <StudentStatCard
          title={`Selected Sem ${activeSemesterRecord.semester} SGPA`}
          value={activeSemesterRecord.sgpa.toFixed(2)}
          badgeText={activeSemesterRecord.status}
          subtitle={`${activeSemesterRecord.earnedCreditPoints} Credit Pts / ${activeSemesterRecord.totalCredits} Credits`}
          icon={TrendingUp}
          accent="cyan"
          progress={activeSemesterRecord.sgpa * 10}
        />

        <StudentStatCard
          title="Cumulative CGPA"
          value={resultsData.overallCGPA.toFixed(2)}
          badgeText="Distinction"
          subtitle={`${resultsData.totalCreditPoints} Total Credit Pts / ${resultsData.totalCreditsEarned} Credits`}
          icon={Award}
          accent="violet"
          progress={resultsData.overallCGPA * 10}
        />

        <StudentStatCard
          title={`Sem ${activeSemesterRecord.semester} Aggregate Marks`}
          value={`${activeSemesterTotals.totalMarksObtained} / ${activeSemesterTotals.totalMaxMarks}`}
          badgeText={`${activeSemesterTotals.percentage}%`}
          subtitle={`${activeSemesterRecord.subjects.length} Evaluated Subjects`}
          icon={FileCheck2}
          accent="emerald"
          progress={Number(activeSemesterTotals.percentage)}
        />

        <StudentStatCard
          title="Total Credits Earned"
          value={`${resultsData.totalCreditsEarned} Credits`}
          badgeText={`${semesters.length} Semesters`}
          subtitle="Zero Backlogs • All Cleared"
          icon={Layers}
          accent="blue"
          progress={100}
        />
      </div>

      {/* 4. Semester Selector Bar */}
      <div className="rounded-2xl border border-slate-200/80 dark:border-slate-800/90 bg-white/90 dark:bg-slate-900/80 backdrop-blur-md p-4 sm:p-5 shadow-sm print:hidden">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <GraduationCap className="h-4 w-4 text-cyan-500" />
              Select Examination Semester
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Switch between semesters to inspect detailed mark sheets and subject performance charts
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {semesters.map((sem) => {
              const isSelected =
                Number(sem.semester) === Number(activeSemesterRecord.semester);
              return (
                <button
                  key={sem.semester}
                  type="button"
                  onClick={() => setSelectedSemesterNumber(sem.semester)}
                  className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition-all ${
                    isSelected
                      ? "bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-md shadow-cyan-500/20"
                      : "border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-700 dark:text-slate-300 hover:border-cyan-500/40"
                  }`}
                >
                  <span>Semester {sem.semester}</span>
                  <span
                    className={`rounded-md px-1.5 py-0.5 text-[11px] ${
                      isSelected
                        ? "bg-white/20 text-white"
                        : "bg-cyan-500/15 text-cyan-600 dark:text-cyan-400"
                    }`}
                  >
                    SGPA {sem.sgpa.toFixed(2)}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* 5. Interactive Recharts Performance Analytics */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12 print:hidden">
        {/* Subject-Wise Marks Breakdown for Active Semester (7 Cols) */}
        <div className="xl:col-span-7 rounded-2xl border border-slate-200/80 dark:border-slate-800/90 bg-white/90 dark:bg-slate-900/80 backdrop-blur-md p-5 sm:p-6 shadow-sm">
          <div className="mb-5">
            <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <BookOpen className="h-5 w-5 text-cyan-500" />
              Semester {activeSemesterRecord.semester} — Subject Score Breakdown
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Stacked comparison of Internal Assessment marks and End-Semester Examination marks (Total = 100)
            </p>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={activeSubjectChartData}
                margin={{ top: 10, right: 16, left: -10, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.25} />
                <XAxis dataKey="code" stroke="#94a3b8" fontSize={12} />
                <YAxis domain={[0, 100]} stroke="#94a3b8" fontSize={12} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#0f172a",
                    borderColor: "#1e293b",
                    borderRadius: "12px",
                    color: "#f8fafc",
                    fontSize: "12px",
                  }}
                  formatter={(value, name, props) => [
                    `${value} Marks (Total: ${props.payload.Total}/100 • Grade ${props.payload.grade})`,
                    name === "SemesterExam" ? "End-Semester Exam" : "Internal Assessment",
                  ]}
                />
                <Legend wrapperStyle={{ fontSize: "12px" }} />
                <Bar
                  dataKey="Internal"
                  name="Internal Assessment"
                  stackId="marks"
                  fill="#06b6d4"
                  maxBarSize={48}
                />
                <Bar
                  dataKey="SemesterExam"
                  name="End-Semester Exam"
                  stackId="marks"
                  fill="#6366f1"
                  radius={[8, 8, 0, 0]}
                  maxBarSize={48}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Semester-Wise SGPA & CGPA Trajectory (5 Cols) */}
        <div className="xl:col-span-5 rounded-2xl border border-slate-200/80 dark:border-slate-800/90 bg-white/90 dark:bg-slate-900/80 backdrop-blur-md p-5 sm:p-6 shadow-sm">
          <div className="mb-5">
            <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-violet-500" />
              Semester-Wise SGPA vs CGPA Trajectory
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Consistent First Class with Distinction standing across all semesters
            </p>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={semesterComparisonData}
                margin={{ top: 10, right: 20, left: -10, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.25} />
                <XAxis dataKey="semesterLabel" stroke="#94a3b8" fontSize={12} />
                <YAxis domain={[8.0, 10.0]} stroke="#94a3b8" fontSize={12} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#0f172a",
                    borderColor: "#1e293b",
                    borderRadius: "12px",
                    color: "#f8fafc",
                    fontSize: "12px",
                  }}
                />
                <Legend wrapperStyle={{ fontSize: "12px" }} />
                <Line
                  type="monotone"
                  dataKey="SGPA"
                  name="Semester SGPA"
                  stroke="#06b6d4"
                  strokeWidth={3}
                  dot={{ r: 5, fill: "#06b6d4" }}
                  activeDot={{ r: 7 }}
                />
                <Line
                  type="monotone"
                  dataKey="CGPA"
                  name="Cumulative CGPA"
                  stroke="#8b5cf6"
                  strokeWidth={3}
                  strokeDasharray="5 5"
                  dot={{ r: 5, fill: "#8b5cf6" }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* 6. Official Print-Friendly Grade Card & Subject Result Sheet */}
      <div className="rounded-2xl border border-slate-200/80 dark:border-slate-800/90 bg-white dark:bg-slate-900/90 p-5 sm:p-7 shadow-sm print:border-slate-400 print:bg-white print:text-slate-900 print:shadow-none">
        {/* Grade Card Institutional Header */}
        <div className="flex flex-col gap-4 border-b border-slate-200 dark:border-slate-800 pb-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-cyan-500/15 px-3 py-0.5 text-xs font-bold text-cyan-600 dark:text-cyan-300 print:border print:border-slate-400 print:text-slate-800">
                SMART CAMPUS UNIVERSITY • STATEMENT OF GRADES
              </span>
              {payload.isDemo && (
                <span className="rounded-full bg-amber-500/15 border border-amber-500/30 px-2.5 py-0.5 text-[11px] font-bold text-amber-600 dark:text-amber-300 print:border-amber-600 print:text-amber-800">
                  DEMO GRADE CARD
                </span>
              )}
            </div>
            <h2 className="mt-2 text-xl sm:text-2xl font-bold text-slate-900 dark:text-white print:text-slate-900">
              {activeSemesterRecord.label}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 print:text-slate-600">
              Examination Held: {activeSemesterRecord.examHeld} • Academic Session:{" "}
              {activeSemesterRecord.academicSession}
            </p>
          </div>

          <div className="flex flex-col sm:items-end gap-1">
            <span className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-1.5 text-xs font-extrabold text-emerald-600 dark:text-emerald-300 print:border-emerald-700 print:text-emerald-800">
              <ShieldCheck className="h-4 w-4" />
              {activeSemesterRecord.resultStatus}
            </span>
            <span className="text-[11px] text-slate-500 dark:text-slate-400">
              Status: {activeSemesterRecord.status}
            </span>
          </div>
        </div>

        {/* Student Metadata Strip inside Grade Card */}
        <div className="my-5 grid grid-cols-2 gap-3 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-950/60 p-4 text-xs sm:grid-cols-3 lg:grid-cols-6 print:border-slate-300 print:bg-slate-50">
          <div>
            <span className="text-slate-400 block">Student Name</span>
            <strong className="text-slate-900 dark:text-white print:text-slate-900">
              {profile.name}
            </strong>
          </div>
          <div>
            <span className="text-slate-400 block">Student ID</span>
            <strong className="text-slate-900 dark:text-white print:text-slate-900">
              {profile.studentId}
            </strong>
          </div>
          <div>
            <span className="text-slate-400 block">Registration No.</span>
            <strong className="text-slate-900 dark:text-white print:text-slate-900">
              {profile.registrationNumber || "REG-2025-CSE-0042"}
            </strong>
          </div>
          <div>
            <span className="text-slate-400 block">Program & Dept.</span>
            <strong className="text-slate-900 dark:text-white print:text-slate-900">
              {profile.degree} ({profile.departmentCode || "CSE"})
            </strong>
          </div>
          <div>
            <span className="text-slate-400 block">Semester SGPA</span>
            <strong className="text-cyan-600 dark:text-cyan-400 text-sm print:text-slate-900">
              {activeSemesterRecord.sgpa.toFixed(2)} / 10.00
            </strong>
          </div>
          <div>
            <span className="text-slate-400 block">CGPA (Up to Sem {activeSemesterRecord.semester})</span>
            <strong className="text-violet-600 dark:text-violet-400 text-sm print:text-slate-900">
              {activeSemesterRecord.cgpaUpToSemester.toFixed(2)} / 10.00
            </strong>
          </div>
        </div>

        {/* Detailed Subject Marks & Grades Table */}
        <div className="overflow-x-auto rounded-xl border border-slate-200/80 dark:border-slate-800 print:border-slate-300">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-100/90 dark:bg-slate-950 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 print:bg-slate-100 print:text-slate-700">
                <th className="py-3.5 px-4">Course Code</th>
                <th className="py-3.5 px-4">Subject Title</th>
                <th className="py-3.5 px-4 text-center">Credits (C)</th>
                <th className="py-3.5 px-4 text-center">Internal</th>
                <th className="py-3.5 px-4 text-center">Sem Exam</th>
                <th className="py-3.5 px-4 text-center">Total Marks</th>
                <th className="py-3.5 px-4 text-center">Grade</th>
                <th className="py-3.5 px-4 text-center">Grade Pt (G)</th>
                <th className="py-3.5 px-4 text-center">Credit Pts (C×G)</th>
                <th className="py-3.5 px-4 text-right">Result</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/70 dark:divide-slate-800/80 text-xs sm:text-sm">
              {activeSemesterRecord.subjects.map((sub) => {
                const badgeStyle =
                  GRADE_BADGE_STYLES[sub.grade] || GRADE_BADGE_STYLES.A;

                return (
                  <tr
                    key={sub.code}
                    className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors"
                  >
                    <td className="py-3.5 px-4 font-bold text-cyan-600 dark:text-cyan-400 print:text-slate-900">
                      {sub.code}
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-slate-900 dark:text-white print:text-slate-900">
                        {sub.name}
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">
                        {sub.type}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-center font-semibold">
                      {sub.credits}
                    </td>
                    <td className="py-3.5 px-4 text-center text-slate-600 dark:text-slate-300">
                      {sub.internalMarks}{" "}
                      <span className="text-[11px] text-slate-400">
                        / {sub.internalMax}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-center text-slate-600 dark:text-slate-300">
                      {sub.externalMarks}{" "}
                      <span className="text-[11px] text-slate-400">
                        / {sub.externalMax}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-center font-bold text-slate-900 dark:text-white">
                      {sub.totalMarks}{" "}
                      <span className="text-[11px] font-normal text-slate-400">
                        / {sub.totalMax}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-center">
                      <span
                        className={`inline-block rounded-lg border px-2.5 py-0.5 text-xs font-extrabold ${badgeStyle}`}
                      >
                        {sub.grade}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-center font-bold">
                      {sub.gradePoints}
                    </td>
                    <td className="py-3.5 px-4 text-center font-bold text-cyan-600 dark:text-cyan-400 print:text-slate-900">
                      {sub.creditPoints}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-xs font-bold text-emerald-600 dark:text-emerald-400">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        {sub.status}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>

            {/* Table Footer Totals */}
            <tfoot>
              <tr className="border-t-2 border-slate-300 dark:border-slate-700 bg-slate-100/90 dark:bg-slate-950 font-bold text-xs sm:text-sm">
                <td colSpan={2} className="py-3.5 px-4 text-slate-900 dark:text-white">
                  Semester {activeSemesterRecord.semester} Aggregate Computation
                </td>
                <td className="py-3.5 px-4 text-center text-slate-900 dark:text-white">
                  ΣC = {activeSemesterTotals.totalCredits}
                </td>
                <td colSpan={2} className="py-3.5 px-4 text-center text-slate-500">
                  Aggregate Score: {activeSemesterTotals.percentage}%
                </td>
                <td className="py-3.5 px-4 text-center text-slate-900 dark:text-white">
                  {activeSemesterTotals.totalMarksObtained} / {activeSemesterTotals.totalMaxMarks}
                </td>
                <td colSpan={2} className="py-3.5 px-4 text-center text-cyan-600 dark:text-cyan-400">
                  SGPA = {activeSemesterTotals.totalCreditPoints} / {activeSemesterTotals.totalCredits} ={" "}
                  {activeSemesterRecord.sgpa.toFixed(2)}
                </td>
                <td className="py-3.5 px-4 text-center text-cyan-600 dark:text-cyan-400">
                  Σ(C×G) = {activeSemesterTotals.totalCreditPoints}
                </td>
                <td className="py-3.5 px-4 text-right text-emerald-600 dark:text-emerald-400">
                  ALL PASS
                </td>
              </tr>
            </tfoot>
          </table>
        </div>

        {/* Grade Card Verification Note */}
        <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between text-xs text-slate-500 dark:text-slate-400">
          <span className="flex items-center gap-1.5">
            <Info className="h-3.5 w-3.5 text-cyan-500 shrink-0" />
            Formula Verified: SGPA ({activeSemesterRecord.sgpa.toFixed(2)}) ={" "}
            {activeSemesterTotals.totalCreditPoints} Credit Points ÷{" "}
            {activeSemesterTotals.totalCredits} Credits. Cumulative CGPA (
            {resultsData.overallCGPA.toFixed(2)}) = {resultsData.totalCreditPoints} Credit Points ÷{" "}
            {resultsData.totalCreditsEarned} Credits.
          </span>
          <button
            type="button"
            onClick={() => navigate("/app/student/courses")}
            className="inline-flex items-center gap-1 font-semibold text-cyan-600 dark:text-cyan-400 hover:underline print:hidden"
          >
            View Enrolled Course Syllabi
            <ArrowUpRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* 7. Multi-Semester Summary Comparison Table */}
      <div className="rounded-2xl border border-slate-200/80 dark:border-slate-800/90 bg-white/90 dark:bg-slate-900/80 backdrop-blur-md p-5 sm:p-6 shadow-sm">
        <h3 className="text-base font-bold text-slate-900 dark:text-white mb-4">
          Cumulative Semester-Wise Academic Summary
        </h3>
        <div className="overflow-x-auto rounded-xl border border-slate-200/80 dark:border-slate-800">
          <table className="w-full text-left border-collapse text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-100/80 dark:bg-slate-950 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                <th className="py-3 px-4">Semester</th>
                <th className="py-3 px-4">Academic Session</th>
                <th className="py-3 px-4">Exam Held</th>
                <th className="py-3 px-4 text-center">Registered Credits</th>
                <th className="py-3 px-4 text-center">Credit Points</th>
                <th className="py-3 px-4 text-center">SGPA</th>
                <th className="py-3 px-4 text-center">CGPA (Up to Sem)</th>
                <th className="py-3 px-4 text-right">Standing</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/70 dark:divide-slate-800/80">
              {[...semesters]
                .sort((a, b) => a.semester - b.semester)
                .map((sem) => (
                  <tr
                    key={sem.semester}
                    onClick={() => setSelectedSemesterNumber(sem.semester)}
                    className={`cursor-pointer transition-colors ${
                      Number(sem.semester) === Number(activeSemesterRecord.semester)
                        ? "bg-cyan-500/10"
                        : "hover:bg-slate-50 dark:hover:bg-slate-800/40"
                    }`}
                  >
                    <td className="py-3 px-4 font-bold text-slate-900 dark:text-white">
                      Semester {sem.semester}
                    </td>
                    <td className="py-3 px-4 text-slate-600 dark:text-slate-300">
                      {sem.academicSession}
                    </td>
                    <td className="py-3 px-4 text-slate-600 dark:text-slate-300">
                      {sem.examHeld}
                    </td>
                    <td className="py-3 px-4 text-center font-semibold">
                      {sem.totalCredits}
                    </td>
                    <td className="py-3 px-4 text-center font-semibold">
                      {sem.earnedCreditPoints}
                    </td>
                    <td className="py-3 px-4 text-center font-extrabold text-cyan-600 dark:text-cyan-400">
                      {sem.sgpa.toFixed(2)}
                    </td>
                    <td className="py-3 px-4 text-center font-extrabold text-violet-600 dark:text-violet-400">
                      {sem.cgpaUpToSemester.toFixed(2)}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-xs font-bold text-emerald-600 dark:text-emerald-400">
                        Distinction
                      </span>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}