import React, { useState } from 'react';
import {
  Plus,
  ArrowRight,
  CheckCircle2,
  Clock,
  Sparkles,
  AlertCircle,
  RefreshCw,
  Search,
  Radio,
  X,
  Plug,
} from 'lucide-react';
import MetricsBar from '../components/MetricsBar';

export default function DashboardPage({
  incidents = [],
  isLoading = false,
  backendOnline = false,
  backendError = '',
  autoRefresh = true,
  onToggleAutoRefresh,
  lastUpdated,
  onRetry,
  onSelectIncident,
  onNavigateToIncidents,
  onOpenCreateModal,
  onOpenConnectModal,
}) {
  const [filter, setFilter] = useState('ALL');
  const [severityChip, setSeverityChip] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  const severityCounts = {
    CRITICAL: incidents.filter((i) => i.severity === 'CRITICAL').length,
    HIGH: incidents.filter((i) => i.severity === 'HIGH').length,
    MEDIUM: incidents.filter((i) => i.severity === 'MEDIUM').length,
    LOW: incidents.filter((i) => i.severity === 'LOW').length,
  };

  const filteredIncidents = incidents
    .filter((i) => {
      if (filter === 'CRITICAL') {
        return i.severity === 'CRITICAL' && i.status !== 'RESOLVED' && i.status !== 'CLOSED';
      }
      if (filter === 'RESOLVED') {
        return i.status === 'RESOLVED' || i.status === 'CLOSED';
      }
      return true;
    })
    .filter((i) => (severityChip === 'ALL' ? true : i.severity === severityChip))
    .filter((i) => {
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      return (
        i.title?.toLowerCase().includes(q) ||
        String(i.id).includes(q) ||
        i.severity?.toLowerCase().includes(q) ||
        i.status?.toLowerCase().includes(q)
      );
    })
    .slice(0, 8);

  const listTitle =
    filter === 'CRITICAL'
      ? 'Active Critical Incidents'
      : filter === 'RESOLVED'
        ? 'Resolved Incidents'
        : 'Recent Incidents';

  const formatTimeAgo = (iso) => {
    if (!iso) return '—';
    if (!lastUpdated) {
      return new Date(iso).toLocaleDateString([], { month: 'short', day: 'numeric' });
    }
    const diff = Math.max(0, Math.floor((lastUpdated.getTime() - new Date(iso).getTime()) / 60000));
    if (diff < 1) return 'Just now';
    if (diff < 60) return `${diff}m ago`;
    const hours = Math.floor(diff / 60);
    if (hours < 24) return `${hours}h ago`;
    return `${Math.floor(hours / 24)}d ago`;
  };

  const total = incidents.length;

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">Incident Overview</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {lastUpdated
              ? `Synced at ${lastUpdated.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}`
              : 'Waiting for backend sync'}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onToggleAutoRefresh}
            className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium border transition ${autoRefresh
              ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800'
              : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-800'
              }`}
            title="Toggle automatic 15s polling"
          >
            <Radio className={`w-3.5 h-3.5 ${autoRefresh ? 'animate-pulse' : ''}`} />
            <span>{autoRefresh ? 'Live' : 'Paused'}</span>
          </button>

          <button
            type="button"
            onClick={onOpenConnectModal}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 transition"
          >
            <Plug className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
            <span>Connect Project</span>
          </button>

          <button
            onClick={onOpenCreateModal}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium bg-indigo-600 hover:bg-indigo-700 text-white shadow-xs transition"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>New Incident</span>
          </button>
        </div>
      </div>

      {/* Summary KPI Cards */}
      <MetricsBar
        incidents={incidents}
        activeFilter={filter}
        onSelectFilter={(val) => setFilter((prev) => (prev === val && val !== 'ALL' ? 'ALL' : val))}
      />

      {/* Dynamic Severity Distribution Strip */}
      {total > 0 && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              Severity Breakdown
            </span>
            <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
              {[
                { key: 'ALL', label: `All (${total})`, dot: 'bg-slate-400' },
                { key: 'CRITICAL', label: `Critical (${severityCounts.CRITICAL})`, dot: 'bg-rose-500' },
                { key: 'HIGH', label: `High (${severityCounts.HIGH})`, dot: 'bg-amber-500' },
                { key: 'MEDIUM', label: `Medium (${severityCounts.MEDIUM})`, dot: 'bg-blue-500' },
                { key: 'LOW', label: `Low (${severityCounts.LOW})`, dot: 'bg-slate-400' },
              ].map((item) => (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => setSeverityChip(item.key)}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full font-medium border transition ${severityChip === item.key
                    ? 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 border-indigo-200 dark:border-indigo-800'
                    : 'bg-slate-50 dark:bg-slate-800/70 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700 hover:text-slate-900 dark:hover:text-slate-200'
                    }`}
                >
                  <span className={`w-1.5 h-1.5 rounded-full ${item.dot}`} />
                  <span>{item.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden flex">
            {severityCounts.CRITICAL > 0 && (
              <div
                className="bg-rose-500 h-full transition-all duration-500"
                style={{ width: `${(severityCounts.CRITICAL / total) * 100}%` }}
                title={`Critical: ${severityCounts.CRITICAL}`}
              />
            )}
            {severityCounts.HIGH > 0 && (
              <div
                className="bg-amber-500 h-full transition-all duration-500"
                style={{ width: `${(severityCounts.HIGH / total) * 100}%` }}
                title={`High: ${severityCounts.HIGH}`}
              />
            )}
            {severityCounts.MEDIUM > 0 && (
              <div
                className="bg-blue-500 h-full transition-all duration-500"
                style={{ width: `${(severityCounts.MEDIUM / total) * 100}%` }}
                title={`Medium: ${severityCounts.MEDIUM}`}
              />
            )}
            {severityCounts.LOW > 0 && (
              <div
                className="bg-slate-400 h-full transition-all duration-500"
                style={{ width: `${(severityCounts.LOW / total) * 100}%` }}
                title={`Low: ${severityCounts.LOW}`}
              />
            )}
          </div>
        </div>
      )}

      {/* Recent Incidents Table */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden shadow-xs">
        <div className="px-5 py-3.5 border-b border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">{listTitle}</h3>

          <div className="flex items-center gap-3">
            <div className="relative">
              <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search incidents..."
                className="bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-lg pl-8 pr-7 py-1.5 text-xs text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:border-indigo-500 w-44 sm:w-56 transition"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                >
                  <X className="w-3 h-3" />
                </button>
              )}
            </div>

            <button
              onClick={onNavigateToIncidents}
              className="flex items-center gap-1 text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:text-indigo-800 dark:hover:text-indigo-300 transition whitespace-nowrap"
            >
              <span>View all ({incidents.length})</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {isLoading ? (
          <div className="p-8 text-center text-xs text-slate-500 dark:text-slate-400">
            Loading incidents...
          </div>
        ) : !backendOnline && incidents.length === 0 ? (
          <div className="p-8 text-center text-xs text-slate-500 dark:text-slate-400 space-y-2">
            <AlertCircle className="w-6 h-6 text-rose-400 mx-auto" />
            <p className="font-medium text-slate-700 dark:text-slate-200">Backend service is unreachable</p>
            <p>{backendError || 'Start the backend server and click retry to load incidents.'}</p>
            {onRetry && (
              <button
                onClick={onRetry}
                className="inline-flex items-center gap-1.5 mt-1 px-3 py-1.5 rounded-md bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-medium transition"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Retry</span>
              </button>
            )}
          </div>
        ) : filteredIncidents.length === 0 ? (
          <div className="p-8 text-center text-xs text-slate-500 dark:text-slate-400">
            <AlertCircle className="w-6 h-6 text-slate-300 dark:text-slate-600 mx-auto mb-2" />
            No matching incidents found.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-slate-800/50 text-slate-500 dark:text-slate-400 font-medium border-b border-slate-200 dark:border-slate-800">
                <tr>
                  <th className="py-2.5 px-4">ID</th>
                  <th className="py-2.5 px-4">Title</th>
                  <th className="py-2.5 px-4">Severity</th>
                  <th className="py-2.5 px-4">Status</th>
                  <th className="py-2.5 px-4">AI Diagnosis</th>
                  <th className="py-2.5 px-4 text-right">Age</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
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
                      className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors cursor-pointer"
                    >
                      <td className="py-3 px-4 font-mono text-slate-500 dark:text-slate-400 whitespace-nowrap">
                        #{inc.id}
                      </td>
                      <td className="py-3 px-4 max-w-sm">
                        <span className="font-medium text-slate-900 dark:text-slate-100 truncate block">
                          {inc.title}
                        </span>
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <span
                          className={`inline-block px-2 py-0.5 rounded text-[11px] font-medium ${isCritical
                            ? 'bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300'
                            : inc.severity === 'HIGH'
                              ? 'bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300'
                              : inc.severity === 'MEDIUM'
                                ? 'bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300'
                                : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                            }`}
                        >
                          {inc.severity}
                        </span>
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-medium ${isResolved
                            ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300'
                            : inc.status === 'IN_PROGRESS'
                              ? 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300'
                              : 'bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300'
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
                        {inc.rootCause && !inc.rootCause.includes('AI Analysis Service Temporary Issue') ? (
                          <span className="inline-flex items-center gap-1 text-indigo-600 dark:text-indigo-400 font-medium">
                            <Sparkles className="w-3 h-3" />
                            Ready{' '}
                            {inc.confidenceScore && inc.confidenceScore !== 'N/A'
                              ? `(${inc.confidenceScore})`
                              : ''}
                          </span>
                        ) : (
                          <span className="text-slate-400 dark:text-slate-500">Pending</span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-right font-mono text-slate-400 dark:text-slate-500 whitespace-nowrap">
                        {formatTimeAgo(inc.createdAt)}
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
