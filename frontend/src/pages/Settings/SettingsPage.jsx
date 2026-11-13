import React from 'react';
import { Settings, Sun, Moon, RotateCcw, ShieldAlert, Check } from 'lucide-react';
import { useCampusData } from '../../context/CampusDataContext';
import { useTheme } from '../../context/ThemeContext';
import { useToast } from '../../context/ToastContext';
import Button from '../../components/common/Button';

export default function SettingsPage() {
  const { settings, updateSystemSettings, resetAllDemoData } = useCampusData();
  const { theme, toggleTheme } = useTheme();
  const { showToast } = useToast();

  const handleToggle = (key) => {
    updateSystemSettings({ [key]: !settings[key] });
    showToast(`Updated preference for ${key}`, 'info');
  };

  const handleReset = () => {
    if (window.confirm('Reset all campus data to factory defaults? This clears your custom local edits.')) {
      resetAllDemoData();
      showToast('All demo tables reset to initial state', 'success');
    }
  };

  return (
    <div className="space-y-6 pb-12 max-w-4xl">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
          System Preferences & Configuration
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
          Adjust ERP parameters, minimum attendance thresholds, and system themes.
        </p>
      </div>

      {/* Theme Preference */}
      <div className="erp-card p-6 flex items-center justify-between">
        <div>
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">Interface Theme Mode</h3>
          <p className="text-xs text-slate-500">Currently active: {theme === 'dark' ? 'Dark Obsidian Mode' : 'Light Clean Mode'}</p>
        </div>
        <Button
          variant="outline"
          icon={theme === 'dark' ? Sun : Moon}
          onClick={toggleTheme}
        >
          Switch to {theme === 'dark' ? 'Light' : 'Dark'}
        </Button>
      </div>

      {/* Academic Parameters */}
      <div className="erp-card p-6 sm:p-8 space-y-5">
        <h3 className="text-sm font-bold text-slate-900 dark:text-white pb-3 border-b border-slate-100 dark:border-slate-800">
          Academic Governance Rules
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="erp-label">Minimum Attendance Debarment Threshold (%)</label>
            <input
              type="number"
              value={settings.minimumAttendancePct}
              onChange={(e) => updateSystemSettings({ minimumAttendancePct: Number(e.target.value) })}
              className="erp-input font-mono"
            />
            <p className="text-[11px] text-slate-400 mt-1">Students below this percentage receive red debarment flags.</p>
          </div>
          <div>
            <label className="erp-label">Minimum Exam Passing Percentage (%)</label>
            <input
              type="number"
              value={settings.passingMarksPct}
              onChange={(e) => updateSystemSettings({ passingMarksPct: Number(e.target.value) })}
              className="erp-input font-mono"
            />
            <p className="text-[11px] text-slate-400 mt-1">Score required to secure passing letter grade.</p>
          </div>
        </div>

        <div className="space-y-3 pt-3">
          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={settings.enableFeeReminders}
              onChange={() => handleToggle('enableFeeReminders')}
              className="rounded text-indigo-600 focus:ring-indigo-500 w-4 h-4"
            />
            <span className="text-xs text-slate-700 dark:text-slate-300 font-semibold">
              Enable automated fee reminder alerts for partial & pending balances
            </span>
          </label>

          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={settings.autoArchiveExpiredNotices}
              onChange={() => handleToggle('autoArchiveExpiredNotices')}
              className="rounded text-indigo-600 focus:ring-indigo-500 w-4 h-4"
            />
            <span className="text-xs text-slate-700 dark:text-slate-300 font-semibold">
              Automatically archive expired announcements from the main bulletin
            </span>
          </label>
        </div>
      </div>

      {/* Danger Zone: Reset Data */}
      <div className="erp-card p-6 border-rose-200 dark:border-rose-900/60 bg-rose-50/20 dark:bg-rose-950/20 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h3 className="text-sm font-bold text-rose-600 dark:text-rose-400 flex items-center gap-2">
            <ShieldAlert className="w-4 h-4" /> Reset LocalStorage Database
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Restores all 15 modules (Students, Faculty, Fees, Notices, etc.) back to default factory seed data.
          </p>
        </div>
        <Button variant="danger" icon={RotateCcw} onClick={handleReset}>
          Reset All Data
        </Button>
      </div>
    </div>
  );
}