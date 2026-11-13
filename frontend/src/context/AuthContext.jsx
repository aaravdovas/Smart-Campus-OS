import React, {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

const AuthContext = createContext(null);

// The backend runs on port 5000.
// For deployment, configure VITE_API_URL in the frontend environment.
const API_BASE_URL = (
  import.meta.env.VITE_API_URL ||
  "http://localhost:5000/api"
).replace(/\/$/, "");

const AUTH_STORAGE_KEY = "smart_campus_auth_session_v2";

const SESSION_DURATION = 8 * 60 * 60 * 1000;

// Preserved for existing components that import DEMO_USERS.
// These records are NOT used to authenticate users.
export const DEMO_USERS = [
  {
    id: "USR-ADMIN-01",
    name: "Soham Ghosh",
    email: "admin@smartcampus.edu.in",
    role: "Super Admin",
    designation: "ERP Administrator",
    department: "Central Administration",
    employeeCode: "BWU/ADM/2026/01",
    avatarInitials: "SG",
  },
  {
    id: "USR-FAC-01",
    name: "Prof. Sourav Dasgupta",
    email: "faculty@smartcampus.edu.in",
    role: "Faculty",
    designation: "Associate Professor",
    department: "Computer Science & Engineering",
    employeeCode: "EMP-BWU-108",
    avatarInitials: "SD",
  },
  {
    id: "USR-STU-01",
    name: "Soham Ghosh",
    email: "soham.ghosh.aiml23@smartcampus.edu.in",
    role: "Student",
    designation: "B.Tech Student",
    department: "Computer Science & Engineering",
    employeeCode: "BWU/BTA/23/022",
    avatarInitials: "SG",
  },
];

// Preserve the actual database role.
function normalizeDashboardRole(role) {
  const normalized = String(role || "").toLowerCase();

  if (normalized === "super admin") return "Super Admin";
  if (normalized === "college admin") return "College Admin";
  if (normalized === "admin") return "Super Admin";
  if (normalized === "registrar") return "College Admin";
  if (normalized === "faculty") return "Faculty";
  if (normalized === "student") return "Student";

  return "Unknown";
}

function getInitials(name = "") {
  return (
    name
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .map((part) => part[0])
      .join("")
      .toUpperCase()
      .slice(0, 2) || "U"
  );
}

// Read a session saved in this browser tab.
function getSavedSession() {
  try {
    const saved = sessionStorage.getItem(AUTH_STORAGE_KEY);

    if (!saved) return null;

    const session = JSON.parse(saved);

    if (
      !session ||
      !session.token ||
      !session.expiresAt ||
      Date.now() >= session.expiresAt
    ) {
      sessionStorage.removeItem(AUTH_STORAGE_KEY);
      return null;
    }

    return session;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(getSavedSession);

  // Store the current session.
  useEffect(() => {
    try {
      if (user) {
        sessionStorage.setItem(
          AUTH_STORAGE_KEY,
          JSON.stringify(user)
        );
      } else {
        sessionStorage.removeItem(AUTH_STORAGE_KEY);
      }
    } catch {
      // The app can continue if browser storage is unavailable.
    }
  }, [user]);

  // Automatically clear the local session when it expires.
  useEffect(() => {
    if (!user?.expiresAt) return;

    const remaining = user.expiresAt - Date.now();

    if (remaining <= 0) {
      setUser(null);
      return;
    }

    const timer = window.setTimeout(() => {
      setUser(null);
    }, remaining);

    return () => window.clearTimeout(timer);
  }, [user?.expiresAt]);

  // ==========================================
  // REAL LOGIN — SQLITE BACKEND
  // ==========================================

  const login = async ({
    identifier,
    password,
    selectedRole,
  }) => {
    if (!identifier?.trim() || !password) {
      throw new Error(
        "Institutional ID/Email and password are required."
      );
    }

    let response;

    try {
      response = await fetch(
        `${API_BASE_URL}/auth/login`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            identifier: identifier.trim(),
            password,
            selectedRole,
          }),
        }
      );
    } catch {
      throw new Error(
        "Cannot connect to Smart Campus OS Backend. Please check whether the backend server is running."
      );
    }

    const data = await response
      .json()
      .catch(() => ({}));

    if (!response.ok || data.success === false) {
      const error = new Error(
        data.message ||
          data.error ||
          "Invalid institutional credentials."
      );

      error.status = response.status;
      error.registrationStatus =
        data.registrationStatus || null;

      throw error;
    }

    if (!data.token || !data.user) {
      throw new Error(
        "The authentication server returned an incomplete response."
      );
    }

    const backendUser = data.user;

    const sessionUser = {
      id: backendUser.id,

      name:
        backendUser.fullName ||
        backendUser.name ||
        "Campus Member",

      email: backendUser.email,

      // Always take the actual role from the backend.
      role: normalizeDashboardRole(backendUser.role),

      designation:
        backendUser.designation ||
        (backendUser.semester
          ? `B.Tech — Semester ${backendUser.semester}`
          : "Campus Member"),

      department:
        backendUser.department ||
        "University Campus",

      employeeCode:
        backendUser.institutionalId ||
        backendUser.employeeCode ||
        "",

      phone: backendUser.phone || "",

      location:
        backendUser.location ||
        "Kolkata, West Bengal, India",

      avatarInitials:
        backendUser.avatarInitials ||
        getInitials(
          backendUser.fullName ||
          backendUser.name ||
          ""
        ),

      token: data.token,

      loginTimestamp: new Date().toISOString(),

      expiresAt: Date.now() + SESSION_DURATION,
    };

    setUser(sessionUser);

    return sessionUser;
  };

  // ==========================================
  // ACCOUNT REGISTRATION
  // ==========================================

  const register = async (payload) => {
    let response;

    try {
      response = await fetch(
        `${API_BASE_URL}/auth/register`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
        }
      );
    } catch {
      throw new Error(
        "Cannot connect to Smart Campus OS Backend."
      );
    }

    const data = await response
      .json()
      .catch(() => ({}));

    if (!response.ok || data.success === false) {
      throw new Error(
        data.message ||
          data.error ||
          "Registration failed."
      );
    }

    return {
      status: data.status || "pending",
      user: data.user || null,
      message: data.message || "",
    };
  };

  // ==========================================
  // LEGACY COMPATIBILITY
  // ==========================================

  // Existing components can continue calling loginDemo().
  // It now performs real backend authentication.
  const loginDemo = async (
    email,
    password,
    selectedRole
  ) => {
    const role =
      selectedRole === "Super Admin" ||
      selectedRole === "College Admin"
        ? "admin"
        : selectedRole
          ? selectedRole.toLowerCase()
          : undefined;

    return login({
      identifier: email,
      password,
      selectedRole: role,
    });
  };

  // Update non-security-related profile display fields.
  const updateProfile = (updatedFields = {}) => {
    const allowedFields = [
      "name",
      "phone",
      "department",
      "designation",
      "location",
      "avatarInitials",
      "bio",
    ];

    const safeUpdates = {};

    for (const field of allowedFields) {
      if (
        Object.prototype.hasOwnProperty.call(
          updatedFields,
          field
        )
      ) {
        safeUpdates[field] = updatedFields[field];
      }
    }

    setUser((previous) =>
      previous
        ? { ...previous, ...safeUpdates }
        : previous
    );
  };

  // Demo role switching is disabled for real authentication.
  // Keep the function to avoid breaking old components.
  const switchDemoRole = () => {
    console.warn(
      "Demo role switching is disabled. Please sign in with the appropriate institutional account."
    );

    return false;
  };

  // ==========================================
  // LOGOUT
  // ==========================================

  const logout = () => {
    try {
      sessionStorage.removeItem(AUTH_STORAGE_KEY);
    } catch {
      // Continue logout even if storage is unavailable.
    }

    setUser(null);
  };

  const isAuthenticated = Boolean(
    user?.token &&
    user?.expiresAt &&
    Date.now() < user.expiresAt
  );

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated,

        login,
        register,
        loginDemo,

        logout,
        updateProfile,
        switchDemoRole,

        demoPresets: DEMO_USERS,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

// ==========================================
// CUSTOM AUTH HOOK
// ==========================================

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error(
      "useAuth must be used within an AuthProvider"
    );
  }

  return context;
}