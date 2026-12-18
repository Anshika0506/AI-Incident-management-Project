import React, { useState, useEffect, useCallback } from 'react';
import Navbar from './components/Navbar';
import DashboardPage from './pages/DashboardPage';
import IncidentsPage from './pages/IncidentsPage';
import TelemetryPage from './pages/TelemetryPage';
import CreateIncidentModal from './components/CreateIncidentModal';
import IngestLogModal from './components/IngestLogModal';
import ConnectProjectModal from './components/ConnectProjectModal';
import AuthModal from './components/AuthModal';
import { incidentService } from './api/incidentService';
import { logService } from './api/logService';
import { authService } from './api/authService';
import { CheckCircle2, AlertTriangle, Sparkles, X } from 'lucide-react';

export default function App() {
  const getInitialPage = () => {
    const hash = window.location.hash.replace('#', '').toLowerCase();
    if (['dashboard', 'incidents', 'telemetry'].includes(hash)) {
      return hash;
    }
    return 'dashboard';
  };

  const [currentPage, setCurrentPage] = useState(getInitialPage);

  const [darkMode, setDarkMode] = useState(() => {
    const saved = localStorage.getItem('theme');
    if (saved) return saved === 'dark';
    return window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false;
  });

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
    localStorage.setItem('theme', darkMode ? 'dark' : 'light');
  }, [darkMode]);

  const handleNavigate = (page) => {
    setCurrentPage(page);
    window.location.hash = page;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash.replace('#', '').toLowerCase();
      if (['dashboard', 'incidents', 'telemetry'].includes(hash)) {
        setCurrentPage(hash);
      }
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const [incidents, setIncidents] = useState([]);
  const [selectedIncident, setSelectedIncident] = useState(null);
  const [logs, setLogs] = useState([]);
  const [allLogs, setAllLogs] = useState([]);
  const [backendOnline, setBackendOnline] = useState(false);
  const [backendError, setBackendError] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [lastUpdated, setLastUpdated] = useState(null);

  const [currentUser, setCurrentUser] = useState(authService.getCurrentUser());
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isIngestModalOpen, setIsIngestModalOpen] = useState(false);
  const [isConnectModalOpen, setIsConnectModalOpen] = useState(false);

  const [toast, setToast] = useState(null);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  const loadIncidents = useCallback(async (silent = false) => {
    if (!silent) setIsRefreshing(true);
    try {
      const data = await incidentService.getAllIncidents();
      const isValidResponse = Array.isArray(data);

      if (isValidResponse) {
        setBackendOnline(true);
        setBackendError('');
        setIncidents(data);
        setLastUpdated(new Date());
        setSelectedIncident((prev) => {
          if (data.length === 0) return null;
          if (!prev) return data[0];
          return data.find((i) => i.id === prev.id) || data[0];
        });
      } else {
        setBackendOnline(false);
        setBackendError('API returned HTML instead of JSON. Set VITE_API_URL in Vercel to your Render backend URL.');
        setIncidents([]);
        setSelectedIncident(null);
      }
    } catch (err) {
      console.warn('Backend unavailable:', err.message);
      setBackendOnline(false);
      setBackendError(err.response?.status ? `HTTP ${err.response.status}: ${err.message}` : err.message);
      setIncidents([]);
      setSelectedIncident(null);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  const loadLogsForIncident = useCallback(async (incidentId) => {
    if (!incidentId || !backendOnline) {
      setLogs([]);
      return;
    }

    try {
      const data = await logService.getLogsByIncidentId(incidentId);
      setLogs(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('Error fetching logs from backend:', err);
      setLogs([]);
    }
  }, [backendOnline]);

  const loadRecentLogs = useCallback(async () => {
    try {
      const data = await logService.getRecentLogs();
      setAllLogs(Array.isArray(data) ? data : []);
    } catch {
      setAllLogs([]);
    }
  }, []);

  useEffect(() => {
    loadIncidents();
  }, [loadIncidents]);

  useEffect(() => {
    if (backendOnline) {
      loadRecentLogs();
    } else {
      setAllLogs([]);
    }
  }, [backendOnline, loadRecentLogs]);

  useEffect(() => {
    if (!autoRefresh) return undefined;
    const interval = setInterval(() => {
      loadIncidents(true);
      if (backendOnline) loadRecentLogs();
    }, 15000);
    return () => clearInterval(interval);
  }, [autoRefresh, backendOnline, loadIncidents, loadRecentLogs]);

  useEffect(() => {
    if (selectedIncident?.id) {
      loadLogsForIncident(selectedIncident.id);
    } else {
      setLogs([]);
    }
  }, [selectedIncident?.id, loadLogsForIncident]);

  const handleLoginSuccess = (userData) => {
    setCurrentUser(userData);
    showToast(`Signed in as ${userData.username}.`, 'success');
  };

  const handleLogout = () => {
    authService.logout();
    setCurrentUser(null);
    showToast('Signed out.', 'info');
  };

  const handleSelectIncident = (incident) => {
    setSelectedIncident(incident);
  };

  const handleCreateIncident = async (payload) => {
    const created = await incidentService.createIncident(payload);
    setBackendOnline(true);
    setIncidents((prev) => [created, ...prev]);
    setSelectedIncident(created);
    setLastUpdated(new Date());
    showToast(`Incident #${created.id} created.`, 'success');
  };

  const handleUpdateStatus = async (id, status) => {
    try {
      const updated = await incidentService.updateStatus(id, status);
      setIncidents((prev) => prev.map((i) => (i.id === id ? updated : i)));
      setSelectedIncident(updated);
      setLastUpdated(new Date());
      showToast(`Incident #${id} status updated to ${status}.`, 'success');
    } catch (err) {
      showToast(`Failed to update status: ${err.response?.data?.message || err.message}`, 'error');
    }
  };

  const handleIngestLog = async (logPayload) => {
    const createdLog = await logService.ingestLog(logPayload);
    if (createdLog?.id) {
      setLogs((prev) => (createdLog.incidentId === selectedIncident?.id ? [createdLog, ...prev] : prev));
      setAllLogs((prev) => [createdLog, ...prev]);
    }
    if (createdLog?.autoCreatedIncident) {
      showToast(`Incident #${createdLog.incidentId} auto-created from ${createdLog.sourceService} log.`, 'success');
    } else if (createdLog?.incidentId) {
      showToast('Telemetry log ingested.', 'success');
    } else {
      showToast('Log received (no active incident created for INFO/WARN).', 'info');
    }
    await loadIncidents(true);
    await loadRecentLogs();
  };

  const handleRunAnalysis = async (id) => {
    setIsAnalyzing(true);
    try {
      const response = await incidentService.analyzeIncident(id);
      if (response && response.rootCause) {
        const updatedIncident = {
          ...selectedIncident,
          rootCause: response.rootCause,
          confidenceScore: response.confidenceScore,
          suggestedPlaybook: response.suggestedPlaybook,
          similarityScore: response.similarityScore,
          similarIncidentTitle: response.similarIncidentTitle,
          updatedAt: new Date().toISOString(),
        };
        setIncidents((prev) => prev.map((i) => (i.id === id ? updatedIncident : i)));
        setSelectedIncident(updatedIncident);
        showToast('AI analysis completed.', 'success');
      }
    } catch (err) {
      console.error('Analysis failed:', err);
      showToast(`Analysis error: ${err.response?.data?.message || err.message}`, 'error');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const criticalCount = incidents.filter(
    (i) => i.severity === 'CRITICAL' && i.status !== 'RESOLVED' && i.status !== 'CLOSED'
  ).length;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col font-sans selection:bg-indigo-600 selection:text-white transition-colors duration-200">
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2.5 px-4 py-3 rounded-xl shadow-xl border text-xs font-medium transition bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-100">
          {toast.type === 'success' && <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />}
          {toast.type === 'error' && <AlertTriangle className="w-4 h-4 text-rose-600 dark:text-rose-400" />}
          {toast.type === 'info' && <Sparkles className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />}
          <span>{toast.message}</span>
          <button onClick={() => setToast(null)} className="ml-2 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      <Navbar
        currentPage={currentPage}
        onNavigate={handleNavigate}
        backendOnline={backendOnline}
        onRefresh={() => loadIncidents(false)}
        isRefreshing={isRefreshing}
        incidentsCount={incidents.length}
        criticalCount={criticalCount}
        currentUser={currentUser}
        onOpenAuthModal={() => setIsAuthModalOpen(true)}
        onLogout={handleLogout}
        darkMode={darkMode}
        onToggleDarkMode={() => setDarkMode((prev) => !prev)}
      />

      <main className="flex-1 max-w-6xl w-full mx-auto p-4 lg:p-6">
        {currentPage === 'dashboard' && (
          <DashboardPage
            incidents={incidents}
            isLoading={isLoading}
            backendOnline={backendOnline}
            backendError={backendError}
            autoRefresh={autoRefresh}
            onToggleAutoRefresh={() => setAutoRefresh((prev) => !prev)}
            lastUpdated={lastUpdated}
            onRetry={() => loadIncidents(false)}
            onSelectIncident={handleSelectIncident}
            onNavigateToIncidents={() => handleNavigate('incidents')}
            onOpenCreateModal={() => setIsCreateModalOpen(true)}
            onOpenConnectModal={() => setIsConnectModalOpen(true)}
          />
        )}

        {currentPage === 'incidents' && (
          <IncidentsPage
            incidents={incidents}
            selectedIncident={selectedIncident}
            onSelectIncident={handleSelectIncident}
            logs={logs}
            onUpdateStatus={handleUpdateStatus}
            onRunAnalysis={handleRunAnalysis}
            isAnalyzing={isAnalyzing}
            onOpenIngestModal={() => setIsIngestModalOpen(true)}
            onOpenCreateModal={() => setIsCreateModalOpen(true)}
            onOpenConnectModal={() => setIsConnectModalOpen(true)}
          />
        )}

        {currentPage === 'telemetry' && (
          <TelemetryPage
            logs={allLogs}
            incidents={incidents}
            onIngestLog={handleIngestLog}
            onOpenIngestModal={() => setIsIngestModalOpen(true)}
            onOpenConnectModal={() => setIsConnectModalOpen(true)}
          />
        )}
      </main>

      <CreateIncidentModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onCreate={handleCreateIncident}
      />

      <IngestLogModal
        isOpen={isIngestModalOpen}
        onClose={() => setIsIngestModalOpen(false)}
        incidentId={selectedIncident?.id}
        onIngest={handleIngestLog}
      />

      <ConnectProjectModal
        isOpen={isConnectModalOpen}
        onClose={() => setIsConnectModalOpen(false)}
        onIngestLog={handleIngestLog}
      />

      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        onLoginSuccess={handleLoginSuccess}
      />
    </div>
  );
}
