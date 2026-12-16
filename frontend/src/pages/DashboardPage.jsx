import React, { useState } from 'react';
import {
  Plus,
  ArrowRight,
  CheckCircle2,
  Clock,
  Sparkles,
  ChevronRight,
  Terminal,
  AlertCircle,
} from 'lucide-react';
import MetricsBar from '../components/MetricsBar';

export default function DashboardPage({
  incidents = [],
  onSelectIncident,
  onNavigateToIncidents,
  onOpenCreateModal,
  onOpenIngestModal,
  backendOnline,
}) {
  const [severityFilter, setSeverityFilter] = useState('ALL');

  const criticalCount = incidents.filter(
    (i) => i.severity === 'CRITICAL' && i.status !== 'RESOLVED' && i.status !== 'CLOSED'
  ).length;

  const filteredIncidents = (
    severityFilter === 'CRITICAL'
      ? incidents.filter((i) => i.severity === 'CRITICAL' && i.status !== 'RESOLVED' && i.status !== 'CLOSED')
      : incidents
  ).slice(0, 6);

  return (
    <div className="space-y-6">
      {/* 1. Simple Top Overview Header */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span
              className={`inline-block w-2 h-2 rounded-full ${
                criticalCount > 0 ? 'bg-rose-500' : 'bg-emerald-500'
              }`}
            />
            <span className="text-xs font-medium text-slate-600">
              {criticalCount > 0
                ? `${criticalCount} Critical Incident Active`
                : 'All Systems Operational'}
            </span>
            <span className="text-slate-300">•</span>
            <span className="text-xs text-slate-500">
              {backendOnline ? 'Live Backend Connected' : 'Demo Mode'}
            </span>
          </div>

          <h2 className="text-lg font-bold text-slate-900">Incident Overview</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Monitor incoming errors, inspect logs, and view AI recovery suggestions.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={onOpenIngestModal}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 transition"
          >
            <Terminal className="w-3.5 h-3.5" />
            <span>Send Log</span>
          </button>

          <button
            onClick={onOpenCreateModal}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm transition"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>New Incident</span>
          </button>
        </div>
      </div>

      {/* 2. Clean 3-Card Summary */}
      <MetricsBar
        incidents={incidents}
        activeFilter={severityFilter}
        onSelectFilter={(val) =>
          setSeverityFilter((prev) => (prev === val && val !== 'ALL' ? 'ALL' : val))
        }
      />

      {/* 3. Recent Incidents Table */}
      <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
          <div>
            <h3 className="text-sm font-semibold text-slate-900">
              {severityFilter === 'CRITICAL' ? 'Active Critical Incidents' : 'Recent Incidents'}
            </h3>
            <p className="text-xs text-slate-500">
              Click any incident to see error logs, root cause, and recovery steps.
            </p>
          </div>

          <button
            onClick={onNavigateToIncidents}
            className="flex items-center gap-1 text-xs font-medium text-indigo-600 hover:text-indigo-800 transition"
          >
            <span>Open Workspace ({incidents.length})</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {filteredIncidents.length === 0 ? (
          <div className="p-8 text-center text-xs text-slate-500">
            <AlertCircle className="w-6 h-6 text-slate-300 mx-auto mb-2" />
            No incidents found. Click <strong>New Incident</strong> or connect your live project to stream logs.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 font-medium border-b border-slate-200">
                <tr>
                  <th className="py-2.5 px-4">ID</th>
                  <th className="py-2.5 px-4">Incident</th>
                  <th className="py-2.5 px-4">Severity</th>
                  <th className="py-2.5 px-4">Status</th>
                  <th className="py-2.5 px-4">AI Diagnosis</th>
                  <th className="py-2.5 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredIncidents.map((inc) => {
                  const isCritical = inc.severity === 'CRITICAL';
                  const isResolved = inc.status === 'RESOLVED' || inc.status === 'CLOSED';

                  return (
                    <tr
                      key={inc.id}
                      onClick={() => {
                        onSelectIncident(inc);
                        onNavigateToIncidents();
                      }}
                      className="hover:bg-slate-50 transition-colors cursor-pointer"
                    >
                      <td className="py-3 px-4 font-mono text-slate-500 whitespace-nowrap">
                        #{inc.id}
                      </td>
                      <td className="py-3 px-4 max-w-xs sm:max-w-md">
                        <p className="font-medium text-slate-900 truncate">{inc.title}</p>
                        <p className="text-xs text-slate-500 truncate mt-0.5">
                          {inc.description || 'No description'}
                        </p>
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <span
                          className={`inline-block px-2 py-0.5 rounded text-[11px] font-medium ${
                            isCritical
                              ? 'bg-rose-50 text-rose-700'
                              : inc.severity === 'HIGH'
                              ? 'bg-amber-50 text-amber-700'
                              : 'bg-slate-100 text-slate-700'
                          }`}
                        >
                          {inc.severity}
                        </span>
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-medium ${
                            isResolved
                              ? 'bg-emerald-50 text-emerald-700'
                              : inc.status === 'IN_PROGRESS'
                              ? 'bg-indigo-50 text-indigo-700'
                              : 'bg-rose-50 text-rose-700'
                          }`}
                        >
                          {isResolved ? (
                            <CheckCircle2 className="w-3 h-3" />
                          ) : (
                            <Clock className="w-3 h-3" />
                          )}
                          {inc.status}
                        </span>
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        {inc.rootCause || inc.confidenceScore ? (
                          <span className="inline-flex items-center gap-1 text-indigo-600 font-medium">
                            <Sparkles className="w-3 h-3" />
                            Ready {inc.confidenceScore ? `(${inc.confidenceScore})` : ''}
                          </span>
                        ) : (
                          <span className="text-slate-400">Pending</span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <span className="inline-flex items-center gap-1 text-indigo-600 font-medium">
                          <span>View</span>
                          <ChevronRight className="w-3.5 h-3.5" />
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
