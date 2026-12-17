import apiClient from './client';

export const logService = {
  getRecentLogs: async () => {
    const response = await apiClient.get('/v1/logs');
    return response.data;
  },

  getLogsByIncidentId: async (incidentId) => {
    const response = await apiClient.get(`/v1/logs/incident/${incidentId}`);
    return response.data;
  },

  ingestLog: async (payload) => {
    // payload: { incidentId?, logLevel, sourceService, message, stackTrace }
    const response = await apiClient.post('/v1/logs', payload);
    return response.data;
  },
};
