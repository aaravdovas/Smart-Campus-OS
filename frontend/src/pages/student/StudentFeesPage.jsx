// frontend/src/pages/student/StudentFeesPage.jsx

import React, { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";
import {
  CreditCard,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Receipt,
  Printer,
  RefreshCw,
  Search,
  Filter,
  Lock,
  Info,
  Building2,
  Calendar,
  FileText,
  X,
  ArrowUpRight,
  ShieldCheck,
  Wallet,
  Landmark,
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";
import studentPortalService from "../../services/studentPortalService";
import StudentPageHeader from "../../components/student/StudentPageHeader";
import StudentStatCard from "../../components/student/StudentStatCard";
import StudentLoadingState from "../../components/student/StudentLoadingState";
import StudentEmptyState from "../../components/student/StudentEmptyState";

const STATUS_BADGE_STYLES = {
  Paid: "border-emerald-500/30 bg-emerald-500/15 text-emerald-600 dark:text-emerald-400",
  Verified:
    "border-emerald-500/30 bg-emerald-500/15 text-emerald-600 dark:text-emerald-400",
  Partial:
    "border-amber-500/30 bg-amber-500/15 text-amber-600 dark:text-amber-300",
  Pending: "border-rose-500/30 bg-rose-500/15 text-rose-600 dark:text-rose-400",
};

const PIE_COLORS = ["#06b6d4", "#3b82f6", "#8b5cf6", "#10b981", "#f59e0b"];

export default function StudentFeesPage() {
  const auth = useAuth?.() || {};
  const user = auth.user || null;
  const navigate = useNavigate();

  const [payload, setPayload] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Interactive Filters & Tabs
  const [semesterStatusFilter, setSemesterStatusFilter] = useState("ALL");
  const [receiptSearch, setReceiptSearch] = useState("");
  const [receiptSemesterFilter, setReceiptSemesterFilter] = useState("ALL");
  const [chartViewMode, setChartViewMode] = useState("heads"); // "heads" | "semesters"

  // Modal state for inspecting an individual payment receipt or invoice
  const [selectedReceipt, setSelectedReceipt] = useState(null);
  const [selectedInvoice, setSelectedInvoice] = useState(null);

  const loadFees = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await studentPortalService.getFees(user);
      setPayload(response);
    } catch (err) {
      setError(err.message || "Failed to load student fee records.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadFees();
  }, [user]);

  const feesData = payload?.feesData || null;
  const profile = payload?.profile || {};
  const activeSemester =
    profile.semester ||
    user?.semester ||
    feesData?.semesterRecords?.[0]?.semester ||
    "Current";

  const currencySymbol = feesData?.currencySymbol || "₹";
  const formatCurrency = (amount) =>
    `${currencySymbol}${Number(amount || 0).toLocaleString("en-IN")}`;

  const semesterRecords = feesData?.semesterRecords || [];
  const currentSemesterBreakdown = feesData?.currentSemesterBreakdown || [];
  const paymentHistory = feesData?.paymentHistory || [];

  // Filtered Semester Fee Records
  const filteredSemesterRecords = useMemo(() => {
    return semesterRecords.filter((rec) => {
      if (semesterStatusFilter === "ALL") return true;
      return rec.status.toLowerCase() === semesterStatusFilter.toLowerCase();
    });
  }, [semesterRecords, semesterStatusFilter]);

  // Filtered Payment Receipts
  const filteredReceipts = useMemo(() => {
    return paymentHistory.filter((rcp) => {
      const matchesSemester =
        receiptSemesterFilter === "ALL" ||
        String(rcp.semester) === String(receiptSemesterFilter);

      const q = receiptSearch.trim().toLowerCase();
      const matchesQuery =
        !q ||
        rcp.receiptNo.toLowerCase().includes(q) ||
        rcp.description.toLowerCase().includes(q) ||
        rcp.paymentMode.toLowerCase().includes(q) ||
        rcp.referenceId.toLowerCase().includes(q);

      return matchesSemester && matchesQuery;
    });
  }, [paymentHistory, receiptSemesterFilter, receiptSearch]);

  // Chart Data: Semester-wise Billed vs Paid
  const semesterChartData = useMemo(() => {
    return [...semesterRecords]
      .sort((a, b) => a.semester - b.semester)
      .map((rec) => ({
        name: `Sem ${rec.semester}`,
        Paid: rec.paidAmount,
        Pending: rec.pendingAmount,
        Total: rec.totalAmount,
      }));
  }, [semesterRecords]);

  if (loading) {
    return (
      <div className="p-4 sm:p-6 lg:p-8">
        <StudentLoadingState
          label="Loading Student Fee Ledger, Invoices & Verified Receipts..."
          cardsCount={4}
        />
      </div>
    );
  }

  if (error || !feesData) {
    return (
      <div className="p-4 sm:p-6 lg:p-8">
        <StudentEmptyState
          variant="error"
          title="Unable to Load Student Fee Records"
          description={
            error || "Fee ledger information could not be retrieved."
          }
          actionLabel="Retry Loading"
          onAction={loadFees}
        />
      </div>
    );
  }

  const { summary } = feesData;
  const paidPercentage =
    summary.totalBilled > 0
      ? Math.round((summary.totalPaid / summary.totalBilled) * 100)
      : 0;

  return (
    <div className="space-y-6 p-4 sm:p-6 lg:p-8 text-slate-900 dark:text-slate-100">
      {/* 1. Module Header */}
      <StudentPageHeader
        title="My Fees & Financial Statement"
        subtitle="Inspect your cumulative fee ledger, current semester fee head breakdown, verified payment history, and printable institutional statements."
        moduleLabel="Module 5 • Student Finance & Accounts"
        icon={CreditCard}
        isDemo={payload.isDemo}
        badgeText={`Ledger Status: ${summary.overallStatus}`}
        actions={
          <>
            <button
              type="button"
              onClick={loadFees}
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
              Print Fee Statement
            </button>
          </>
        }
      />

      {/* 2. Read-Only Financial Notice Banner */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between rounded-2xl border border-cyan-500/30 bg-cyan-500/10 px-4 py-3.5 text-xs text-slate-700 dark:text-slate-200 print:hidden">
        <div className="flex items-start sm:items-center gap-2.5">
          <Info className="h-4 w-4 shrink-0 text-cyan-600 dark:text-cyan-400 mt-0.5 sm:mt-0" />
          <span>
            <strong>Read-Only Financial Portal:</strong> Online payment gateways
            are intentionally disabled in this demonstration portal. Fee
            remittances are recorded by the University Finance Office and
            reflected here after verification.
          </span>
        </div>
        <span className="inline-flex items-center gap-1.5 self-start sm:self-auto shrink-0 rounded-full border border-slate-300 dark:border-slate-700 bg-white/80 dark:bg-slate-900 px-3 py-1 text-[11px] font-semibold text-slate-600 dark:text-slate-300">
          <Lock className="h-3 w-3 text-cyan-500" />
          Read-Only Ledger
        </span>
      </div>

      {/* 3. Four Financial KPI Stat Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StudentStatCard
          title="Total Cumulative Fees"
          value={formatCurrency(summary.totalBilled)}
          badgeText={`${semesterRecords.length} Semesters`}
          subtitle="Semesters 1 to 3 Institutional Billed"
          icon={Landmark}
          accent="blue"
          progress={100}
        />

        <StudentStatCard
          title="Total Paid Amount"
          value={formatCurrency(summary.totalPaid)}
          badgeText={`${paidPercentage}% Cleared`}
          subtitle={`${paymentHistory.length} Verified Receipts`}
          icon={CheckCircle2}
          accent="emerald"
          progress={paidPercentage}
        />

        <StudentStatCard
          title="Outstanding Balance"
          value={formatCurrency(summary.totalOutstanding)}
          badgeText={summary.overallStatus}
          subtitle={
            summary.totalOutstanding > 0
              ? `Due by ${summary.dueDate}`
              : "All Dues Settled"
          }
          icon={Wallet}
          accent={summary.totalOutstanding > 0 ? "amber" : "emerald"}
          progress={
            summary.totalBilled > 0
              ? Math.round(
                  (summary.totalOutstanding / summary.totalBilled) * 100
                )
              : 0
          }
        />

        <StudentStatCard
          title={`Sem ${activeSemester} Paid Ratio`}
          value={formatCurrency(summary.currentSemesterPaid)}
          badgeText={`of ${formatCurrency(summary.currentSemesterTotal)}`}
          subtitle={`Pending: ${formatCurrency(summary.currentSemesterPending)}`}
          icon={Receipt}
          accent="cyan"
          progress={
            summary.currentSemesterTotal > 0
              ? Math.round(
                  (summary.currentSemesterPaid / summary.currentSemesterTotal) *
                    100
                )
              : 0
          }
        />
      </div>

      {/* 4. Pending Payment Advisory Banner (Shown when outstanding > 0) */}
      {summary.totalOutstanding > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-2xl border border-amber-500/40 bg-amber-500/10 p-4 sm:p-5 print:border-amber-600"
        >
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-500/20 text-amber-500">
                <AlertTriangle className="h-5 w-5" />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-sm font-bold text-amber-900 dark:text-amber-200">
                    Pending Installment Notice — Semester {activeSemester}
                  </h3>
                  <span className="rounded-full bg-amber-500/20 px-2.5 py-0.5 text-[11px] font-bold text-amber-700 dark:text-amber-300">
                    Due Date: {summary.dueDate}
                  </span>
                </div>
                <p className="mt-1 text-xs text-amber-800 dark:text-amber-300/90">
                  An outstanding balance of{" "}
                  <strong>{formatCurrency(summary.totalOutstanding)}</strong>{" "}
                  (Tuition Installment 2, University Examination Fee, and
                  Student Activity Fee) is scheduled for settlement on or before{" "}
                  <strong>{summary.dueDate}</strong> at the University Accounts
                  Section.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => navigate("/app/student/notices")}
              className="self-start lg:self-center shrink-0 inline-flex items-center gap-1.5 rounded-xl border border-amber-500/40 bg-amber-500/20 px-3.5 py-2 text-xs font-bold text-amber-900 dark:text-amber-200 hover:bg-amber-500/30 transition-all print:hidden"
            >
              Read Finance Circular
              <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </motion.div>
      )}

      {/* 5. Interactive Recharts Fee Visualizations */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12 print:hidden">
        {/* Left Chart: Fee Head Breakdown vs Semester Comparison (7 Cols) */}
        <div className="xl:col-span-7 rounded-2xl border border-slate-200/80 dark:border-slate-800/90 bg-white/90 dark:bg-slate-900/80 backdrop-blur-md p-5 sm:p-6 shadow-sm">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between mb-5">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <CreditCard className="h-5 w-5 text-cyan-500" />
                {chartViewMode === "heads"
                  ? `Semester ${activeSemester} Fee Head Breakdown`
                  : "Semester-Wise Billed vs Paid Comparison"}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {chartViewMode === "heads"
                  ? "Comparison of paid and pending amounts across individual fee heads"
                  : "Cumulative settlement record across Semesters 1, 2, and 3"}
              </p>
            </div>

            <div className="inline-flex rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-950 p-1">
              <button
                type="button"
                onClick={() => setChartViewMode("heads")}
                className={`rounded-lg px-3 py-1 text-xs font-semibold transition-all ${
                  chartViewMode === "heads"
                    ? "bg-cyan-500 text-white shadow-sm"
                    : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                }`}
              >
                Sem {activeSemester} Heads
              </button>
              <button
                type="button"
                onClick={() => setChartViewMode("semesters")}
                className={`rounded-lg px-3 py-1 text-xs font-semibold transition-all ${
                  chartViewMode === "semesters"
                    ? "bg-cyan-500 text-white shadow-sm"
                    : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                }`}
              >
                All Semesters
              </button>
            </div>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              {chartViewMode === "heads" ? (
                <BarChart
                  data={currentSemesterBreakdown}
                  margin={{ top: 10, right: 16, left: 4, bottom: 0 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="#334155"
                    opacity={0.25}
                  />
                  <XAxis
                    dataKey="head"
                    stroke="#94a3b8"
                    fontSize={11}
                    tickFormatter={(v) =>
                      v.length > 14 ? `${v.slice(0, 12)}…` : v
                    }
                  />
                  <YAxis
                    stroke="#94a3b8"
                    fontSize={11}
                    tickFormatter={(v) => `₹${v / 1000}k`}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#0f172a",
                      borderColor: "#1e293b",
                      borderRadius: "12px",
                      color: "#f8fafc",
                      fontSize: "12px",
                    }}
                    formatter={(value, name) => [formatCurrency(value), name]}
                  />
                  <Legend wrapperStyle={{ fontSize: "12px" }} />
                  <Bar
                    dataKey="paid"
                    name="Paid Amount"
                    stackId="fee"
                    fill="#10b981"
                    maxBarSize={48}
                  />
                  <Bar
                    dataKey="pending"
                    name="Pending Balance"
                    stackId="fee"
                    fill="#f59e0b"
                    radius={[8, 8, 0, 0]}
                    maxBarSize={48}
                  />
                </BarChart>
              ) : (
                <BarChart
                  data={semesterChartData}
                  margin={{ top: 10, right: 16, left: 4, bottom: 0 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="#334155"
                    opacity={0.25}
                  />
                  <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} />
                  <YAxis
                    stroke="#94a3b8"
                    fontSize={11}
                    tickFormatter={(v) => `₹${v / 1000}k`}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#0f172a",
                      borderColor: "#1e293b",
                      borderRadius: "12px",
                      color: "#f8fafc",
                      fontSize: "12px",
                    }}
                    formatter={(value, name) => [formatCurrency(value), name]}
                  />
                  <Legend wrapperStyle={{ fontSize: "12px" }} />
                  <Bar
                    dataKey="Paid"
                    name="Paid Amount"
                    stackId="sem"
                    fill="#06b6d4"
                    maxBarSize={54}
                  />
                  <Bar
                    dataKey="Pending"
                    name="Pending Amount"
                    stackId="sem"
                    fill="#f59e0b"
                    radius={[8, 8, 0, 0]}
                    maxBarSize={54}
                  />
                </BarChart>
              )}
            </ResponsiveContainer>
          </div>
        </div>

        {/* Right Chart: Fee Composition Donut Chart (5 Cols) */}
        <div className="xl:col-span-5 rounded-2xl border border-slate-200/80 dark:border-slate-800/90 bg-white/90 dark:bg-slate-900/80 backdrop-blur-md p-5 sm:p-6 shadow-sm">
          <div className="mb-4">
            <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Wallet className="h-5 w-5 text-violet-500" />
              Semester {activeSemester} Fee Structure Distribution
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Proportional allocation totaling{" "}
              {formatCurrency(summary.currentSemesterTotal)}
            </p>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={currentSemesterBreakdown}
                  dataKey="total"
                  nameKey="head"
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={85}
                  paddingAngle={3}
                >
                  {currentSemesterBreakdown.map((entry, index) => (
                    <Cell
                      key={`cell-${entry.head}`}
                      fill={PIE_COLORS[index % PIE_COLORS.length]}
                    />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#0f172a",
                    borderColor: "#1e293b",
                    borderRadius: "12px",
                    color: "#f8fafc",
                    fontSize: "12px",
                  }}
                  formatter={(value) => formatCurrency(value)}
                />
                <Legend
                  wrapperStyle={{ fontSize: "11px" }}
                  formatter={(value) =>
                    value.length > 22 ? `${value.slice(0, 22)}…` : value
                  }
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* 6. Printable Official Student Fee Statement & Current Semester Breakdown */}
      <div className="rounded-2xl border border-slate-200/80 dark:border-slate-800/90 bg-white dark:bg-slate-900/90 p-5 sm:p-6 shadow-sm print:border-slate-400 print:bg-white print:text-slate-900 print:shadow-none">
        <div className="flex flex-col gap-3 border-b border-slate-200 dark:border-slate-800 pb-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-cyan-600 dark:text-cyan-400">
              Smart Campus University • Finance & Accounts Section
            </span>
            <h3 className="mt-1 text-lg font-bold text-slate-900 dark:text-white">
              Semester {activeSemester} Itemized Fee Head Schedule
            </h3>
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400 sm:text-right">
            <div>
              Student: <strong className="text-slate-900 dark:text-white">{profile.name}</strong> ({profile.studentId})
            </div>
            <div>
              Program: <strong className="text-slate-900 dark:text-white">{profile.degree}</strong> • Session {profile.academicSession}
            </div>
          </div>
        </div>

        <div className="mt-4 overflow-x-auto rounded-xl border border-slate-200/80 dark:border-slate-800">
          <table className="w-full text-left border-collapse text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-100/90 dark:bg-slate-950 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                <th className="py-3 px-4">Fee Head Description</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4 text-right">Billed Amount</th>
                <th className="py-3 px-4 text-right">Paid Amount</th>
                <th className="py-3 px-4 text-right">Pending Balance</th>
                <th className="py-3 px-4 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/70 dark:divide-slate-800/80">
              {currentSemesterBreakdown.map((item) => {
                const badgeClass =
                  STATUS_BADGE_STYLES[item.status] ||
                  STATUS_BADGE_STYLES.Pending;
                return (
                  <tr
                    key={item.head}
                    className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors"
                  >
                    <td className="py-3 px-4 font-bold text-slate-900 dark:text-white">
                      {item.head}
                    </td>
                    <td className="py-3 px-4 text-slate-500 dark:text-slate-400">
                      {item.category}
                    </td>
                    <td className="py-3 px-4 text-right font-semibold">
                      {formatCurrency(item.total)}
                    </td>
                    <td className="py-3 px-4 text-right font-semibold text-emerald-600 dark:text-emerald-400">
                      {formatCurrency(item.paid)}
                    </td>
                    <td className="py-3 px-4 text-right font-semibold text-amber-600 dark:text-amber-400">
                      {formatCurrency(item.pending)}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <span
                        className={`inline-block rounded-full border px-2.5 py-0.5 text-xs font-bold ${badgeClass}`}
                      >
                        {item.status}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
            <tfoot>
              <tr className="border-t-2 border-slate-300 dark:border-slate-700 bg-slate-100/90 dark:bg-slate-950 font-bold">
                <td colSpan={2} className="py-3.5 px-4 text-slate-900 dark:text-white">
                  Semester {activeSemester} Total Summary
                </td>
                <td className="py-3.5 px-4 text-right text-slate-900 dark:text-white">
                  {formatCurrency(summary.currentSemesterTotal)}
                </td>
                <td className="py-3.5 px-4 text-right text-emerald-600 dark:text-emerald-400">
                  {formatCurrency(summary.currentSemesterPaid)}
                </td>
                <td className="py-3.5 px-4 text-right text-amber-600 dark:text-amber-400">
                  {formatCurrency(summary.currentSemesterPending)}
                </td>
                <td className="py-3.5 px-4 text-right text-amber-600 dark:text-amber-400">
                  {summary.overallStatus.toUpperCase()}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>

      {/* 7. Semester-Wise Fee Records Table */}
      <div className="rounded-2xl border border-slate-200/80 dark:border-slate-800/90 bg-white/90 dark:bg-slate-900/80 backdrop-blur-md p-5 sm:p-6 shadow-sm">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between mb-4">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <FileText className="h-5 w-5 text-cyan-500" />
              Semester-Wise Fee Invoices & Settlement Status
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Complete billing history across all enrolled semesters
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 print:hidden">
            {["ALL", "Paid", "Partial", "Pending"].map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => setSemesterStatusFilter(status)}
                className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition-all ${
                  semesterStatusFilter === status
                    ? "bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-sm"
                    : "border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-600 dark:text-slate-300 hover:border-cyan-500/40"
                }`}
              >
                {status === "ALL" ? "All Semesters" : status}
              </button>
            ))}
          </div>
        </div>

        {filteredSemesterRecords.length === 0 ? (
          <StudentEmptyState
            title="No Matching Semester Fee Invoices"
            description="No semester fee records match the selected payment status filter."
            actionLabel="Show All Semesters"
            onAction={() => setSemesterStatusFilter("ALL")}
          />
        ) : (
          <div className="overflow-x-auto rounded-xl border border-slate-200/80 dark:border-slate-800">
            <table className="w-full text-left border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-100/80 dark:bg-slate-950 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  <th className="py-3.5 px-4">Invoice No.</th>
                  <th className="py-3.5 px-4">Semester & Session</th>
                  <th className="py-3.5 px-4">Due Date</th>
                  <th className="py-3.5 px-4 text-right">Billed</th>
                  <th className="py-3.5 px-4 text-right">Paid</th>
                  <th className="py-3.5 px-4 text-right">Balance</th>
                  <th className="py-3.5 px-4 text-center">Status</th>
                  <th className="py-3.5 px-4 text-right print:hidden">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/70 dark:divide-slate-800/80">
                {filteredSemesterRecords.map((rec) => {
                  const badgeClass =
                    STATUS_BADGE_STYLES[rec.status] ||
                    STATUS_BADGE_STYLES.Pending;

                  return (
                    <tr
                      key={rec.id}
                      className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors"
                    >
                      <td className="py-3.5 px-4 font-mono text-xs font-bold text-cyan-600 dark:text-cyan-400">
                        {rec.invoiceNumber}
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="font-bold text-slate-900 dark:text-white">
                          {rec.semesterLabel}
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400">
                          {rec.remarks}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-slate-600 dark:text-slate-300">
                        {rec.dueDate}
                      </td>
                      <td className="py-3.5 px-4 text-right font-semibold">
                        {formatCurrency(rec.totalAmount)}
                      </td>
                      <td className="py-3.5 px-4 text-right font-semibold text-emerald-600 dark:text-emerald-400">
                        {formatCurrency(rec.paidAmount)}
                      </td>
                      <td className="py-3.5 px-4 text-right font-semibold text-amber-600 dark:text-amber-400">
                        {formatCurrency(rec.pendingAmount)}
                      </td>
                      <td className="py-3.5 px-4 text-center">
                        <span
                          className={`inline-block rounded-full border px-3 py-0.5 text-xs font-bold ${badgeClass}`}
                        >
                          {rec.status}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right print:hidden">
                        <button
                          type="button"
                          onClick={() => setSelectedInvoice(rec)}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 px-2.5 py-1 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-cyan-500/50"
                        >
                          Details
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* 8. Payment History & Verified Receipts Ledger */}
      <div className="rounded-2xl border border-slate-200/80 dark:border-slate-800/90 bg-white/90 dark:bg-slate-900/80 backdrop-blur-md p-5 sm:p-6 shadow-sm">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between mb-4">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Receipt className="h-5 w-5 text-emerald-500" />
              Verified Payment History & Receipts
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Click any receipt row to open a printable receipt voucher
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 print:hidden">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={receiptSearch}
                onChange={(e) => setReceiptSearch(e.target.value)}
                placeholder="Search receipt no, UTR, mode..."
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 pl-8 pr-3 py-1.5 text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:border-cyan-500 focus:outline-none"
              />
            </div>

            <select
              value={receiptSemesterFilter}
              onChange={(e) => setReceiptSemesterFilter(e.target.value)}
              aria-label="Filter Receipts by Semester"
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 px-3 py-1.5 text-xs font-semibold text-slate-800 dark:text-slate-200 focus:border-cyan-500 focus:outline-none"
            >
              <option value="ALL">All Semesters</option>
              {semesterRecords.map((s) => (
                <option key={s.semester} value={s.semester}>
                  Semester {s.semester}
                </option>
              ))}
            </select>
          </div>
        </div>

        {filteredReceipts.length === 0 ? (
          <StudentEmptyState
            title="No Matching Payment Receipts"
            description="No payment receipts matched your search or semester filter."
            actionLabel="Reset Receipt Filters"
            onAction={() => {
              setReceiptSearch("");
              setReceiptSemesterFilter("ALL");
            }}
          />
        ) : (
          <div className="overflow-x-auto rounded-xl border border-slate-200/80 dark:border-slate-800">
            <table className="w-full text-left border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-100/80 dark:bg-slate-950 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  <th className="py-3.5 px-4">Receipt No.</th>
                  <th className="py-3.5 px-4">Date</th>
                  <th className="py-3.5 px-4">Semester</th>
                  <th className="py-3.5 px-4">Particulars</th>
                  <th className="py-3.5 px-4">Payment Mode & Ref</th>
                  <th className="py-3.5 px-4 text-right">Amount Paid</th>
                  <th className="py-3.5 px-4 text-center">Verification</th>
                  <th className="py-3.5 px-4 text-right print:hidden">Receipt</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/70 dark:divide-slate-800/80">
                {filteredReceipts.map((rcp) => (
                  <tr
                    key={rcp.receiptNo}
                    onClick={() => setSelectedReceipt(rcp)}
                    className="cursor-pointer hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors"
                  >
                    <td className="py-3.5 px-4 font-mono text-xs font-bold text-cyan-600 dark:text-cyan-400">
                      {rcp.receiptNo}
                    </td>
                    <td className="py-3.5 px-4 text-slate-600 dark:text-slate-300">
                      {rcp.date}
                    </td>
                    <td className="py-3.5 px-4 font-semibold">
                      Sem {rcp.semester}
                    </td>
                    <td className="py-3.5 px-4 font-medium text-slate-900 dark:text-white">
                      {rcp.description}
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="text-slate-800 dark:text-slate-200 font-medium">
                        {rcp.paymentMode}
                      </div>
                      <div className="font-mono text-[11px] text-slate-400">
                        Ref: {rcp.referenceId}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-right font-extrabold text-emerald-600 dark:text-emerald-400">
                      {formatCurrency(rcp.amount)}
                    </td>
                    <td className="py-3.5 px-4 text-center">
                      <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/15 px-2.5 py-0.5 text-xs font-bold text-emerald-600 dark:text-emerald-400">
                        <ShieldCheck className="h-3.5 w-3.5" />
                        {rcp.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right print:hidden">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedReceipt(rcp);
                        }}
                        className="inline-flex items-center gap-1 rounded-lg bg-cyan-500/15 border border-cyan-500/30 px-2.5 py-1 text-xs font-bold text-cyan-600 dark:text-cyan-300 hover:bg-cyan-500 hover:text-white transition-all"
                      >
                        View Slip
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal 1: Printable Payment Receipt Slip */}
      <AnimatePresence>
        {selectedReceipt && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              className="w-full max-w-lg rounded-2xl border border-slate-700 bg-slate-900 p-6 text-white shadow-2xl"
            >
              <div className="flex items-start justify-between gap-3 border-b border-slate-800 pb-4">
                <div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 px-3 py-0.5 text-xs font-bold text-emerald-300">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    Verified Payment Receipt {payload.isDemo ? "(Demo Data)" : ""}
                  </span>
                  <h3 className="mt-2 text-lg font-bold text-white">
                    Receipt #{selectedReceipt.receiptNo}
                  </h3>
                  <p className="text-xs text-slate-400">
                    Smart Campus University • Finance & Accounts Division
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedReceipt(null)}
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="my-5 space-y-3 rounded-xl border border-slate-800 bg-slate-950/80 p-4 text-xs">
                <div className="flex justify-between py-1 border-b border-slate-800/80">
                  <span className="text-slate-400">Student Name & ID</span>
                  <strong className="text-white">
                    {profile.name} ({profile.studentId})
                  </strong>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-800/80">
                  <span className="text-slate-400">Program & Department</span>
                  <strong className="text-white">
                    {profile.degree} • {profile.department}
                  </strong>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-800/80">
                  <span className="text-slate-400">Payment Date</span>
                  <strong className="text-white">{selectedReceipt.date}</strong>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-800/80">
                  <span className="text-slate-400">Semester Applied</span>
                  <strong className="text-white">
                    Semester {selectedReceipt.semester}
                  </strong>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-800/80">
                  <span className="text-slate-400">Particulars</span>
                  <strong className="text-white text-right max-w-xs">
                    {selectedReceipt.description}
                  </strong>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-800/80">
                  <span className="text-slate-400">Payment Mode</span>
                  <strong className="text-white">
                    {selectedReceipt.paymentMode}
                  </strong>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-800/80">
                  <span className="text-slate-400">Bank / UTR Reference</span>
                  <strong className="font-mono text-cyan-300">
                    {selectedReceipt.referenceId}
                  </strong>
                </div>
                <div className="flex justify-between pt-2 text-sm">
                  <span className="font-bold text-slate-300">Total Amount Received</span>
                  <strong className="text-lg font-extrabold text-emerald-400">
                    {formatCurrency(selectedReceipt.amount)}
                  </strong>
                </div>
              </div>

              <div className="flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 px-4 py-2 text-xs font-bold text-white hover:from-cyan-400 hover:to-blue-500"
                >
                  <Printer className="h-3.5 w-3.5" />
                  Print Receipt
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedReceipt(null)}
                  className="rounded-xl border border-slate-700 bg-slate-800 px-4 py-2 text-xs font-semibold text-slate-300 hover:bg-slate-700"
                >
                  Close
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Modal 2: Semester Invoice Inspector */}
      <AnimatePresence>
        {selectedInvoice && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              className="w-full max-w-lg rounded-2xl border border-slate-700 bg-slate-900 p-6 text-white shadow-2xl"
            >
              <div className="flex items-start justify-between gap-3 border-b border-slate-800 pb-4">
                <div>
                  <span className="rounded-full bg-cyan-500/15 px-3 py-0.5 text-xs font-bold text-cyan-300">
                    Semester Invoice Summary
                  </span>
                  <h3 className="mt-2 text-lg font-bold text-white">
                    {selectedInvoice.invoiceNumber}
                  </h3>
                  <p className="text-xs text-slate-400">
                    {selectedInvoice.semesterLabel} • Billed on{" "}
                    {selectedInvoice.billedDate}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedInvoice(null)}
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="my-5 space-y-3 rounded-xl border border-slate-800 bg-slate-950/80 p-4 text-xs">
                <div className="flex justify-between py-1 border-b border-slate-800">
                  <span className="text-slate-400">Academic Year</span>
                  <strong className="text-white">
                    {selectedInvoice.academicYear}
                  </strong>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-800">
                  <span className="text-slate-400">Due Date</span>
                  <strong className="text-white">{selectedInvoice.dueDate}</strong>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-800">
                  <span className="text-slate-400">Total Billed</span>
                  <strong className="text-white">
                    {formatCurrency(selectedInvoice.totalAmount)}
                  </strong>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-800">
                  <span className="text-slate-400">Total Paid</span>
                  <strong className="text-emerald-400">
                    {formatCurrency(selectedInvoice.paidAmount)}
                  </strong>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-800">
                  <span className="text-slate-400">Outstanding Balance</span>
                  <strong className="text-amber-400">
                    {formatCurrency(selectedInvoice.pendingAmount)}
                  </strong>
                </div>
                <div className="pt-2">
                  <span className="text-slate-400 block mb-1">Remarks</span>
                  <p className="rounded-lg bg-slate-900 p-2.5 text-slate-200">
                    {selectedInvoice.remarks}
                  </p>
                </div>
              </div>

              <div className="flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setSelectedInvoice(null)}
                  className="rounded-xl bg-cyan-500 px-4 py-2 text-xs font-bold text-white hover:bg-cyan-400"
                >
                  Close
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}