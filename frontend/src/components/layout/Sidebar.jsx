
import React from "react";
import {
  NavLink,
  useNavigate,
} from "react-router-dom";

import {
  LayoutDashboard,
  GraduationCap,
  Users,
  Building2,
  BookOpen,
  CalendarCheck,
  FileSpreadsheet,
  Award,
  WalletCards,
  Library,
  BellRing,
  BarChart3,
  User,
  Settings,
  LogOut,
  X,
  ShieldAlert,
  ShieldCheck,
  Shield,
  Lock,
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";

// ==========================================
// ADMIN PORTAL NAVIGATION
// ==========================================

const ADMIN_LINKS = [
  {
    label: "Institutional Overview",
    path: "/app/admin/dashboard",
    icon: LayoutDashboard,
  },
  {
    label: "Registration Approvals",
    path: "/app/approvals",
    icon: ShieldAlert,
  },
  {
    label: "Student Management",
    path: "/app/students",
    icon: GraduationCap,
  },
  {
    label: "Faculty Management",
    path: "/app/faculty",
    icon: Users,
  },
  {
    label: "Department Management",
    path: "/app/departments",
    icon: Building2,
  },
  {
    label: "Course Management",
    path: "/app/courses",
    icon: BookOpen,
  },
  {
    label: "Attendance",
    path: "/app/attendance",
    icon: CalendarCheck,
  },
  {
    label: "Examination Administration",
    path: "/app/examinations",
    icon: FileSpreadsheet,
  },
  {
    label: "Results & Grades",
    path: "/app/results",
    icon: Award,
  },
  {
    label: "Fees Management",
    path: "/app/fees",
    icon: WalletCards,
  },
  {
    label: "Library Catalogue",
    path: "/app/library",
    icon: Library,
  },
  {
    label: "Notice Management",
    path: "/app/notices",
    icon: BellRing,
  },
  {
    label: "Reports & Analytics",
    path: "/app/reports",
    icon: BarChart3,
  },
  {
    label: "User Profile",
    path: "/app/profile",
    icon: User,
  },
  {
    label: "System Settings",
    path: "/app/settings",
    icon: Settings,
  },
];

// ==========================================
// FACULTY PORTAL NAVIGATION
// ==========================================

const FACULTY_LINKS = [
  {
    label: "Faculty Dashboard",
    path: "/app/faculty/dashboard",
    icon: LayoutDashboard,
  },
  {
    label: "Assigned Courses",
    path: "/app/faculty/demo/courses",
    icon: BookOpen,
  },
  {
    label: "Assigned Students",
    path: "/app/faculty/demo/students",
    icon: Users,
  },
  {
    label: "Attendance Management",
    path: "/app/faculty/demo/attendance",
    icon: CalendarCheck,
  },
  {
    label: "Marks Entry & Performance",
    path: "/app/faculty/demo/marks",
    icon: Award,
  },
  {
    label: "Examination Schedule",
    path: "/app/faculty/demo/examinations",
    icon: FileSpreadsheet,
  },
  {
    label: "Academic Notices",
    path: "/app/faculty/demo/notices",
    icon: BellRing,
  },
  {
    label: "Faculty Profile",
    path: "/app/profile",
    icon: User,
  },
];

const FACULTY_UPCOMING = [];

// ==========================================
// STUDENT PORTAL NAVIGATION
// ALL DEMO MODULES UNLOCKED
// ==========================================

const STUDENT_LINKS = [
  {
    label: "Academic Overview",
    path: "/app/student/dashboard",
    icon: LayoutDashboard,
  },
  {
    label: "My Courses",
    path: "/app/student/courses",
    icon: BookOpen,
  },
  {
    label: "My Attendance",
    path: "/app/student/attendance",
    icon: CalendarCheck,
  },
  {
    label: "My Examination Results",
    path: "/app/student/results",
    icon: Award,
  },
  {
    label: "My Fees",
    path: "/app/student/fees",
    icon: WalletCards,
  },
  {
    label: "Library Information",
    path: "/app/student/library",
    icon: Library,
  },
  {
    label: "College Notices",
    path: "/app/student/notices",
    icon: BellRing,
  },
  {
    label: "Student Profile",
    path: "/app/profile",
    icon: User,
  },
];

// ==========================================
// PORTAL DESIGN CONFIGURATION
// ==========================================

const PORTAL_CONFIG = {
  admin: {
    title: "Admin / Registrar Portal",
    brandIcon: ShieldCheck,

    gradient:
      "from-indigo-600 to-violet-600 shadow-indigo-500/20",

    roleText:
      "text-indigo-600 dark:text-indigo-400",

    activeNav:
      "bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-md shadow-indigo-500/20",

    avatar:
      "bg-indigo-100 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-300 border-indigo-200 dark:border-indigo-800",

    links: ADMIN_LINKS,
    upcoming: [],
  },

  faculty: {
    title: "Faculty Academic Portal",
    brandIcon: BookOpen,

    gradient:
      "from-emerald-600 to-teal-600 shadow-emerald-500/20",

    roleText:
      "text-emerald-600 dark:text-emerald-400",

    activeNav:
      "bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-md shadow-emerald-500/20",

    avatar:
      "bg-emerald-100 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800",

    links: FACULTY_LINKS,
    upcoming: FACULTY_UPCOMING,
  },

  student: {
    title: "Student Campus Portal",
    brandIcon: GraduationCap,

    gradient:
      "from-cyan-600 to-blue-600 shadow-cyan-500/20",

    roleText:
      "text-cyan-600 dark:text-cyan-400",

    activeNav:
      "bg-gradient-to-r from-cyan-600 to-blue-600 text-white shadow-md shadow-cyan-500/20",

    avatar:
      "bg-cyan-100 dark:bg-cyan-950 text-cyan-600 dark:text-cyan-300 border-cyan-200 dark:border-cyan-800",

    links: STUDENT_LINKS,
    upcoming: [],
  },

  neutral: {
    title: "Smart Campus Portal",
    brandIcon: Shield,

    gradient:
      "from-slate-600 to-slate-700 shadow-slate-500/20",

    roleText:
      "text-slate-600 dark:text-slate-400",

    activeNav:
      "bg-slate-800 text-white shadow-sm",

    avatar:
      "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700",

    links: [],
    upcoming: [],
  },
};

// ==========================================
// DETECT AUTHENTICATED PORTAL
// ==========================================

function resolvePortalKey(role) {
  const normalized = String(role || "")
    .trim()
    .toLowerCase();

  if (
    normalized === "super admin" ||
    normalized === "college admin"
  ) {
    return "admin";
  }

  if (normalized === "faculty") {
    return "faculty";
  }

  if (normalized === "student") {
    return "student";
  }

  return "neutral";
}

// ==========================================
// SIDEBAR COMPONENT
// ==========================================

export default function Sidebar({
  mobileOpen,
  setMobileOpen,
}) {
  const { user, logout } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const portalKey = resolvePortalKey(user?.role);
  const portal = PORTAL_CONFIG[portalKey];

  const BrandIcon = portal.brandIcon;

  // ========================================
  // LOGOUT
  // ========================================

  const handleLogout = () => {
    logout();

    showToast(
      "Logged out successfully",
      "info"
    );

    navigate("/login", { replace: true });
  };

  // ========================================
  // SIDEBAR CONTENT
  // ========================================

  const content = (
    <div className="flex h-full flex-col border-r border-slate-200/80 bg-white dark:border-slate-800 dark:bg-[#111827]">

      {/* BRAND HEADER */}

      <div className="flex items-center justify-between border-b border-slate-100 px-5 py-5 dark:border-slate-800">

        <div className="flex min-w-0 items-center gap-3">

          <div
            className={`
              flex h-10 w-10 shrink-0
              items-center justify-center
              rounded-xl bg-gradient-to-tr
              text-white shadow-md
              ${portal.gradient}
            `}
          >
            <BrandIcon className="h-5 w-5" />
          </div>

          <div className="min-w-0">

            <h1 className="truncate text-sm font-extrabold tracking-tight text-slate-900 dark:text-white">
              Smart Campus OS
            </h1>

            <p
              className={`
                truncate text-[10px]
                font-bold uppercase
                tracking-wider
                ${portal.roleText}
              `}
            >
              {portal.title}
            </p>

          </div>
        </div>

        {mobileOpen && (
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            aria-label="Close navigation"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 lg:hidden"
          >
            <X className="h-5 w-5" />
          </button>
        )}

      </div>

      {/* ====================================
          ACTIVE NAVIGATION
      ==================================== */}

      <nav
        aria-label="Portal navigation"
        className="flex-1 space-y-1 overflow-y-auto px-3 py-4"
      >
        {portal.links.map((item) => {
          const Icon = item.icon;

          return (
            <NavLink
              key={item.path}
              to={item.path}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `
                flex items-center gap-3
                rounded-xl px-3.5 py-2.5
                text-xs font-bold
                transition-all duration-200

                ${
                  isActive
                    ? portal.activeNav
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/80 dark:hover:text-white"
                }
                `
              }
            >
              <Icon className="h-4 w-4 shrink-0" />

              <span className="truncate">
                {item.label}
              </span>
            </NavLink>
          );
        })}

        {/* ==================================
            FACULTY UPCOMING MODULES

            Student modules are now unlocked.
        ================================== */}

        {portal.upcoming.length > 0 && (
          <div className="mt-4 border-t border-slate-100 pt-4 dark:border-slate-800">

            <p className="px-3.5 pb-2 text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
              Upcoming Portal Modules
            </p>

            <div className="space-y-1">

              {portal.upcoming.map((module) => {
                const Icon = module.icon;

                return (
                  <div
                    key={module.label}
                    title={`Scheduled for ${module.phase}`}
                    className="flex cursor-not-allowed items-center justify-between gap-2 rounded-xl px-3.5 py-2 text-xs font-medium text-slate-400 opacity-75 dark:text-slate-500"
                  >
                    <span className="flex min-w-0 items-center gap-3">

                      <Icon className="h-4 w-4 shrink-0" />

                      <span className="truncate">
                        {module.label}
                      </span>

                    </span>

                    <span className="inline-flex shrink-0 items-center gap-1 rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-500 dark:bg-slate-800 dark:text-slate-400">

                      <Lock className="h-2.5 w-2.5" />

                      {module.phase}

                    </span>
                  </div>
                );
              })}

            </div>
          </div>
        )}
      </nav>

      {/* ====================================
          USER PROFILE AND LOGOUT
      ==================================== */}

      <div className="border-t border-slate-100 bg-slate-50/50 p-4 dark:border-slate-800 dark:bg-slate-900/40">

        <div className="mb-3 flex items-center gap-3">

          <div
            className={`
              flex h-9 w-9 shrink-0
              items-center justify-center
              rounded-xl border text-xs
              font-bold
              ${portal.avatar}
            `}
          >
            {user?.avatarInitials || "SC"}
          </div>

          <div className="min-w-0 flex-1">

            <p className="truncate text-xs font-bold text-slate-900 dark:text-white">
              {user?.name || "Campus Member"}
            </p>

            <p className="truncate text-[11px] text-slate-500 dark:text-slate-400">
              {user?.email || "No email available"}
            </p>

          </div>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-rose-50 px-3 py-2 text-xs font-bold text-rose-600 transition-colors hover:bg-rose-100 dark:bg-rose-950/60 dark:text-rose-400 dark:hover:bg-rose-900/60"
        >
          <LogOut className="h-4 w-4" />
          Sign Out of Session
        </button>

      </div>
    </div>
  );

  // ========================================
  // DESKTOP AND MOBILE SIDEBAR
  // ========================================

  return (
    <>
      {/* DESKTOP */}

      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 lg:block">
        {content}
      </aside>

      {/* MOBILE */}

      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">

          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />

          <div className="relative z-10 h-full w-72 max-w-full">
            {content}
          </div>

        </div>
      )}
    </>
  );
}
