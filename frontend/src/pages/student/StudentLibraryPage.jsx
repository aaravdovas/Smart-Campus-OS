// frontend/src/pages/student/StudentLibraryPage.jsx

import React, { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Library,
  BookOpen,
  Search,
  Filter,
  Clock,
  AlertTriangle,
  CheckCircle2,
  Bookmark,
  MapPin,
  Hash,
  User,
  Calendar,
  RefreshCw,
  Printer,
  Lock,
  Info,
  X,
  ArrowUpRight,
  RotateCcw,
  Layers,
  CreditCard,
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";
import studentPortalService from "../../services/studentPortalService";
import StudentPageHeader from "../../components/student/StudentPageHeader";
import StudentStatCard from "../../components/student/StudentStatCard";
import StudentLoadingState from "../../components/student/StudentLoadingState";
import StudentEmptyState from "../../components/student/StudentEmptyState";

const ISSUE_STATUS_STYLES = {
  Overdue:
    "border-rose-500/40 bg-rose-500/15 text-rose-600 dark:text-rose-400",
  Issued:
    "border-cyan-500/40 bg-cyan-500/15 text-cyan-600 dark:text-cyan-300",
  Returned:
    "border-emerald-500/40 bg-emerald-500/15 text-emerald-600 dark:text-emerald-400",
};

export default function StudentLibraryPage() {
  const auth = useAuth?.() || {};
  const user = auth.user || null;
  const navigate = useNavigate();

  const [payload, setPayload] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Issued Books Filter ("ALL" | "ACTIVE" | "OVERDUE" | "RETURNED")
  const [issuedFilter, setIssuedFilter] = useState("ALL");

  // Catalog Search & Category Filters
  const [catalogSearch, setCatalogSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("ALL");
  const [availabilityFilter, setAvailabilityFilter] = useState("ALL");

  // Modal state for inspecting a catalog book or circulation slip
  const [selectedBook, setSelectedBook] = useState(null);

  const loadLibrary = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await studentPortalService.getLibraryData(user);
      setPayload(response);
    } catch (err) {
      setError(err.message || "Failed to load library portal records.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadLibrary();
  }, [user]);

  const libraryData = payload?.libraryData || null;
  const profile = payload?.profile || {};

  const issuedBooks = libraryData?.issuedBooks || [];
  const catalog = libraryData?.catalog || [];
  const summary = libraryData?.summary || {
    maxAllowedBooks: 4,
    currentlyIssued: 0,
    overdueCount: 0,
    returnedThisSemester: 0,
    libraryCardNumber: "LIB-CSE-2025-042",
  };

  // Identify overdue books for top alert banner
  const overdueBooks = useMemo(() => {
    return issuedBooks.filter((b) => b.status === "Overdue");
  }, [issuedBooks]);

  // Unique categories from catalog
  const categories = useMemo(() => {
    const set = new Set(catalog.map((b) => b.category).filter(Boolean));
    return ["ALL", ...Array.from(set)];
  }, [catalog]);

  // Filtered Issued Books
  const filteredIssuedBooks = useMemo(() => {
    return issuedBooks.filter((item) => {
      if (issuedFilter === "ALL") return true;
      if (issuedFilter === "ACTIVE")
        return item.status === "Issued" || item.status === "Overdue";
      if (issuedFilter === "OVERDUE") return item.status === "Overdue";
      if (issuedFilter === "RETURNED") return item.status === "Returned";
      return true;
    });
  }, [issuedBooks, issuedFilter]);

  // Filtered Catalog Books
  const filteredCatalog = useMemo(() => {
    return catalog.filter((book) => {
      const matchesCategory =
        selectedCategory === "ALL" || book.category === selectedCategory;

      const matchesAvailability =
        availabilityFilter === "ALL" ||
        (availabilityFilter === "AVAILABLE" && book.availableCopies > 0) ||
        (availabilityFilter === "ISSUED_OUT" && book.availableCopies === 0);

      const q = catalogSearch.trim().toLowerCase();
      const matchesSearch =
        !q ||
        book.title.toLowerCase().includes(q) ||
        book.author.toLowerCase().includes(q) ||
        book.isbn.toLowerCase().includes(q) ||
        (book.courseTag && book.courseTag.toLowerCase().includes(q)) ||
        (book.publisher && book.publisher.toLowerCase().includes(q));

      return matchesCategory && matchesAvailability && matchesSearch;
    });
  }, [catalog, selectedCategory, availabilityFilter, catalogSearch]);

  // Aggregate catalog copy statistics
  const catalogTotals = useMemo(() => {
    const totalTitles = catalog.length;
    const availableTitles = catalog.filter((b) => b.availableCopies > 0).length;
    const totalCopies = catalog.reduce((s, b) => s + b.totalCopies, 0);
    const availableCopies = catalog.reduce((s, b) => s + b.availableCopies, 0);
    return { totalTitles, availableTitles, totalCopies, availableCopies };
  }, [catalog]);

  const handleResetCatalogFilters = () => {
    setCatalogSearch("");
    setSelectedCategory("ALL");
    setAvailabilityFilter("ALL");
  };

  if (loading) {
    return (
      <div className="p-4 sm:p-6 lg:p-8">
        <StudentLoadingState
          label="Loading Central Library Catalog & Student Circulation Ledger..."
          cardsCount={4}
        />
      </div>
    );
  }

  if (error || !libraryData) {
    return (
      <div className="p-4 sm:p-6 lg:p-8">
        <StudentEmptyState
          variant="error"
          title="Unable to Load Library Information"
          description={
            error || "Library catalog and circulation records could not be loaded."
          }
          actionLabel="Retry Loading"
          onAction={loadLibrary}
        />
      </div>
    );
  }

  return (
    <div className="space-y-6 p-4 sm:p-6 lg:p-8 text-slate-900 dark:text-slate-100">
      {/* 1. Module Header */}
      <StudentPageHeader
        title="Central Library & Book Circulation Portal"
        subtitle="Browse the university textbook catalog, check real-time shelf availability, and track your issued books, due dates, and return history."
        moduleLabel="Module 6 • Central Knowledge Resource Center"
        icon={Library}
        isDemo={payload.isDemo}
        badgeText={`Card: ${summary.libraryCardNumber}`}
        actions={
          <>
            <button
              type="button"
              onClick={loadLibrary}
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
              Print Circulation Record
            </button>
          </>
        }
      />

      {/* 2. Read-Only Circulation Notice */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between rounded-2xl border border-cyan-500/30 bg-cyan-500/10 px-4 py-3.5 text-xs text-slate-700 dark:text-slate-200 print:hidden">
        <div className="flex items-start sm:items-center gap-2.5">
          <Info className="h-4 w-4 shrink-0 text-cyan-600 dark:text-cyan-400 mt-0.5 sm:mt-0" />
          <span>
            <strong>Circulation Desk Policy:</strong> Physical book checkouts,
            renewals, and returns are processed via barcode scanning at the
            Central Library Circulation Counter and reflected here in read-only
            mode.
          </span>
        </div>
        <span className="inline-flex items-center gap-1.5 self-start sm:self-auto shrink-0 rounded-full border border-slate-300 dark:border-slate-700 bg-white/80 dark:bg-slate-900 px-3 py-1 text-[11px] font-semibold text-slate-600 dark:text-slate-300">
          <Lock className="h-3 w-3 text-cyan-500" />
          Read-Only Member View
        </span>
      </div>

      {/* 3. Four KPI Stat Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StudentStatCard
          title="Books Currently Issued"
          value={`${summary.currentlyIssued} / ${summary.maxAllowedBooks}`}
          badgeText="Active Quota"
          subtitle={`${
            summary.maxAllowedBooks - summary.currentlyIssued
          } Additional Slots Available`}
          icon={BookOpen}
          accent="cyan"
          progress={(summary.currentlyIssued / summary.maxAllowedBooks) * 100}
        />

        <StudentStatCard
          title="Overdue Books"
          value={summary.overdueCount}
          badgeText={summary.overdueCount > 0 ? "Action Needed" : "Clear"}
          subtitle={
            summary.overdueCount > 0
              ? "1 Book Past Return Due Date"
              : "Zero Overdue Items"
          }
          icon={AlertTriangle}
          accent={summary.overdueCount > 0 ? "rose" : "emerald"}
          progress={summary.overdueCount > 0 ? 100 : 0}
        />

        <StudentStatCard
          title="Returned (Current Sem)"
          value={summary.returnedThisSemester}
          badgeText="Verified"
          subtitle={`Library Card: ${summary.libraryCardNumber}`}
          icon={CheckCircle2}
          accent="emerald"
          progress={100}
        />

        <StudentStatCard
          title="Catalog Availability"
          value={`${catalogTotals.availableCopies} / ${catalogTotals.totalCopies}`}
          badgeText={`${catalogTotals.availableTitles}/${catalogTotals.totalTitles} Titles`}
          subtitle="Copies Ready for Checkout"
          icon={Library}
          accent="blue"
          progress={
            catalogTotals.totalCopies > 0
              ? Math.round(
                  (catalogTotals.availableCopies / catalogTotals.totalCopies) *
                    100
                )
              : 0
          }
        />
      </div>

      {/* 4. Overdue Book Indicator Banner */}
      {overdueBooks.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-2xl border border-rose-500/40 bg-rose-500/10 p-4 sm:p-5"
        >
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rose-500/20 text-rose-500">
                <AlertTriangle className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-rose-900 dark:text-rose-200">
                  Overdue Library Book Reminder ({overdueBooks.length}{" "}
                  {overdueBooks.length === 1 ? "Book" : "Books"})
                </h3>
                <div className="mt-1 space-y-1 text-xs text-rose-800 dark:text-rose-300">
                  {overdueBooks.map((item) => (
                    <p key={item.issueId}>
                      • <strong>{item.title}</strong> (Issue ID:{" "}
                      <span className="font-mono">{item.issueId}</span>) was due
                      on <strong>{item.dueDate}</strong> ({item.overdueDays} days
                      overdue). Please return or renew this volume at the
                      Central Library Circulation Desk (Floor 1).
                    </p>
                  ))}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setIssuedFilter("OVERDUE")}
              className="self-start lg:self-center shrink-0 rounded-xl bg-rose-500 px-4 py-2 text-xs font-bold text-white hover:bg-rose-400 transition-all print:hidden"
            >
              Highlight Overdue Record
            </button>
          </div>
        </motion.div>
      )}

      {/* 5. My Issued Books & Circulation History Section */}
      <div className="rounded-2xl border border-slate-200/80 dark:border-slate-800/90 bg-white/90 dark:bg-slate-900/80 backdrop-blur-md p-5 sm:p-6 shadow-sm">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between mb-5">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Bookmark className="h-5 w-5 text-cyan-500" />
              My Issued Books & Circulation Register
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Track issue dates, return deadlines, and circulation status linked to{" "}
              <span className="font-mono font-semibold text-slate-700 dark:text-slate-300">
                {summary.libraryCardNumber}
              </span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 print:hidden">
            {[
              { id: "ALL", label: "All Records" },
              { id: "ACTIVE", label: "Currently Issued" },
              { id: "OVERDUE", label: "Overdue Only" },
              { id: "RETURNED", label: "Returned History" },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setIssuedFilter(tab.id)}
                className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition-all ${
                  issuedFilter === tab.id
                    ? "bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-sm"
                    : "border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-600 dark:text-slate-300 hover:border-cyan-500/40"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {filteredIssuedBooks.length === 0 ? (
          <StudentEmptyState
            title="No Circulation Records Match Filter"
            description="No issued or returned books match your selected status tab."
            actionLabel="Show All Circulation Records"
            onAction={() => setIssuedFilter("ALL")}
          />
        ) : (
          <div className="overflow-x-auto rounded-xl border border-slate-200/80 dark:border-slate-800">
            <table className="w-full text-left border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-100/80 dark:bg-slate-950 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  <th className="py-3.5 px-4">Issue ID</th>
                  <th className="py-3.5 px-4">Book Title & Author</th>
                  <th className="py-3.5 px-4">ISBN & Category</th>
                  <th className="py-3.5 px-4">Issue Date</th>
                  <th className="py-3.5 px-4">Due Date</th>
                  <th className="py-3.5 px-4">Return Date</th>
                  <th className="py-3.5 px-4 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/70 dark:divide-slate-800/80">
                {filteredIssuedBooks.map((item) => {
                  const statusClass =
                    ISSUE_STATUS_STYLES[item.status] ||
                    ISSUE_STATUS_STYLES.Issued;

                  return (
                    <tr
                      key={item.issueId}
                      className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors"
                    >
                      <td className="py-3.5 px-4 font-mono text-xs font-bold text-cyan-600 dark:text-cyan-400">
                        {item.issueId}
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="font-bold text-slate-900 dark:text-white">
                          {item.title}
                        </div>
                        <div className="text-xs text-slate-500 dark:text-slate-400">
                          {item.author}
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="font-mono text-xs text-slate-700 dark:text-slate-300">
                          {item.isbn}
                        </div>
                        <div className="text-[11px] text-cyan-600 dark:text-cyan-400 font-medium">
                          {item.category} • {item.rackLocation}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-slate-600 dark:text-slate-300">
                        {item.issueDate}
                      </td>
                      <td className="py-3.5 px-4">
                        <span
                          className={`font-semibold ${
                            item.status === "Overdue"
                              ? "text-rose-600 dark:text-rose-400"
                              : "text-slate-800 dark:text-slate-200"
                          }`}
                        >
                          {item.dueDate}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-slate-600 dark:text-slate-300">
                        {item.returnDate ? (
                          <span className="text-emerald-600 dark:text-emerald-400 font-semibold">
                            {item.returnDate}
                          </span>
                        ) : (
                          <span className="text-slate-400 italic">
                            Not Returned
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <span
                          className={`inline-flex items-center gap-1 rounded-full border px-3 py-1 text-xs font-bold ${statusClass}`}
                        >
                          {item.status === "Overdue" && (
                            <AlertTriangle className="h-3.5 w-3.5" />
                          )}
                          {item.status === "Issued" && (
                            <Clock className="h-3.5 w-3.5" />
                          )}
                          {item.status === "Returned" && (
                            <CheckCircle2 className="h-3.5 w-3.5" />
                          )}
                          {item.status}
                          {item.overdueDays > 0 && ` (+${item.overdueDays}d)`}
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

      {/* 6. Searchable Central Library Book Catalog */}
      <div className="rounded-2xl border border-slate-200/80 dark:border-slate-800/90 bg-white/90 dark:bg-slate-900/80 backdrop-blur-md p-5 sm:p-6 shadow-sm">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between mb-5">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Library className="h-5 w-5 text-cyan-500" />
              Central Library Reference & Textbook Catalog
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Search by book title, author, ISBN, or course code (e.g., CS301,
              CS303) and inspect live rack availability
            </p>
          </div>

          <button
            type="button"
            onClick={handleResetCatalogFilters}
            className="self-start sm:self-auto inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-950 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:border-cyan-500/40"
          >
            <RotateCcw className="h-3.5 w-3.5 text-cyan-500" />
            Reset Catalog Filters
          </button>
        </div>

        {/* Search & Filter Controls */}
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between mb-5">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={catalogSearch}
              onChange={(e) => setCatalogSearch(e.target.value)}
              placeholder="Search catalog by title (e.g., Silberschatz, CLRS), author, ISBN, or course tag (CS301)..."
              className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 pl-10 pr-9 py-2.5 text-xs sm:text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:border-cyan-500 focus:outline-none"
            />
            {catalogSearch && (
              <button
                type="button"
                onClick={() => setCatalogSearch("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={availabilityFilter}
              onChange={(e) => setAvailabilityFilter(e.target.value)}
              aria-label="Filter by Availability"
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-xs font-semibold text-slate-800 dark:text-slate-200 focus:border-cyan-500 focus:outline-none"
            >
              <option value="ALL">All Availability States</option>
              <option value="AVAILABLE">Available on Shelf Only</option>
              <option value="ISSUED_OUT">All Copies Issued</option>
            </select>
          </div>
        </div>

        {/* Category Filter Pills */}
        <div className="flex flex-wrap items-center gap-2 mb-6">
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

        {/* Catalog Grid */}
        {filteredCatalog.length === 0 ? (
          <StudentEmptyState
            title="No Matching Books in Catalog"
            description="No books matched your search keyword, category, or availability filter."
            actionLabel="Reset Catalog Filters"
            onAction={handleResetCatalogFilters}
          />
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
            {filteredCatalog.map((book) => {
              const isAvailable = book.availableCopies > 0;
              const copyRatio =
                book.totalCopies > 0
                  ? Math.round((book.availableCopies / book.totalCopies) * 100)
                  : 0;

              return (
                <motion.div
                  key={book.bookId}
                  layout
                  whileHover={{ y: -3 }}
                  className="group flex flex-col justify-between rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-5 transition-all hover:border-cyan-500/50"
                >
                  <div>
                    {/* Top Row Badges */}
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded-lg bg-cyan-500/15 px-2.5 py-0.5 text-[11px] font-bold text-cyan-600 dark:text-cyan-300">
                        {book.category}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${
                          isAvailable
                            ? "border-emerald-500/30 bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
                            : "border-amber-500/30 bg-amber-500/15 text-amber-600 dark:text-amber-400"
                        }`}
                      >
                        {isAvailable ? "Available" : "All Issued"}
                      </span>
                    </div>

                    {/* Title & Author */}
                    <h4
                      onClick={() => setSelectedBook(book)}
                      className="mt-3 cursor-pointer text-sm sm:text-base font-bold text-slate-900 dark:text-white group-hover:text-cyan-500 transition-colors line-clamp-2"
                    >
                      {book.title}
                    </h4>
                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 line-clamp-2">
                      {book.author}
                    </p>

                    {/* Metadata Details */}
                    <div className="mt-3 space-y-1.5 rounded-xl border border-slate-200/70 dark:border-slate-800/80 bg-white dark:bg-slate-900/90 p-3 text-[11px]">
                      <div className="flex items-center justify-between">
                        <span className="text-slate-400">ISBN-13</span>
                        <span className="font-mono font-semibold text-slate-700 dark:text-slate-200">
                          {book.isbn}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-slate-400">Rack Location</span>
                        <span className="font-semibold text-cyan-600 dark:text-cyan-400">
                          {book.rackLocation}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-slate-400">Publisher</span>
                        <span className="font-medium text-slate-700 dark:text-slate-300 truncate max-w-[140px]">
                          {book.publisher}
                        </span>
                      </div>
                    </div>

                    {/* Copies Progress Indicator */}
                    <div className="mt-3.5">
                      <div className="flex items-center justify-between text-xs mb-1">
                        <span className="text-slate-500 dark:text-slate-400">
                          Shelf Copies
                        </span>
                        <span className="font-bold text-slate-800 dark:text-slate-200">
                          {book.availableCopies} / {book.totalCopies} Available
                        </span>
                      </div>
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                        <div
                          className={`h-full rounded-full ${
                            isAvailable ? "bg-emerald-500" : "bg-amber-500"
                          }`}
                          style={{ width: `${copyRatio}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Card Footer */}
                  <div className="mt-4 pt-3 border-t border-slate-200/70 dark:border-slate-800 flex items-center justify-between gap-2">
                    {book.courseTag ? (
                      <button
                        type="button"
                        onClick={() =>
                          navigate(`/app/student/courses/${book.courseTag}`)
                        }
                        className="inline-flex items-center gap-1 rounded-lg bg-slate-200/80 dark:bg-slate-800 px-2.5 py-1 text-[11px] font-bold text-slate-700 dark:text-slate-300 hover:text-cyan-400"
                      >
                        Course: {book.courseTag}
                        <ArrowUpRight className="h-3 w-3" />
                      </button>
                    ) : (
                      <span />
                    )}

                    <button
                      type="button"
                      onClick={() => setSelectedBook(book)}
                      className="inline-flex items-center gap-1 rounded-lg bg-cyan-500/15 border border-cyan-500/30 px-3 py-1 text-xs font-bold text-cyan-600 dark:text-cyan-300 hover:bg-cyan-500 hover:text-white transition-all"
                    >
                      Shelf Details
                    </button>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>

      {/* Book Catalog Detail Modal */}
      <AnimatePresence>
        {selectedBook && (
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
                    {selectedBook.category} • {selectedBook.bookId}
                  </span>
                  <h3 className="mt-2 text-lg font-bold text-white">
                    {selectedBook.title}
                  </h3>
                  <p className="text-xs text-slate-400">
                    {selectedBook.author}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedBook(null)}
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="my-5 space-y-2.5 rounded-xl border border-slate-800 bg-slate-950/80 p-4 text-xs">
                <div className="flex justify-between py-1 border-b border-slate-800">
                  <span className="text-slate-400">ISBN-13</span>
                  <strong className="font-mono text-white">
                    {selectedBook.isbn}
                  </strong>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-800">
                  <span className="text-slate-400">Publisher & Edition</span>
                  <strong className="text-white">
                    {selectedBook.publisher} ({selectedBook.edition})
                  </strong>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-800">
                  <span className="text-slate-400">Physical Shelf Location</span>
                  <strong className="text-cyan-300">
                    {selectedBook.rackLocation}
                  </strong>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-800">
                  <span className="text-slate-400">Recommended Course</span>
                  <strong className="text-white">
                    {selectedBook.courseTag || "General Reference"}
                  </strong>
                </div>
                <div className="flex justify-between pt-1">
                  <span className="text-slate-400">Live Copy Status</span>
                  <strong
                    className={
                      selectedBook.availableCopies > 0
                        ? "text-emerald-400"
                        : "text-amber-400"
                    }
                  >
                    {selectedBook.availableCopies} Available of{" "}
                    {selectedBook.totalCopies} Total Copies
                  </strong>
                </div>
              </div>

              <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3 text-[11px] text-slate-400">
                Present your Student ID Card (
                <strong className="text-slate-200">{profile.studentId}</strong>)
                at the Central Library Circulation Counter to borrow available
                copies.
              </div>

              <div className="mt-5 flex items-center justify-end gap-3">
                {selectedBook.courseTag && (
                  <button
                    type="button"
                    onClick={() => {
                      const tag = selectedBook.courseTag;
                      setSelectedBook(null);
                      navigate(`/app/student/courses/${tag}`);
                    }}
                    className="rounded-xl border border-slate-700 bg-slate-800 px-4 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-700"
                  >
                    Open {selectedBook.courseTag} Course Page
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setSelectedBook(null)}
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