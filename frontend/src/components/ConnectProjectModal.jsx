import React, { useState } from 'react';
import { X, Plug, Copy, Check, Send } from 'lucide-react';

const SNIPPETS = {
  node: {
    label: 'Node / Express',
    code: (service, endpoint) => `// Express global error middleware
app.use(async (err, req, res, next) => {
  fetch('${endpoint}', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      logLevel: 'ERROR',
      sourceService: '${service}',
      message: err.message,
      stackTrace: err.stack,
    }),
  }).catch(() => {});
  res.status(500).json({ error: 'Internal Server Error' });
});`,
  },
  react: {
    label: 'React / Browser',
    code: (service, endpoint) => `// Capture unhandled browser/React errors automatically
window.addEventListener('error', (event) => {
  fetch('${endpoint}', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      logLevel: 'ERROR',
      sourceService: '${service}',
      message: event.message,
      stackTrace: event.error?.stack || null,
    }),
  }).catch(() => {});
});`,
  },
  python: {
    label: 'Python / FastAPI',
    code: (service, endpoint) => `# FastAPI global exception handler
@app.exception_handler(Exception)
async def report_error(request, exc):
    import traceback, httpx
    async with httpx.AsyncClient() as client:
        await client.post('${endpoint}', json={
            'logLevel': 'ERROR',
            'sourceService': '${service}',
            'message': str(exc),
            'stackTrace': traceback.format_exc(),
        })
    return JSONResponse(status_code=500, content={'detail': 'Internal error'})`,
  },
  spring: {
    label: 'Spring Boot',
    code: (service, endpoint) => `// @RestControllerAdvice global exception reporter
@ExceptionHandler(Exception.class)
public ResponseEntity<?> handle(Exception ex) {
    restClient.post().uri("${endpoint}").body(Map.of(
        "logLevel", "ERROR",
        "sourceService", "${service}",
        "message", ex.getMessage(),
        "stackTrace", Arrays.toString(ex.getStackTrace())
    )).retrieve().toBodilessEntity();
    return ResponseEntity.internalServerError().build();
}`,
  },
};

export default function ConnectProjectModal({ isOpen, onClose, onIngestLog }) {
  const [tab, setTab] = useState('node');
  const [serviceName, setServiceName] = useState('my-project');
  const [copiedEndpoint, setCopiedEndpoint] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);
  const [isSendingTest, setIsSendingTest] = useState(false);

  if (!isOpen) return null;

  const endpoint = `${window.location.protocol}//${window.location.hostname}:8080/api/v1/logs`;
  const cleanService = serviceName.trim() || 'my-project';
  const snippet = SNIPPETS[tab].code(cleanService, endpoint);

  const handleCopy = (text, setter) => {
    navigator.clipboard.writeText(text);
    setter(true);
    setTimeout(() => setter(false), 2000);
  };

  const handleSendTest = async () => {
    setIsSendingTest(true);
    try {
      await onIngestLog({
        logLevel: 'ERROR',
        sourceService: cleanService,
        message: `Unhandled exception captured from ${cleanService}`,
        stackTrace: `Error: Connection refused in ${cleanService}\n    at handler (server.js:42:11)`,
      });
      onClose();
    } finally {
      setIsSendingTest(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl w-full max-w-2xl shadow-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-100 dark:border-indigo-900 text-indigo-600 dark:text-indigo-400">
              <Plug className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Connect External Project
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Send ERROR/FATAL logs here to auto-create and diagnose incidents.
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          {/* Endpoint + Service Name */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1">
                Ingestion Endpoint (POST)
              </label>
              <div className="flex items-center gap-1.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg px-3 py-2">
                <code className="text-xs font-mono text-indigo-600 dark:text-indigo-400 truncate flex-1">
                  {endpoint}
                </code>
                <button
                  type="button"
                  onClick={() => handleCopy(endpoint, setCopiedEndpoint)}
                  className="text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                  title="Copy endpoint"
                >
                  {copiedEndpoint ? (
                    <Check className="w-3.5 h-3.5 text-emerald-500" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1">
                Project / Service Name
              </label>
              <input
                type="text"
                value={serviceName}
                onChange={(e) => setServiceName(e.target.value)}
                placeholder="e.g. work-setu-api"
                className="w-full bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 text-xs font-mono text-slate-900 dark:text-slate-100 focus:outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          {/* Language Tabs */}
          <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 overflow-x-auto">
            {Object.entries(SNIPPETS).map(([key, item]) => (
              <button
                key={key}
                type="button"
                onClick={() => setTab(key)}
                className={`flex-1 px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap transition ${
                  tab === key
                    ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-xs font-semibold'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          {/* Code Block */}
          <div className="relative">
            <button
              type="button"
              onClick={() => handleCopy(snippet, setCopiedCode)}
              className="absolute top-2.5 right-2.5 inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-slate-800 hover:bg-slate-700 text-slate-200 text-[11px] border border-slate-700 transition"
            >
              {copiedCode ? (
                <Check className="w-3 h-3 text-emerald-400" />
              ) : (
                <Copy className="w-3 h-3" />
              )}
              <span>{copiedCode ? 'Copied' : 'Copy'}</span>
            </button>
            <pre className="p-4 rounded-xl bg-slate-950 border border-slate-800 text-[11px] font-mono text-slate-200 overflow-x-auto leading-relaxed">
              {snippet}
            </pre>
          </div>

          {/* Footer Test Action */}
          <div className="pt-2 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 dark:border-slate-800">
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              No <code className="font-mono">incidentId</code> needed — errors auto-create or link to active incidents.
            </p>
            <button
              type="button"
              onClick={handleSendTest}
              disabled={isSendingTest}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium bg-indigo-600 hover:bg-indigo-700 text-white transition disabled:opacity-50"
            >
              <Send className="w-3.5 h-3.5" />
              <span>{isSendingTest ? 'Sending...' : 'Send Test Error Log'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
