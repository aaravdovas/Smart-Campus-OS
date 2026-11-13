import React from 'react';

export default function Badge({
  children,
  variant = 'auto',
  dot = false,
  className = '',
}) {
  const text = String(children || '').toLowerCase();

  let resolvedVariant = variant;
  if (variant === 'auto') {
    if (
      ['active', 'paid', 'present', 'pass', 'available', 'completed', 'o', 'e', 'grade o'].includes(text)
    ) {
      resolvedVariant = 'success';
    } else if (
      ['partial', 'late', 'scheduled', 'medium', 'pending', 'b', 'c'].includes(text)
    ) {
      resolvedVariant = 'warning';
    } else if (
      ['absent', 'overdue', 'fail', 'urgent', 'high', 'all issued', 'suspended', 'f'].includes(text)
    ) {
      resolvedVariant = 'danger';
    } else if (['a', 'theory + lab', 'examination'].includes(text)) {
      resolvedVariant = 'purple';
    } else {
      resolvedVariant = 'info';
    }
  }

  const styles = {
    success:
      'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800/60',
    warning:
      'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800/60',
    danger:
      'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-800/60',
    info:
      'bg-cyan-50 text-cyan-700 border-cyan-200 dark:bg-cyan-950/60 dark:text-cyan-300 dark:border-cyan-800/60',
    purple:
      'bg-violet-50 text-violet-700 border-violet-200 dark:bg-violet-950/60 dark:text-violet-300 dark:border-violet-800/60',
    neutral:
      'bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700',
  };

  const dotColors = {
    success: 'bg-emerald-500',
    warning: 'bg-amber-500',
    danger: 'bg-rose-500',
    info: 'bg-cyan-500',
    purple: 'bg-violet-500',
    neutral: 'bg-slate-400',
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold border ${
        styles[resolvedVariant] || styles.neutral
      } ${className}`}
    >
      {dot && (
        <span
          className={`w-1.5 h-1.5 rounded-full ${
            dotColors[resolvedVariant] || dotColors.neutral
          }`}
        />
      )}
      {children}
    </span>
  );
}