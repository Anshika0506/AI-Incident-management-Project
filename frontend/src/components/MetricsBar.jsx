import React from 'react';
import { Activity, AlertCircle, CheckCircle2 } from 'lucide-react';

export default function MetricsBar({ incidents = [], activeFilter = 'ALL', onSelectFilter }) {
  const total = incidents.length;
  const activeCount = incidents.filter(
    (i) => i.status !== 'RESOLVED' && i.status !== 'CLOSED'
  ).length;
  const criticalCount = incidents.filter(
    (i) => i.severity === 'CRITICAL' && i.status !== 'RESOLVED' && i.status !== 'CLOSED'
  ).length;
  const resolvedCount = incidents.filter(
    (i) => i.status === 'RESOLVED' || i.status === 'CLOSED'
  ).length;

  const activePct = total > 0 ? Math.round((activeCount / total) * 100) : 0;
  const resolvedPct = total > 0 ? Math.round((resolvedCount / total) * 100) : 0;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
      {/* Open Incidents */}
      <button
        type="button"
        onClick={() => onSelectFilter && onSelectFilter('ALL')}
        className={`text-left bg-white dark:bg-slate-900 border rounded-xl p-4 transition-all hover:-translate-y-0.5 hover:shadow-md ${
          activeFilter === 'ALL'
            ? 'border-indigo-400 dark:border-indigo-500 ring-1 ring-indigo-200 dark:ring-indigo-500/30 shadow-sm'
            : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
        }`}
      >
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Open Incidents</span>
          <span className="w-7 h-7 rounded-lg bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
            <Activity className="w-3.5 h-3.5" />
          </span>
        </div>
        <div className="mt-2 flex items-baseline gap-2">
          <span className="text-2xl font-bold text-slate-900 dark:text-slate-100">{activeCount}</span>
          <span className="text-xs text-slate-500 dark:text-slate-400">of {total} total</span>
        </div>
        <div className="mt-3 w-full h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
          <div
            className="h-full rounded-full bg-indigo-500 transition-all duration-500"
            style={{ width: `${activePct}%` }}
          />
        </div>
      </button>

      {/* Critical (P1) */}
      <button
        type="button"
        onClick={() => onSelectFilter && onSelectFilter('CRITICAL')}
        className={`text-left bg-white dark:bg-slate-900 border rounded-xl p-4 transition-all hover:-translate-y-0.5 hover:shadow-md ${
          activeFilter === 'CRITICAL'
            ? 'border-rose-400 dark:border-rose-500 ring-1 ring-rose-200 dark:ring-rose-500/30 shadow-sm'
            : criticalCount > 0
            ? 'border-rose-200 dark:border-rose-900/60 hover:border-rose-300 dark:hover:border-rose-800'
            : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
        }`}
      >
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Critical (P1)</span>
          <span
            className={`w-7 h-7 rounded-lg flex items-center justify-center ${
              criticalCount > 0
                ? 'bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-400'
            }`}
          >
            <AlertCircle className="w-3.5 h-3.5" />
          </span>
        </div>
        <div className="mt-2 flex items-baseline gap-2">
          <span
            className={`text-2xl font-bold ${
              criticalCount > 0 ? 'text-rose-600 dark:text-rose-400' : 'text-slate-900 dark:text-slate-100'
            }`}
          >
            {criticalCount}
          </span>
          <span className="inline-flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
            {criticalCount > 0 ? (
              <>
                <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-ping" />
                Active alert
              </>
            ) : (
              'None active'
            )}
          </span>
        </div>
        <div className="mt-3 w-full h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-500 ${
              criticalCount > 0 ? 'bg-rose-500' : 'bg-slate-300 dark:bg-slate-700'
            }`}
            style={{ width: total > 0 ? `${Math.round((criticalCount / total) * 100)}%` : '0%' }}
          />
        </div>
      </button>

      {/* Resolved */}
      <button
        type="button"
        onClick={() => onSelectFilter && onSelectFilter('RESOLVED')}
        className={`text-left bg-white dark:bg-slate-900 border rounded-xl p-4 transition-all hover:-translate-y-0.5 hover:shadow-md ${
          activeFilter === 'RESOLVED'
            ? 'border-emerald-400 dark:border-emerald-500 ring-1 ring-emerald-200 dark:ring-emerald-500/30 shadow-sm'
            : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
        }`}
      >
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Resolved</span>
          <span className="w-7 h-7 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
            <CheckCircle2 className="w-3.5 h-3.5" />
          </span>
        </div>
        <div className="mt-2 flex items-baseline gap-2">
          <span className="text-2xl font-bold text-slate-900 dark:text-slate-100">{resolvedCount}</span>
          <span className="text-xs text-slate-500 dark:text-slate-400">{resolvedPct}% resolved</span>
        </div>
        <div className="mt-3 w-full h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
          <div
            className="h-full rounded-full bg-emerald-500 transition-all duration-500"
            style={{ width: `${resolvedPct}%` }}
          />
        </div>
      </button>
    </div>
  );
}
