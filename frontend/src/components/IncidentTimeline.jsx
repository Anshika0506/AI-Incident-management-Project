import React from 'react';
import { Clock, Sparkles, Terminal, CheckCircle2, ShieldAlert } from 'lucide-react';

export default function IncidentTimeline({ incident, logs = [] }) {
  const latestLogTime = logs[0]?.timestamp || logs[logs.length - 1]?.timestamp;

  const events = [
    {
      id: 'created',
      title: `Incident Created (${incident.severity})`,
      description: incident.title,
      timestamp: incident.createdAt,
      icon: ShieldAlert,
      color: 'text-rose-700 bg-rose-50 border-rose-200',
    },
    ...(logs.length > 0
      ? [
          {
            id: 'logs',
            title: `${logs.length} Telemetry Log${logs.length === 1 ? '' : 's'} Ingested`,
            description: `Latest from ${logs[0]?.sourceService || 'service'}: ${logs[0]?.message || ''}`,
            timestamp: latestLogTime,
            icon: Terminal,
            color: 'text-amber-700 bg-amber-50 border-amber-200',
          },
        ]
      : []),
    ...(incident.rootCause
      ? [
          {
            id: 'ai',
            title: 'AI Root Cause Analysis Generated',
            description: incident.confidenceScore
              ? `Confidence: ${incident.confidenceScore}`
              : 'Root cause and remediation steps available.',
            timestamp: incident.updatedAt,
            icon: Sparkles,
            color: 'text-indigo-700 bg-indigo-50 border-indigo-200',
          },
        ]
      : []),
    ...(incident.status === 'RESOLVED' || incident.status === 'CLOSED'
      ? [
          {
            id: 'resolved',
            title: `Status: ${incident.status}`,
            description: 'Incident marked as resolved.',
            timestamp: incident.updatedAt,
            icon: CheckCircle2,
            color: 'text-emerald-700 bg-emerald-50 border-emerald-200',
          },
        ]
      : []),
  ];

  const formatEventTime = (iso) => {
    if (!iso) return '—';
    try {
      return new Date(iso).toLocaleString([], {
        dateStyle: 'short',
        timeStyle: 'short',
      });
    } catch {
      return iso;
    }
  };

  return (
    <div className="bg-white dark:bg-slate-900 p-6 rounded-xl border border-slate-200 dark:border-slate-800 space-y-6">
      <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
        <div>
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-2">
            <Clock className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
            Incident Timeline
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Recorded lifecycle events for Incident #{incident.id}.
          </p>
        </div>
        <span className="text-xs font-mono px-2.5 py-1 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 font-medium">
          {events.length} Events
        </span>
      </div>

      <div className="relative pl-6 space-y-5 before:absolute before:left-3 before:top-2 before:bottom-2 before:w-[2px] before:bg-slate-200 dark:before:bg-slate-800">
        {events.map((event) => {
          const Icon = event.icon;
          return (
            <div key={event.id} className="relative">
              <div
                className={`absolute -left-6 top-1 w-6 h-6 rounded-full border flex items-center justify-center -translate-x-1/2 ${event.color}`}
              >
                <Icon className="w-3 h-3" />
              </div>

              <div className="ml-4 p-4 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 mb-1">
                  <h4 className="text-xs font-semibold text-slate-900 dark:text-slate-100">{event.title}</h4>
                  <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                    {formatEventTime(event.timestamp)}
                  </span>
                </div>
                {event.description && (
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{event.description}</p>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
