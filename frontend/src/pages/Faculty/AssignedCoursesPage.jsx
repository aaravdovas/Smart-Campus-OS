
import React, { useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";

import {
  BookOpen,
  GraduationCap,
  Users,
  Clock,
  Search,
  ArrowUpRight,
  Layers,
  Zap,
  CircuitBoard,
  FlaskConical,
  ChartNoAxesCombined,
  CalendarDays,
  Database,
  ChevronRight,
  Sparkles
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";

// ==========================================
// SAMPLE COURSE DATABASE — DEMO MODE
// ==========================================

export const FACULTY_COURSES = [
  {
    id: "EE301",
    name: "Electrical Circuit Theory",
    department: "Electrical Engineering",
    semester: 3,
    section: "A",
    credits: 4,
    students: 30,
    hours: 4,
    type: "Theory",
    icon: CircuitBoard,
    units: [
      "Basic Circuit Concepts",
      "Network Theorems",
      "AC Circuit Analysis",
      "Resonance & Power",
      "Transient Analysis",
      "Two-Port Networks"
    ],
    completed: 4
  },
  {
    id: "EE302",
    name: "Electrical Machines",
    department: "Electrical Engineering",
    semester: 3,
    section: "A",
    credits: 4,
    students: 30,
    hours: 4,
    type: "Theory",
    icon: Zap,
    units: [
      "Magnetic Circuits",
      "DC Generators",
      "DC Motors",
      "Transformers",
      "Induction Motors"
    ],
    completed: 3
  },
  {
    id: "EE303",
    name: "Electrical Machines Laboratory",
    department: "Electrical Engineering",
    semester: 3,
    section: "A",
    credits: 2,
    students: 30,
    hours: 4,
    type: "Practical",
    icon: FlaskConical,
    units: [
      "Laboratory Safety",
      "DC Motor Testing",
      "Transformer Testing",
      "Load Characteristics",
      "Speed Control",
      "Induction Motor Testing",
      "Final Practical Assessment"
    ],
    completed: 4
  }
];

// ==========================================
// SHARED DESIGN
// ==========================================

const PANEL =
  "rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/90";

const MUTED =
  "text-slate-500 dark:text-slate-400";

// ==========================================
// SYLLABUS STORAGE
// ==========================================

export function getSyllabusKey(userId, courseId) {
  return `scos_syllabus_v1_${userId}_${courseId}`;
}

export function readSyllabus(userId, course) {
  const defaults = course.units.map((name, index) => ({
    name,
    status:
      index < course.completed
        ? "Completed"
        : index === course.completed
          ? "In Progress"
          : "Pending"
  }));

  try {
    const saved = localStorage.getItem(
      getSyllabusKey(userId, course.id)
    );

    const parsed = saved ? JSON.parse(saved) : null;

    if (!Array.isArray(parsed)) {
      return defaults;
    }

    return defaults.map(unit => {
      const existing = parsed.find(
        item => item?.name === unit.name
      );

      const valid = [
        "Completed",
        "In Progress",
        "Pending"
      ].includes(existing?.status);

      return valid
        ? { ...unit, status: existing.status }
        : unit;
    });

  } catch {
    return defaults;
  }
}

// ==========================================
// STATISTICS CARD
// ==========================================

function StatCard({ label, value, icon: Icon, detail }) {
  return (
    <motion.div
      whileHover={{ y: -4 }}
      className={`${PANEL} p-5`}
    >
      <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-500">

        <Icon size={22} />

      </div>

      <p className={`text-xs font-semibold ${MUTED}`}>
        {label}
      </p>

      <h2 className="mt-2 text-3xl font-extrabold">
        {value}
      </h2>

      <p className={`mt-2 text-xs ${MUTED}`}>
        {detail}
      </p>
    </motion.div>
  );
}

// ==========================================
// INDIVIDUAL COURSE CARD
// ==========================================

function CourseCard({ course, index }) {
  const Icon = course.icon;

  return (
    <motion.article
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.08 }}
      whileHover={{ y: -4 }}
      className={`${PANEL} overflow-hidden transition-colors hover:border-emerald-500/50`}
    >

      <div className="h-1 bg-gradient-to-r from-emerald-600 via-teal-500 to-cyan-400" />

      <div className="space-y-5 p-6">

        {/* Course Identity */}

        <div className="flex items-center justify-between">

          <div className="flex h-13 w-13 items-center justify-center rounded-xl border border-emerald-500/20 bg-emerald-500/10 p-3 text-emerald-500">

            <Icon size={27} />

          </div>

          <span className="rounded-full bg-emerald-500/10 px-3 py-1 text-xs font-bold text-emerald-600 dark:text-emerald-400">

            Active

          </span>

        </div>

        <div>

          <p className="text-xs font-bold tracking-wide text-emerald-500">

            {course.id} • {course.type}

          </p>

          <h2 className="mt-2 text-xl font-extrabold leading-snug">

            {course.name}

          </h2>

          <p className={`mt-2 text-xs ${MUTED}`}>

            {course.department}

          </p>

          <p className={`mt-1 text-xs ${MUTED}`}>

            Semester {course.semester} • Section {course.section}

          </p>

        </div>

        {/* Academic Details */}

        <div className="grid grid-cols-3 gap-2 border-y border-slate-200 py-4 dark:border-slate-800">

          <div>

            <GraduationCap
              size={17}
              className="mb-2 text-emerald-500"
            />

            <p className={`text-xs ${MUTED}`}>
              Credits
            </p>

            <p className="mt-1 font-bold">
              {course.credits}
            </p>

          </div>

          <div>

            <Users
              size={17}
              className="mb-2 text-emerald-500"
            />

            <p className={`text-xs ${MUTED}`}>
              Students
            </p>

            <p className="mt-1 font-bold">
              {course.students}
            </p>

          </div>

          <div>

            <Clock
              size={17}
              className="mb-2 text-emerald-500"
            />

            <p className={`text-xs ${MUTED}`}>
              Weekly Hours
            </p>

            <p className="mt-1 font-bold">
              {course.hours} hrs
            </p>

          </div>

        </div>

        {/* Syllabus Progress */}

        <div>

          <div className="mb-3 flex items-center justify-between">

            <span className="text-xs font-bold">
              Syllabus Progress
            </span>

            <span className="text-sm font-extrabold text-emerald-500">
              {course.progress}%
            </span>

          </div>

          <div className="h-2.5 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">

            <motion.div
              initial={{ width: 0 }}
              animate={{
                width: `${course.progress}%`
              }}
              transition={{ duration: 0.9 }}
              className="h-full rounded-full bg-gradient-to-r from-emerald-600 to-teal-400"
            />

          </div>

          <p className={`mt-2 text-xs ${MUTED}`}>

            {course.completedUnits} of {course.units.length} modules completed

          </p>

        </div>

        {/* Course Actions */}

        <div className="grid gap-3">

          <Link
            to={`/app/faculty/workspace/${course.id}`}
            className="flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-3 text-sm font-bold text-white transition-colors hover:bg-emerald-500"
          >

            Open Workspace

            <ArrowUpRight size={17} />

          </Link>

          <Link
            to="/app/faculty/demo/students"
            className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-3 text-xs font-bold transition-colors hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800"
          >

            <Users size={16} />

            View Student Directory

          </Link>

        </div>

      </div>

    </motion.article>
  );
}

// ==========================================
// MAIN ASSIGNED COURSES PAGE
// ==========================================

export default function AssignedCoursesPage() {

  const { user } = useAuth();

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");

  // Calculate syllabus progress from saved records.

  const courses = FACULTY_COURSES.map(course => {

    const syllabus = readSyllabus(user?.id, course);

    const completedUnits = syllabus.filter(
      unit => unit.status === "Completed"
    ).length;

    return {
      ...course,
      completedUnits,
      progress: Math.round(
        completedUnits / course.units.length * 100
      )
    };

  });

  const totalHours = courses.reduce(
    (sum, course) => sum + course.hours,
    0
  );

  const totalUnits = courses.reduce(
    (sum, course) => sum + course.units.length,
    0
  );

  const completedUnits = courses.reduce(
    (sum, course) => sum + course.completedUnits,
    0
  );

  const overallProgress = totalUnits
    ? Math.round(completedUnits / totalUnits * 100)
    : 0;

  // Search and filter courses.

  const filteredCourses = courses.filter(course => {

    const matchesSearch =
      `${course.name} ${course.id} ${course.department}`
        .toLowerCase()
        .includes(search.trim().toLowerCase());

    const matchesFilter =
      filter === "All" || course.type === filter;

    return matchesSearch && matchesFilter;

  });

  return (

    <motion.main
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="mx-auto max-w-7xl space-y-6 pb-12 text-slate-900 dark:text-white"
    >

      {/* ==============================
          PREMIUM PAGE HEADER
      ============================== */}

      <section className="relative overflow-hidden rounded-3xl border border-emerald-500/20 bg-gradient-to-br from-[#071F22] via-[#103139] to-[#111827] p-7 text-white sm:p-9">

        <div className="pointer-events-none absolute -right-16 -top-20 h-80 w-80 rounded-full border border-emerald-500/20" />

        <div className="pointer-events-none absolute -right-6 -top-10 h-64 w-64 rounded-full border border-teal-500/20" />

        <div className="pointer-events-none absolute right-10 top-12 h-32 w-32 rounded-full bg-emerald-500/20 blur-3xl" />

        <div className="relative z-10">

          <div className="flex flex-wrap items-center justify-between gap-3">

            <span className="flex items-center gap-2 text-xs font-bold tracking-widest text-emerald-300">

              <Sparkles size={16} />

              FACULTY ACADEMIC PORTAL

            </span>

            <span className="rounded-full border border-amber-500/30 bg-amber-500/10 px-3 py-1.5 text-xs text-amber-300">

              Presentation Demo

            </span>

          </div>

          <h1 className="mt-6 text-3xl font-extrabold tracking-tight sm:text-4xl">

            Teaching Workspace

          </h1>

          <p className="mt-3 max-w-xl text-sm leading-relaxed text-slate-300">

            Organize your assigned courses, track syllabus
            completion and manage teaching activities
            through a unified academic workspace.

          </p>

          <div className="mt-6 flex flex-wrap gap-5 text-xs text-emerald-200">

            <span className="flex items-center gap-2">

              <CalendarDays size={16} />

              Academic Session 2026-27

            </span>

            <span className="flex items-center gap-2">

              <GraduationCap size={16} />

              Electrical Engineering

            </span>

            <span className="flex items-center gap-2">

              <Layers size={16} />

              Semester III

            </span>

          </div>

        </div>

      </section>

      {/* ==============================
          ACADEMIC STATISTICS
      ============================== */}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">

        <StatCard
          label="Assigned Subjects"
          value={courses.length}
          icon={BookOpen}
          detail="Active demo subjects"
        />

        <StatCard
          label="Weekly Teaching Hours"
          value={`${totalHours}h`}
          icon={Clock}
          detail="Theory and laboratory"
        />

        <StatCard
          label="Assigned Students"
          value={30}
          icon={Users}
          detail="Shared demo class • Section A"
        />

        <StatCard
          label="Syllabus Completed"
          value={`${overallProgress}%`}
          icon={ChartNoAxesCombined}
          detail={`${completedUnits} of ${totalUnits} modules`}
        />

      </div>

      {/* ==============================
          SEARCH & FILTER SECTION
      ============================== */}

      <section className={`${PANEL} p-5`}>

        <div className="flex flex-wrap items-center justify-between gap-3">

          <div>

            <h2 className="text-xl font-extrabold">

              My Assigned Courses

            </h2>

            <p className={`mt-1 text-xs ${MUTED}`}>

              Explore your academic subjects.

            </p>

          </div>

          <span className="rounded-lg bg-emerald-500/10 px-3 py-2 text-xs font-bold text-emerald-500">

            {filteredCourses.length} Subjects

          </span>

        </div>

        <div className="mt-5 flex flex-col gap-3 sm:flex-row">

          <div className="relative flex-1">

            <Search
              size={17}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              type="search"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search by course name or code..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-11 pr-4 text-sm outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-950"
            />

          </div>

          <select
            value={filter}
            onChange={e => setFilter(e.target.value)}
            className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-950"
          >

            <option value="All">All Subjects</option>
            <option value="Theory">Theory</option>
            <option value="Practical">Practical</option>

          </select>

        </div>

      </section>

      {/* ==============================
          COURSE CARDS
      ============================== */}

      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">

        {filteredCourses.map((course, index) => (

          <CourseCard
            key={course.id}
            course={course}
            index={index}
          />

        ))}

      </div>

      {/* EMPTY STATE */}

      {filteredCourses.length === 0 && (

        <div className={`${PANEL} p-12 text-center`}>

          <BookOpen
            size={44}
            className="mx-auto mb-4 text-slate-400"
          />

          <h2 className="text-lg font-bold">

            No Courses Found

          </h2>

          <p className={`mt-2 text-sm ${MUTED}`}>

            Try a different search or filter.

          </p>

        </div>

      )}

      {/* LIVE DATABASE ACCESS */}

      <section className={`${PANEL} flex flex-wrap items-center justify-between gap-4 p-5`}>

        <div className="flex items-center gap-3">

          <div className="rounded-xl bg-emerald-500/10 p-3 text-emerald-500">

            <Database size={23} />

          </div>

          <div>

            <h3 className="text-sm font-bold">

              Live Academic Database

            </h3>

            <p className={`mt-1 text-xs ${MUTED}`}>

              View your actual SQLite subject assignments.

            </p>

          </div>

        </div>

        <Link
          to="/app/faculty/courses"
          className="flex items-center gap-2 text-sm font-bold text-emerald-500"
        >

          View Live Courses

          <ChevronRight size={18} />

        </Link>

      </section>

      <p className={`text-center text-xs ${MUTED}`}>

        Sample academic records are used in this
        presentation workspace. Live SQLite courses
        are available separately.

      </p>

    </motion.main>

  );
}