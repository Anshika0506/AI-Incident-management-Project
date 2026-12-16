import React from 'react';
import {
  Activity,
  AlertCircle,
  CheckCircle2,
  Sparkles,
} from 'lucide-react';

export default function MetricsBar({ incidents = [], activeFilter = 'ALL', onSelectFilter }) {
  const total = incidents.length;
  const activeCount = incidents.filter(i => i.status !== 'RESOLVED' && i.status !== 'CLOSED').length;
  const criticalCount = incidents.filter(i => i.severity === 'CRITICAL' && i.status !== 'RESOLVED' && i.status !== 'CLOSED').length;
  const resolvedCount = incidents.filter(i => i.status === 'RESOLVED' || i.status === 'CLOSED').length;
  const aiAnalyzedCount = incidents.filter(i => i.rootCause || i.confidenceScore).length;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
      
      {/* Card 1: Active Incidents */}
      <button
        type="button"
        onClick={() => onSelectFilter && onSelectFilter('ALL')}
        className={`text-left bg-white border rounded-xl p-4 shadow-sm transition ${
          activeFilter === 'ALL'
            ? 'border-indigo-300 ring-1 ring-indigo-200'
            : 'border-slate-200 hover:border-slate-300'
        }`}
      >
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-slate-500">Active Incidents</span>
          <Activity className="w-4 h-4 text-slate-400" />
        </div>
        <div className="mt-2 flex items-baseline gap-2">
          <span className="text-2xl font-bold text-slate-900">{activeCount}</span>
          <span className="text-xs text-slate-500">of {total} total</span>
        </div>
      </button>

      {/* Card 2: Critical Alerts */}
      <button
        type="button"
        onClick={() => onSelectFilter && onSelectFilter('CRITICAL')}
        className={`text-left bg-white border rounded-xl p-4 shadow-sm transition ${
          criticalCount > 0 ? 'border-rose-200 bg-rose-50/30' : 'border-slate-200 hover:border-slate-300'
        } ${activeFilter === 'CRITICAL' ? 'ring-1 ring-rose-300 border-rose-300' : ''}`}
      >
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-slate-500">Critical (P1)</span>
          <AlertCircle className={`w-4 h-4 ${criticalCount > 0 ? 'text-rose-500' : 'text-slate-400'}`} />
        </div>
        <div className="mt-2 flex items-baseline gap-2">
          <span className={`text-2xl font-bold ${criticalCount > 0 ? 'text-rose-600' : 'text-slate-900'}`}>
            {criticalCount}
          </span>
          <span className="text-xs text-slate-500">
            {criticalCount > 0 ? 'Needs attention' : 'None active'}
          </span>
        </div>
      </button>

      {/* Card 3: Resolved & AI Analyzed */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-slate-500">Resolved / AI Analyzed</span>
          <CheckCircle2 className="w-4 h-4 text-emerald-500" />
        </div>
        <div className="mt-2 flex items-baseline gap-3">
          <span className="text-2xl font-bold text-slate-900">{resolvedCount}</span>
          <span className="text-xs text-slate-500 flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5 text-indigo-500" />
            {aiAnalyzedCount} diagnosed by AI
          </span>
        </div>
      </div>

    </div>
  );
}
