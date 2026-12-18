
import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { motion } from "framer-motion";

import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  Circle,
  Clock,
  GraduationCap,
  Users,
  Layers,
  Save,
  AlertCircle,
  CalendarDays
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";

import {
  FACULTY_COURSES,
  readSyllabus,
  getSyllabusKey
} from "./AssignedCoursesPage";

import SyllabusTracker from "./SyllabusTracker";

import StudyMaterials from "./StudyMaterials";

import LecturePlanner from "./LecturePlanner";

import CourseAssignments from "./CourseAssignments";

const PANEL =
  "rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/90";

const MUTED = "text-slate-500 dark:text-slate-400";

const STATUS_OPTIONS = [
  "Pending",
  "In Progress",
  "Completed"
];

const TABS = [
  "Overview",
  "Syllabus",
  "Materials",
  "Lectures",
  "Assignments"
];

function SummaryCard({ icon: Icon, label, value }) {
  return (
    <div className={`${PANEL} p-5`}>
      <Icon className="mb-3 text-emerald-500" size={22} />

      <p className={`text-xs ${MUTED}`}>
        {label}
      </p>

      <h3 className="mt-2 text-2xl font-extrabold">
        {value}
      </h3>
    </div>
  );
}

export default function CourseWorkspace() {
  const { courseId } = useParams();
  const { user } = useAuth();

  const course = FACULTY_COURSES.find(
    item => item.id === courseId
  );

  const [activeTab, setActiveTab] = useState("Overview");
  const [syllabus, setSyllabus] = useState([]);
  const [saved, setSaved] = useState(false);
  const [saveError, setSaveError] = useState("");

  useEffect(() => {
    if (!course) return;

    setSyllabus(readSyllabus(user?.id, course));
    setSaved(false);
    setSaveError("");
    setActiveTab("Overview");

  }, [courseId, user?.id]);

  if (!course) {
    return (
      <div className={`${PANEL} p-8`}>
        <AlertCircle
          size={32}
          className="mb-4 text-rose-500"
        />

        <h2 className="text-xl font-bold">
          Course Not Found
        </h2>

        <p className={`mt-2 text-sm ${MUTED}`}>
          The requested demo course does not exist.
        </p>

        <Link
          to="/app/faculty/demo/courses"
          className="mt-5 inline-block text-emerald-500"
        >
          Back to Courses
        </Link>
      </div>
    );
  }

  const completedCount = syllabus.filter(
    unit => unit.status === "Completed"
  ).length;

  const progress = course.units.length
    ? Math.round(
        completedCount / course.units.length * 100
      )
    : 0;

  function updateStatus(index, status) {
    setSyllabus(previous =>
      previous.map((unit, i) =>
        i === index ? { ...unit, status } : unit
      )
    );

    setSaved(false);
    setSaveError("");
  }

  function saveProgress() {
    try {
      localStorage.setItem(
        getSyllabusKey(user?.id, course.id),
        JSON.stringify(syllabus)
      );

      setSaved(true);
      setSaveError("");

    } catch {
      setSaved(false);
      setSaveError(
        "Unable to save progress in browser storage."
      );
    }
  }

  return (
    <motion.main
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="mx-auto max-w-7xl space-y-6 pb-12 text-slate-900 dark:text-white"
    >

      {/* BACK NAVIGATION */}

      <Link
        to="/app/faculty/demo/courses"
        className="inline-flex items-center gap-2 text-sm font-semibold text-emerald-600 hover:underline dark:text-emerald-400"
      >
        <ArrowLeft size={17} />
        Back to Assigned Courses
      </Link>

      {/* COURSE HEADER */}

      <section className="relative overflow-hidden rounded-3xl border border-emerald-500/20 bg-gradient-to-br from-[#082521] via-[#12343C] to-[#111827] p-7 text-white sm:p-9">

        <div className="absolute -right-16 -top-20 h-72 w-72 rounded-full border border-emerald-500/20" />

        <div className="relative z-10">

          <span className="text-xs font-bold tracking-widest text-emerald-300">
            FACULTY TEACHING WORKSPACE
          </span>

          <h1 className="mt-5 text-3xl font-extrabold sm:text-4xl">
            {course.name}
          </h1>

          <p className="mt-3 text-sm text-slate-300">
            {course.id} · {course.type}
          </p>

          <div className="mt-6 flex flex-wrap gap-4 text-xs text-emerald-200">
            <span>Semester {course.semester}</span>
            <span>Section {course.section}</span>
            <span>{course.credits} Credits</span>
            <span>{course.students} Demo Students</span>
          </div>

          <span className="mt-5 inline-block rounded-lg border border-amber-400/30 bg-amber-500/10 px-3 py-1.5 text-xs font-bold text-amber-300">
            PRESENTATION DEMO
          </span>
        </div>
      </section>

      {/* ACADEMIC STATISTICS */}

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <SummaryCard
          icon={BookOpen}
          label="Total Modules"
          value={course.units.length}
        />

        <SummaryCard
          icon={CheckCircle2}
          label="Completed Modules"
          value={completedCount}
        />

        <SummaryCard
          icon={Clock}
          label="Weekly Teaching Hours"
          value={`${course.hours}h`}
        />

        <SummaryCard
          icon={Layers}
          label="Syllabus Progress"
          value={`${progress}%`}
        />
      </div>

      {/* WORKSPACE TABS */}

      <div className={`${PANEL} p-3`}>
        <div className="flex flex-wrap gap-2">
          {TABS.map(tab => {
            const available = ["Overview", "Syllabus", "Materials", "Lectures", "Assignments"].includes(tab);

            return (
              <button
                key={tab}
                type="button"
                disabled={!available}
                onClick={() => setActiveTab(tab)}
                title={
                  available
                    ? tab
                    : `${tab} will be added in the next development steps`
                }
                className={`
                  rounded-xl px-4 py-3 text-xs font-bold
                  transition-colors
                  ${
                    activeTab === tab
                      ? "bg-emerald-600 text-white"
                      : "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300"
                  }
                  disabled:cursor-not-allowed
                  disabled:opacity-45
                `}
              >
                {tab}
              </button>
            );
          })}
        </div>
      </div>

      {/* MATERIALS MANAGEMENT */}

      {activeTab === "Materials" && (
        <StudyMaterials
          courseId={course.id}
          courseName={course.name}
        />
      )}

      {/* LECTURE PLANNER */}

      {activeTab === "Lectures" && (
        <LecturePlanner
          courseId={course.id}
          courseName={course.name}
        />
      )}

      {/* ASSIGNMENT MANAGEMENT */}

      {activeTab === "Assignments" && (
        <CourseAssignments
          courseId={course.id}
          courseName={course.name}
        />
      )}

      {/* OVERVIEW */}

      {activeTab === "Overview" && (
        <div className="grid gap-5 lg:grid-cols-3">

          <section className={`${PANEL} p-6 lg:col-span-2`}>
            <h2 className="text-xl font-extrabold">
              Course Overview
            </h2>

            <p className={`mt-2 text-sm ${MUTED}`}>
              Academic and curriculum information for
              your assigned demonstration subject.
            </p>

            <div className="mt-6 grid grid-cols-2 gap-4">
              {[
                ["Course Code", course.id],
                ["Department", course.department],
                ["Semester", course.semester],
                ["Section", course.section],
                ["Subject Type", course.type],
                ["Credits", course.credits],
                ["Weekly Hours", course.hours],
                ["Students", course.students]
              ].map(([label, value]) => (
                <div
                  key={label}
                  className="rounded-xl bg-slate-50 p-4 dark:bg-slate-800/70"
                >
                  <p className={`text-xs ${MUTED}`}>
                    {label}
                  </p>

                  <p className="mt-2 text-sm font-bold">
                    {value}
                  </p>
                </div>
              ))}
            </div>
          </section>

          <section className={`${PANEL} p-6`}>
            <h2 className="text-lg font-bold">
              Syllabus Completion
            </h2>

            <div className="mt-6 text-center">
              <p className="text-4xl font-extrabold text-emerald-500">
                {progress}%
              </p>

              <p className={`mt-2 text-xs ${MUTED}`}>
                {completedCount} of {course.units.length}
                {" "}modules completed
              </p>
            </div>

            <div className="mt-5 h-3 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
              <div
                className="h-full rounded-full bg-gradient-to-r from-emerald-600 to-teal-400 transition-all"
                style={{ width: `${progress}%` }}
              />
            </div>

            <button
              onClick={() => setActiveTab("Syllabus")}
              className="mt-6 w-full rounded-xl bg-emerald-600 px-4 py-3 text-sm font-bold text-white hover:bg-emerald-500"
            >
              Manage Syllabus
            </button>
          </section>

          <section className={`${PANEL} p-6 lg:col-span-3`}>
            <div className="flex items-center gap-2">
              <CalendarDays className="text-emerald-500" />
              <h2 className="text-lg font-bold">
                Teaching Modules
              </h2>
            </div>

            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              {syllabus.map((unit, index) => (
                <div
                  key={unit.name}
                  className="flex items-center gap-3 rounded-xl border border-slate-200 p-4 dark:border-slate-800"
                >
                  {unit.status === "Completed" ? (
                    <CheckCircle2
                      size={21}
                      className="text-emerald-500"
                    />
                  ) : (
                    <Circle
                      size={21}
                      className="text-slate-400"
                    />
                  )}

                  <div>
                    <p className={`text-xs ${MUTED}`}>
                      Module {String(index + 1).padStart(2, "0")}
                    </p>

                    <h3 className="mt-1 text-sm font-bold">
                      {unit.name}
                    </h3>

                    <p className={`mt-1 text-xs ${MUTED}`}>
                      {unit.status}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* SYLLABUS TRACKER */}

      {activeTab === "Syllabus" && (
        <SyllabusTracker
          syllabus={syllabus}
          progress={progress}
          onChangeStatus={updateStatus}
          onSave={saveProgress}
          saved={saved}
          saveError={saveError}
        />
      )}

      <div className={`${PANEL} p-4 text-xs ${MUTED}`}>
        <p>
          This is a demonstration teaching workspace.
          Lecture planning and assignments
          will be added as separate modules.
        </p>
      </div>

    </motion.main>
  );
}
