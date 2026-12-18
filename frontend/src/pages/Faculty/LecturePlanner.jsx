import React, { useEffect, useMemo, useState } from "react";
import {
  CalendarDays,
  CheckCircle2,
  Clock3,
  Edit3,
  Filter,
  MapPin,
  Plus,
  Search,
  Save,
  Trash2,
  Video,
  X,
  BookOpen,
  RotateCcw,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";

// Standalone Faculty Course Workspace tab. No backend calls are made.
// Each user's lectures are saved separately for each course in localStorage.
const PANEL =
  "rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900/90";
const INPUT =
  "w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-950 dark:text-white";
const PRIMARY =
  "inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-emerald-500 disabled:cursor-not-allowed disabled:opacity-50";
const MUTED = "text-slate-500 dark:text-slate-400";
const STATUSES = ["Planned", "Completed", "Cancelled"];
const MODES = ["Classroom", "Online", "Laboratory"];

const pad = (number) => String(number).padStart(2, "0");

function toLocalISO(date) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

function dayOffset(offset) {
  const date = new Date();
  date.setHours(12, 0, 0, 0);
  date.setDate(date.getDate() + offset);
  return toLocalISO(date);
}

function displayDate(iso) {
  const [year, month, day] = (iso || "").split("-").map(Number);
  if (!year || !month || !day) return iso || "Unknown date";
  return new Date(year, month - 1, day).toLocaleDateString("en-IN", {
    weekday: "short", day: "numeric", month: "short", year: "numeric",
  });
}

function durationMinutes(start, end) {
  if (!start || !end) return 0;
  const [sh, sm] = start.split(":").map(Number);
  const [eh, em] = end.split(":").map(Number);
  return (eh * 60 + em) - (sh * 60 + sm);
}

function seedLectures(courseId) {
  const topics = courseId === "EE302"
    ? ["Magnetic Circuits", "DC Generators", "DC Motors"]
    : courseId === "EE303"
      ? ["Laboratory Safety", "DC Motor Testing", "Transformer Testing"]
      : ["Basic Circuit Concepts", "Network Theorems", "AC Circuit Analysis"];

  return [
    {
      id: "sample-lecture-1", title: topics[0], date: dayOffset(1),
      startTime: "10:00", endTime: "11:00", room: "Room 301",
      mode: "Classroom", status: "Planned",
      notes: "Introduce core concepts and learning outcomes.",
    },
    {
      id: "sample-lecture-2", title: topics[1], date: dayOffset(3),
      startTime: "11:00", endTime: "12:00", room: "Room 302",
      mode: "Classroom", status: "Planned",
      notes: "Work through examples and class exercises.",
    },
    {
      id: "sample-lecture-3", title: topics[2], date: dayOffset(5),
      startTime: "14:00", endTime: "16:00", room: "EE Laboratory",
      mode: courseId === "EE303" ? "Laboratory" : "Classroom",
      status: "Planned", notes: "Prepare the practical demonstration.",
    },
  ];
}

function freshForm() {
  return {
    title: "", date: dayOffset(1), startTime: "10:00", endTime: "11:00",
    room: "", mode: "Classroom", status: "Planned", notes: "",
  };
}

function createId() {
  if (typeof crypto !== "undefined" && crypto.randomUUID) return crypto.randomUUID();
  return `lecture-${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

function loadLectures(key, courseId) {
  try {
    const saved = localStorage.getItem(key);
    if (saved === null) return seedLectures(courseId);
    const result = JSON.parse(saved);
    return Array.isArray(result) ? result : seedLectures(courseId);
  } catch {
    return seedLectures(courseId);
  }
}

function StatusPill({ status }) {
  const colors = {
    Planned: "bg-sky-500/10 text-sky-600 dark:text-sky-400",
    Completed: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
    Cancelled: "bg-rose-500/10 text-rose-600 dark:text-rose-400",
  };
  return (
    <span className={`rounded-full px-3 py-1 text-xs font-bold ${colors[status] || colors.Planned}`}>
      {status}
    </span>
  );
}

function Metric({ icon: Icon, label, value, detail }) {
  return (
    <div className={`${PANEL} p-4 sm:p-5`}>
      <Icon className="mb-3 text-emerald-500" size={21} />
      <p className={`text-xs ${MUTED}`}>{label}</p>
      <p className="mt-2 text-2xl font-extrabold">{value}</p>
      <p className={`mt-1 text-xs ${MUTED}`}>{detail}</p>
    </div>
  );
}

export default function LecturePlanner({ courseId, courseName }) {
  const { user } = useAuth();
  const accountId = user?.id ?? "unknown";
  const storageKey = `scos_lecture_planner_v1_${accountId}_${courseId || "unknown"}`;

  const [lectures, setLectures] = useState(() => loadLectures(storageKey, courseId));
  const [form, setForm] = useState(freshForm);
  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [selectedDay, setSelectedDay] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    setLectures(loadLectures(storageKey, courseId));
    setForm(freshForm());
    setEditingId(null);
    setSearch("");
    setStatusFilter("All");
    setSelectedDay("");
    setMessage("");
    setError("");
  }, [storageKey, courseId]);

  const today = dayOffset(0);
  const days = useMemo(() => Array.from({ length: 7 }, (_, i) => dayOffset(i)), []);

  const filtered = useMemo(() => lectures
    .filter((lecture) => {
      const searchable = `${lecture.title} ${lecture.room} ${lecture.notes}`.toLowerCase();
      return searchable.includes(search.toLowerCase().trim()) &&
        (statusFilter === "All" || lecture.status === statusFilter) &&
        (!selectedDay || lecture.date === selectedDay);
    })
    .sort((a, b) => `${a.date} ${a.startTime}`.localeCompare(`${b.date} ${b.startTime}`)),
    [lectures, search, statusFilter, selectedDay]);

  const upcomingCount = lectures.filter((l) => l.status === "Planned" && l.date >= today).length;
  const completedCount = lectures.filter((l) => l.status === "Completed").length;
  const plannedMinutes = lectures
    .filter((l) => l.status !== "Cancelled")
    .reduce((sum, l) => sum + Math.max(0, durationMinutes(l.startTime, l.endTime)), 0);

  function persist(next, successText) {
    try {
      localStorage.setItem(storageKey, JSON.stringify(next));
      setLectures(next);
      setMessage(successText);
      setError("");
      return true;
    } catch {
      setMessage("");
      setError("Could not save changes to this browser. Check available storage and privacy settings.");
      return false;
    }
  }

  function resetForm() {
    setForm(freshForm());
    setEditingId(null);
    setError("");
  }

  function submitLecture(event) {
    event.preventDefault();
    const title = form.title.trim();
    const room = form.room.trim();
    if (!title || !room || !form.date || !form.startTime || !form.endTime) {
      setError("Please enter a lecture topic, date, time and classroom/meeting location.");
      return;
    }
    if (durationMinutes(form.startTime, form.endTime) <= 0) {
      setError("End time must be later than start time on the same day.");
      return;
    }
    const entry = {
      ...form, title, room, notes: form.notes.trim(),
      id: editingId || createId(),
    };
    const next = editingId
      ? lectures.map((l) => l.id === editingId ? entry : l)
      : [...lectures, entry];
    if (persist(next, editingId ? "Lecture updated successfully." : "New lecture added successfully.")) {
      resetForm();
    }
  }

  function editLecture(lecture) {
    setForm({
      title: lecture.title, date: lecture.date, startTime: lecture.startTime,
      endTime: lecture.endTime, room: lecture.room, mode: lecture.mode,
      status: lecture.status, notes: lecture.notes || "",
    });
    setEditingId(lecture.id);
    setMessage("");
    setError("");
  }

  function removeLecture(lecture) {
    if (!window.confirm(`Delete the lecture "${lecture.title}"?`)) return;
    if (persist(lectures.filter((l) => l.id !== lecture.id), "Lecture deleted.")) {
      if (editingId === lecture.id) resetForm();
    }
  }

  function markCompleted(lecture) {
    const next = lectures.map((l) => l.id === lecture.id
      ? { ...l, status: "Completed" } : l);
    persist(next, "Lecture marked as completed.");
  }

  function change(field, value) {
    setForm((previous) => ({ ...previous, [field]: value }));
    setError("");
    setMessage("");
  }

  return (
    <div className="space-y-6 text-slate-900 dark:text-white">
      <section className="relative overflow-hidden rounded-2xl border border-emerald-500/20 bg-gradient-to-br from-[#0B302B] via-[#113438] to-[#111827] p-6 text-white sm:p-8">
        <div className="absolute -right-8 -top-12 h-48 w-48 rounded-full border border-emerald-400/20" />
        <div className="relative z-10 flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 text-xs font-extrabold tracking-widest text-emerald-300">
              <CalendarDays size={15} /> ACADEMIC LECTURE PLANNER
            </div>
            <h2 className="mt-3 text-2xl font-extrabold">Plan Your Teaching Schedule</h2>
            <p className="mt-2 max-w-xl text-sm leading-6 text-slate-300">
              Schedule classes, manage topics and track lectures for {courseName || courseId || "your course"}.
            </p>
          </div>
          <span className="rounded-full border border-amber-400/30 bg-amber-500/10 px-3 py-1.5 text-xs font-bold text-amber-300">
            PRESENTATION DEMO
          </span>
        </div>
      </section>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Metric icon={BookOpen} label="Total Lectures" value={lectures.length} detail="This course" />
        <Metric icon={CalendarDays} label="Upcoming" value={upcomingCount} detail="Scheduled from today" />
        <Metric icon={CheckCircle2} label="Completed" value={completedCount} detail="Recorded as taught" />
        <Metric icon={Clock3} label="Scheduled Hours" value={`${(plannedMinutes / 60).toFixed(1)}h`} detail="Excluding cancelled" />
      </div>

      <section className={`${PANEL} p-5 sm:p-6`}>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h3 className="text-lg font-extrabold">Next 7 Days</h3>
            <p className={`mt-1 text-xs ${MUTED}`}>Select a day to filter the lecture list.</p>
          </div>
          {selectedDay && (
            <button type="button" onClick={() => setSelectedDay("")}
              className="inline-flex items-center gap-1 text-xs font-bold text-emerald-500 hover:underline">
              <RotateCcw size={14} /> Clear day filter
            </button>
          )}
        </div>
        <div className="mt-5 grid grid-cols-4 gap-2 sm:grid-cols-7">
          {days.map((day) => {
            const date = new Date(`${day}T12:00:00`);
            const count = lectures.filter((l) => l.date === day && l.status !== "Cancelled").length;
            const active = selectedDay === day;
            return (
              <button key={day} type="button" onClick={() => setSelectedDay(active ? "" : day)}
                aria-pressed={active}
                className={`rounded-xl border px-2 py-3 text-center transition ${active
                  ? "border-emerald-500 bg-emerald-600 text-white"
                  : "border-slate-200 bg-slate-50 hover:border-emerald-500/50 dark:border-slate-800 dark:bg-slate-800/50"}`}>
                <span className={`block text-[11px] ${active ? "text-emerald-100" : MUTED}`}>
                  {date.toLocaleDateString("en-IN", { weekday: "short" })}
                </span>
                <span className="mt-1 block text-lg font-extrabold">{date.getDate()}</span>
                <span className={`mt-1 block text-[10px] ${active ? "text-emerald-100" : MUTED}`}>
                  {count} {count === 1 ? "class" : "classes"}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      <section className={`${PANEL} p-5 sm:p-6`}>
        <div className="mb-5 flex items-start justify-between gap-3">
          <div>
            <h3 className="flex items-center gap-2 text-lg font-extrabold">
              <Plus size={19} className="text-emerald-500" />
              {editingId ? "Edit Lecture" : "Schedule a Lecture"}
            </h3>
            <p className={`mt-1 text-xs ${MUTED}`}>Complete the academic details below.</p>
          </div>
          {editingId && (
            <button type="button" onClick={resetForm} className="flex items-center gap-1 text-xs font-bold text-slate-500">
              <X size={15} /> Cancel edit
            </button>
          )}
        </div>
        <form onSubmit={submitLecture} className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <label className="space-y-2 text-xs font-semibold md:col-span-2">
              <span>Lecture Topic *</span>
              <input className={INPUT} type="text" maxLength={120} required
                value={form.title} onChange={(e) => change("title", e.target.value)}
                placeholder="e.g. AC Circuit Analysis" />
            </label>
            <label className="space-y-2 text-xs font-semibold">
              <span>Lecture Date *</span>
              <input className={INPUT} type="date" required
                value={form.date} onChange={(e) => change("date", e.target.value)} />
            </label>
            <label className="space-y-2 text-xs font-semibold">
              <span>Classroom / Meeting Location *</span>
              <input className={INPUT} type="text" maxLength={100} required
                value={form.room} onChange={(e) => change("room", e.target.value)}
                placeholder="Room 301 / Meeting link" />
            </label>
            <label className="space-y-2 text-xs font-semibold">
              <span>Start Time *</span>
              <input className={INPUT} type="time" required
                value={form.startTime} onChange={(e) => change("startTime", e.target.value)} />
            </label>
            <label className="space-y-2 text-xs font-semibold">
              <span>End Time *</span>
              <input className={INPUT} type="time" required
                value={form.endTime} onChange={(e) => change("endTime", e.target.value)} />
            </label>
            <label className="space-y-2 text-xs font-semibold">
              <span>Teaching Mode</span>
              <select className={INPUT} value={form.mode} onChange={(e) => change("mode", e.target.value)}>
                {MODES.map((mode) => <option key={mode} value={mode}>{mode}</option>)}
              </select>
            </label>
            <label className="space-y-2 text-xs font-semibold">
              <span>Lecture Status</span>
              <select className={INPUT} value={form.status} onChange={(e) => change("status", e.target.value)}>
                {STATUSES.map((status) => <option key={status} value={status}>{status}</option>)}
              </select>
            </label>
            <label className="space-y-2 text-xs font-semibold md:col-span-2">
              <span>Teaching Notes (optional)</span>
              <textarea className={INPUT} rows={3} maxLength={600}
                value={form.notes} onChange={(e) => change("notes", e.target.value)}
                placeholder="Lecture objectives, reference materials, or preparation notes..." />
            </label>
          </div>
          {error && <p role="alert" className="text-sm font-semibold text-rose-500">{error}</p>}
          {message && <p role="status" className="text-sm font-semibold text-emerald-500">{message}</p>}
          <div className="flex flex-wrap gap-3">
            <button type="submit" className={PRIMARY}>
              <Save size={17} /> {editingId ? "Save Changes" : "Add Lecture"}
            </button>
            <button type="button" onClick={resetForm}
              className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-bold dark:border-slate-700">
              Reset Form
            </button>
          </div>
        </form>
      </section>

      <section className={`${PANEL} p-5 sm:p-6`}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-lg font-extrabold">Lecture Schedule</h3>
            <p className={`mt-1 text-xs ${MUTED}`}>{filtered.length} matching lecture(s)</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <label className="relative">
              <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input className={`${INPUT} pl-9`} value={search}
                onChange={(e) => setSearch(e.target.value)} placeholder="Search topics or rooms..." />
            </label>
            <label className="relative">
              <Filter size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <select className={`${INPUT} pl-9`} value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}>
                <option value="All">All statuses</option>
                {STATUSES.map((status) => <option key={status} value={status}>{status}</option>)}
              </select>
            </label>
          </div>
        </div>
        <div className="mt-5 space-y-3">
          {filtered.map((lecture) => (
            <article key={lecture.id} className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-800/30">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h4 className="text-sm font-extrabold">{lecture.title}</h4>
                    <StatusPill status={lecture.status} />
                  </div>
                  <div className={`mt-3 flex flex-wrap gap-x-4 gap-y-2 text-xs ${MUTED}`}>
                    <span className="flex items-center gap-1"><CalendarDays size={14} /> {displayDate(lecture.date)}</span>
                    <span className="flex items-center gap-1"><Clock3 size={14} /> {lecture.startTime}–{lecture.endTime}</span>
                    <span className="flex items-center gap-1"><MapPin size={14} /> {lecture.room}</span>
                    <span className="flex items-center gap-1"><Video size={14} /> {lecture.mode}</span>
                  </div>
                  {lecture.notes && <p className={`mt-3 whitespace-pre-wrap text-xs leading-6 ${MUTED}`}>{lecture.notes}</p>}
                </div>
                <div className="flex flex-wrap gap-2">
                  {lecture.status === "Planned" && (
                    <button type="button" onClick={() => markCompleted(lecture)} title="Mark completed"
                      className="rounded-lg border border-emerald-500/20 p-2 text-emerald-500 hover:bg-emerald-500/10"
                      aria-label={`Mark ${lecture.title} completed`}>
                      <CheckCircle2 size={17} />
                    </button>
                  )}
                  <button type="button" onClick={() => editLecture(lecture)} title="Edit lecture"
                    className="rounded-lg border border-slate-200 p-2 text-sky-500 hover:bg-sky-500/10 dark:border-slate-700"
                    aria-label={`Edit ${lecture.title}`}>
                    <Edit3 size={17} />
                  </button>
                  <button type="button" onClick={() => removeLecture(lecture)} title="Delete lecture"
                    className="rounded-lg border border-rose-500/20 p-2 text-rose-500 hover:bg-rose-500/10"
                    aria-label={`Delete ${lecture.title}`}>
                    <Trash2 size={17} />
                  </button>
                </div>
              </div>
            </article>
          ))}
          {filtered.length === 0 && (
            <div className="rounded-xl border border-dashed border-slate-300 p-8 text-center dark:border-slate-700">
              <CalendarDays size={30} className="mx-auto text-slate-400" />
              <p className="mt-3 font-bold">No lectures found</p>
              <p className={`mt-1 text-xs ${MUTED}`}>Add a new lecture or clear your filters.</p>
            </div>
          )}
        </div>
      </section>
      <p className={`text-center text-xs ${MUTED}`}>
        Presentation demo: changes are saved per faculty account and course in this browser only. No SQLite records are changed.
      </p>
    </div>
  );
}
