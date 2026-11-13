import React from 'react';
import {
  Menu,
  Sun,
  Moon,
  Bell,
  ShieldCheck,
  BookOpen,
  GraduationCap,
  Shield,
  Database
} from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

const TOPBAR_PORTAL_META = {
  admin: {
    portalTitle: 'Admin / Registrar Portal',
    icon: ShieldCheck,
    badgeClass:
      'bg-indigo-50 dark:bg-indigo-950/70 text-indigo-700 dark:text-indigo-300 border-indigo-200 dark:border-indigo-800/80',
    iconClass: 'text-indigo-600 dark:text-indigo-400',
    avatarGradient: 'from-indigo-600 to-violet-600',
    dotClass: 'bg-indigo-600'
  },
  faculty: {
    portalTitle: 'Faculty Academic Portal',
    icon: BookOpen,
    badgeClass:
      'bg-emerald-50 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800/80',
    iconClass: 'text-emerald-600 dark:text-emerald-400',
    avatarGradient: 'from-emerald-600 to-teal-600',
    dotClass: 'bg-emerald-500'
  },
  student: {
    portalTitle: 'Student Campus Portal',
    icon: GraduationCap,
    badgeClass:
      'bg-cyan-50 dark:bg-cyan-950/70 text-cyan-700 dark:text-cyan-300 border-cyan-200 dark:border-cyan-800/80',
    iconClass: 'text-cyan-600 dark:text-cyan-400',
    avatarGradient: 'from-cyan-600 to-blue-600',
    dotClass: 'bg-cyan-500'
  },
  neutral: {
    portalTitle: 'Smart Campus Portal',
    icon: Shield,
    badgeClass:
      'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700',
    iconClass: 'text-slate-600 dark:text-slate-400',
    avatarGradient: 'from-slate-600 to-slate-700',
    dotClass: 'bg-slate-500'
  }
};

function resolveTopbarPortal(role) {
  const normalized = String(role || '').trim().toLowerCase();

  if (
    normalized === 'super admin' ||
    normalized === 'college admin'
  ) {
    return TOPBAR_PORTAL_META.admin;
  }

  if (normalized === 'faculty') {
    return TOPBAR_PORTAL_META.faculty;
  }

  if (normalized === 'student') {
    return TOPBAR_PORTAL_META.student;
  }

  return TOPBAR_PORTAL_META.neutral;
}

export default function Topbar({ setMobileOpen }) {
  const { theme, toggleTheme } = useTheme();
  const { user } = useAuth();
  const { showToast } = useToast();

  const portalMeta = resolveTopbarPortal(user?.role);
  const PortalIcon = portalMeta.icon;

  return (
    <header className="sticky top-0 z-20 h-16 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800 flex items-center justify-between px-4 sm:px-8">
      {/* Left: Mobile Toggle, Role-Specific Portal Title & Neutral SQLite Backend Label */}
      <div className="flex items-center gap-3 min-w-0">
        <button
          onClick={() => setMobileOpen(true)}
          aria-label="Open navigation menu"
          className="lg:hidden p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
        >
          <Menu className="w-5 h-5" />
        </button>

        {/* Active Portal Title Badge */}
        <div
          className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs font-bold ${portalMeta.badgeClass}`}
        >
          <PortalIcon className={`w-4 h-4 shrink-0 ${portalMeta.iconClass}`} />
          <span className="truncate">{portalMeta.portalTitle}</span>
        </div>

        {/* Neutral SQLite Backend Label (Does not claim live connection without health check) */}
        <div className="hidden xl:flex items-center gap-2 pl-2 border-l border-slate-200 dark:border-slate-800">
          <Database className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500" />
          <span className="text-xs font-bold text-slate-600 dark:text-slate-300">
            SQLite Backend • Academic Session 2026-27
          </span>
        </div>
      </div>

      {/* Right: Verified Role Identity, Theme Toggle, Notifications & User Avatar */}
      <div className="flex items-center gap-3">
        {/* Verified Role & Institutional Code Pill */}
        <div className="hidden md:flex items-center gap-2 bg-slate-100 dark:bg-slate-800/90 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700">
          <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
            {user?.role || 'Campus User'}
          </span>
          {user?.employeeCode && (
            <>
              <span className="text-slate-300 dark:text-slate-600">•</span>
              <span className="text-[11px] font-mono font-semibold text-slate-500 dark:text-slate-400">
                {user.employeeCode}
              </span>
            </>
          )}
        </div>

        {/* Theme Toggle */}
        <button
          onClick={toggleTheme}
          aria-label="Toggle theme"
          className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
        >
          {theme === 'dark' ? (
            <Sun className="w-4 h-4 text-amber-400" />
          ) : (
            <Moon className="w-4 h-4 text-indigo-600" />
          )}
        </button>

        {/* Notifications */}
        <button
          onClick={() => showToast('No new unread system notifications', 'info')}
          aria-label="View notifications"
          className="relative p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
        >
          <Bell className="w-4 h-4" />
          <span
            className={`absolute top-2 right-2 w-2 h-2 rounded-full ${portalMeta.dotClass}`}
          />
        </button>

        {/* User Identity & Mini Avatar */}
        <div className="flex items-center gap-2.5 pl-2 border-l border-slate-200 dark:border-slate-800">
          <div className="hidden sm:block text-right">
            <p className="text-xs font-bold text-slate-900 dark:text-white leading-tight truncate max-w-[140px]">
              {user?.name || 'Campus Member'}
            </p>
            <p className="text-[10px] font-medium text-slate-500 dark:text-slate-400 truncate max-w-[140px]">
              {user?.department || user?.role || 'Smart Campus OS'}
            </p>
          </div>

          <div
            className={`w-9 h-9 rounded-xl bg-gradient-to-tr ${portalMeta.avatarGradient} text-white font-bold flex items-center justify-center text-xs shadow-sm shrink-0`}
          >
            {user?.avatarInitials || 'SC'}
          </div>
        </div>
      </div>
    </header>
  );
}