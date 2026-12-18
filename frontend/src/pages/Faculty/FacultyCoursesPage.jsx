
import React, { useEffect, useState } from "react";
import {
  BookOpen,
  GraduationCap,
  Clock,
  Layers,
  Search,
  RefreshCw,
  AlertCircle,
  Database,
  Loader2,
  UserCheck,
  Building2,
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";

const API_BASE_URL = (
  import.meta.env.VITE_API_URL ||
  "http://localhost:5000/api"
).replace(/\/+$/, "");

export default function FacultyCoursesPage() {
  const { user } = useAuth();

  const [subjects, setSubjects] = useState([]);
  const [faculty, setFaculty] = useState(null);
  const [linked, setLinked] = useState(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  // Load real faculty subjects from SQLite backend.

  useEffect(() => {
    const controller = new AbortController();

    async function loadCourses() {
      setLoading(true);
      setError("");
      setSubjects([]);
      setFaculty(null);
      setLinked(null);

      try {
        if (!user?.token) {
          throw new Error(
            "Your session has expired. Please sign in again."
          );
        }

        const response = await fetch(
          `${API_BASE_URL}/faculty/me/courses`,
          {
            method: "GET",
            headers: {
              Authorization: `Bearer ${user.token}`,
              Accept: "application/json",
            },
            signal: controller.signal,
          }
        );

        const data = await response
          .json()
          .catch(() => ({}));

        if (!response.ok || data.success !== true) {
          throw new Error(
            data.message ||
              "Unable to load assigned courses."
          );
        }

        if (controller.signal.aborted) return;

        setSubjects(
          Array.isArray(data.subjects)
            ? data.subjects
            : []
        );

        setFaculty(data.faculty || null);
        setLinked(data.academicRecordLinked === true);

      } catch (err) {
        if (controller.signal.aborted) return;

        setError(
          err.message ||
            "Could not connect to the backend."
        );

      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadCourses();

    return () => controller.abort();

  }, [user?.token, reloadKey]);

  // Search assigned subjects.

  const searchValue = search.trim().toLowerCase();

  const filteredSubjects = subjects.filter((subject) =>
    [
      subject.name,
      subject.code,
      subject.courseName,
      subject.departmentName,
      subject.semester,
    ].some((value) =>
      String(value ?? "")
        .toLowerCase()
        .includes(searchValue)
    )
  );

  // Calculate statistics from real database results.

  const totalCredits = subjects.reduce(
    (sum, subject) =>
      sum + (Number(subject.credits) || 0),
    0
  );

  const totalWeeklyHours = subjects.reduce(
    (sum, subject) =>
      sum + (Number(subject.weeklyHours) || 0),
    0
  );

  const stats = [
    {
      title: "Assigned Subjects",
      value: subjects.length,
      icon: BookOpen,
    },
    {
      title: "Total Credits",
      value: totalCredits,
      icon: GraduationCap,
    },
    {
      title: "Weekly Teaching Hours",
      value: totalWeeklyHours,
      icon: Clock,
    },
  ];

  return (
    <div className="max-w-7xl mx-auto space-y-6 pb-12">

      {/* Page Header */}

      <div className="rounded-2xl border border-emerald-500/30 bg-white dark:bg-slate-900/90 p-6 sm:p-8">

        <div className="flex flex-wrap items-center justify-between gap-4">

          <div className="space-y-2">

            <div className="inline-flex items-center gap-2 rounded-full bg-emerald-500/10 border border-emerald-500/20 px-3 py-1 text-xs font-bold text-emerald-600 dark:text-emerald-400">

              <BookOpen className="w-4 h-4" />

              Faculty Academic Portal

            </div>

            <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white">

              Assigned Courses

            </h1>

            <p className="text-sm text-slate-500 dark:text-slate-400">

              View and manage your assigned academic subjects.

            </p>

          </div>

          <button
            type="button"
            disabled={loading}
            onClick={() =>
              setReloadKey((previous) => previous + 1)
            }
            className="inline-flex items-center gap-2 px-4 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-sm font-semibold transition-all"
          >

            <RefreshCw
              className={`w-4 h-4 ${
                loading ? "animate-spin" : ""
              }`}
            />

            Refresh Courses

          </button>

        </div>

      </div>

      {/* Loading State */}

      {loading && (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-12 flex flex-col items-center gap-4">

          <Loader2 className="w-9 h-9 animate-spin text-emerald-500" />

          <p className="text-sm text-slate-500 dark:text-slate-400">

            Loading assigned subjects from SQLite...

          </p>

        </div>
      )}

      {/* Error State */}

      {!loading && error && (
        <div className="rounded-2xl border border-rose-500/30 bg-rose-500/10 p-6">

          <div className="flex items-center gap-3 text-rose-600 dark:text-rose-400">

            <AlertCircle className="w-5 h-5 shrink-0" />

            <h2 className="font-bold">

              Unable to load courses

            </h2>

          </div>

          <p className="mt-2 text-sm text-rose-600 dark:text-rose-300">

            {error}

          </p>

        </div>
      )}

      {/* Academic Record Not Linked */}

      {!loading && !error && linked === false && (

        <div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-8">

          <AlertCircle className="w-9 h-9 text-amber-500 mb-4" />

          <h2 className="text-xl font-bold text-slate-900 dark:text-white">

            Academic Profile Not Linked

          </h2>

          <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">

            Your login account is active, but it has not
            been linked to an academic faculty record.

            Please contact the administrator to complete
            your faculty profile and subject assignments.

          </p>

        </div>

      )}

      {/* Main Course Content */}

      {!loading && !error && linked === true && (

        <>

          {/* Faculty Identity */}

          <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-4 flex flex-wrap items-center justify-between gap-3">

            <div className="flex items-center gap-3">

              <UserCheck className="w-6 h-6 text-emerald-500" />

              <div>

                <h2 className="font-bold text-slate-900 dark:text-white">

                  {faculty?.name || user?.name}

                </h2>

                <p className="text-xs text-slate-500 dark:text-slate-400">

                  {faculty?.departmentName ||
                    "Academic Department"}

                </p>

              </div>

            </div>

            <div className="flex items-center gap-2 text-xs font-semibold text-emerald-600 dark:text-emerald-400">

              <Database className="w-4 h-4" />

              Live SQLite Data

            </div>

          </div>

          {/* Statistics */}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">

            {stats.map((stat) => {

              const Icon = stat.icon;

              return (

                <div
                  key={stat.title}
                  className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5"
                >

                  <div className="w-11 h-11 rounded-xl bg-emerald-500/10 flex items-center justify-center mb-4">

                    <Icon className="w-5 h-5 text-emerald-500" />

                  </div>

                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400">

                    {stat.title}

                  </p>

                  <h2 className="mt-2 text-3xl font-extrabold text-slate-900 dark:text-white">

                    {stat.value}

                  </h2>

                </div>

              );

            })}

          </div>

          {/* Search Bar */}

          <div className="relative">

            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />

            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by subject, code or semester..."
              className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 py-3 pl-11 pr-4 text-sm text-slate-900 dark:text-white outline-none focus:border-emerald-500"
            />

          </div>

          {/* Course Cards */}

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">

            {filteredSubjects.map((subject) => (

              <div
                key={subject.id}
                className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 hover:border-emerald-500/50 transition-all duration-300"
              >

                <div className="flex items-center justify-between mb-5">

                  <div className="w-12 h-12 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center">

                    <BookOpen className="w-6 h-6 text-emerald-500" />

                  </div>

                  <span className="rounded-full bg-emerald-500/10 px-3 py-1 text-xs font-bold text-emerald-600 dark:text-emerald-400">

                    {subject.status || "Active"}

                  </span>

                </div>

                <p className="text-xs font-bold text-emerald-600 dark:text-emerald-400">

                  {subject.code}

                </p>

                <h3 className="mt-2 text-lg font-extrabold text-slate-900 dark:text-white">

                  {subject.name}

                </h3>

                <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">

                  {subject.courseName}

                </p>

                <div className="mt-3 flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">

                  <Building2 className="w-4 h-4" />

                  {subject.departmentName ||
                    faculty?.departmentName ||
                    "Academic Department"}

                </div>

                <div className="grid grid-cols-3 gap-2 mt-6 pt-5 border-t border-slate-200 dark:border-slate-800">

                  <div>

                    <p className="text-xs text-slate-500">

                      Semester

                    </p>

                    <p className="mt-1 font-bold text-slate-900 dark:text-white">

                      {subject.semester}

                    </p>

                  </div>

                  <div>

                    <p className="text-xs text-slate-500">

                      Credits

                    </p>

                    <p className="mt-1 font-bold text-slate-900 dark:text-white">

                      {subject.credits}

                    </p>

                  </div>

                  <div>

                    <p className="text-xs text-slate-500">

                      Weekly Hours

                    </p>

                    <p className="mt-1 font-bold text-slate-900 dark:text-white">

                      {subject.weeklyHours} hrs

                    </p>

                  </div>

                </div>

                <div className="mt-5 rounded-lg bg-slate-100 dark:bg-slate-800/70 p-3 flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300">

                  <Layers className="w-4 h-4 text-emerald-500" />

                  {subject.type || "Academic Subject"}

                </div>

              </div>

            ))}

          </div>

          {/* Empty State */}

          {filteredSubjects.length === 0 && (

            <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 p-12 text-center">

              <BookOpen className="w-12 h-12 mx-auto text-slate-400 mb-4" />

              <h2 className="text-lg font-bold text-slate-900 dark:text-white">

                {subjects.length === 0
                  ? "No Assigned Courses Yet"
                  : "No Matching Courses"}

              </h2>

              <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">

                {subjects.length === 0
                  ? "Contact your administrator for subject allocation."
                  : "Try searching with a different keyword."}

              </p>

            </div>

          )}

        </>

      )}

    </div>

  );
}
