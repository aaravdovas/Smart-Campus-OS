// frontend/src/services/studentPortalService.js

import {
  buildStudentDatasetForUser,
  DEMO_ATTENDANCE_THRESHOLD,
  GRADING_SCALE_DOCUMENTATION,
} from "../data/studentDemoData";

/**
 * Determines whether Explicit Demo Mode is active.
 * - If VITE_STUDENT_DEMO_MODE is explicitly set to "false", Demo Mode is OFF (Backend API Mode).
 * - Otherwise (including VITE_STUDENT_DEMO_MODE="true" or unset during presentation), Demo Mode is ON.
 * - Also supports a runtime session override via sessionStorage ("SCOS_STUDENT_DEMO_MODE") for live toggling during demos.
 */
export function isStudentDemoMode() {
  if (typeof window !== "undefined") {
    const runtimeOverride = window.sessionStorage.getItem("SCOS_STUDENT_DEMO_MODE");
    if (runtimeOverride === "true") return true;
    if (runtimeOverride === "false") return false;
  }

  const envFlag = import.meta.env?.VITE_STUDENT_DEMO_MODE;
  if (envFlag !== undefined && envFlag !== null && String(envFlag).trim() !== "") {
    return String(envFlag).toLowerCase() !== "false";
  }

  // Default to true so the DBMS presentation works out-of-the-box with zero config breakage
  return true;
}

/**
 * Allows switching between Demo Mode and Live API Mode during a presentation if needed.
 */
export function setStudentDemoModeOverride(enabled) {
  if (typeof window !== "undefined") {
    if (enabled === null || enabled === undefined) {
      window.sessionStorage.removeItem("SCOS_STUDENT_DEMO_MODE");
    } else {
      window.sessionStorage.setItem("SCOS_STUDENT_DEMO_MODE", enabled ? "true" : "false");
    }
  }
}

const API_BASE_URL = (import.meta.env?.VITE_API_URL || "/api").replace(/\/$/, "");

/**
 * Internal helper for authenticated Express API requests in Mode B.
 * Never fabricates JWT tokens and never falls back to fictional data on failure.
 */
async function fetchFromStudentBackend(endpoint, user = null, options = {}) {
  const token =
    user?.token ||
    (typeof window !== "undefined" ? window.localStorage.getItem("token") : null);

  const headers = {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    let errorMessage = `Backend API returned HTTP ${response.status}`;
    try {
      const errBody = await response.json();
      if (errBody?.message || errBody?.error) {
        errorMessage = errBody.message || errBody.error;
      }
    } catch {
      // Ignore JSON parse error on non-JSON response
    }
    const error = new Error(errorMessage);
    error.status = response.status;
    throw error;
  }

  return response.json();
}

/**
 * Small simulated delay in Demo Mode (120ms) so loading skeletons are testable and smooth.
 */
function delay(ms = 120) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export const studentPortalService = {
  isDemoMode: isStudentDemoMode,
  setDemoModeOverride: setStudentDemoModeOverride,
  getAttendanceThreshold: () => DEMO_ATTENDANCE_THRESHOLD,
  getGradingScale: () => GRADING_SCALE_DOCUMENTATION,

  /**
   * 1. Fetch Dashboard Overview
   */
  async getDashboardOverview(user = null) {
    if (isStudentDemoMode()) {
      await delay();
      const dataset = buildStudentDatasetForUser(user);
      return {
        isDemo: true,
        profile: dataset.profile,
        summaryMetrics: dataset.summaryMetrics,
        courses: dataset.courses,
        attendanceData: dataset.attendanceData,
        resultsData: dataset.resultsData,
        feesData: dataset.feesData,
        notices: dataset.notices.slice(0, 4),
        upcomingExams: dataset.upcomingExams,
        academicEvents: dataset.academicEvents,
      };
    }

    const data = await fetchFromStudentBackend("/student/dashboard", user);
    return { ...data, isDemo: false };
  },

  /**
   * 2. Fetch Enrolled Courses
   */
  async getCourses(user = null) {
    if (isStudentDemoMode()) {
      await delay();
      const dataset = buildStudentDatasetForUser(user);
      return {
        isDemo: true,
        profile: dataset.profile,
        summaryMetrics: dataset.summaryMetrics,
        courses: dataset.courses,
      };
    }

    const data = await fetchFromStudentBackend("/student/courses", user);
    return { ...data, isDemo: false };
  },

  /**
   * 3. Fetch Single Course Details by Code or ID
   */
  async getCourseByCodeOrId(courseIdentifier, user = null) {
    if (isStudentDemoMode()) {
      await delay();
      const dataset = buildStudentDatasetForUser(user);
      const normalized = String(courseIdentifier || "").trim().toUpperCase();
      const matchedCourse =
        dataset.courses.find(
          (c) =>
            c.code.toUpperCase() === normalized ||
            c.id.toUpperCase() === normalized
        ) || null;

      return {
        isDemo: true,
        profile: dataset.profile,
        course: matchedCourse,
        allCourses: dataset.courses,
      };
    }

    const data = await fetchFromStudentBackend(
      `/student/courses/${encodeURIComponent(courseIdentifier)}`,
      user
    );
    return { ...data, isDemo: false };
  },

  /**
   * 4. Fetch Attendance Dashboard Data
   */
  async getAttendance(user = null) {
    if (isStudentDemoMode()) {
      await delay();
      const dataset = buildStudentDatasetForUser(user);
      return {
        isDemo: true,
        profile: dataset.profile,
        attendanceData: dataset.attendanceData,
        courses: dataset.courses,
      };
    }

    const data = await fetchFromStudentBackend("/student/attendance", user);
    return { ...data, isDemo: false };
  },

  /**
   * 5. Fetch Examination Results Data
   */
  async getResults(user = null) {
    if (isStudentDemoMode()) {
      await delay();
      const dataset = buildStudentDatasetForUser(user);
      return {
        isDemo: true,
        profile: dataset.profile,
        resultsData: dataset.resultsData,
        gradingScale: GRADING_SCALE_DOCUMENTATION,
      };
    }

    const data = await fetchFromStudentBackend("/student/results", user);
    return { ...data, isDemo: false };
  },

  /**
   * 6. Fetch Student Fees Data
   */
  async getFees(user = null) {
    if (isStudentDemoMode()) {
      await delay();
      const dataset = buildStudentDatasetForUser(user);
      return {
        isDemo: true,
        profile: dataset.profile,
        feesData: dataset.feesData,
      };
    }

    const data = await fetchFromStudentBackend("/student/fees", user);
    return { ...data, isDemo: false };
  },

  /**
   * 7. Fetch Library Catalog & Issued Books
   */
  async getLibraryData(user = null) {
    if (isStudentDemoMode()) {
      await delay();
      const dataset = buildStudentDatasetForUser(user);
      return {
        isDemo: true,
        profile: dataset.profile,
        libraryData: dataset.libraryData,
      };
    }

    const data = await fetchFromStudentBackend("/student/library", user);
    return { ...data, isDemo: false };
  },

  /**
   * 8. Fetch College Notices
   */
  async getNotices(user = null) {
    if (isStudentDemoMode()) {
      await delay();
      const dataset = buildStudentDatasetForUser(user);
      return {
        isDemo: true,
        profile: dataset.profile,
        notices: dataset.notices,
      };
    }

    const data = await fetchFromStudentBackend("/student/notices", user);
    return { ...data, isDemo: false };
  },

  /**
   * 9. Fetch Student Profile
   */
  async getProfile(user = null) {
    if (isStudentDemoMode()) {
      await delay();
      const dataset = buildStudentDatasetForUser(user);
      return {
        isDemo: true,
        profile: dataset.profile,
        summaryMetrics: dataset.summaryMetrics,
      };
    }

    const data = await fetchFromStudentBackend("/student/profile", user);
    return { ...data, isDemo: false };
  },
};

export default studentPortalService;