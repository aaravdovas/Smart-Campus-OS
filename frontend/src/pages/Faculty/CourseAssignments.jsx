import React, { useEffect, useMemo, useState } from "react";
import {
  CalendarDays,
  CheckCircle2,
  ClipboardCheck,
  ClipboardList,
  Clock3,
  Edit3,
  GraduationCap,
  Plus,
  Save,
  Search,
  Trash2,
  Users,
  X,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";

// Faculty Course Workspace: presentation-only assignment register.
// No API requests are made. Never enter real student marks in this demo.
const PANEL =
  "rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900/90";
const INPUT =
  "w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-950 dark:text-white";
const PRIMARY =
  "inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-emerald-500 disabled:cursor-not-allowed disabled:opacity-50";
const MUTED = "text-slate-500 dark:text-slate-400";
const TYPES = ["Homework", "Assignment", "Quiz", "Lab Work", "Project"];
const STATUSES = ["Not Submitted", "Submitted", "Late", "Graded"];

const STUDENTS = Array.from({ length: 30 }, (_, i) => ({
  id: `DEMO-${String(i + 1).padStart(3, "0")}`,
  name: `Demo Student ${String(i + 1).padStart(2, "0")}`,
  roll: `EE/26/${String(i + 1).padStart(3, "0")}`,
}));

function localDate(offset = 0) {
  const date = new Date();
  date.setHours(12, 0, 0, 0);
  date.setDate(date.getDate() + offset);
  const pad = (number) => String(number).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

function prettyDate(iso) {
  if (!iso) return "Not set";
  const date = new Date(`${iso}T12:00:00`);
  return Number.isNaN(date.getTime())
    ? iso
    : date.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}

function makeId() {
  if (typeof crypto !== "undefined" && crypto.randomUUID) return crypto.randomUUID();
  return `demo-assignment-${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

function initialForm() {
  return {
    title: "",
    description: "",
    type: "Assignment",
    dueDate: localDate(7),
    maxMarks: "100",
  };
}

function seedAssignments(courseId) {
  const topics = {
    EE301: ["Network Theorems: Problem Set", "AC Circuit Analysis Worksheet"],
    EE302: ["DC Machines: Working Principles", "Transformer Design Problems"],
    EE303: ["DC Motor Experiment Report", "Transformer Testing Record"],
  };
  const [first, second] = topics[courseId] || [
    "Unit 1: Practice Assignment",
    "Unit 2: Review Questions",
  ];

  const sampleSubmissions = {};
  STUDENTS.forEach((student, index) => {
    if (index < 6) {
      sampleSubmissions[student.id] = {
        status: "Graded",
        marks: 65 + (index * 5) % 28,
      };
    } else if (index < 20) {
      sampleSubmissions[student.id] = { status: "Submitted", marks: "" };
    } else if (index < 23) {
      sampleSubmissions[student.id] = { status: "Late", marks: "" };
    }
  });

  return [
    {
      id: `sample-${courseId}-01`,
      title: first,
      description: "Solve the questions and prepare a short written submission.",
      type: "Assignment",
      dueDate: localDate(5),
      maxMarks: 100,
      createdAt: localDate(-2),
      submissions: sampleSubmissions,
    },
    {
      id: `sample-${courseId}-02`,
      title: second,
      description: "Revise the relevant unit and submit your work by the deadline.",
      type: courseId === "EE303" ? "Lab Work" : "Homework",
      dueDate: localDate(12),
      maxMarks: 50,
      createdAt: localDate(),
      submissions: {},
    },
  ];
}

function loadAssignments(key, courseId) {
  try {
    const saved = localStorage.getItem(key);
    if (saved === null) return seedAssignments(courseId);
    const parsed = JSON.parse(saved);
    return Array.isArray(parsed) ? parsed : seedAssignments(courseId);
  } catch {
    return seedAssignments(courseId);
  }
}

function getSubmission(assignment, studentId) {
  const record = assignment.submissions?.[studentId];
  return {
    status: STATUSES.includes(record?.status) ? record.status : "Not Submitted",
    marks: record?.marks ?? "",
  };
}

function submissionStats(assignment) {
  let graded = 0;
  let submitted = 0;
  let late = 0;
  STUDENTS.forEach((student) => {
    const { status } = getSubmission(assignment, student.id);
    if (status !== "Not Submitted") submitted++;
    if (status === "Graded") graded++;
    if (status === "Late") late++;
  });
  return { submitted, graded, late, pending: submitted - graded };
}

function Metric({ icon: Icon, label, value, description }) {
  return (
    <div className={`${PANEL} p-4 sm:p-5`}>
      <Icon size={21} className="mb-3 text-emerald-500" />
      <p className={`text-xs ${MUTED}`}>{label}</p>
      <p className="mt-2 text-2xl font-extrabold">{value}</p>
      <p className={`mt-1 text-xs ${MUTED}`}>{description}</p>
    </div>
  );
}

function StatusBadge({ status }) {
  const styles = {
    "Not Submitted": "bg-slate-500/10 text-slate-500 dark:text-slate-400",
    Submitted: "bg-sky-500/10 text-sky-600 dark:text-sky-400",
    Late: "bg-amber-500/10 text-amber-600 dark:text-amber-400",
    Graded: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
  };
  return (
    <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-bold ${styles[status] || styles["Not Submitted"]}`}>
      {status}
    </span>
  );
}

export default function CourseAssignments({ courseId, courseName = "Assigned Course" }) {
  const { user } = useAuth();
  const storageKey = `scos_faculty_assignments_v1_${user?.id ?? "guest"}_${courseId ?? "unknown"}`;

  const [assignments, setAssignments] = useState(() => loadAssignments(storageKey, courseId));
  const [selectedId, setSelectedId] = useState(() => loadAssignments(storageKey, courseId)[0]?.id ?? null);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(initialForm);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [studentSearch, setStudentSearch] = useState("");
  const [draftRows, setDraftRows] = useState({});
  const [feedback, setFeedback] = useState(null);

  useEffect(() => {
    const loaded = loadAssignments(storageKey, courseId);
    setAssignments(loaded);
    setSelectedId(loaded[0]?.id ?? null);
    setShowForm(false);
    setEditingId(null);
    setForm(initialForm());
    setSearch("");
    setFilter("All");
    setStudentSearch("");
    setDraftRows({});
    setFeedback(null);
  }, [storageKey, courseId]);

  const selected = assignments.find((item) => item.id === selectedId) || null;

  useEffect(() => {
    setDraftRows(selected?.submissions || {});
  }, [selectedId, storageKey]);

  const metrics = useMemo(() => {
    return assignments.reduce((acc, assignment) => {
      const stats = submissionStats(assignment);
      acc.submitted += stats.submitted;
      acc.pending += stats.pending;
      if (assignment.dueDate >= localDate() && assignment.dueDate <= localDate(7)) {
        acc.dueSoon++;
      }
      return acc;
    }, { submitted: 0, pending: 0, dueSoon: 0 });
  }, [assignments]);

  const visibleAssignments = assignments.filter((assignment) => {
    const query = `${assignment.title} ${assignment.description} ${assignment.type}`.toLowerCase();
    const matchesSearch = query.includes(search.trim().toLowerCase());
    const isPast = assignment.dueDate < localDate();
    const matchesFilter = filter === "All" ||
      (filter === "Upcoming" && !isPast) ||
      (filter === "Past Due" && isPast);
    return matchesSearch && matchesFilter;
  });

  const visibleStudents = STUDENTS.filter((student) =>
    `${student.name} ${student.roll}`.toLowerCase().includes(studentSearch.toLowerCase())
  );

  function persist(next, successMessage) {
    try {
      localStorage.setItem(storageKey, JSON.stringify(next));
      setAssignments(next);
      setFeedback({ type: "success", message: successMessage });
      return true;
    } catch {
      setFeedback({
        type: "error",
        message: "Browser storage unavailable. Your changes were not saved.",
      });
      return false;
    }
  }

  function openCreateForm() {
    setEditingId(null);
    setForm(initialForm());
    setShowForm(true);
    setFeedback(null);
  }

  function openEditForm(item) {
    setEditingId(item.id);
    setForm({
      title: item.title,
      description: item.description,
      type: item.type,
      dueDate: item.dueDate,
      maxMarks: String(item.maxMarks),
    });
    setShowForm(true);
    setFeedback(null);
  }

  function saveAssignment(event) {
    event.preventDefault();
    const maxMarks = Number(form.maxMarks);
    if (!form.title.trim() || !form.dueDate || !Number.isInteger(maxMarks) || maxMarks < 1 || maxMarks > 1000) {
      setFeedback({ type: "error", message: "Enter a title, deadline and maximum marks from 1 to 1000." });
      return;
    }

    const original = assignments.find((item) => item.id === editingId);
    if (original) {
      const existingGradedMarks = Object.values(original.submissions || {})
        .filter((record) => record?.status === "Graded")
        .map((record) => Number(record.marks));
      if (existingGradedMarks.some((mark) => mark > maxMarks)) {
        setFeedback({
          type: "error",
          message: "Maximum marks cannot be below marks already awarded to students.",
        });
        return;
      }
    }

    const item = {
      id: editingId || makeId(),
      title: form.title.trim(),
      description: form.description.trim(),
      type: form.type,
      dueDate: form.dueDate,
      maxMarks,
      createdAt: original?.createdAt || localDate(),
      submissions: original?.submissions || {},
    };
    const next = editingId
      ? assignments.map((assignment) => assignment.id === editingId ? item : assignment)
      : [item, ...assignments];

    if (persist(next, editingId ? "Assignment updated." : "Assignment created.")) {
      setSelectedId(item.id);
      setDraftRows(item.submissions);
      setEditingId(null);
      setShowForm(false);
      setForm(initialForm());
    }
  }

  function removeAssignment(item) {
    if (!window.confirm(`Delete the demo assignment "${item.title}"?`)) return;
    const next = assignments.filter((assignment) => assignment.id !== item.id);
    if (persist(next, "Assignment deleted.")) {
      if (selectedId === item.id) {
        setSelectedId(next[0]?.id || null);
        setDraftRows(next[0]?.submissions || {});
      }
      setShowForm(false);
    }
  }

  function updateRow(studentId, patch) {
    setDraftRows((rows) => ({
      ...rows,
      [studentId]: { ...(rows[studentId] || { status: "Not Submitted", marks: "" }), ...patch },
    }));
    setFeedback(null);
  }

  function markAllSubmitted() {
    setDraftRows((previous) => {
      const next = { ...previous };
      STUDENTS.forEach((student) => {
        const current = next[student.id] || { status: "Not Submitted", marks: "" };
        if (current.status === "Not Submitted") {
          next[student.id] = { status: "Submitted", marks: "" };
        }
      });
      return next;
    });
    setFeedback({ type: "info", message: "Demo rows updated. Click Save Submission Records to keep them." });
  }

  function saveSubmissionRecords() {
    if (!selected) return;
    const invalid = STUDENTS.some((student) => {
      const row = draftRows[student.id];
      if (!row) return false;
      if (!STATUSES.includes(row.status)) return true;
      if (row.status === "Graded") {
        return row.marks === "" || row.marks == null ||
          !Number.isFinite(Number(row.marks)) ||
          Number(row.marks) < 0 || Number(row.marks) > selected.maxMarks;
      }
      return false;
    });
    if (invalid) {
      setFeedback({
        type: "error",
        message: `Graded students must have valid marks between 0 and ${selected.maxMarks}.`,
      });
      return;
    }

    const normalized = {};
    STUDENTS.forEach((student) => {
      const row = draftRows[student.id];
      if (row && row.status !== "Not Submitted") {
        normalized[student.id] = {
          status: row.status,
          marks: row.status === "Graded" ? Number(row.marks) : "",
        };
      }
    });
    const next = assignments.map((assignment) =>
      assignment.id === selected.id
        ? { ...assignment, submissions: normalized }
        : assignment
    );
    if (persist(next, "Demo submission records saved.")) {
      setDraftRows(normalized);
    }
  }

  const selectedStats = selected ? submissionStats(selected) : null;
  const completion = selectedStats ? Math.round((selectedStats.submitted / STUDENTS.length) * 100) : 0;

  return (
    <div className="space-y-6 text-slate-900 dark:text-white">
      <section className="relative overflow-hidden rounded-2xl border border-emerald-500/20 bg-gradient-to-r from-[#0B2B2B] via-[#153D3C] to-[#111827] p-6 text-white">
        <div className="pointer-events-none absolute -right-10 -top-16 h-56 w-56 rounded-full border border-emerald-400/20" />
        <div className="relative z-10 flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-widest text-emerald-300">Faculty Course Workspace</p>
            <h2 className="mt-3 text-2xl font-extrabold sm:text-3xl">Assignment Management</h2>
            <p className="mt-2 max-w-2xl text-sm text-slate-300">
              Create assignments, set deadlines, and manage sample submission and grading records for {courseName}.
            </p>
            <p className="mt-2 text-xs text-emerald-200">Subject: {courseId || "Demo Course"} · 30 demo students</p>
          </div>
          <button onClick={openCreateForm} type="button" className={PRIMARY}>
            <Plus size={17} /> Create Assignment
          </button>
        </div>
      </section>

      <p className="rounded-xl border border-amber-500/20 bg-amber-500/5 px-4 py-3 text-xs text-amber-700 dark:text-amber-300">
        PRESENTATION DEMO — all assignments, student names, submissions and marks here are illustrative.
        Changes are saved only in this browser for this faculty account and course, not to SQLite.
      </p>

      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <Metric icon={ClipboardList} label="Assignments" value={assignments.length} description="For this subject" />
        <Metric icon={Users} label="Demo Submissions" value={metrics.submitted} description="Across assignments" />
        <Metric icon={Clock3} label="Awaiting Grading" value={metrics.pending} description="Submitted or late" />
        <Metric icon={CalendarDays} label="Due in 7 Days" value={metrics.dueSoon} description="Upcoming deadlines" />
      </div>

      {feedback && (
        <div role={feedback.type === "error" ? "alert" : "status"} className={`flex items-center justify-between gap-3 rounded-xl border p-3 text-sm ${feedback.type === "error" ? "border-rose-500/30 text-rose-500" : "border-emerald-500/30 text-emerald-600 dark:text-emerald-400"}`}>
          <span>{feedback.message}</span>
          <button type="button" aria-label="Dismiss message" onClick={() => setFeedback(null)}><X size={16} /></button>
        </div>
      )}

      {showForm && (
        <form onSubmit={saveAssignment} className={`${PANEL} space-y-5 p-5 sm:p-6`}>
          <div className="flex items-center justify-between gap-3">
            <h3 className="text-lg font-extrabold">{editingId ? "Edit Assignment" : "Create New Assignment"}</h3>
            <button type="button" aria-label="Close assignment form" onClick={() => setShowForm(false)}><X size={20} /></button>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="space-y-2 sm:col-span-2">
              <span className="text-xs font-bold">Assignment Title *</span>
              <input required maxLength={120} className={INPUT} placeholder="e.g. Network Theorems Problem Set" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
            </label>
            <label className="space-y-2">
              <span className="text-xs font-bold">Type</span>
              <select className={INPUT} value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
                {TYPES.map((type) => <option key={type}>{type}</option>)}
              </select>
            </label>
            <label className="space-y-2">
              <span className="text-xs font-bold">Deadline *</span>
              <input type="date" required className={INPUT} value={form.dueDate} onChange={(e) => setForm({ ...form, dueDate: e.target.value })} />
            </label>
            <label className="space-y-2">
              <span className="text-xs font-bold">Maximum Marks *</span>
              <input type="number" required min="1" max="1000" step="1" className={INPUT} value={form.maxMarks} onChange={(e) => setForm({ ...form, maxMarks: e.target.value })} />
            </label>
            <label className="space-y-2 sm:col-span-2">
              <span className="text-xs font-bold">Instructions / Description</span>
              <textarea rows={3} maxLength={2000} className={INPUT} placeholder="What should students do?" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
            </label>
          </div>
          <div className="flex flex-wrap gap-3">
            <button className={PRIMARY} type="submit"><Save size={17} /> {editingId ? "Save Changes" : "Create Assignment"}</button>
            <button type="button" onClick={() => setShowForm(false)} className="rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-semibold dark:border-slate-700">Cancel</button>
          </div>
        </form>
      )}

      <div className="grid gap-5 xl:grid-cols-5">
        <section className={`${PANEL} p-5 xl:col-span-2`}>
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-lg font-extrabold">Course Assignments</h3>
            <span className={`text-xs ${MUTED}`}>{visibleAssignments.length} items</span>
          </div>
          <div className="mt-4 flex flex-col gap-3 sm:flex-row xl:flex-col">
            <label className="relative flex-1">
              <Search className="absolute left-3 top-3 text-slate-400" size={18} />
              <input aria-label="Search assignments" className={`${INPUT} pl-10`} placeholder="Search assignments..." value={search} onChange={(e) => setSearch(e.target.value)} />
            </label>
            <select aria-label="Filter assignments" className={INPUT} value={filter} onChange={(e) => setFilter(e.target.value)}>
              <option>All</option><option>Upcoming</option><option>Past Due</option>
            </select>
          </div>

          <div className="mt-4 space-y-3">
            {visibleAssignments.map((assignment) => {
              const stats = submissionStats(assignment);
              const isActive = selectedId === assignment.id;
              return (
                <article key={assignment.id} className={`rounded-xl border p-4 transition ${isActive ? "border-emerald-500 bg-emerald-500/5" : "border-slate-200 dark:border-slate-800"}`}>
                  <button type="button" className="w-full text-left" onClick={() => { setSelectedId(assignment.id); setDraftRows(assignment.submissions || {}); setStudentSearch(""); setFeedback(null); }}>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-bold uppercase tracking-wide text-emerald-500">{assignment.type}</span>
                      <span className={`text-xs ${assignment.dueDate < localDate() ? "text-rose-500" : MUTED}`}>{assignment.dueDate < localDate() ? "Past due" : "Upcoming"}</span>
                    </div>
                    <h4 className="mt-2 text-sm font-extrabold">{assignment.title}</h4>
                    <p className={`mt-2 flex items-center gap-2 text-xs ${MUTED}`}><CalendarDays size={14} /> Due {prettyDate(assignment.dueDate)}</p>
                    <p className={`mt-1 text-xs ${MUTED}`}>{stats.submitted}/30 demo submissions · {assignment.maxMarks} marks</p>
                    <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                      <div className="h-full rounded-full bg-emerald-500" style={{ width: `${(stats.submitted / 30) * 100}%` }} />
                    </div>
                  </button>
                  <div className="mt-4 flex items-center gap-4 border-t border-slate-200 pt-3 dark:border-slate-800">
                    <button type="button" onClick={() => openEditForm(assignment)} className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-600 dark:text-sky-400"><Edit3 size={15} /> Edit</button>
                    <button type="button" onClick={() => removeAssignment(assignment)} className="inline-flex items-center gap-1.5 text-xs font-semibold text-rose-500"><Trash2 size={15} /> Delete</button>
                  </div>
                </article>
              );
            })}
            {!visibleAssignments.length && (
              <p className={`rounded-xl border border-dashed border-slate-300 p-8 text-center text-sm dark:border-slate-700 ${MUTED}`}>No assignments found. Create one to begin.</p>
            )}
          </div>
        </section>

        <section className={`${PANEL} p-5 xl:col-span-3`}>
          {!selected ? (
            <div className="flex min-h-72 flex-col items-center justify-center gap-3 text-center">
              <ClipboardCheck size={36} className="text-emerald-500" />
              <h3 className="text-lg font-bold">Select an assignment</h3>
              <p className={`text-sm ${MUTED}`}>Choose an assignment to view sample students and record submissions.</p>
            </div>
          ) : (
            <div className="space-y-5">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-emerald-500">Submission Register · Demo</p>
                <h3 className="mt-2 text-xl font-extrabold">{selected.title}</h3>
                <p className={`mt-2 text-sm ${MUTED}`}>{selected.description || "No additional instructions."}</p>
                <div className={`mt-3 flex flex-wrap gap-3 text-xs ${MUTED}`}>
                  <span className="flex items-center gap-1"><CalendarDays size={14} /> {prettyDate(selected.dueDate)}</span>
                  <span className="flex items-center gap-1"><GraduationCap size={14} /> Max {selected.maxMarks} marks</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                <div className="rounded-xl bg-emerald-500/10 p-3"><p className="text-xs text-emerald-600 dark:text-emerald-400">Submitted</p><p className="mt-2 text-2xl font-extrabold">{selectedStats?.submitted || 0}</p></div>
                <div className="rounded-xl bg-sky-500/10 p-3"><p className="text-xs text-sky-600 dark:text-sky-400">Graded</p><p className="mt-2 text-2xl font-extrabold">{selectedStats?.graded || 0}</p></div>
                <div className="rounded-xl bg-amber-500/10 p-3"><p className="text-xs text-amber-600 dark:text-amber-400">Pending grading</p><p className="mt-2 text-2xl font-extrabold">{selectedStats?.pending || 0}</p></div>
              </div>

              <div className="h-2.5 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                <div className="h-full rounded-full bg-gradient-to-r from-emerald-600 to-teal-400" style={{ width: `${completion}%` }} />
              </div>
              <p className={`text-xs ${MUTED}`}>{completion}% sample submissions recorded. Unsaved edits appear only in the table until you click Save.</p>

              <div className="flex flex-col gap-3 sm:flex-row">
                <label className="relative flex-1">
                  <Search className="absolute left-3 top-3 text-slate-400" size={18} />
                  <input aria-label="Search sample students" className={`${INPUT} pl-10`} placeholder="Search demo students..." value={studentSearch} onChange={(e) => setStudentSearch(e.target.value)} />
                </label>
                <button type="button" onClick={markAllSubmitted} className="inline-flex items-center justify-center gap-2 rounded-xl border border-emerald-500/40 px-4 py-2.5 text-xs font-bold text-emerald-600 dark:text-emerald-400"><CheckCircle2 size={16} /> Mark Pending Submitted</button>
              </div>

              <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
                <table className="w-full min-w-[580px] text-left text-xs sm:text-sm">
                  <thead className="bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-300">
                    <tr><th className="p-3">Student</th><th className="p-3">Submission Status</th><th className="p-3">Marks</th><th className="p-3">Saved Status</th></tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                    {visibleStudents.map((student) => {
                      const row = draftRows[student.id] || { status: "Not Submitted", marks: "" };
                      const savedStatus = getSubmission(selected, student.id).status;
                      return (
                        <tr key={student.id}>
                          <td className="p-3"><p className="font-semibold">{student.name}</p><p className={`mt-1 text-xs ${MUTED}`}>{student.roll}</p></td>
                          <td className="p-3">
                            <select aria-label={`Status for ${student.name}`} className={INPUT} value={row.status} onChange={(e) => updateRow(student.id, { status: e.target.value, marks: e.target.value === "Graded" ? row.marks : "" })}>
                              {STATUSES.map((status) => <option key={status}>{status}</option>)}
                            </select>
                          </td>
                          <td className="p-3">
                            <input aria-label={`Marks for ${student.name}`} type="number" min="0" max={selected.maxMarks} step="0.5" className={`${INPUT} w-24`} placeholder="—" disabled={row.status !== "Graded"} value={row.marks} onChange={(e) => updateRow(student.id, { marks: e.target.value })} />
                          </td>
                          <td className="p-3"><StatusBadge status={savedStatus} /></td>
                        </tr>
                      );
                    })}
                    {!visibleStudents.length && <tr><td colSpan={4} className={`p-6 text-center ${MUTED}`}>No matching demo students.</td></tr>}
                  </tbody>
                </table>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className={`text-xs ${MUTED}`}>Grades and submission status are manually simulated, not received from students.</span>
                <button type="button" onClick={saveSubmissionRecords} className={PRIMARY}><Save size={17} /> Save Submission Records</button>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
