import React, { useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  BookOpen, Users, Clock, Award,
  CalendarCheck, BellRing, Search,
  GraduationCap, Plus, Trash2, Edit3,
  Save, Database, FileSpreadsheet
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";

const COURSES = [
  {
    id: "EE301",
    name: "Electrical Circuit Theory",
    semester: 3,
    credits: 4,
    hours: 4,
    type: "Theory"
  },
  {
    id: "EE302",
    name: "Electrical Machines",
    semester: 3,
    credits: 4,
    hours: 4,
    type: "Theory"
  },
  {
    id: "EE303",
    name: "Electrical Machines Laboratory",
    semester: 3,
    credits: 2,
    hours: 4,
    type: "Practical Lab"
  }
];

const STUDENTS = Array.from({ length: 30 }, (_, i) => ({
  id: `DEMO-${String(i + 1).padStart(3, "0")}`,
  name: `Demo Student ${String(i + 1).padStart(2, "0")}`,
  roll: `EE/26/${String(i + 1).padStart(3, "0")}`,
  semester: 3,
  section: "A"
}));

const TITLES = {
  courses: "Assigned Courses",
  students: "Assigned Students",
  attendance: "Attendance Management",
  marks: "Marks Entry & Performance",
  examinations: "Examination Schedule",
  notices: "Academic Notices"
};

const PANEL =
  "rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5";

const FIELD =
  "rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white outline-none focus:border-emerald-500";

const BTN =
  "inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 px-4 py-2.5 text-sm font-bold text-white transition-colors";

const CELL = "px-4 py-3 text-left whitespace-nowrap";

function localDate(offset = 0) {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  return [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, "0"),
    String(d.getDate()).padStart(2, "0")
  ].join("-");
}

function initialData() {
  return {
    attendance: {},
    marks: {},
    notices: [
      {
        id: "notice-demo-1",
        title: "Internal Assessment Guidelines",
        content: "Prepare Units 1 and 2 for the upcoming assessment.",
        date: localDate()
      },
      {
        id: "notice-demo-2",
        title: "Laboratory Submission",
        content: "Complete the laboratory record before the next practical session.",
        date: localDate()
      }
    ]
  };
}

function Stat({ label, value, icon: Icon }) {
  return (
    <div className={PANEL}>
      <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-500">
        <Icon size={21} />
      </div>
      <p className="text-xs text-slate-500 dark:text-slate-400">
        {label}
      </p>
      <h2 className="mt-2 text-3xl font-extrabold">
        {value}
      </h2>
    </div>
  );
}

function DataTable({ headers, children }) {
  return (
    <div className={`${PANEL} overflow-x-auto`}>
      <table className="w-full text-sm">
        <thead className="bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-300">
          <tr>
            {headers.map(header => (
              <th key={header} className={CELL}>
                {header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
          {children}
        </tbody>
      </table>
    </div>
  );
}

export default function FacultyDemoPage() {
  const { user } = useAuth();
  const { module } = useParams();

  const storageKey =
    `scos_faculty_demo_v1_${user?.id || "unknown"}`;

  const [data, setData] = useState(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      return saved ? JSON.parse(saved) : initialData();
    } catch {
      return initialData();
    }
  });

  const [search, setSearch] = useState("");
  const [courseId, setCourseId] = useState(COURSES[0].id);
  const [date, setDate] = useState(localDate());
  const [attendanceDraft, setAttendanceDraft] = useState({});
  const [marksDraft, setMarksDraft] = useState({});

  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [editing, setEditing] = useState(null);
  const [message, setMessage] = useState(null);

  function saveData(next, text) {
    try {
      localStorage.setItem(storageKey, JSON.stringify(next));
      setData(next);
      setMessage({ text, error: false });
      return true;
    } catch {
      setMessage({
        text: "Browser storage unavailable. Changes were not saved.",
        error: true
      });
      return false;
    }
  }

  const filteredStudents = STUDENTS.filter(student =>
    `${student.name} ${student.roll}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const attendanceKey = `${courseId}_${date}`;

  const sampleAttendance = Object.fromEntries(
    STUDENTS.map((student, i) => [
      student.id,
      i % 11 === 0 ? "Absent" :
      i % 8 === 0 ? "Late" : "Present"
    ])
  );

  const attendance =
    attendanceDraft[attendanceKey] ||
    data.attendance[attendanceKey] ||
    sampleAttendance;

  const sampleMarks = Object.fromEntries(
    STUDENTS.map((student, i) => [
      student.id,
      45 + (i * 7) % 51
    ])
  );

  const marks =
    marksDraft[courseId] ||
    data.marks[courseId] ||
    sampleMarks;

  const presentCount = STUDENTS.filter(
    s => attendance[s.id] === "Present"
  ).length;

  const absentCount = STUDENTS.filter(
    s => attendance[s.id] === "Absent"
  ).length;

  const average = (
    STUDENTS.reduce(
      (sum, s) => sum + (Number(marks[s.id]) || 0),
      0
    ) / STUDENTS.length
  ).toFixed(1);

  function publishNotice(e) {
    e.preventDefault();

    if (!title.trim() || !content.trim()) return;

    const notice = {
      id: editing || `demo-${crypto.randomUUID()}`,
      title: title.trim(),
      content: content.trim(),
      date: localDate()
    };

    const notices = editing
      ? data.notices.map(n => n.id === editing ? notice : n)
      : [notice, ...data.notices];

    if (saveData(
      { ...data, notices },
      "Demo notice saved successfully."
    )) {
      setTitle("");
      setContent("");
      setEditing(null);
    }
  }

  const courseSelect = (
    <select
      className={FIELD}
      aria-label="Select subject"
      value={courseId}
      onChange={e => {
        setCourseId(e.target.value);
        setMessage(null);
      }}
    >
      {COURSES.map(course => (
        <option key={course.id} value={course.id}>
          {course.id} - {course.name}
        </option>
      ))}
    </select>
  );

  if (!TITLES[module]) {
    return (
      <div className={PANEL}>
        <h2 className="font-bold">Module not found</h2>
        <Link to="/app/faculty/dashboard">
          Return to Dashboard
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl space-y-6 pb-12 text-slate-900 dark:text-white">

      {/* Header */}

      <div className={`${PANEL} border-emerald-500/30`}>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-500">
              Faculty Academic Portal
            </span>
            <h1 className="mt-2 text-3xl font-extrabold">
              {TITLES[module]}
            </h1>
            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
              {user?.name} | Academic Session 2026-27
            </p>
          </div>

          <span className="rounded-full border border-amber-500/30 bg-amber-500/10 px-4 py-2 text-xs font-bold text-amber-500">
            PRESENTATION DEMO
          </span>
        </div>
      </div>

      <div className="rounded-xl border border-amber-500/20 bg-amber-500/5 p-3 text-xs text-amber-700 dark:text-amber-400">
        Sample academic records for demonstration.
        Changes are saved locally in this browser,
        not in the live SQLite database.
      </div>

      {message && (
        <div role="status" className={
          "rounded-xl border p-4 text-sm " +
          (message.error
            ? "border-red-500/30 text-red-500"
            : "border-emerald-500/30 text-emerald-500")
        }>
          {message.text}
          <button
            className="ml-4 underline"
            onClick={() => setMessage(null)}
          >
            Dismiss
          </button>
        </div>
      )}

      {/* ASSIGNED COURSES */}

      {module === "courses" && (
        <>
          <div className="grid gap-4 sm:grid-cols-3">
            <Stat label="Assigned Subjects" value={3} icon={BookOpen} />
            <Stat label="Total Credits" value={10} icon={GraduationCap} />
            <Stat label="Weekly Teaching Hours" value={12} icon={Clock} />
          </div>

          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {COURSES.map(course => (
              <div key={course.id} className={PANEL}>
                <BookOpen className="mb-4 text-emerald-500" size={28} />

                <p className="text-xs font-bold text-emerald-500">
                  {course.id}
                </p>
                <h2 className="my-2 text-xl font-bold">
                  {course.name}
                </h2>
                <p className="text-sm text-slate-500">
                  Electrical Engineering
                </p>

                <div className="my-5 grid grid-cols-3 gap-2 border-y border-slate-200 py-4 dark:border-slate-800">
                  <div>
                    <p className="text-xs text-slate-500">Semester</p>
                    <b>{course.semester}</b>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">Credits</p>
                    <b>{course.credits}</b>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">Hours</p>
                    <b>{course.hours}</b>
                  </div>
                </div>

                <p className="text-xs text-slate-500">
                  {course.type} | 30 Demo Students
                </p>
              </div>
            ))}
          </div>

          <Link
            to="/app/faculty/courses"
            className={BTN}
          >
            <Database size={16} />
            View Live SQLite Courses
          </Link>
        </>
      )}

      {/* ASSIGNED STUDENTS */}

      {module === "students" && (
        <>
          <div className="grid gap-4 sm:grid-cols-3">
            <Stat label="Total Students" value={30} icon={Users} />
            <Stat label="Assigned Subjects" value={3} icon={BookOpen} />
            <Stat label="Semester" value={3} icon={GraduationCap} />
          </div>

          <div className="flex flex-wrap gap-3">
            {courseSelect}
            <input
              className={`${FIELD} flex-1`}
              placeholder="Search student name or roll number"
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>

          <DataTable headers={[
            "Roll Number", "Student Name",
            "Semester", "Section", "Status"
          ]}>
            {filteredStudents.map(s => (
              <tr key={s.id}>
                <td className={CELL}>{s.roll}</td>
                <td className={CELL}>{s.name}</td>
                <td className={CELL}>{s.semester}</td>
                <td className={CELL}>{s.section}</td>
                <td className={`${CELL} text-emerald-500`}>
                  Active
                </td>
              </tr>
            ))}
            {!filteredStudents.length && (
              <tr>
                <td colSpan={5} className={CELL}>
                  No matching students.
                </td>
              </tr>
            )}
          </DataTable>
        </>
      )}

      {/* ATTENDANCE */}

      {module === "attendance" && (
        <>
          <div className="grid gap-4 sm:grid-cols-3">
            <Stat label="Total Students" value={30} icon={Users} />
            <Stat label="Present" value={presentCount} icon={CalendarCheck} />
            <Stat label="Absent" value={absentCount} icon={Users} />
          </div>

          <div className="flex flex-wrap gap-3">
            {courseSelect}

            <input
              type="date"
              className={FIELD}
              value={date}
              onChange={e => {
                setDate(e.target.value);
                setMessage(null);
              }}
            />

            <button
              className={BTN}
              onClick={() => setAttendanceDraft(previous => ({
                ...previous,
                [attendanceKey]: Object.fromEntries(
                  STUDENTS.map(s => [s.id, "Present"])
                )
              }))}
            >
              Mark All Present
            </button>
          </div>

          <DataTable headers={[
            "Roll Number", "Student Name", "Attendance"
          ]}>
            {STUDENTS.map(s => (
              <tr key={s.id}>
                <td className={CELL}>{s.roll}</td>
                <td className={CELL}>{s.name}</td>
                <td className={CELL}>
                  <select
                    className={FIELD}
                    value={attendance[s.id]}
                    onChange={e =>
                      setAttendanceDraft(previous => ({
                        ...previous,
                        [attendanceKey]: {
                          ...attendance,
                          [s.id]: e.target.value
                        }
                      }))
                    }
                  >
                    {["Present", "Absent", "Late", "Excused"]
                      .map(status => (
                        <option key={status}>{status}</option>
                      ))}
                  </select>
                </td>
              </tr>
            ))}
          </DataTable>

          <button
            disabled={!date}
            className={`${BTN} disabled:opacity-50`}
            onClick={() => saveData({
              ...data,
              attendance: {
                ...data.attendance,
                [attendanceKey]: attendance
              }
            }, "Demo attendance saved successfully.")}
          >
            <Save size={16} />
            Save Attendance
          </button>
        </>
      )}

      {/* MARKS AND PERFORMANCE */}

      {module === "marks" && (
        <>
          <div className="grid gap-4 sm:grid-cols-3">
            <Stat label="Students" value={30} icon={Users} />
            <Stat label="Average Marks" value={`${average}%`} icon={Award} />
            <Stat label="Maximum Marks" value={100} icon={GraduationCap} />
          </div>

          {courseSelect}

          <div className={PANEL}>
            <h2 className="mb-5 font-bold">
              Performance Distribution
            </h2>

            {[
              ["Excellent (80-100)", 80, 100],
              ["Good (60-79)", 60, 79],
              ["Average (40-59)", 40, 59],
              ["Below 40", 0, 39]
            ].map(([label, min, max]) => {
              const count = STUDENTS.filter(s =>
                marks[s.id] !== "" &&
                Number(marks[s.id]) >= min &&
                Number(marks[s.id]) <= max
              ).length;

              return (
                <div key={label} className="mb-4">
                  <div className="mb-2 flex justify-between text-xs">
                    <span>{label}</span>
                    <span>{count} students</span>
                  </div>
                  <div className="h-3 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-400 transition-all"
                      style={{
                        width: `${count / 30 * 100}%`
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <DataTable headers={[
            "Roll Number", "Student Name",
            "Marks / 100", "Status"
          ]}>
            {STUDENTS.map(s => (
              <tr key={s.id}>
                <td className={CELL}>{s.roll}</td>
                <td className={CELL}>{s.name}</td>
                <td className={CELL}>
                  <input
                    className={`${FIELD} w-24`}
                    type="number"
                    min="0"
                    max="100"
                    step="1"
                    value={marks[s.id]}
                    onChange={e => {
                      const raw = e.target.value;
                      const value = raw === "" ? "" :
                        Math.min(100, Math.max(0, Number(raw)));

                      setMarksDraft(previous => ({
                        ...previous,
                        [courseId]: {
                          ...marks,
                          [s.id]: value
                        }
                      }));
                    }}
                  />
                </td>
                <td className={CELL}>
                  {marks[s.id] === "" ? "Pending" :
                    marks[s.id] >= 40 ? "Pass" : "Fail"}
                </td>
              </tr>
            ))}
          </DataTable>

          <button
            className={BTN}
            onClick={() => {
              const valid = STUDENTS.every(s =>
                marks[s.id] !== "" &&
                Number.isInteger(Number(marks[s.id])) &&
                Number(marks[s.id]) >= 0 &&
                Number(marks[s.id]) <= 100
              );

              if (!valid) {
                setMessage({
                  text: "Enter valid whole-number marks from 0 to 100 for every student.",
                  error: true
                });
                return;
              }

              saveData({
                ...data,
                marks: {
                  ...data.marks,
                  [courseId]: marks
                }
              }, "Demo marks saved successfully.");
            }}
          >
            <Save size={16} />
            Save Marks
          </button>
        </>
      )}

      {/* EXAMINATIONS */}

      {module === "examinations" && (
        <>
          <div className="grid gap-4 sm:grid-cols-3">
            <Stat label="Upcoming Exams" value={3} icon={FileSpreadsheet} />
            <Stat label="Theory Exams" value={2} icon={BookOpen} />
            <Stat label="Practical Exams" value={1} icon={CalendarCheck} />
          </div>

          <DataTable headers={[
            "Subject", "Exam Date", "Time", "Venue", "Status"
          ]}>
            {COURSES.map((course, i) => (
              <tr key={course.id}>
                <td className={CELL}>{course.name}</td>
                <td className={CELL}>{localDate(3 + i * 2)}</td>
                <td className={CELL}>10:00 AM</td>
                <td className={CELL}>
                  {i === 2 ? "EE Laboratory" : `Room ${301 + i}`}
                </td>
                <td className={`${CELL} text-emerald-500`}>
                  Scheduled
                </td>
              </tr>
            ))}
          </DataTable>
        </>
      )}

      {/* ACADEMIC NOTICES */}

      {module === "notices" && (
        <>
          <form
            onSubmit={publishNotice}
            className={`${PANEL} space-y-4`}
          >
            <h2 className="text-lg font-bold">
              {editing ? "Edit Academic Notice" : "Create Academic Notice"}
            </h2>

            <input
              className={`${FIELD} w-full`}
              placeholder="Notice title"
              required
              maxLength={150}
              value={title}
              onChange={e => setTitle(e.target.value)}
            />

            <textarea
              className={`${FIELD} w-full`}
              placeholder="Write academic announcement..."
              rows={5}
              required
              maxLength={2000}
              value={content}
              onChange={e => setContent(e.target.value)}
            />

            <button className={BTN} type="submit">
              <Plus size={16} />
              {editing ? "Update Notice" : "Publish Demo Notice"}
            </button>

            {editing && (
              <button
                type="button"
                className="ml-3 text-sm underline"
                onClick={() => {
                  setEditing(null);
                  setTitle("");
                  setContent("");
                }}
              >
                Cancel
              </button>
            )}
          </form>

          {data.notices.map(notice => (
            <div key={notice.id} className={PANEL}>
              <div className="flex items-start justify-between gap-4">
                <div>
                  <BellRing className="mb-3 text-emerald-500" />
                  <h2 className="text-lg font-bold">{notice.title}</h2>
                  <p className="mt-2 whitespace-pre-wrap text-sm text-slate-500 dark:text-slate-300">
                    {notice.content}
                  </p>
                  <p className="mt-4 text-xs text-slate-500">
                    {notice.date} | Demo Notice
                  </p>
                </div>

                <div className="flex gap-3">
                  <button
                    aria-label="Edit notice"
                    onClick={() => {
                      setEditing(notice.id);
                      setTitle(notice.title);
                      setContent(notice.content);
                      window.scrollTo({ top: 0, behavior: "smooth" });
                    }}
                  >
                    <Edit3 size={18} className="text-sky-500" />
                  </button>

                  <button
                    aria-label="Delete notice"
                    onClick={() => {
                      if (window.confirm("Delete this demo notice?")) {
                        saveData({
                          ...data,
                          notices: data.notices.filter(
                            n => n.id !== notice.id
                          )
                        }, "Demo notice deleted.");
                      }
                    }}
                  >
                    <Trash2 size={18} className="text-rose-500" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </>
      )}

    </div>
  );
}