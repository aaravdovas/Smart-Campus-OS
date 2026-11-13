import React from 'react';
import { FolderSearch } from 'lucide-react';
import Button from './Button';

export default function EmptyState({
  icon: Icon = FolderSearch,
  title = 'No matching records found',
  description = 'Try adjusting your search keywords or filter criteria, or add a new record.',
  actionLabel,
  onAction,
}) {
  return (
    <div className="erp-card p-10 text-center flex flex-col items-center justify-center my-4">
      <div className="w-14 h-14 rounded-2xl bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-100 dark:border-indigo-900/60 flex items-center justify-center text-indigo-600 dark:text-indigo-400 mb-4">
        <Icon className="w-7 h-7" />
      </div>
      <h4 className="text-base font-bold text-slate-900 dark:text-white">
        {title}
      </h4>
      <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 max-w-md mt-1 mb-5">
        {description}
      </p>
      {actionLabel && onAction && (
        <Button variant="primary" size="sm" onClick={onAction}>
          {actionLabel}
        </Button>
      )}
    </div>
  );
}