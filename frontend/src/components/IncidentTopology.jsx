import React from 'react';
import { Server, Layers, AlertTriangle, CheckCircle2 } from 'lucide-react';

export default function IncidentTopology({ incident, logs = [] }) {
  // Derive affected services directly from ingested logs
  const serviceMap = logs.reduce((acc, log) => {
    const name = log.sourceService || 'unknown-service';
    if (!acc[name]) {
      acc[name] = { name, total: 0, errors: 0, warns: 0 };
    }
    acc[name].total += 1;
    if (log.logLevel === 'ERROR' || log.logLevel === 'FATAL') acc[name].errors += 1;
    if (log.logLevel === 'WARN') acc[name].warns += 1;
    return acc;
  }, {});

  const services = Object.values(serviceMap);

  return (
    <div className="bg-white dark:bg-slate-900 p-6 rounded-xl border border-slate-200 dark:border-slate-800 space-y-5">
      <div className="pb-4 border-b border-slate-100 dark:border-slate-800">
        <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-2">
          <Layers className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
          Affected Services ({services.length})
        </h3>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
          Services observed in telemetry logs for Incident #{incident.id}.
        </p>
      </div>

      {services.length === 0 ? (
        <div className="p-8 rounded-lg bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 text-center text-xs text-slate-500 dark:text-slate-400">
          No service logs ingested for this incident yet. Ingest logs to inspect affected services.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {services.map((svc) => {
            const hasErrors = svc.errors > 0;
            return (
              <div
                key={svc.name}
                className={`p-4 rounded-xl border flex flex-col gap-2 ${hasErrors
                  ? 'bg-rose-50/40 dark:bg-rose-950/25 border-rose-200 dark:border-rose-900/60'
                  : 'bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700'
                  }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Server className={`w-4 h-4 ${hasErrors ? 'text-rose-600 dark:text-rose-400' : 'text-indigo-600 dark:text-indigo-400'}`} />
                    <span className="text-xs font-semibold text-slate-900 dark:text-slate-100 font-mono">{svc.name}</span>
                  </div>
                  {hasErrors ? (
                    <span className="inline-flex items-center gap-1 text-[10px] font-medium px-2 py-0.5 rounded bg-rose-100 dark:bg-rose-950 text-rose-700 dark:text-rose-300">
                      <AlertTriangle className="w-3 h-3" /> {svc.errors} error{svc.errors > 1 ? 's' : ''}
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-[10px] font-medium px-2 py-0.5 rounded bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300">
                      <CheckCircle2 className="w-3 h-3" /> {svc.total} log{svc.total > 1 ? 's' : ''}
                    </span>
                  )}
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                  Total logs: {svc.total} {svc.warns > 0 ? `• Warnings: ${svc.warns}` : ''}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
