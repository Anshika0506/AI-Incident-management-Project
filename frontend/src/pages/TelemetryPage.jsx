import React, { useState } from 'react';
import {
  Terminal,
  Search,
  Plus,
  Copy,
  Check,
  ChevronDown,
  ChevronUp,
  FileCode,
  Plug,
} from 'lucide-react';

export default function TelemetryPage({
  logs = [],
  incidents = [],
  onIngestLog,
  onOpenIngestModal,
  onOpenConnectModal,
}) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedLevel, setSelectedLevel] = useState('ALL');
  const [selectedService, setSelectedService] = useState('ALL');
  const [expandedLogId, setExpandedLogId] = useState(null);
  const [copiedId, setCopiedId] = useState(null);

  const [quickService, setQuickService] = useState('');
  const [quickLevel, setQuickLevel] = useState('ERROR');
  const [quickMessage, setQuickMessage] = useState('');
  const [quickStackTrace, setQuickStackTrace] = useState('');
  const [quickIncidentId, setQuickIncidentId] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const activeIncidentId = quickIncidentId;

  const servicesList = [
    'ALL',
    ...Array.from(new Set(logs.map((l) => l.sourceService).filter(Boolean))),
  ];

  const filteredLogs = logs.filter((log) => {
    const matchesLevel = selectedLevel === 'ALL' || log.logLevel === selectedLevel;
    const matchesService = selectedService === 'ALL' || log.sourceService === selectedService;
    const matchesSearch =
      !searchTerm ||
      log.message?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.sourceService?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.stackTrace?.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesLevel && matchesService && matchesSearch;
  });

  const errorCount = logs.filter((l) => l.logLevel === 'ERROR' || l.logLevel === 'FATAL').length;
  const warnCount = logs.filter((l) => l.logLevel === 'WARN').length;

  const handleCopy = (id, text) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleQuickSubmit = async (e) => {
    e.preventDefault();
    if (!quickMessage.trim() || !quickService.trim()) return;

    setIsSubmitting(true);
    try {
      await onIngestLog({
        ...(activeIncidentId ? { incidentId: Number(activeIncidentId) } : {}),
        logLevel: quickLevel,
        sourceService: quickService.trim(),
        message: quickMessage.trim(),
        stackTrace: quickStackTrace.trim() || null,
      });
      setQuickMessage('');
      setQuickStackTrace('');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200 dark:border-indigo-900 flex items-center justify-center text-indigo-600 dark:text-indigo-400">
            <Terminal className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">Telemetry Logs</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {logs.length} total • {errorCount} error/fatal • {warnCount} warn
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onOpenConnectModal}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 transition"
          >
            <Plug className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
            <span>Connect Project</span>
          </button>

          <button
            onClick={onOpenIngestModal}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-indigo-600 hover:bg-indigo-700 text-white transition"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Ingest Log</span>
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Log Stream Console */}
        <div className="lg:col-span-8 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col">
          <div className="p-3.5 border-b border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="relative flex-1 max-w-sm">
              <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Search messages, services, stack traces..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg pl-8 pr-3 py-1.5 text-xs text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div className="flex items-center gap-1 overflow-x-auto">
              {['ALL', 'FATAL', 'ERROR', 'WARN', 'INFO'].map((lvl) => (
                <button
                  key={lvl}
                  onClick={() => setSelectedLevel(lvl)}
                  className={`px-2.5 py-1 rounded-md text-[10px] font-mono font-bold transition ${selectedLevel === lvl
                    ? 'bg-indigo-600 text-white'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                >
                  {lvl}
                </button>
              ))}
            </div>
          </div>

          {servicesList.length > 1 && (
            <div className="bg-slate-50 dark:bg-slate-950/60 px-3.5 py-2 border-b border-slate-200 dark:border-slate-800 flex items-center gap-1.5 overflow-x-auto text-xs font-mono">
              <span className="text-[10px] text-slate-500 dark:text-slate-400 uppercase mr-1">Service:</span>
              {servicesList.map((svc) => (
                <button
                  key={svc}
                  onClick={() => setSelectedService(svc)}
                  className={`px-2 py-0.5 rounded text-[11px] whitespace-nowrap transition ${selectedService === svc
                    ? 'bg-indigo-600 text-white font-semibold'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700'
                    }`}
                >
                  {svc}
                </button>
              ))}
            </div>
          )}

          <div className="p-3 bg-slate-950 font-mono text-xs overflow-y-auto max-h-[540px] space-y-2 min-h-[260px]">
            {filteredLogs.length === 0 ? (
              <div className="py-16 text-center text-slate-500">
                <FileCode className="w-8 h-8 mx-auto mb-2 opacity-40" />
                <p>No telemetry logs found.</p>
              </div>
            ) : (
              filteredLogs.map((log) => {
                const isExpanded = expandedLogId === log.id;
                const isError = log.logLevel === 'ERROR' || log.logLevel === 'FATAL';
                const isWarn = log.logLevel === 'WARN';

                return (
                  <div
                    key={log.id}
                    className={`rounded-lg border transition-all ${isError
                      ? 'bg-rose-950/25 border-rose-500/30'
                      : isWarn
                        ? 'bg-amber-950/25 border-amber-500/30'
                        : 'bg-slate-900/70 border-slate-800'
                      }`}
                  >
                    <div
                      onClick={() => setExpandedLogId(isExpanded ? null : log.id)}
                      className="p-2.5 flex items-start justify-between gap-3 cursor-pointer select-none"
                    >
                      <div className="flex items-start gap-2.5 min-w-0">
                        <span
                          className={`px-1.5 py-0.5 rounded text-[9px] font-bold uppercase shrink-0 mt-0.5 ${isError
                            ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                            : isWarn
                              ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                              : 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                            }`}
                        >
                          {log.logLevel}
                        </span>

                        {log.timestamp && (
                          <span className="text-[10px] text-slate-400 shrink-0 mt-0.5">
                            {new Date(log.timestamp).toLocaleTimeString()}
                          </span>
                        )}

                        {log.sourceService && (
                          <span className="px-1.5 py-0.5 rounded bg-slate-800 text-[10px] text-indigo-300 shrink-0 mt-0.5">
                            {log.sourceService}
                          </span>
                        )}

                        <p className="text-slate-200 truncate font-sans text-xs pt-0.5">
                          {log.message}
                        </p>
                      </div>

                      {log.stackTrace && (
                        <span className="text-slate-400 shrink-0">
                          {isExpanded ? (
                            <ChevronUp className="w-3.5 h-3.5" />
                          ) : (
                            <ChevronDown className="w-3.5 h-3.5" />
                          )}
                        </span>
                      )}
                    </div>

                    {isExpanded && log.stackTrace && (
                      <div className="px-3 pb-3 pt-1 border-t border-slate-800 mt-1">
                        <div className="flex items-center justify-between mb-1.5">
                          <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">
                            Stack Trace
                          </span>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleCopy(log.id, log.stackTrace);
                            }}
                            className="flex items-center gap-1 text-[10px] text-indigo-400 hover:text-indigo-300"
                          >
                            {copiedId === log.id ? (
                              <Check className="w-3 h-3 text-emerald-400" />
                            ) : (
                              <Copy className="w-3 h-3" />
                            )}
                            <span>{copiedId === log.id ? 'Copied' : 'Copy'}</span>
                          </button>
                        </div>
                        <pre className="p-2.5 rounded bg-black/60 border border-slate-800 text-[11px] text-rose-300/90 whitespace-pre-wrap font-mono leading-relaxed overflow-x-auto max-h-56">
                          {log.stackTrace}
                        </pre>
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Quick Ingest Form */}
        <div className="lg:col-span-4">
          <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200 mb-3">
              Quick Ingest Log
            </h3>

            <form onSubmit={handleQuickSubmit} className="space-y-3">
              <div>
                <label className="block text-[11px] font-medium text-slate-600 dark:text-slate-400 mb-1">
                  Target Incident
                </label>
                <select
                  value={activeIncidentId}
                  onChange={(e) => setQuickIncidentId(e.target.value)}
                  className="w-full bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg p-2 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:border-indigo-500"
                >
                  <option value="">Auto-detect / Create incident</option>
                  {incidents.map((inc) => (
                    <option key={inc.id} value={inc.id}>
                      #{inc.id} - {inc.title.slice(0, 32)}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[11px] font-medium text-slate-600 dark:text-slate-400 mb-1">
                    Source Service
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. auth-service"
                    value={quickService}
                    onChange={(e) => setQuickService(e.target.value)}
                    className="w-full bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg p-2 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-medium text-slate-600 dark:text-slate-400 mb-1">
                    Log Level
                  </label>
                  <select
                    value={quickLevel}
                    onChange={(e) => setQuickLevel(e.target.value)}
                    className="w-full bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg p-2 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:border-indigo-500"
                  >
                    <option value="ERROR">ERROR</option>
                    <option value="WARN">WARN</option>
                    <option value="INFO">INFO</option>
                    <option value="FATAL">FATAL</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-medium text-slate-600 dark:text-slate-400 mb-1">
                  Message
                </label>
                <textarea
                  rows={2}
                  required
                  placeholder="Enter log message..."
                  value={quickMessage}
                  onChange={(e) => setQuickMessage(e.target.value)}
                  className="w-full bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg p-2 text-xs text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:border-indigo-500 resize-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-medium text-slate-600 dark:text-slate-400 mb-1">
                  Stack Trace (Optional)
                </label>
                <textarea
                  rows={2}
                  placeholder="Optional stack trace..."
                  value={quickStackTrace}
                  onChange={(e) => setQuickStackTrace(e.target.value)}
                  className="w-full bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg p-2 text-xs font-mono text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:border-indigo-500 resize-none"
                />
              </div>

              <button
                type="submit"
                disabled={isSubmitting || !quickMessage.trim() || !quickService.trim()}
                className="w-full py-2 rounded-lg text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white transition flex items-center justify-center gap-1.5"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{isSubmitting ? 'Ingesting...' : 'Submit Log'}</span>
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
