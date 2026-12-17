import React, { useState } from 'react';
import {
  Search,
  Sparkles,
  Clock,
  ChevronRight,
  Flame,
  CheckCircle2,
  X,
  Layers,
  AlertCircle
} from 'lucide-react';

export default function IncidentList({
  incidents = [],
  selectedId,
  onSelectIncident
}) {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterTab, setFilterTab] = useState('ALL'); // 'ALL' | 'CRITICAL' | 'ACTIVE' | 'RESOLVED'

  // Filter logic
  const filteredIncidents = incidents.filter(incident => {
    const matchesSearch =
      incident.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (incident.description && incident.description.toLowerCase().includes(searchTerm.toLowerCase())) ||
      String(incident.id).includes(searchTerm);

    if (!matchesSearch) return false;

    if (filterTab === 'CRITICAL') {
      return incident.severity === 'CRITICAL' || incident.severity === 'HIGH';
    }
    if (filterTab === 'ACTIVE') {
      return incident.status === 'OPEN' || incident.status === 'IN_PROGRESS';
    }
    if (filterTab === 'RESOLVED') {
      return incident.status === 'RESOLVED' || incident.status === 'CLOSED';
    }
    return true;
  });

  const getSeverityBadge = (severity) => {
    switch (severity) {
      case 'CRITICAL':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-semibold uppercase bg-red-50 text-red-700 border border-red-200">
            <span className="w-1.5 h-1.5 rounded-full bg-red-500"></span>
            Critical
          </span>
        );
      case 'HIGH':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-semibold uppercase bg-amber-50 text-amber-700 border border-amber-200">
            High
          </span>
        );
      case 'MEDIUM':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-semibold uppercase bg-blue-50 text-blue-700 border border-blue-200">
            Medium
          </span>
        );
      case 'LOW':
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-semibold uppercase bg-slate-100 text-slate-600 border border-slate-200">
            Low
          </span>
        );
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'OPEN':
        return (
          <span className="px-2 py-0.5 rounded text-[10px] font-medium bg-red-50 text-red-700 border border-red-200">
            Open
          </span>
        );
      case 'IN_PROGRESS':
        return (
          <span className="px-2 py-0.5 rounded text-[10px] font-medium bg-amber-50 text-amber-700 border border-amber-200">
            In Progress
          </span>
        );
      case 'RESOLVED':
        return (
          <span className="px-2 py-0.5 rounded text-[10px] font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">
            Resolved
          </span>
        );
      case 'CLOSED':
        return (
          <span className="px-2 py-0.5 rounded text-[10px] font-medium bg-slate-100 text-slate-500 border border-slate-200">
            Closed
          </span>
        );
      default:
        return null;
    }
  };

  const formatRelativeTime = (isoString) => {
    if (!isoString) return 'Just now';
    try {
      const diffMs = Date.now() - new Date(isoString).getTime();
      const diffMins = Math.floor(diffMs / 60000);
      if (diffMins < 1) return 'Just now';
      if (diffMins < 60) return `${diffMins}m ago`;
      const diffHours = Math.floor(diffMins / 60);
      if (diffHours < 24) return `${diffHours}h ago`;
      return `${Math.floor(diffHours / 24)}d ago`;
    } catch {
      return 'Recent';
    }
  };

  return (
    <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 flex flex-col h-[760px] overflow-hidden shadow-sm">

      {/* Panel Header */}
      <div className="p-4 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Layers className="w-4 h-4 text-slate-600 dark:text-slate-400" />
            <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100 tracking-tight">Incident Queue</h2>
          </div>
          <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
            {filteredIncidents.length} of {incidents.length}
          </span>
        </div>

        {/* Search Input */}
        <div className="relative">
          <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search ID, title, or service..."
            className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg pl-9 pr-8 py-1.5 text-xs text-slate-800 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:bg-white dark:focus:bg-slate-900 focus:border-indigo-500 transition"
          />
          {searchTerm && (
            <button
              onClick={() => setSearchTerm('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Segmented Filter Control */}
        <div className="grid grid-cols-4 gap-1 p-1 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-[11px]">
          {[
            { id: 'ALL', label: 'All' },
            { id: 'CRITICAL', label: 'P1/P2' },
            { id: 'ACTIVE', label: 'Active' },
            { id: 'RESOLVED', label: 'Resolved' },
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setFilterTab(tab.id)}
              className={`py-1 rounded text-center font-medium transition ${filterTab === tab.id
                ? 'bg-white dark:bg-slate-900 text-indigo-700 dark:text-indigo-400 shadow-sm font-semibold'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Incidents List Scroll Area */}
      <div className="flex-1 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800 p-2 space-y-1">
        {filteredIncidents.length === 0 ? (
          <div className="py-16 text-center text-slate-400 text-xs">
            <AlertCircle className="w-8 h-8 mx-auto mb-2 text-slate-300 dark:text-slate-600" />
            <p>No incidents match your filter.</p>
          </div>
        ) : (
          filteredIncidents.map(inc => {
            const isSelected = selectedId === inc.id;

            return (
              <div
                key={inc.id}
                onClick={() => onSelectIncident(inc)}
                className={`p-3 rounded-lg cursor-pointer transition border ${isSelected
                  ? 'bg-indigo-50/50 dark:bg-indigo-950/30 border-l-4 border-l-indigo-600 border-indigo-200 dark:border-indigo-800 shadow-xs'
                  : 'bg-white dark:bg-slate-900 border-transparent hover:border-slate-200 dark:hover:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800/60'
                  }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span className="font-mono text-[11px] font-bold text-slate-600 dark:text-slate-400">
                      #{inc.id}
                    </span>
                    <span className="text-slate-300 dark:text-slate-600">•</span>
                    <h3 className="text-xs font-semibold text-slate-900 dark:text-slate-100 truncate">
                      {inc.title}
                    </h3>
                  </div>

                  <span className="text-[10px] text-slate-400 shrink-0 whitespace-nowrap">
                    {formatRelativeTime(inc.createdAt)}
                  </span>
                </div>

                <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-2 mt-1">
                  {inc.description || 'No description provided'}
                </p>

                <div className="mt-2 flex items-center justify-between pt-1 text-[11px]">
                  <div className="flex items-center gap-1.5">
                    {getSeverityBadge(inc.severity)}
                    {getStatusBadge(inc.status)}
                  </div>

                  {inc.confidenceScore &&
                    inc.confidenceScore !== 'N/A' &&
                    !inc.rootCause?.includes('AI Analysis Service Temporary Issue') && (
                    <span className="flex items-center gap-1 text-[10px] font-mono text-indigo-600 font-medium bg-indigo-50 px-1.5 py-0.5 rounded border border-indigo-100">
                      <Sparkles className="w-2.5 h-2.5 text-indigo-600" />
                      {inc.confidenceScore}
                    </span>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

    </div>
  );
}
