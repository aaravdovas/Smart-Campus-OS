// frontend/src/pages/student/StudentNoticesPage.jsx

import React, { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Bell,
  Search,
  Filter,
  Pin,
  Calendar,
  Building2,
  FileText,
  AlertTriangle,
  Info,
  CheckCircle2,
  Printer,
  RefreshCw,
  X,
  ArrowUpRight,
  RotateCcw,
  Lock,
  Sparkles,
  Megaphone,
  BookmarkCheck,
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";
import studentPortalService from "../../services/studentPortalService";
import StudentPageHeader from "../../components/student/StudentPageHeader";
import StudentStatCard from "../../components/student/StudentStatCard";
import StudentLoadingState from "../../components/student/StudentLoadingState";
import StudentEmptyState from "../../components/student/StudentEmptyState";

const PRIORITY_STYLES = {
  High: {
    badge:
      "border-rose-500/40 bg-rose-500/15 text-rose-600 dark:text-rose-400",
    dot: "bg-rose-500",
    border: "border-rose-500/30 hover:border-rose-500/60",
  },
  Medium: {
    badge:
      "border-amber-500/40 bg-amber-500/15 text-amber-600 dark:text-amber-300",
    dot: "bg-amber-500",
    border: "border-amber-500/30 hover:border-amber-500/60",
  },
  Normal: {
    badge:
      "border-cyan-500/40 bg-cyan-500/15 text-cyan-600 dark:text-cyan-300",
    dot: "bg-cyan-500",
    border: "border-slate-200/80 dark:border-slate-800 hover:border-cyan-500/50",
  },
};

const CATEGORY_BADGE_STYLES = {
  Examination:
    "bg-violet-500/15 text-violet-600 dark:text-violet-300 border-violet-500/30",
  Departmental:
    "bg-cyan-500/15 text-cyan-600 dark:text-cyan-300 border-cyan-500/30",
  Academic:
    "bg-emerald-500/15 text-emerald-600 dark:text-emerald-300 border-emerald-500/30",
  Administrative:
    "bg-amber-500/15 text-amber-600 dark:text-amber-300 border-amber-500/30",
  "Important Announcement":
    "bg-blue-500/15 text-blue-600 dark:text-blue-300 border-blue-500/30",
};

export default function StudentNoticesPage() {
  const auth = useAuth?.() || {};
  const user = auth.user || null;
  const navigate = useNavigate();

  const [payload, setPayload] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Filter & Search States
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("ALL");
  const [selectedPriority, setSelectedPriority] = useState("ALL");
  const [pinnedOnly, setPinnedOnly] = useState(false);
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");

  // Modal & Read Tracking State (session-level)
  const [selectedNotice, setSelectedNotice] = useState(null);
  const [acknowledgedIds, setAcknowledgedIds] = useState([]);

  const loadNotices = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await studentPortalService.getNotices(user);
      setPayload(response);
    } catch (err) {
      setError(err.message || "Failed to load college notices.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadNotices();
  }, [user]);

  const notices = payload?.notices || [];
  const profile = payload?.profile || {};

  // Dynamically derive categories while keeping canonical categories visible
  const categories = useMemo(() => {
    const defaultCategories = [
      "Examination",
      "Departmental",
      "Academic",
      "Administrative",
      "Important Announcement",
    ];
    const fromData = notices.map((n) => n.category).filter(Boolean);
    const merged = Array.from(new Set([...defaultCategories, ...fromData]));
    return ["ALL", ...merged];
  }, [notices]);

  // Summary KPI metrics
  const noticeStats = useMemo(() => {
    const total = notices.length;
    const highPriority = notices.filter((n) => n.priority === "High").length;
    const pinnedCount = notices.filter((n) => n.isPinned).length;
    const examAndDept = notices.filter(
      (n) => n.category === "Examination" || n.category === "Departmental"
    ).length;
    return { total, highPriority, pinnedCount, examAndDept };
  }, [notices]);

  // Filtered Notices List
  const filteredNotices = useMemo(() => {
    return notices.filter((notice) => {
      const matchesCategory =
        selectedCategory === "ALL" || notice.category === selectedCategory;

      const matchesPriority =
        selectedPriority === "ALL" || notice.priority === selectedPriority;

      const matchesPinned = !pinnedOnly || Boolean(notice.isPinned);

      const matchesDateFrom = !dateFrom || notice.date >= dateFrom;
      const matchesDateTo = !dateTo || notice.date <= dateTo;

      const q = searchQuery.trim().toLowerCase();
      const matchesQuery =
        !q ||
        notice.title.toLowerCase().includes(q) ||
        notice.summary.toLowerCase().includes(q) ||
        notice.content.toLowerCase().includes(q) ||
        (notice.referenceNo && notice.referenceNo.toLowerCase().includes(q)) ||
        (notice.issuedBy && notice.issuedBy.toLowerCase().includes(q)) ||
        (notice.department && notice.department.toLowerCase().includes(q));

      return (
        matchesCategory &&
        matchesPriority &&
        matchesPinned &&
        matchesDateFrom &&
        matchesDateTo &&
        matchesQuery
      );
    });
  }, [
    notices,
    selectedCategory,
    selectedPriority,
    pinnedOnly,
    dateFrom,
    dateTo,
    searchQuery,
  ]);

  // Separate Pinned Notices when viewing default unfiltered feed
  const pinnedNotices = useMemo(() => {
    return filteredNotices.filter((n) => n.isPinned);
  }, [filteredNotices]);

  const handleResetFilters = () => {
    setSearchQuery("");
    setSelectedCategory("ALL");
    setSelectedPriority("ALL");
    setPinnedOnly(false);
    setDateFrom("");
    setDateTo("");
  };

  const handleOpenNotice = (notice) => {
    setSelectedNotice(notice);
    setAcknowledgedIds((prev) =>
      prev.includes(notice.id) ? prev : [...prev, notice.id]
    );
  };

  // Resolve a helpful contextual module link for a notice
  const getRelatedModuleRoute = (notice) => {
    if (!notice) return null;
    if (notice.category === "Examination") {
      return { label: "View Exam Schedule on Dashboard", path: "/app/student/dashboard" };
    }
    if (
      notice.title.toLowerCase().includes("fee") ||
      notice.content.toLowerCase().includes("fee")
    ) {
      return { label: "Open My Fees Ledger", path: "/app/student/fees" };
    }
    if (
      notice.title.toLowerCase().includes("attendance") ||
      notice.content.toLowerCase().includes("attendance")
    ) {
      return { label: "Inspect My Attendance", path: "/app/student/attendance" };
    }
    if (
      notice.title.toLowerCase().includes("library") ||
      notice.content.toLowerCase().includes("library")
    ) {
      return { label: "Open Library Portal", path: "/app/student/library" };
    }
    if (notice.category === "Departmental") {
      return { label: "Open My Courses", path: "/app/student/courses" };
    }
    return null;
  };

  if (loading) {
    return (
      <div className="p-4 sm:p-6 lg:p-8">
        <StudentLoadingState
          label="Loading Official University Circulars & Departmental Notices..."
          cardsCount={4}
        />
      </div>
    );
  }

  if (error || !payload) {
    return (
      <div className="p-4 sm:p-6 lg:p-8">
        <StudentEmptyState
          variant="error"
          title="Unable to Load College Notices"
          description={
            error || "Official notices could not be retrieved from the server."
          }
          actionLabel="Retry Loading"
          onAction={loadNotices}
        />
      </div>
    );
  }

  return (
    <div className="space-y-6 p-4 sm:p-6 lg:p-8 text-slate-900 dark:text-slate-100">
      {/* 1. Module Header */}
      <StudentPageHeader
        title="College Notices & Official Circulars"
        subtitle="Stay updated with official examination schedules, departmental announcements, academic circulars, and administrative advisories."
        moduleLabel="Module 7 • Campus Notice Board"
        icon={Bell}
        isDemo={payload.isDemo}
        badgeText={`${profile.department || "CSE"} • Read-Only`}
        actions={
          <>
            <button
              type="button"
              onClick={loadNotices}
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
              Print Notice Board
            </button>
          </>
        }
      />

      {/* 2. Student Read-Only Access Notice */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between rounded-2xl border border-cyan-500/30 bg-cyan-500/10 px-4 py-3.5 text-xs text-slate-700 dark:text-slate-200 print:hidden">
        <div className="flex items-start sm:items-center gap-2.5">
          <Info className="h-4 w-4 shrink-0 text-cyan-600 dark:text-cyan-400 mt-0.5 sm:mt-0" />
          <span>
            <strong>Verified Institutional Broadcasts:</strong> Circulars are
            published by the Registrar, Controller of Examinations, and Heads of
            Departments. Student accounts have read-only access to official
            announcements.
          </span>
        </div>
        <span className="inline-flex items-center gap-1.5 self-start sm:self-auto shrink-0 rounded-full border border-slate-300 dark:border-slate-700 bg-white/80 dark:bg-slate-900 px-3 py-1 text-[11px] font-semibold text-slate-600 dark:text-slate-300">
          <Lock className="h-3 w-3 text-cyan-500" />
          Student Read-Only Feed
        </span>
      </div>

      {/* 3. Four KPI Stat Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4 print:hidden">
        <StudentStatCard
          title="Total Active Circulars"
          value={noticeStats.total}
          badgeText="Session 2026–27"
          subtitle="All Categories Combined"
          icon={Bell}
          accent="cyan"
          progress={100}
          onClick={() => {
            setSelectedCategory("ALL");
            setSelectedPriority("ALL");
            setPinnedOnly(false);
          }}
          actionLabel="Show All"
        />

        <StudentStatCard
          title="High Priority Alerts"
          value={noticeStats.highPriority}
          badgeText="Urgent"
          subtitle="Exams, Project Viva & Fee Deadlines"
          icon={AlertTriangle}
          accent="rose"
          progress={
            noticeStats.total > 0
              ? Math.round((noticeStats.highPriority / noticeStats.total) * 100)
              : 0
          }
          onClick={() =>
            setSelectedPriority(selectedPriority === "High" ? "ALL" : "High")
          }
          actionLabel={selectedPriority === "High" ? "Clear" : "Filter High"}
        />

        <StudentStatCard
          title="Pinned Announcements"
          value={noticeStats.pinnedCount}
          badgeText="Featured"
          subtitle="Top Institutional Circulars"
          icon={Pin}
          accent="amber"
          progress={
            noticeStats.total > 0
              ? Math.round((noticeStats.pinnedCount / noticeStats.total) * 100)
              : 0
          }
          onClick={() => setPinnedOnly((prev) => !prev)}
          actionLabel={pinnedOnly ? "Show All" : "Pinned Only"}
        />

        <StudentStatCard
          title="Exam & Dept. Notices"
          value={noticeStats.examAndDept}
          badgeText={profile.departmentCode || "CSE"}
          subtitle={`${acknowledgedIds.length} Read in Current Session`}
          icon={Megaphone}
          accent="violet"
          progress={
            noticeStats.total > 0
              ? Math.round((noticeStats.examAndDept / noticeStats.total) * 100)
              : 0
          }
          onClick={() =>
            setSelectedCategory(
              selectedCategory === "Examination" ? "ALL" : "Examination"
            )
          }
          actionLabel="Filter Exams"
        />
      </div>

      {/* 4. Pinned Notices Spotlight (When Pinned Notices Exist in Filter) */}
      {pinnedNotices.length > 0 && (
        <div className="rounded-2xl border border-amber-500/30 bg-gradient-to-br from-amber-500/10 via-slate-900/40 to-cyan-950/30 p-5 sm:p-6 shadow-sm">
          <div className="flex items-center justify-between gap-2 mb-4">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-500/20 text-amber-500">
                <Pin className="h-4 w-4" />
              </div>
              <div>
                <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
                  Pinned Priority Circulars
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Mandatory reading for Semester {profile.semester || 3} students
                </p>
              </div>
            </div>
            <span className="rounded-full border border-amber-500/40 bg-amber-500/15 px-3 py-0.5 text-xs font-bold text-amber-600 dark:text-amber-300">
              {pinnedNotices.length} Pinned
            </span>
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            {pinnedNotices.map((notice) => (
              <div
                key={`pinned-${notice.id}`}
                onClick={() => handleOpenNotice(notice)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    handleOpenNotice(notice);
                  }
                }}
                className="group cursor-pointer rounded-xl border border-amber-500/30 bg-white/95 dark:bg-slate-900/90 p-4 transition-all hover:-translate-y-0.5 hover:border-amber-400 shadow-sm"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/20 px-2.5 py-0.5 text-[11px] font-bold text-amber-600 dark:text-amber-300">
                      <Pin className="h-3 w-3" />
                      Pinned
                    </span>
                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${
                        CATEGORY_BADGE_STYLES[notice.category] ||
                        CATEGORY_BADGE_STYLES.Academic
                      }`}
                    >
                      {notice.category}
                    </span>
                  </div>
                  <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    {notice.date}
                  </span>
                </div>

                <h4 className="mt-2.5 text-sm sm:text-base font-bold text-slate-900 dark:text-white group-hover:text-cyan-500 transition-colors">
                  {notice.title}
                </h4>
                <p className="mt-1 text-xs text-slate-600 dark:text-slate-300 line-clamp-2">
                  {notice.summary}
                </p>

                <div className="mt-3 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 pt-2.5 border-t border-slate-200/70 dark:border-slate-800">
                  <span className="truncate">{notice.issuedBy}</span>
                  <span className="inline-flex items-center gap-1 font-bold text-cyan-600 dark:text-cyan-400 shrink-0">
                    Read Circular
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 5. Search, Category & Date Filter Controls */}
      <div className="rounded-2xl border border-slate-200/80 dark:border-slate-800/90 bg-white/90 dark:bg-slate-900/80 backdrop-blur-md p-4 sm:p-5 shadow-sm print:hidden">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          {/* Search Input */}
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search notices by title, reference no (e.g., SCOS/COE), department, or keyword..."
              className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 pl-10 pr-9 py-2.5 text-xs sm:text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:border-cyan-500 focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          {/* Priority, Date Range & Reset Controls */}
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={selectedPriority}
              onChange={(e) => setSelectedPriority(e.target.value)}
              aria-label="Filter by Priority"
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-xs font-semibold text-slate-800 dark:text-slate-200 focus:border-cyan-500 focus:outline-none"
            >
              <option value="ALL">All Priorities</option>
              <option value="High">High Priority Only</option>
              <option value="Medium">Medium Priority</option>
              <option value="Normal">Normal Priority</option>
            </select>

            <input
              type="date"
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
              title="From Date"
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 px-2.5 py-2 text-xs text-slate-800 dark:text-slate-200 focus:border-cyan-500 focus:outline-none"
            />

            <input
              type="date"
              value={dateTo}
              onChange={(e) => setDateTo(e.target.value)}
              title="To Date"
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 px-2.5 py-2 text-xs text-slate-800 dark:text-slate-200 focus:border-cyan-500 focus:outline-none"
            />

            <button
              type="button"
              onClick={handleResetFilters}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-950 px-3 py-2 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:border-cyan-500/40"
            >
              <RotateCcw className="h-3.5 w-3.5 text-cyan-500" />
              Reset
            </button>
          </div>
        </div>

        {/* Category Filter Pills */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-200/70 dark:border-slate-800">
          <div className="flex flex-wrap items-center gap-1.5">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition-all ${
                  selectedCategory === cat
                    ? "bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-sm"
                    : "border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-600 dark:text-slate-300 hover:border-cyan-500/40"
                }`}
              >
                {cat === "ALL" ? "All Categories" : cat}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setPinnedOnly((prev) => !prev)}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition-all ${
              pinnedOnly
                ? "border-amber-500/50 bg-amber-500/15 text-amber-600 dark:text-amber-300"
                : "border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-600 dark:text-slate-400"
            }`}
          >
            <Pin className="h-3.5 w-3.5" />
            Pinned Only
          </button>
        </div>
      </div>

      {/* 6. Notice Cards Feed */}
      {filteredNotices.length === 0 ? (
        <StudentEmptyState
          title="No Matching Notices Found"
          description="No university circulars matched your selected category, priority, date range, or search query."
          actionLabel="Reset Notice Filters"
          onAction={handleResetFilters}
        />
      ) : (
        <div className="space-y-4">
          {filteredNotices.map((notice) => {
            const pStyle =
              PRIORITY_STYLES[notice.priority] || PRIORITY_STYLES.Normal;
            const catStyle =
              CATEGORY_BADGE_STYLES[notice.category] ||
              CATEGORY_BADGE_STYLES.Academic;
            const isRead = acknowledgedIds.includes(notice.id);

            return (
              <motion.div
                key={notice.id}
                layout
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                onClick={() => handleOpenNotice(notice)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    handleOpenNotice(notice);
                  }
                }}
                className={`group cursor-pointer rounded-2xl border bg-white/95 dark:bg-slate-900/85 backdrop-blur-md p-5 sm:p-6 shadow-sm transition-all ${pStyle.border}`}
              >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div className="space-y-2 flex-1">
                    {/* Top Metadata Pills */}
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-xs font-bold ${catStyle}`}
                      >
                        {notice.category}
                      </span>

                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-bold ${pStyle.badge}`}
                      >
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${pStyle.dot}`}
                        />
                        {notice.priority} Priority
                      </span>

                      {notice.isPinned && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 border border-amber-500/30 px-2.5 py-0.5 text-xs font-bold text-amber-600 dark:text-amber-300">
                          <Pin className="h-3 w-3" />
                          Pinned
                        </span>
                      )}

                      <span className="font-mono text-xs text-slate-400">
                        Ref: {notice.referenceNo}
                      </span>

                      {isRead && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2 py-0.5 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                          <BookmarkCheck className="h-3 w-3" />
                          Viewed
                        </span>
                      )}
                    </div>

                    {/* Notice Title */}
                    <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white group-hover:text-cyan-500 transition-colors">
                      {notice.title}
                    </h3>

                    {/* Summary & Action Note */}
                    <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                      {notice.summary}
                    </p>

                    {notice.actionNote && (
                      <div className="mt-2 inline-flex items-center gap-2 rounded-xl border border-cyan-500/30 bg-cyan-500/10 px-3 py-1.5 text-xs text-cyan-700 dark:text-cyan-300">
                        <Sparkles className="h-3.5 w-3.5 shrink-0 text-cyan-500" />
                        <span>
                          <strong>Action Note:</strong> {notice.actionNote}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Right Column Date & Open Action */}
                  <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-200/70 dark:border-slate-800">
                    <div className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 px-3 py-1.5 text-xs font-bold text-slate-700 dark:text-slate-300">
                      <Calendar className="h-3.5 w-3.5 text-cyan-500" />
                      {notice.date}
                    </div>

                    <span className="inline-flex items-center gap-1 text-xs font-bold text-cyan-600 dark:text-cyan-400 group-hover:translate-x-0.5 transition-transform">
                      Open Full Circular
                      <ArrowUpRight className="h-4 w-4" />
                    </span>
                  </div>
                </div>

                {/* Footer Authority Line */}
                <div className="mt-4 pt-3 border-t border-slate-200/70 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <span className="inline-flex items-center gap-1.5">
                    <Building2 className="h-3.5 w-3.5 text-cyan-500" />
                    Issued By:{" "}
                    <strong className="text-slate-700 dark:text-slate-200">
                      {notice.issuedBy}
                    </strong>
                  </span>
                  <span>Target: {notice.department}</span>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* 7. Interactive Circular Detail Modal */}
      <AnimatePresence>
        {selectedNotice && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-slate-700 bg-slate-900 text-white shadow-2xl"
            >
              {/* Modal Header */}
              <div className="border-b border-slate-800 bg-gradient-to-r from-slate-900 via-slate-900 to-cyan-950 p-5 sm:p-6">
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full bg-cyan-500/20 border border-cyan-500/40 px-3 py-0.5 text-xs font-bold text-cyan-300">
                        {selectedNotice.category}
                      </span>
                      <span className="rounded-full bg-slate-800 px-3 py-0.5 font-mono text-xs text-slate-300">
                        {selectedNotice.referenceNo}
                      </span>
                      {payload.isDemo && (
                        <span className="rounded-full bg-amber-500/15 border border-amber-500/30 px-2.5 py-0.5 text-[11px] font-bold text-amber-300">
                          Demo Circular
                        </span>
                      )}
                    </div>
                    <h2 className="text-lg sm:text-xl font-bold text-white">
                      {selectedNotice.title}
                    </h2>
                  </div>

                  <button
                    type="button"
                    onClick={() => setSelectedNotice(null)}
                    className="rounded-xl border border-slate-700 bg-slate-800 p-2 text-slate-400 hover:bg-slate-700 hover:text-white"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>
              </div>

              {/* Modal Body */}
              <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-4">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 rounded-xl border border-slate-800 bg-slate-950/70 p-3.5 text-xs">
                  <div>
                    <span className="text-slate-400 block">Issuing Authority</span>
                    <strong className="text-white">
                      {selectedNotice.issuedBy}
                    </strong>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Department / Scope</span>
                    <strong className="text-white">
                      {selectedNotice.department}
                    </strong>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Date & Priority</span>
                    <strong className="text-cyan-300">
                      {selectedNotice.date} ({selectedNotice.priority})
                    </strong>
                  </div>
                </div>

                <div className="rounded-xl border border-slate-800 bg-slate-950/90 p-5 space-y-3">
                  <div className="text-xs font-bold uppercase tracking-wider text-cyan-400">
                    Official Circular Text
                  </div>
                  <p className="text-sm leading-relaxed text-slate-200">
                    {selectedNotice.content}
                  </p>
                </div>

                {selectedNotice.actionNote && (
                  <div className="rounded-xl border border-cyan-500/40 bg-cyan-500/10 p-4 text-xs text-cyan-200 flex items-start gap-2.5">
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-cyan-400 mt-0.5" />
                    <div>
                      <strong className="block text-cyan-300 mb-0.5">
                        Recommended Student Action:
                      </strong>
                      {selectedNotice.actionNote}
                    </div>
                  </div>
                )}
              </div>

              {/* Modal Footer */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-800 bg-slate-950 px-6 py-4">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800 px-3.5 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-700"
                >
                  <Printer className="h-3.5 w-3.5 text-cyan-400" />
                  Print Circular
                </button>

                <div className="flex items-center gap-2.5">
                  {getRelatedModuleRoute(selectedNotice) && (
                    <button
                      type="button"
                      onClick={() => {
                        const target = getRelatedModuleRoute(selectedNotice);
                        setSelectedNotice(null);
                        navigate(target.path);
                      }}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 px-4 py-2 text-xs font-bold text-white hover:from-cyan-400 hover:to-blue-500"
                    >
                      {getRelatedModuleRoute(selectedNotice).label}
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => setSelectedNotice(null)}
                    className="rounded-xl border border-slate-700 bg-slate-800 px-4 py-2 text-xs font-semibold text-slate-300 hover:bg-slate-700"
                  >
                    Close
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}