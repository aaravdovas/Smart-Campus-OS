import React, { useState } from 'react';
import {
  GraduationCap,
  BookOpen,
  ShieldCheck,
  Eye,
  EyeOff,
  AlertCircle,
  CheckCircle2,
  Clock,
  XCircle,
  Loader2,
  ArrowRight,
  UserCheck,
  Mail,
  Lock,
  User,
  Building2,
  KeyRound,
  BadgeCheck,
  SlidersHorizontal
} from 'lucide-react';

const ROLE_CONFIG = {
  student: {
    id: 'student',
    label: 'Student',
    icon: GraduationCap,
    accent: 'cyan',
    idLabel: 'University Roll / Registration No.',
    idPlaceholder: 'e.g., BWU/BTA/23/022',
    emailPlaceholder: 'student@university.edu',
    glowClass: 'from-cyan-500/20 via-blue-500/5 to-transparent',
    borderGlow: 'border-cyan-500/30 shadow-[0_0_40px_-10px_rgba(6,182,212,0.25)]',
    tabActive: 'bg-cyan-500/15 text-cyan-300 border-cyan-500/40 shadow-[0_0_15px_rgba(6,182,212,0.2)]',
    inputFocus: 'focus:border-cyan-400/60 focus:ring-2 focus:ring-cyan-500/20',
    buttonClass: 'bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-semibold shadow-[0_0_25px_rgba(6,182,212,0.35)]',
    badgeClass: 'bg-cyan-500/10 text-cyan-300 border-cyan-500/30',
    iconColor: 'text-cyan-400'
  },
  faculty: {
    id: 'faculty',
    label: 'Faculty',
    icon: BookOpen,
    accent: 'emerald',
    idLabel: 'Faculty Employee ID',
    idPlaceholder: 'e.g., FAC-CSE-1084',
    emailPlaceholder: 'faculty@university.edu',
    glowClass: 'from-emerald-500/20 via-teal-500/5 to-transparent',
    borderGlow: 'border-emerald-500/30 shadow-[0_0_40px_-10px_rgba(16,185,129,0.25)]',
    tabActive: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40 shadow-[0_0_15px_rgba(16,185,129,0.2)]',
    inputFocus: 'focus:border-emerald-400/60 focus:ring-2 focus:ring-emerald-500/20',
    buttonClass: 'bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-slate-950 font-semibold shadow-[0_0_25px_rgba(16,185,129,0.35)]',
    badgeClass: 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30',
    iconColor: 'text-emerald-400'
  },
  admin: {
    id: 'admin',
    label: 'Admin / Registrar',
    icon: ShieldCheck,
    accent: 'amber',
    idLabel: 'Registrar / Admin ID',
    idPlaceholder: 'e.g., REG-ADM-014',
    emailPlaceholder: 'registrar@university.edu',
    glowClass: 'from-amber-500/20 via-orange-500/5 to-transparent',
    borderGlow: 'border-amber-500/30 shadow-[0_0_40px_-10px_rgba(245,158,11,0.25)]',
    tabActive: 'bg-amber-500/15 text-amber-300 border-amber-500/40 shadow-[0_0_15px_rgba(245,158,11,0.2)]',
    inputFocus: 'focus:border-amber-400/60 focus:ring-2 focus:ring-amber-500/20',
    buttonClass: 'bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-400 hover:to-orange-500 text-slate-950 font-semibold shadow-[0_0_25px_rgba(245,158,11,0.35)]',
    badgeClass: 'bg-amber-500/10 text-amber-300 border-amber-500/30',
    iconColor: 'text-amber-400'
  }
};

const DEPARTMENTS = [
  'Computer Science & Engineering (AI & ML)',
  'Computer Science & Engineering',
  'Electronics & Communication Engineering',
  'Electrical Engineering',
  'Mechanical Engineering',
  'Civil Engineering',
  'Management & Commerce',
  'Biotechnology & Life Sciences'
];

const SEMESTERS = [
  'Semester 1', 'Semester 2', 'Semester 3', 'Semester 4',
  'Semester 5', 'Semester 6', 'Semester 7', 'Semester 8'
];

const DESIGNATIONS = [
  'Assistant Professor',
  'Associate Professor',
  'Professor',
  'Head of Department (HOD)',
  'Visiting Faculty',
  'Lab Instructor / Research Fellow'
];

const ADMIN_OFFICES = [
  'Office of the Registrar',
  'Examination & Academic Cell',
  'Admissions & Enrollment',
  'Campus Operations & Administration',
  'Finance & Accounts Office'
];

export default function LoginPage({
  onSignIn,
  onRegister,
  onCheckStatus,
  showDevToolbar = true
}) {
  // Navigation & Role State
  const [authMode, setAuthMode] = useState('signin'); // 'signin' | 'register' | 'status'
  const [selectedRole, setSelectedRole] = useState('student'); // 'student' | 'faculty' | 'admin'
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Form Data State
  const [formData, setFormData] = useState({
    identifier: '',
    password: '',
    fullName: '',
    email: '',
    institutionalId: '',
    department: '',
    semester: '',
    designation: '',
    adminOffice: '',
    authorizationCode: '',
    confirmPassword: ''
  });

  // Validation & Backend / API State
  const [fieldErrors, setFieldErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [apiError, setApiError] = useState(null);
  const [registrationStatus, setRegistrationStatus] = useState('pending'); // 'pending' | 'approved' | 'rejected'
  const [submittedRecord, setSubmittedRecord] = useState(null);

  // Optional UI State Preview Drawer (can be disabled via showDevToolbar={false})
  const [devDrawerOpen, setDevDrawerOpen] = useState(false);

  const currentTheme = ROLE_CONFIG[selectedRole];
  const RoleIcon = currentTheme.icon;

  // Handle input updates & clear specific field errors
  const handleInputChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (fieldErrors[field]) {
      setFieldErrors((prev) => {
        const updated = { ...prev };
        delete updated[field];
        return updated;
      });
    }
    if (apiError) setApiError(null);
  };

  // Switch between Sign In, Create Account, and Status tabs
  const handleModeSwitch = (mode) => {
    setAuthMode(mode);
    setFieldErrors({});
    setApiError(null);
  };

  // Switch between Student, Faculty, and Admin / Registrar
  const handleRoleSwitch = (role) => {
    setSelectedRole(role);
    setFieldErrors({});
    setApiError(null);
  };

  // Client-Side Synchronous Validation
  const validateSignIn = () => {
    const errors = {};
    if (!formData.identifier.trim()) {
      errors.identifier = 'Institutional ID or email is required.';
    }
    if (!formData.password) {
      errors.password = 'Password is required.';
    }
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const validateRegistration = () => {
    const errors = {};
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!formData.fullName.trim() || formData.fullName.trim().length < 3) {
      errors.fullName = 'Enter your full legal name.';
    }
    if (!formData.email.trim() || !emailRegex.test(formData.email.trim())) {
      errors.email = 'Enter a valid institutional email address.';
    }
    if (!formData.institutionalId.trim()) {
      errors.institutionalId = `${currentTheme.idLabel} is required.`;
    }

    if (selectedRole === 'student') {
      if (!formData.department) errors.department = 'Select your academic department.';
      if (!formData.semester) errors.semester = 'Select your current semester.';
    }

    if (selectedRole === 'faculty') {
      if (!formData.department) errors.department = 'Select your assigned department.';
      if (!formData.designation) errors.designation = 'Select your faculty designation.';
    }

    if (selectedRole === 'admin') {
      if (!formData.adminOffice) errors.adminOffice = 'Select your administrative office.';
      if (!formData.authorizationCode.trim()) {
        errors.authorizationCode = 'Institution Authorization Code is required for Admin registration.';
      }
    }

    if (!formData.password || formData.password.length < 8) {
      errors.password = 'Password must be at least 8 characters.';
    }
    if (formData.password !== formData.confirmPassword) {
      errors.confirmPassword = 'Passwords do not match.';
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // Form Submission Handlers (Ready for AuthContext / SQLite Backend)
  const handleSignInSubmit = async (e) => {
    e.preventDefault();
    setApiError(null);

    if (!validateSignIn()) return;

    if (typeof onSignIn === 'function') {
      try {
        setIsLoading(true);
        await onSignIn({
          identifier: formData.identifier.trim(),
          password: formData.password,
          selectedRole
        });
      } catch (err) {
        setApiError(err?.message || 'Unable to sign in. Please verify your credentials.');
      } finally {
        setIsLoading(false);
      }
    } else {
      // No fake setTimeout success; informs developer to connect AuthContext.login()
      setApiError(
        'Backend authentication handler (AuthContext.login) is not connected in this standalone UI preview.'
      );
    }
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    setApiError(null);

    if (!validateRegistration()) return;

    const payload = {
      role: selectedRole,
      fullName: formData.fullName.trim(),
      email: formData.email.trim(),
      institutionalId: formData.institutionalId.trim(),
      department: selectedRole !== 'admin' ? formData.department : undefined,
      semester: selectedRole === 'student'
  ? Number(formData.semester.replace('Semester ', ''))
  : undefined,
      designation: selectedRole === 'faculty' ? formData.designation : undefined,
      adminOffice: selectedRole === 'admin' ? formData.adminOffice : undefined,
      authorizationCode: selectedRole === 'admin' ? formData.authorizationCode.trim() : undefined,
      password: formData.password
    };

    if (typeof onRegister === 'function') {
      try {
        setIsLoading(true);
        const response = await onRegister(payload);
        setSubmittedRecord({
          fullName: payload.fullName,
          email: payload.email,
          institutionalId: payload.institutionalId,
          role: selectedRole,
          departmentOrOffice: payload.department || payload.adminOffice
        });
        setRegistrationStatus(response?.status || 'pending');
        setAuthMode('status');
      } catch (err) {
        setApiError(err?.message || 'Registration failed. Please check your details and try again.');
      } finally {
        setIsLoading(false);
      }
    } else {
      // Preview transition to Registration Status view when testing UI standalone
      setSubmittedRecord({
        fullName: payload.fullName,
        email: payload.email,
        institutionalId: payload.institutionalId,
        role: selectedRole,
        departmentOrOffice: payload.department || payload.adminOffice
      });
      setRegistrationStatus('pending');
      setAuthMode('status');
    }
  };

  const headerTitle =
    authMode === 'signin'
      ? 'Welcome Back'
      : authMode === 'register'
      ? 'Create Account'
      : 'Registration Status';

  const headerSubtitle =
    authMode === 'signin'
      ? 'Sign in with your university credentials to access your portal.'
      : authMode === 'register'
      ? 'Submit your institutional details for account verification.'
      : 'Review the institutional verification status of your account.';

  return (
    <div className="min-h-screen w-full bg-[#020617] text-slate-100 flex items-center justify-center p-4 sm:p-6 relative overflow-hidden select-none">
      {/* Subtle Role-Based Ambient Radial Glow */}
      <div
        className={`pointer-events-none fixed inset-0 bg-radial ${currentTheme.glowClass} opacity-60 transition-all duration-500`}
        style={{
          background:
            selectedRole === 'student'
              ? 'radial-gradient(circle at 50% 25%, rgba(6, 182, 212, 0.14), rgba(2, 6, 23, 0) 65%)'
              : selectedRole === 'faculty'
              ? 'radial-gradient(circle at 50% 25%, rgba(16, 185, 129, 0.14), rgba(2, 6, 23, 0) 65%)'
              : 'radial-gradient(circle at 50% 25%, rgba(245, 158, 11, 0.14), rgba(2, 6, 23, 0) 65%)'
        }}
      />

      {/* Centered Glassmorphism Portal Card */}
      <main
        className={`relative z-10 w-full max-w-[480px] rounded-2xl bg-slate-900/70 backdrop-blur-2xl border ${currentTheme.borderGlow} p-6 sm:p-8 transition-all duration-300`}
      >
        {/* Top Row: Portal Identity Badge & Mode Switcher (Sign In / Create Account) */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
          <div
            className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium border ${currentTheme.badgeClass} transition-colors duration-300`}
          >
            <RoleIcon className="w-3.5 h-3.5" />
            <span>Smart Campus OS</span>
          </div>

          <div className="inline-flex rounded-lg bg-slate-950/80 p-1 border border-slate-800/80">
            <button
              type="button"
              onClick={() => handleModeSwitch('signin')}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all ${
                authMode === 'signin'
                  ? 'bg-slate-800 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => handleModeSwitch('register')}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all ${
                authMode === 'register'
                  ? 'bg-slate-800 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Create Account
            </button>
          </div>
        </div>

        {/* Dynamic Heading */}
        <div className="mb-6">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
            {headerTitle}
          </h1>
          <p className="text-sm text-slate-400 mt-1">{headerSubtitle}</p>
        </div>

        {/* Role Selector Tabs (Student / Faculty / Admin & Registrar) */}
        {authMode !== 'status' && (
          <div className="mb-6">
            <label className="block text-xs font-medium uppercase tracking-wider text-slate-400 mb-2">
              Select Portal Role
            </label>
            <div className="grid grid-cols-3 gap-2 p-1.5 rounded-xl bg-slate-950/90 border border-slate-800/80">
              {Object.values(ROLE_CONFIG).map((role) => {
                const Icon = role.icon;
                const isActive = selectedRole === role.id;
                return (
                  <button
                    key={role.id}
                    type="button"
                    onClick={() => handleRoleSwitch(role.id)}
                    className={`flex flex-col sm:flex-row items-center justify-center gap-1.5 py-2.5 px-2 rounded-lg text-xs font-medium border transition-all duration-200 ${
                      isActive
                        ? role.tabActive
                        : 'border-transparent text-slate-400 hover:text-slate-200 hover:bg-slate-900/60'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span className="truncate">{role.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* API / Backend Error Alert Banner */}
        {apiError && (
          <div
            role="alert"
            className="mb-5 flex items-start gap-2.5 rounded-xl bg-rose-500/10 border border-rose-500/30 px-3.5 py-3 text-xs text-rose-200"
          >
            <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
            <div className="flex-1 leading-relaxed">{apiError}</div>
          </div>
        )}

        {/* ========================================================= */}
        {/* 1. SIGN IN FORM                                           */}
        {/* ========================================================= */}
        {authMode === 'signin' && (
          <form onSubmit={handleSignInSubmit} noValidate className="space-y-4">
            {/* Institutional Identifier or Email */}
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                {currentTheme.idLabel} or Email
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={formData.identifier}
                  onChange={(e) => handleInputChange('identifier', e.target.value)}
                  placeholder={currentTheme.idPlaceholder}
                  disabled={isLoading}
                  autoComplete="username"
                  className={`w-full rounded-xl bg-slate-950/80 border ${
                    fieldErrors.identifier ? 'border-rose-500/60' : 'border-slate-800'
                  } pl-10 pr-4 py-2.5 text-sm text-white placeholder-slate-500 outline-none transition-all ${
                    currentTheme.inputFocus
                  }`}
                />
              </div>
              {fieldErrors.identifier && (
                <p className="mt-1.5 text-xs text-rose-400">{fieldErrors.identifier}</p>
              )}
            </div>

            {/* Password */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-medium text-slate-300">
                  Password
                </label>
                <button
                  type="button"
                  onClick={() =>
                    setApiError('Contact your Department or Registrar Office to reset your institutional password.')
                  }
                  className="text-xs text-slate-400 hover:text-slate-200 transition-colors"
                >
                  Forgot password?
                </button>
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={formData.password}
                  onChange={(e) => handleInputChange('password', e.target.value)}
                  placeholder="Enter your password"
                  disabled={isLoading}
                  autoComplete="current-password"
                  className={`w-full rounded-xl bg-slate-950/80 border ${
                    fieldErrors.password ? 'border-rose-500/60' : 'border-slate-800'
                  } pl-10 pr-10 py-2.5 text-sm text-white placeholder-slate-500 outline-none transition-all ${
                    currentTheme.inputFocus
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200 p-1"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {fieldErrors.password && (
                <p className="mt-1.5 text-xs text-rose-400">{fieldErrors.password}</p>
              )}
            </div>

            {/* Primary Sign In CTA */}
            <button
              type="submit"
              disabled={isLoading}
              className={`w-full mt-2 py-2.5 px-4 rounded-xl text-sm flex items-center justify-center gap-2 transition-all duration-200 disabled:opacity-60 disabled:cursor-not-allowed ${currentTheme.buttonClass}`}
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Signing In...</span>
                </>
              ) : (
                <>
                  <span>Sign In</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>

            {/* Footer Links */}
            <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-400">
              <span>New to Smart Campus OS?</span>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => handleModeSwitch('status')}
                  className="text-slate-400 hover:text-slate-200 underline-offset-4 hover:underline"
                >
                  Check Status
                </button>
                <button
                  type="button"
                  onClick={() => handleModeSwitch('register')}
                  className={`font-medium ${currentTheme.iconColor} hover:underline underline-offset-4`}
                >
                  Create Account
                </button>
              </div>
            </div>
          </form>
        )}

        {/* ========================================================= */}
        {/* 2. CREATE ACCOUNT FORM (Role-Specific Registration)       */}
        {/* ========================================================= */}
        {authMode === 'register' && (
          <form onSubmit={handleRegisterSubmit} noValidate className="space-y-3.5">
            {/* Full Name */}
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">
                Full Name
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={formData.fullName}
                  onChange={(e) => handleInputChange('fullName', e.target.value)}
                  placeholder="Enter your full name"
                  disabled={isLoading}
                  className={`w-full rounded-xl bg-slate-950/80 border ${
                    fieldErrors.fullName ? 'border-rose-500/60' : 'border-slate-800'
                  } pl-10 pr-4 py-2 text-sm text-white placeholder-slate-500 outline-none transition-all ${
                    currentTheme.inputFocus
                  }`}
                />
              </div>
              {fieldErrors.fullName && (
                <p className="mt-1 text-xs text-rose-400">{fieldErrors.fullName}</p>
              )}
            </div>

            {/* Institutional Email & Role ID (2-Column Grid on Tablet/Desktop) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  Institutional Email
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => handleInputChange('email', e.target.value)}
                    placeholder={currentTheme.emailPlaceholder}
                    disabled={isLoading}
                    className={`w-full rounded-xl bg-slate-950/80 border ${
                      fieldErrors.email ? 'border-rose-500/60' : 'border-slate-800'
                    } pl-9 pr-3 py-2 text-sm text-white placeholder-slate-500 outline-none transition-all ${
                      currentTheme.inputFocus
                    }`}
                  />
                </div>
                {fieldErrors.email && (
                  <p className="mt-1 text-xs text-rose-400">{fieldErrors.email}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  {currentTheme.idLabel}
                </label>
                <div className="relative">
                  <BadgeCheck className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={formData.institutionalId}
                    onChange={(e) => handleInputChange('institutionalId', e.target.value)}
                    placeholder={currentTheme.idPlaceholder}
                    disabled={isLoading}
                    className={`w-full rounded-xl bg-slate-950/80 border ${
                      fieldErrors.institutionalId ? 'border-rose-500/60' : 'border-slate-800'
                    } pl-9 pr-3 py-2 text-sm text-white placeholder-slate-500 outline-none transition-all ${
                      currentTheme.inputFocus
                    }`}
                  />
                </div>
                {fieldErrors.institutionalId && (
                  <p className="mt-1 text-xs text-rose-400">{fieldErrors.institutionalId}</p>
                )}
              </div>
            </div>

            {/* ROLE-SPECIFIC FIELDS: STUDENT */}
            {selectedRole === 'student' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">
                    Department
                  </label>
                  <select
                    value={formData.department}
                    onChange={(e) => handleInputChange('department', e.target.value)}
                    disabled={isLoading}
                    className={`w-full rounded-xl bg-slate-950/80 border ${
                      fieldErrors.department ? 'border-rose-500/60' : 'border-slate-800'
                    } px-3 py-2 text-sm text-white outline-none transition-all ${
                      currentTheme.inputFocus
                    }`}
                  >
                    <option value="" className="bg-slate-900 text-slate-400">
                      Select Department
                    </option>
                    {DEPARTMENTS.map((dept) => (
                      <option key={dept} value={dept} className="bg-slate-900 text-white">
                        {dept}
                      </option>
                    ))}
                  </select>
                  {fieldErrors.department && (
                    <p className="mt-1 text-xs text-rose-400">{fieldErrors.department}</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">
                    Current Semester
                  </label>
                  <select
                    value={formData.semester}
                    onChange={(e) => handleInputChange('semester', e.target.value)}
                    disabled={isLoading}
                    className={`w-full rounded-xl bg-slate-950/80 border ${
                      fieldErrors.semester ? 'border-rose-500/60' : 'border-slate-800'
                    } px-3 py-2 text-sm text-white outline-none transition-all ${
                      currentTheme.inputFocus
                    }`}
                  >
                    <option value="" className="bg-slate-900 text-slate-400">
                      Select Semester
                    </option>
                    {SEMESTERS.map((sem) => (
                      <option key={sem} value={sem} className="bg-slate-900 text-white">
                        {sem}
                      </option>
                    ))}
                  </select>
                  {fieldErrors.semester && (
                    <p className="mt-1 text-xs text-rose-400">{fieldErrors.semester}</p>
                  )}
                </div>
              </div>
            )}

            {/* ROLE-SPECIFIC FIELDS: FACULTY */}
            {selectedRole === 'faculty' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">
                    Department
                  </label>
                  <select
                    value={formData.department}
                    onChange={(e) => handleInputChange('department', e.target.value)}
                    disabled={isLoading}
                    className={`w-full rounded-xl bg-slate-950/80 border ${
                      fieldErrors.department ? 'border-rose-500/60' : 'border-slate-800'
                    } px-3 py-2 text-sm text-white outline-none transition-all ${
                      currentTheme.inputFocus
                    }`}
                  >
                    <option value="" className="bg-slate-900 text-slate-400">
                      Select Department
                    </option>
                    {DEPARTMENTS.map((dept) => (
                      <option key={dept} value={dept} className="bg-slate-900 text-white">
                        {dept}
                      </option>
                    ))}
                  </select>
                  {fieldErrors.department && (
                    <p className="mt-1 text-xs text-rose-400">{fieldErrors.department}</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">
                    Designation
                  </label>
                  <select
                    value={formData.designation}
                    onChange={(e) => handleInputChange('designation', e.target.value)}
                    disabled={isLoading}
                    className={`w-full rounded-xl bg-slate-950/80 border ${
                      fieldErrors.designation ? 'border-rose-500/60' : 'border-slate-800'
                    } px-3 py-2 text-sm text-white outline-none transition-all ${
                      currentTheme.inputFocus
                    }`}
                  >
                    <option value="" className="bg-slate-900 text-slate-400">
                      Select Designation
                    </option>
                    {DESIGNATIONS.map((des) => (
                      <option key={des} value={des} className="bg-slate-900 text-white">
                        {des}
                      </option>
                    ))}
                  </select>
                  {fieldErrors.designation && (
                    <p className="mt-1 text-xs text-rose-400">{fieldErrors.designation}</p>
                  )}
                </div>
              </div>
            )}

            {/* ROLE-SPECIFIC FIELDS: ADMIN / REGISTRAR */}
            {selectedRole === 'admin' && (
              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">
                    Administrative Office
                  </label>
                  <div className="relative">
                    <Building2 className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <select
                      value={formData.adminOffice}
                      onChange={(e) => handleInputChange('adminOffice', e.target.value)}
                      disabled={isLoading}
                      className={`w-full rounded-xl bg-slate-950/80 border ${
                        fieldErrors.adminOffice ? 'border-rose-500/60' : 'border-slate-800'
                      } pl-10 pr-3 py-2 text-sm text-white outline-none transition-all ${
                        currentTheme.inputFocus
                      }`}
                    >
                      <option value="" className="bg-slate-900 text-slate-400">
                        Select Administrative Office
                      </option>
                      {ADMIN_OFFICES.map((office) => (
                        <option key={office} value={office} className="bg-slate-900 text-white">
                          {office}
                        </option>
                      ))}
                    </select>
                  </div>
                  {fieldErrors.adminOffice && (
                    <p className="mt-1 text-xs text-rose-400">{fieldErrors.adminOffice}</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-medium text-amber-300/90 mb-1">
                    Institution Authorization Code
                  </label>
                  <div className="relative">
                    <KeyRound className="w-4 h-4 text-amber-400/80 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="password"
                      value={formData.authorizationCode}
                      onChange={(e) => handleInputChange('authorizationCode', e.target.value)}
                      placeholder="Issued by University Registrar"
                      disabled={isLoading}
                      className={`w-full rounded-xl bg-slate-950/80 border ${
                        fieldErrors.authorizationCode ? 'border-rose-500/60' : 'border-amber-500/30'
                      } pl-10 pr-4 py-2 text-sm text-white placeholder-slate-500 outline-none transition-all ${
                        currentTheme.inputFocus
                      }`}
                    />
                  </div>
                  {fieldErrors.authorizationCode && (
                    <p className="mt-1 text-xs text-rose-400">{fieldErrors.authorizationCode}</p>
                  )}
                </div>
              </div>
            )}

            {/* Password & Confirm Password */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={formData.password}
                    onChange={(e) => handleInputChange('password', e.target.value)}
                    placeholder="Min. 8 characters"
                    disabled={isLoading}
                    autoComplete="new-password"
                    className={`w-full rounded-xl bg-slate-950/80 border ${
                      fieldErrors.password ? 'border-rose-500/60' : 'border-slate-800'
                    } pl-9 pr-9 py-2 text-sm text-white placeholder-slate-500 outline-none transition-all ${
                      currentTheme.inputFocus
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200"
                  >
                    {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  </button>
                </div>
                {fieldErrors.password && (
                  <p className="mt-1 text-xs text-rose-400">{fieldErrors.password}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  Confirm Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type={showConfirmPassword ? 'text' : 'password'}
                    value={formData.confirmPassword}
                    onChange={(e) => handleInputChange('confirmPassword', e.target.value)}
                    placeholder="Re-enter password"
                    disabled={isLoading}
                    autoComplete="new-password"
                    className={`w-full rounded-xl bg-slate-950/80 border ${
                      fieldErrors.confirmPassword ? 'border-rose-500/60' : 'border-slate-800'
                    } pl-9 pr-9 py-2 text-sm text-white placeholder-slate-500 outline-none transition-all ${
                      currentTheme.inputFocus
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword((prev) => !prev)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200"
                  >
                    {showConfirmPassword ? (
                      <EyeOff className="w-3.5 h-3.5" />
                    ) : (
                      <Eye className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>
                {fieldErrors.confirmPassword && (
                  <p className="mt-1 text-xs text-rose-400">{fieldErrors.confirmPassword}</p>
                )}
              </div>
            </div>

            {/* Submit Registration CTA */}
            <button
              type="submit"
              disabled={isLoading}
              className={`w-full mt-2 py-2.5 px-4 rounded-xl text-sm flex items-center justify-center gap-2 transition-all duration-200 disabled:opacity-60 disabled:cursor-not-allowed ${currentTheme.buttonClass}`}
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Submitting Registration...</span>
                </>
              ) : (
                <>
                  <UserCheck className="w-4 h-4" />
                  <span>Create Account</span>
                </>
              )}
            </button>

            <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-400">
              <span>Already have an active account?</span>
              <button
                type="button"
                onClick={() => handleModeSwitch('signin')}
                className={`font-medium ${currentTheme.iconColor} hover:underline underline-offset-4`}
              >
                Sign In
              </button>
            </div>
          </form>
        )}

        {/* ========================================================= */}
        {/* 3. REGISTRATION APPROVAL / STATUS UI                      */}
        {/* ========================================================= */}
        {authMode === 'status' && (
          <div className="space-y-5">
            {/* Status Card */}
            {registrationStatus === 'pending' && (
              <div className="rounded-xl bg-amber-500/10 border border-amber-500/30 p-4 flex items-start gap-3.5">
                <Clock className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <h3 className="text-sm font-semibold text-amber-200">
                    Pending Institutional Verification
                  </h3>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    Your registration request has been recorded and awaits verification by the
                    Office of the Registrar. You will be able to sign in once your institutional ID
                    is approved.
                  </p>
                </div>
              </div>
            )}

            {registrationStatus === 'approved' && (
              <div className="rounded-xl bg-emerald-500/10 border border-emerald-500/30 p-4 flex items-start gap-3.5">
                <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <h3 className="text-sm font-semibold text-emerald-200">
                    Account Approved & Active
                  </h3>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    Your institutional identity has been verified. Your role permissions are
                    assigned by the university backend and you may now sign in.
                  </p>
                </div>
              </div>
            )}

            {registrationStatus === 'rejected' && (
              <div className="rounded-xl bg-rose-500/10 border border-rose-500/30 p-4 flex items-start gap-3.5">
                <XCircle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <h3 className="text-sm font-semibold text-rose-200">
                    Verification Requires Attention
                  </h3>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    Your institutional ID or authorization code could not be matched with current
                    university records. Please review your details or contact the Registrar Office.
                  </p>
                </div>
              </div>
            )}

            {/* Summary of Submitted Details */}
            <div className="rounded-xl bg-slate-950/80 border border-slate-800/90 p-4 space-y-2.5 text-xs">
              <div className="flex items-center justify-between text-slate-400">
                <span>Requested Portal Role</span>
                <span className="font-medium text-slate-200">
                  {ROLE_CONFIG[submittedRecord?.role || selectedRole].label}
                </span>
              </div>
              <div className="flex items-center justify-between text-slate-400">
                <span>Full Name</span>
                <span className="font-medium text-slate-200">
                  {submittedRecord?.fullName || 'Soham Ghosh'}
                </span>
              </div>
              <div className="flex items-center justify-between text-slate-400">
                <span>Institutional ID</span>
                <span className="font-mono text-slate-200">
                  {submittedRecord?.institutionalId || currentTheme.idPlaceholder.replace('e.g., ', '')}
                </span>
              </div>
              <div className="flex items-center justify-between text-slate-400">
                <span>Official Email</span>
                <span className="text-slate-200">
                  {submittedRecord?.email || currentTheme.emailPlaceholder}
                </span>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => handleModeSwitch('signin')}
                className={`flex-1 py-2.5 px-4 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition-all ${currentTheme.buttonClass}`}
              >
                <span>Back to Sign In</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => handleModeSwitch('register')}
                className="py-2.5 px-4 rounded-xl text-xs font-medium bg-slate-800/80 hover:bg-slate-800 text-slate-200 border border-slate-700 transition-all"
              >
                Edit Details
              </button>
            </div>
          </div>
        )}
      </main>

      {/* ========================================================= */}
      {/* OPTIONAL COMPACT UI STATE PREVIEW TOOLBAR (Bottom-Right)  */}
      {/* Set showDevToolbar={false} when deploying to production   */}
      {/* ========================================================= */}
      {showDevToolbar && (
        <div className="fixed bottom-4 right-4 z-30">
          {!devDrawerOpen ? (
            <button
              type="button"
              onClick={() => setDevDrawerOpen(true)}
              className="flex items-center gap-2 px-3 py-2 rounded-full bg-slate-900/90 hover:bg-slate-800 text-slate-300 border border-slate-700/80 shadow-lg text-xs font-medium backdrop-blur-md transition-all"
            >
              <SlidersHorizontal className="w-3.5 h-3.5 text-cyan-400" />
              <span>UI State Preview</span>
            </button>
          ) : (
            <div className="w-72 rounded-2xl bg-slate-900/95 border border-slate-700/80 p-3.5 shadow-2xl backdrop-blur-xl text-xs space-y-3">
              <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                <span className="font-semibold text-slate-200 flex items-center gap-1.5">
                  <SlidersHorizontal className="w-3.5 h-3.5 text-cyan-400" />
                  UI State Preview
                </span>
                <button
                  type="button"
                  onClick={() => setDevDrawerOpen(false)}
                  className="text-slate-400 hover:text-white"
                >
                  Close
                </button>
              </div>

              <div className="space-y-1.5">
                <span className="text-[11px] text-slate-400 block">Simulate API States</span>
                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    onClick={() => setIsLoading((prev) => !prev)}
                    className={`px-2.5 py-1.5 rounded-lg border text-left transition-all ${
                      isLoading
                        ? 'bg-cyan-500/20 border-cyan-500/40 text-cyan-200'
                        : 'bg-slate-950 border-slate-800 text-slate-300'
                    }`}
                  >
                    Loading: {isLoading ? 'ON' : 'OFF'}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setApiError((prev) =>
                        prev ? null : 'Invalid credentials or account pending Registrar approval.'
                      )
                    }
                    className={`px-2.5 py-1.5 rounded-lg border text-left transition-all ${
                      apiError
                        ? 'bg-rose-500/20 border-rose-500/40 text-rose-200'
                        : 'bg-slate-950 border-slate-800 text-slate-300'
                    }`}
                  >
                    Error Alert: {apiError ? 'ON' : 'OFF'}
                  </button>
                </div>
              </div>

              <div className="space-y-1.5">
                <span className="text-[11px] text-slate-400 block">
                  Preview Registration Status View
                </span>
                <div className="grid grid-cols-3 gap-1.5">
                  {['pending', 'approved', 'rejected'].map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => {
                        setAuthMode('status');
                        setRegistrationStatus(st);
                      }}
                      className={`px-2 py-1.5 rounded-lg border capitalize transition-all ${
                        authMode === 'status' && registrationStatus === st
                          ? 'bg-slate-800 border-slate-600 text-white font-medium'
                          : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}