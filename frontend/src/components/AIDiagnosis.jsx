import React, { useState } from 'react';
import {
  BrainCircuit,
  Copy,
  Check,
  AlertCircle,
  CheckCircle2,
  RefreshCw,
  Sparkles,
  FileCode,
  MapPin,
  Server,
} from 'lucide-react';

function extractErrorLocation(logs = []) {
  for (const log of logs) {
    const trace = `${log.stackTrace || ''}\n${log.message || ''}`;
    const service = log.sourceService || null;

    // Python: File "path/to/file.py", line 42, in func_name
    const pyMatch = trace.match(/File\s+"([^"]+)",\s+line\s+(\d+)(?:,\s+in\s+([^\r\n]+))?/);
    if (pyMatch) {
      const file = pyMatch[1].split(/[\\/]/).pop();
      return { service, file, line: pyMatch[2], fn: pyMatch[3]?.trim() || null };
    }

    // Java: at com.pkg.Class.method(File.java:42)
    const javaMatch = trace.match(/at\s+([\w.$]+)\(([^():\s]+\.[a-zA-Z0-9]+):(\d+)\)/);
    if (javaMatch) {
      return { service, file: javaMatch[2], line: javaMatch[3], fn: javaMatch[1] };
    }

    // JS/Node: at fn (path/file.js:42:11) or at path/file.js:42:11
    const jsMatch = trace.match(/at\s+(?:([^\s(]+)\s+\()?([^()\s]+\.[jt]sx?):(\d+)(?::\d+)?\)?/);
    if (jsMatch) {
      const file = jsMatch[2].split(/[\\/]/).pop();
      return { service, file, line: jsMatch[3], fn: jsMatch[1] || null };
    }

    // Generic: file.ext:42 or file.ext line 42
    const genericMatch = trace.match(/([\w.-]+\.(?:py|js|jsx|ts|tsx|java))(?::|\s+line\s+)(\d+)/i);
    if (genericMatch) {
      return { service, file: genericMatch[1], line: genericMatch[2], fn: null };
    }

    if (service) {
      return { service, file: null, line: null, fn: null };
    }
  }
  return null;
}

export default function AIDiagnosis({
  incident,
  logs = [],
  onRunAnalysis,
  isAnalyzing,
}) {
  const [copied, setCopied] = useState(false);

  const isLegacyError = Boolean(incident.rootCause?.includes('AI Analysis Service Temporary Issue'));
  const hasAnalysis = Boolean(!isLegacyError && (incident.rootCause || incident.suggestedPlaybook));
  const errorLocation = extractErrorLocation(logs);

  const handleCopyReport = () => {
    const locationLine = errorLocation
      ? `Location: ${[errorLocation.service, errorLocation.file && `${errorLocation.file}${errorLocation.line ? `:${errorLocation.line}` : ''}`, errorLocation.fn].filter(Boolean).join(' • ')}\n`
      : '';
    const report = `# Incident #${incident.id} Diagnosis
Title: ${incident.title}
Severity: ${incident.severity} | Status: ${incident.status}
${locationLine}${incident.confidenceScore ? `Confidence: ${incident.confidenceScore}\n` : ''}
## Root Cause:
${incident.rootCause || 'Analysis pending.'}

## Recommended Solution:
${incident.suggestedPlaybook || 'No resolution steps available.'}
`;
    navigator.clipboard.writeText(report);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const parseSteps = (playbookText) => {
    if (!playbookText) return [];
    return playbookText
      .split(/\r?\n/)
      .map((line) => line.replace(/^\d+[.)]\s*/, '').trim())
      .filter((line) => line.length > 0);
  };

  const steps = parseSteps(incident.suggestedPlaybook);

  const getConfidenceStyle = (scoreText) => {
    const num = parseInt(scoreText, 10);
    if (Number.isNaN(num)) return 'text-slate-700 bg-slate-100 border-slate-200';
    if (num >= 90) return 'text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/60 border-emerald-200 dark:border-emerald-900';
    if (num >= 75) return 'text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/60 border-amber-200 dark:border-amber-900';
    return 'text-rose-700 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/60 border-rose-200 dark:border-rose-900';
  };

  return (
    <div className="space-y-4">
      {/* Top Action Banner */}
      <div className="bg-white dark:bg-slate-900 p-5 rounded-xl border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-100 dark:border-indigo-900 flex items-center justify-center flex-shrink-0 text-indigo-600 dark:text-indigo-400">
            <BrainCircuit className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">AI Diagnostic Engine</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Analyzes incident metadata and {logs.length} ingested log{logs.length === 1 ? '' : 's'}.
            </p>
          </div>
        </div>

        <button
          onClick={() => onRunAnalysis(incident.id)}
          disabled={isAnalyzing}
          className={`w-full sm:w-auto flex items-center justify-center gap-2 px-4 py-2 rounded-lg font-medium text-xs transition-colors whitespace-nowrap ${
            isAnalyzing
              ? 'bg-slate-100 dark:bg-slate-800 text-slate-400 cursor-not-allowed border border-slate-200 dark:border-slate-700'
              : 'bg-indigo-600 hover:bg-indigo-700 text-white'
          }`}
        >
          {isAnalyzing ? (
            <>
              <RefreshCw className="w-3.5 h-3.5 animate-spin" />
              <span>Analyzing...</span>
            </>
          ) : hasAnalysis ? (
            <>
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Re-Analyze</span>
            </>
          ) : (
            <>
              <Sparkles className="w-3.5 h-3.5" />
              <span>Run AI Diagnosis</span>
            </>
          )}
        </button>
      </div>

      {/* Exact Error Location from Stack Trace */}
      {errorLocation && (
        <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 flex flex-wrap items-center gap-3 text-xs">
          <span className="inline-flex items-center gap-1.5 font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider text-[11px]">
            <MapPin className="w-3.5 h-3.5 text-rose-500" />
            Error Location:
          </span>

          {errorLocation.service && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 font-mono">
              <Server className="w-3 h-3 text-indigo-500" />
              {errorLocation.service}
            </span>
          )}

          {errorLocation.file && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-900 font-mono font-semibold">
              <FileCode className="w-3 h-3" />
              {errorLocation.file}
              {errorLocation.line ? ` : line ${errorLocation.line}` : ''}
            </span>
          )}

          {errorLocation.fn && (
            <span className="px-2.5 py-1 rounded-md bg-indigo-50 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-900 font-mono">
              fn: {errorLocation.fn}
            </span>
          )}
        </div>
      )}

      {hasAnalysis ? (
        <div className="space-y-4">
          {/* Root Cause Card */}
          <div className="bg-white dark:bg-slate-900 p-5 rounded-xl border border-slate-200 dark:border-slate-800 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-rose-600 dark:text-rose-400" />
                <h4 className="text-xs font-semibold text-slate-900 dark:text-slate-100 uppercase tracking-wider">
                  Root Cause
                </h4>
              </div>
              <div className="flex items-center gap-2">
                {incident.confidenceScore && incident.confidenceScore !== 'N/A' && (
                  <span
                    className={`text-[11px] font-mono font-medium px-2 py-0.5 rounded border ${getConfidenceStyle(
                      incident.confidenceScore
                    )}`}
                  >
                    {incident.confidenceScore}
                  </span>
                )}
                <button
                  onClick={handleCopyReport}
                  className="flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-md bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 transition"
                >
                  {copied ? (
                    <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                  ) : (
                    <Copy className="w-3.5 h-3.5 text-slate-400" />
                  )}
                  <span>{copied ? 'Copied' : 'Export'}</span>
                </button>
              </div>
            </div>

            {incident.similarityScore && (
              <div className="p-3 rounded-lg bg-indigo-50 dark:bg-indigo-950/50 border border-indigo-200 dark:border-indigo-900 text-xs flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-indigo-600 dark:text-indigo-400 flex-shrink-0" />
                <span className="text-slate-800 dark:text-slate-200">
                  <strong className="text-indigo-900 dark:text-indigo-300 font-semibold">Historical Match:</strong>{' '}
                  {incident.similarityScore}
                  {incident.similarIncidentTitle ? ` with "${incident.similarIncidentTitle}"` : ''}
                </span>
              </div>
            )}

            <div className="p-4 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm text-slate-800 dark:text-slate-200 leading-relaxed">
              {incident.rootCause}
            </div>
          </div>

          {/* Final Recommended Solution */}
          {steps.length > 0 && (
            <div className="bg-white dark:bg-slate-900 p-5 rounded-xl border border-slate-200 dark:border-slate-800 space-y-3">
              <div className="flex items-center gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                <h4 className="text-xs font-semibold text-slate-900 dark:text-slate-100 uppercase tracking-wider">
                  Recommended Solution
                </h4>
              </div>

              <ol className="space-y-2.5">
                {steps.map((step, idx) => (
                  <li
                    key={idx}
                    className="p-3.5 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 flex items-start gap-3"
                  >
                    <span className="w-5 h-5 rounded-full bg-indigo-600 text-white text-[11px] font-bold flex items-center justify-center flex-shrink-0 mt-0.5">
                      {idx + 1}
                    </span>
                    <p className="text-xs sm:text-sm text-slate-800 dark:text-slate-200 leading-relaxed">
                      {step}
                    </p>
                  </li>
                ))}
              </ol>
            </div>
          )}
        </div>
      ) : (
        <div className="bg-white dark:bg-slate-900 p-10 rounded-xl border border-slate-200 dark:border-slate-800 text-center space-y-3">
          <div className="w-12 h-12 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-100 dark:border-indigo-900 text-indigo-600 dark:text-indigo-400 flex items-center justify-center mx-auto">
            <Sparkles className="w-6 h-6" />
          </div>
          <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100">No AI Diagnosis Yet</h4>
          <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto">
            Click <strong>Run AI Diagnosis</strong> to analyze the incident and its ingested logs.
          </p>
        </div>
      )}
    </div>
  );
}
