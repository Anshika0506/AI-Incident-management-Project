import React from 'react';
import IncidentList from '../components/IncidentList';
import IncidentDetail from '../components/IncidentDetail';
import { Shield, Plus, Plug } from 'lucide-react';

export default function IncidentsPage({
  incidents = [],
  selectedIncident,
  onSelectIncident,
  logs = [],
  onUpdateStatus,
  onRunAnalysis,
  isAnalyzing,
  onOpenIngestModal,
  onOpenCreateModal,
  onOpenConnectModal,
}) {
  return (
    <div className="space-y-4">
      {/* Top Incident Control Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200 dark:border-indigo-900 flex items-center justify-center text-indigo-600 dark:text-indigo-400">
            <Shield className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
              Incident Workspace
              <span className="text-xs font-mono px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                {incidents.length}
              </span>
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Review telemetry, run AI root-cause diagnosis, and update incident status.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onOpenConnectModal}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 transition"
          >
            <Plug className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
            <span>Connect Project</span>
          </button>

          <button
            onClick={onOpenCreateModal}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium bg-indigo-600 hover:bg-indigo-700 text-white transition"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>New Incident</span>
          </button>
        </div>
      </div>

      {/* Two-Column Master-Detail Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-4">
          <IncidentList
            incidents={incidents}
            selectedId={selectedIncident?.id}
            onSelectIncident={onSelectIncident}
          />
        </div>

        <div className="lg:col-span-8">
          <IncidentDetail
            incident={selectedIncident}
            logs={logs}
            onUpdateStatus={onUpdateStatus}
            onRunAnalysis={onRunAnalysis}
            isAnalyzing={isAnalyzing}
            onOpenIngestModal={onOpenIngestModal}
          />
        </div>
      </div>
    </div>
  );
}
