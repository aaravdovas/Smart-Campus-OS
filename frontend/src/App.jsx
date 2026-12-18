
import React from "react";
import {
  Routes,
  Route,
  Navigate,
  useNavigate,
} from "react-router-dom";

// ==========================================
// ORIGINAL INTRO AND AUTHENTICATION
// ==========================================

import SmartCampusIntro from "./pages/Intro/SmartCampusIntro";
import LoginPage from "./pages/Login/LoginPage";
import { useAuth } from "./context/AuthContext";

// ==========================================
// MAIN APPLICATION LAYOUT
// ==========================================

import AppLayout from "./components/layout/AppLayout";

// ==========================================
// ROLE-SPECIFIC DASHBOARDS
// ==========================================

import AdminDashboardPage from "./pages/Dashboard/AdminDashboardPage";
import FacultyDashboardPage from "./pages/Dashboard/FacultyDashboardPage";
import FacultyCoursesPage from "./pages/Faculty/FacultyCoursesPage";
import FacultyDemoPage from "./pages/Faculty/FacultyDemoPage";
import AssignedCoursesPage from "./pages/Faculty/AssignedCoursesPage";
import CourseWorkspace from "./pages/Faculty/CourseWorkspace";

// Keep the currently working Academic Overview
import StudentDashboardPage from "./pages/student/StudentDashboardDemoPage";

// ==========================================
// STUDENT PORTAL MODULES
// IMPORTANT: "student" folder is lowercase
// ==========================================

import StudentCoursesPage from "./pages/student/StudentCoursesPage";
import StudentAttendancePage from "./pages/student/StudentAttendancePage";
import StudentResultsPage from "./pages/student/StudentResultsPage";
import StudentFeesPage from "./pages/student/StudentFeesPage";
import StudentLibraryPage from "./pages/student/StudentLibraryPage";
import StudentNoticesPage from "./pages/student/StudentNoticesPage";

// ==========================================
// EXISTING ADMIN PAGES
// ==========================================

import ApprovalsPage from "./pages/Approvals/ApprovalsPage";
import StudentsPage from "./pages/Students/StudentsPage";
import FacultyPage from "./pages/Faculty/FacultyPage";
import DepartmentsPage from "./pages/Departments/DepartmentsPage";
import CoursesPage from "./pages/Courses/CoursesPage";

import AttendancePage from "./pages/Attendance/AttendancePage";
import ExaminationsPage from "./pages/Examinations/ExaminationsPage";
import ResultsPage from "./pages/Results/ResultsPage";

import FeesPage from "./pages/Fees/FeesPage";
import LibraryPage from "./pages/Library/LibraryPage";

import NoticesPage from "./pages/Notices/NoticesPage";
import ReportsPage from "./pages/Reports/ReportsPage";

import ProfilePage from "./pages/Profile/ProfilePage";
import SettingsPage from "./pages/Settings/SettingsPage";

// ==========================================
// ROLE CONFIGURATION
// ==========================================

const ADMIN_ROLES = [
  "super admin",
  "college admin",
];

const FACULTY_ROLES = ["faculty"];

const STUDENT_ROLES = ["student"];

const ALL_AUTHENTICATED_ROLES = [
  ...ADMIN_ROLES,
  ...FACULTY_ROLES,
  ...STUDENT_ROLES,
];

export function normalizeRoleKey(role) {
  return String(role || "").trim().toLowerCase();
}

// ==========================================
// ROLE-BASED DASHBOARD REDIRECTION
// ==========================================

export function getRoleDashboardPath(role) {
  const normalized = normalizeRoleKey(role);

  if (ADMIN_ROLES.includes(normalized)) {
    return "/app/admin/dashboard";
  }

  if (FACULTY_ROLES.includes(normalized)) {
    return "/app/faculty/dashboard";
  }

  if (STUDENT_ROLES.includes(normalized)) {
    return "/app/student/dashboard";
  }

  return "/access-denied";
}

// ==========================================
// PROTECTED ROUTE
// ==========================================

function RoleProtectedRoute({
  allowedRoles,
  children,
}) {
  const { isAuthenticated, user } = useAuth();

  if (!isAuthenticated || !user) {
    return <Navigate to="/login" replace />;
  }

  const userRole = normalizeRoleKey(user.role);

  const allowed = allowedRoles.some(
    (role) => normalizeRoleKey(role) === userRole
  );

  if (!allowed) {
    return (
      <Navigate
        to={getRoleDashboardPath(user.role)}
        replace
      />
    );
  }

  return children;
}

// ==========================================
// LOGIN GATEWAY
// ==========================================

function LoginGateway() {
  const navigate = useNavigate();
  const { login, register } = useAuth();

  const handleSignIn = async ({
    identifier,
    password,
    selectedRole,
  }) => {
    const authenticatedUser = await login({
      identifier,
      password,
      selectedRole,
    });

    // Redirect using backend authenticated role
    const destination = getRoleDashboardPath(
      authenticatedUser?.role
    );

    navigate(destination, {
      replace: true,
    });
  };

  const handleRegistration = async (formData) => {
    return await register(formData);
  };

  return (
    <LoginPage
      onSignIn={handleSignIn}
      onRegister={handleRegistration}
      showDevToolbar={false}
    />
  );
}

// ==========================================
// ACCESS DENIED
// ==========================================

function AccessDeniedPage() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const handleSignOut = () => {
    logout();
    navigate("/login", { replace: true });
  };

  return (
    <main className="min-h-screen bg-slate-950 text-white flex items-center justify-center px-5">
      <div className="w-full max-w-lg rounded-3xl border border-rose-500/30 bg-slate-900 p-8 text-center">
        <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-500/10 text-3xl text-rose-400">
          !
        </div>

        <h1 className="text-2xl font-bold">
          Access Denied
        </h1>

        <p className="mt-3 text-sm leading-6 text-slate-300">
          Your account role is not recognized by
          Smart Campus OS. Please contact the
          institution administrator.
        </p>

        {user?.role && (
          <p className="mt-3 text-xs text-slate-400">
            Reported role: {user.role}
          </p>
        )}

        <button
          type="button"
          onClick={handleSignOut}
          className="mt-7 rounded-xl bg-rose-600 px-5 py-3 text-sm font-semibold text-white hover:bg-rose-500"
        >
          Sign Out and Return to Login
        </button>
      </div>
    </main>
  );
}

// ==========================================
// EXISTING ADMIN MANAGEMENT ROUTES
// ==========================================

const ADMIN_PAGES = [
  { path: "approvals", component: ApprovalsPage },
  { path: "students", component: StudentsPage },
  { path: "faculty", component: FacultyPage },
  { path: "departments", component: DepartmentsPage },
  { path: "courses", component: CoursesPage },
  { path: "attendance", component: AttendancePage },
  { path: "examinations", component: ExaminationsPage },
  { path: "results", component: ResultsPage },
  { path: "fees", component: FeesPage },
  { path: "library", component: LibraryPage },
  { path: "notices", component: NoticesPage },
  { path: "reports", component: ReportsPage },
  { path: "settings", component: SettingsPage },
];

// ==========================================
// STUDENT PORTAL ROUTES
// ==========================================

const STUDENT_PAGES = [
  {
    path: "student/dashboard",
    component: StudentDashboardPage,
  },
  {
    path: "student/courses",
    component: StudentCoursesPage,
  },
  {
    path: "student/attendance",
    component: StudentAttendancePage,
  },
  {
    path: "student/results",
    component: StudentResultsPage,
  },
  {
    path: "student/fees",
    component: StudentFeesPage,
  },
  {
    path: "student/library",
    component: StudentLibraryPage,
  },
  {
    path: "student/notices",
    component: StudentNoticesPage,
  },
];

// ==========================================
// MAIN APPLICATION
// ==========================================

export default function App() {
  const { isAuthenticated, user } = useAuth();

  const defaultDashboardPath = isAuthenticated
    ? getRoleDashboardPath(user?.role)
    : "/login";

  return (
    <Routes>
      {/* ORIGINAL 3D INTRO */}

      <Route
        path="/"
        element={<SmartCampusIntro />}
      />

      {/* LOGIN AND REGISTRATION */}

      <Route
        path="/login"
        element={
          isAuthenticated ? (
            <Navigate
              to={defaultDashboardPath}
              replace
            />
          ) : (
            <LoginGateway />
          )
        }
      />

      {/* ACCESS DENIED */}

      <Route
        path="/access-denied"
        element={<AccessDeniedPage />}
      />

      {/* MAIN PROTECTED LAYOUT */}

      <Route
        path="/app"
        element={
          isAuthenticated ? (
            <AppLayout />
          ) : (
            <Navigate to="/login" replace />
          )
        }
      >
        {/* DEFAULT REDIRECT */}

        <Route
          index
          element={
            <Navigate
              to={defaultDashboardPath}
              replace
            />
          }
        />

        <Route
          path="dashboard"
          element={
            <Navigate
              to={defaultDashboardPath}
              replace
            />
          }
        />

        {/* ADMIN DASHBOARD */}

        <Route
          path="admin/dashboard"
          element={
            <RoleProtectedRoute
              allowedRoles={ADMIN_ROLES}
            >
              <AdminDashboardPage />
            </RoleProtectedRoute>
          }
        />

      
{/* FACULTY DEMONSTRATION MODULES */}

        <Route
          path="faculty/demo/:module"
          element={
            <RoleProtectedRoute allowedRoles={FACULTY_ROLES}>
              <FacultyDemoPage />
            </RoleProtectedRoute>
          }
        />

        {/* FACULTY DASHBOARD */}

<Route
  path="faculty/dashboard"
  element={
    <RoleProtectedRoute allowedRoles={FACULTY_ROLES}>
      <FacultyDashboardPage />
    </RoleProtectedRoute>
  }
/>

{/* ASSIGNED COURSES - TEACHING WORKSPACE (DEMO) */}

        <Route
          path="faculty/demo/courses"
          element={
            <RoleProtectedRoute allowedRoles={FACULTY_ROLES}>
              <AssignedCoursesPage />
            </RoleProtectedRoute>
          }
        />

        {/* INDIVIDUAL FACULTY COURSE WORKSPACE */}

        <Route
          path="faculty/workspace/:courseId"
          element={
            <RoleProtectedRoute allowedRoles={FACULTY_ROLES}>
              <CourseWorkspace />
            </RoleProtectedRoute>
          }
        />

        {/* FACULTY ASSIGNED COURSES — NEW */}

<Route
  path="faculty/courses"
  element={
    <RoleProtectedRoute allowedRoles={FACULTY_ROLES}>
      <FacultyCoursesPage />
    </RoleProtectedRoute>
  }
/>


        {/* ===================================
            STUDENT PORTAL

            All seven Student pages are
            accessible only to Student role.
        =================================== */}

        {STUDENT_PAGES.map(({ path, component: Page }) => (
          <Route
            key={path}
            path={path}
            element={
              <RoleProtectedRoute
                allowedRoles={STUDENT_ROLES}
              >
                <Page />
              </RoleProtectedRoute>
            }
          />
        ))}

        {/* ===================================
            ADMIN MANAGEMENT MODULES

            Preserve existing Admin-only access.
        =================================== */}

        {ADMIN_PAGES.map(({ path, component: Page }) => (
          <Route
            key={path}
            path={path}
            element={
              <RoleProtectedRoute
                allowedRoles={ADMIN_ROLES}
              >
                <Page />
              </RoleProtectedRoute>
            }
          />
        ))}

        {/* SHARED USER PROFILE */}

        <Route
          path="profile"
          element={
            <RoleProtectedRoute
              allowedRoles={ALL_AUTHENTICATED_ROLES}
            >
              <ProfilePage />
            </RoleProtectedRoute>
          }
        />
      </Route>

      {/* FALLBACK ROUTE */}

      <Route
        path="*"
        element={
          <Navigate
            to={
              isAuthenticated
                ? defaultDashboardPath
                : "/"
            }
            replace
          />
        }
      />
    </Routes>
  );
}
