import React, { useEffect, useState } from "react";

import {
  BookOpen,
  GraduationCap,
  RefreshCw,
  Clock3,
  AlertCircle,
  CheckCircle2,
  Layers3,
  UserRound
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";

const API_BASE_URL = (
  import.meta.env.VITE_API_URL ||
  "http://localhost:5000/api"
).replace(/\/$/, "");

export default function StudentCoursesPage() {
  const { user } = useAuth();

  const [courseData, setCourseData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshCount, setRefreshCount] = useState(0);

  // ==========================================
  // LOAD AUTHENTICATED STUDENT COURSES
  // ==========================================

  useEffect(() => {
    const controller = new AbortController();

    async function loadCourses() {
      setLoading(true);
      setError("");

      if (!user?.token) {
        setError("Please sign in to view your courses.");
        setLoading(false);
        return;
      }

      try {
        const response = await fetch(
          `${API_BASE_URL}/student/me/courses`,
          {
            method: "GET",

            headers: {
              Authorization: `Bearer ${user.token}`
            },

            signal: controller.signal
          }
        );

        const result = await response.json();

        if (!response.ok || result.success === false) {
          throw new Error(
            result.message ||
              "Unable to load your courses."
          );
        }

        setCourseData(result);

      } catch (err) {
        if (err.name !== "AbortError") {
          setError(
            err.message || "Something went wrong."
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadCourses();

    return () => controller.abort();

  }, [user?.token, refreshCount]);

  const refreshCourses = () => {
    setRefreshCount((previous) => previous + 1);
  };

  const subjects = Array.isArray(courseData?.subjects)
    ? courseData.subjects
    : [];

  const program = courseData?.program;

  // ==========================================
  // PAGE UI
  // ==========================================

  return (
    <div className="max-w-7xl mx-auto space-y-6 pb-10">

      {/* PAGE HEADER */}

      <div className="rounded-2xl border border-cyan-500/20 bg-white dark:bg-slate-900 p-6 sm:p-8 shadow-sm">

        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-5">

          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 text-xs font-bold mb-4">
              <GraduationCap className="w-4 h-4" />
              Student Academic Portal
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
              My Courses
            </h1>

            <p className="text-sm text-slate-500 dark:text-slate-400 mt-2">
              View your registered subjects, credits and assigned faculty.
            </p>
          </div>

          <button
            type="button"
            onClick={refreshCourses}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-700 disabled:opacity-50 text-white text-sm font-semibold transition-colors"
          >
            <RefreshCw
              className={`w-4 h-4 ${
                loading ? "animate-spin" : ""
              }`}
            />

            Refresh
          </button>

        </div>
      </div>

      {/* LOADING STATE */}

      {loading && (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-12 text-center">

          <RefreshCw className="w-8 h-8 text-cyan-500 animate-spin mx-auto mb-4" />

          <p className="text-sm text-slate-600 dark:text-slate-300">
            Loading your academic courses...
          </p>

        </div>
      )}

      {/* ERROR STATE */}

      {!loading && error && (
        <div className="rounded-2xl border border-red-500/30 bg-red-500/5 p-6">

          <div className="flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-red-500 shrink-0" />

            <div>
              <h3 className="font-bold text-red-600 dark:text-red-400">
                Unable to Load Courses
              </h3>

              <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                {error}
              </p>
            </div>
          </div>

        </div>
      )}

      {/* ACADEMIC ENROLLMENT PENDING */}

      {!loading &&
        !error &&
        courseData?.academicRecordLinked === false && (
          <div className="rounded-2xl border border-amber-500/30 bg-amber-500/5 p-8 text-center">

            <Clock3 className="w-10 h-10 text-amber-500 mx-auto mb-4" />

            <h2 className="text-xl font-bold text-slate-900 dark:text-white">
              Academic Enrollment Pending
            </h2>

            <p className="text-sm text-slate-600 dark:text-slate-400 mt-3 max-w-lg mx-auto leading-relaxed">
              Your account has been approved, but your official
              student academic record has not yet been linked.
              Please contact the college administrator to complete
              your academic enrollment.
            </p>

          </div>
        )}

      {/* LINKED ACADEMIC PROFILE */}

      {!loading &&
        !error &&
        courseData?.academicRecordLinked === true && (
          <>
            {/* PROGRAM DETAILS */}

            {program && (
              <div className="rounded-2xl bg-gradient-to-r from-cyan-600 to-blue-700 p-6 sm:p-8 text-white shadow-lg shadow-cyan-900/10">

                <div className="flex items-center gap-2 text-cyan-100 text-xs font-semibold mb-3">
                  <CheckCircle2 className="w-4 h-4" />
                  Verified Academic Enrollment
                </div>

                <h2 className="text-xl sm:text-2xl font-extrabold">
                  {program.name}
                </h2>

                <p className="text-sm text-cyan-100 mt-2">
                  {program.department}
                </p>

                <div className="flex flex-wrap gap-3 mt-6">

                  <span className="px-3 py-1.5 rounded-lg bg-white/15 text-xs font-bold">
                    Semester {program.semester}
                  </span>

                  <span className="px-3 py-1.5 rounded-lg bg-white/15 text-xs font-bold">
                    Section {program.section || "N/A"}
                  </span>

                  <span className="px-3 py-1.5 rounded-lg bg-white/15 text-xs font-bold">
                    {program.rollNumber}
                  </span>

                </div>
              </div>
            )}

            {/* SUBJECT COUNT */}

            <div className="flex items-center justify-between gap-3">

              <div>
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                  Registered Subjects
                </h2>

                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  Current semester academic subjects
                </p>
              </div>

              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 border border-cyan-500/20">
                <Layers3 className="w-4 h-4" />

                <span className="text-sm font-bold">
                  {subjects.length} Subjects
                </span>
              </div>

            </div>

            {/* SUBJECT GRID */}

            {subjects.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">

                {subjects.map((subject) => (
                  <div
                    key={subject.id}
                    className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 hover:border-cyan-500/40 hover:shadow-lg transition-all"
                  >

                    <div className="flex items-center justify-between gap-3 mb-5">

                      <div className="w-11 h-11 rounded-xl flex items-center justify-center bg-cyan-500/10 text-cyan-600 dark:text-cyan-400">
                        <BookOpen className="w-5 h-5" />
                      </div>

                      <span className="px-3 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-xs font-mono font-semibold">
                        {subject.code}
                      </span>

                    </div>

                    <h3 className="text-base font-bold text-slate-900 dark:text-white min-h-[48px]">
                      {subject.name}
                    </h3>

                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">
                      {subject.type || "Academic Subject"}
                    </p>

                    <div className="space-y-3 mt-6 pt-4 border-t border-slate-200 dark:border-slate-800">

                      <div className="flex items-center justify-between text-sm">
                        <span className="text-slate-500 dark:text-slate-400">
                          Credits
                        </span>

                        <span className="font-bold text-slate-900 dark:text-white">
                          {subject.credits}
                        </span>
                      </div>

                      <div className="flex items-center justify-between text-sm">
                        <span className="text-slate-500 dark:text-slate-400">
                          Weekly Hours
                        </span>

                        <span className="font-bold text-slate-900 dark:text-white">
                          {subject.weeklyHours ?? "N/A"}
                        </span>
                      </div>

                      <div className="flex items-start gap-2 text-sm">
                        <UserRound className="w-4 h-4 mt-0.5 text-cyan-500 shrink-0" />

                        <span className="text-slate-600 dark:text-slate-300">
                          {subject.facultyName || "Faculty not assigned"}
                        </span>
                      </div>

                    </div>
                  </div>
                ))}

              </div>
            ) : (
              <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-10 text-center">

                <BookOpen className="w-10 h-10 text-slate-400 mx-auto mb-3" />

                <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                  No Subjects Assigned Yet
                </h3>

                <p className="text-sm text-slate-500 dark:text-slate-400 mt-2">
                  No active subjects were found for your current semester.
                </p>

              </div>
            )}
          </>
        )}

    </div>
  );
}