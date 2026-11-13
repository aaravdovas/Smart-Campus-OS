import React from 'react';
import { Search, X } from 'lucide-react';

export default function SearchFilterBar({
  searchTerm,
  onSearchChange,
  placeholder = 'Search records...',
  children,
  totalCount,
}) {
  return (
    <div className="erp-card p-4 mb-5 flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3">
      <div className="relative flex-1 min-w-[240px]">
        <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder={placeholder}
          className="erp-input pl-10 pr-9"
        />
        {searchTerm && (
          <button
            type="button"
            onClick={() => onSearchChange('')}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
            aria-label="Clear search"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2.5">
        {children}
        {typeof totalCount === 'number' && (
          <span className="text-xs font-semibold px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
            Showing {totalCount} {totalCount === 1 ? 'record' : 'records'}
          </span>
        )}
      </div>
    </div>
  );
}