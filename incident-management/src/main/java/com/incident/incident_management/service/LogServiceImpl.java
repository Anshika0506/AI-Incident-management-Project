package com.incident.incident_management.service;

import com.incident.incident_management.dto.IngestLogRequest;
import com.incident.incident_management.dto.LogResponse;
import com.incident.incident_management.model.*;
import com.incident.incident_management.repository.IncidentRepository;
import com.incident.incident_management.repository.LogRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.annotation.Lazy;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.concurrent.CompletableFuture;
import java.util.stream.Collectors;

@Service
public class LogServiceImpl implements LogService {

    private final LogRepository logRepository;
    private final IncidentRepository incidentRepository;
    private final IncidentService incidentService;

    @Autowired
    public LogServiceImpl(
            LogRepository logRepository,
            IncidentRepository incidentRepository,
            @Lazy IncidentService incidentService
    ) {
        this.logRepository = logRepository;
        this.incidentRepository = incidentRepository;
        this.incidentService = incidentService;
    }

    @Override
    public LogResponse ingestLog(IngestLogRequest request) {
        String serviceName = request.getSourceService().trim();
        Incident incident;
        boolean autoCreated = false;

        if (request.getIncidentId() != null) {
            incident = incidentRepository.findById(request.getIncidentId())
                    .orElseThrow(() -> new RuntimeException(
                            "Cannot ingest log. Incident not found with ID: " + request.getIncidentId()));
        } else {
            // Auto-link to an active incident for this service, or create one for ERROR/FATAL logs
            incident = findActiveIncidentForService(serviceName);

            if (incident == null) {
                boolean isErrorOrFatal = request.getLogLevel() == LogLevel.ERROR
                        || request.getLogLevel() == LogLevel.FATAL;

                if (!isErrorOrFatal) {
                    return LogResponse.builder()
                            .logLevel(request.getLogLevel())
                            .sourceService(serviceName)
                            .message(request.getMessage())
                            .stackTrace(request.getStackTrace())
                            .autoCreatedIncident(false)
                            .build();
                }

                Severity severity = request.getLogLevel() == LogLevel.FATAL
                        ? Severity.CRITICAL
                        : Severity.HIGH;

                String summary = buildSummary(request.getMessage());
                incident = Incident.builder()
                        .title("[" + serviceName + "] " + summary)
                        .description("Auto-detected from " + request.getLogLevel() + " log in " + serviceName
                                + ".\n\n" + request.getMessage())
                        .severity(severity)
                        .status(IncidentStatus.OPEN)
                        .build();

                incident = incidentRepository.save(incident);
                autoCreated = true;
            } else if (request.getLogLevel() == LogLevel.FATAL && incident.getSeverity() != Severity.CRITICAL) {
                incident.setSeverity(Severity.CRITICAL);
                incidentRepository.save(incident);
            }
        }

        LogEntry logEntry = LogEntry.builder()
                .incidentId(incident.getId())
                .logLevel(request.getLogLevel())
                .sourceService(serviceName)
                .message(request.getMessage())
                .stackTrace(request.getStackTrace())
                .build();

        LogEntry savedLog = logRepository.save(logEntry);

        if (autoCreated) {
            Long newIncidentId = incident.getId();
            CompletableFuture.runAsync(() -> {
                try {
                    incidentService.analyzeIncident(newIncidentId);
                } catch (Exception ex) {
                    System.err.println("Auto AI analysis failed for incident #" + newIncidentId + ": " + ex.getMessage());
                }
            });
        }

        LogResponse response = mapToResponse(savedLog);
        response.setAutoCreatedIncident(autoCreated);
        return response;
    }

    @Override
    public List<LogResponse> getRecentLogs() {
        return logRepository.findTop100ByOrderByTimestampDesc()
                .stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    @Override
    public List<LogResponse> getLogsByIncidentId(Long incidentId) {
        if (!incidentRepository.existsById(incidentId)) {
            throw new RuntimeException("Incident not found with ID: " + incidentId);
        }

        return logRepository.findByIncidentIdOrderByTimestampDesc(incidentId)
                .stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    private Incident findActiveIncidentForService(String serviceName) {
        String prefix = "[" + serviceName.toLowerCase() + "]";
        List<Incident> active = incidentRepository.findByStatusInOrderByCreatedAtDesc(
                List.of(IncidentStatus.OPEN, IncidentStatus.IN_PROGRESS)
        );
        return active.stream()
                .filter(inc -> inc.getTitle() != null && inc.getTitle().toLowerCase().startsWith(prefix))
                .findFirst()
                .orElse(null);
    }

    private String buildSummary(String message) {
        if (message == null) return "Runtime Error";
        String singleLine = message.replaceAll("\\s+", " ").trim();
        return singleLine.length() > 90 ? singleLine.substring(0, 87) + "..." : singleLine;
    }

    private LogResponse mapToResponse(LogEntry logEntry) {
        return LogResponse.builder()
                .id(logEntry.getId())
                .incidentId(logEntry.getIncidentId())
                .logLevel(logEntry.getLogLevel())
                .sourceService(logEntry.getSourceService())
                .message(logEntry.getMessage())
                .stackTrace(logEntry.getStackTrace())
                .timestamp(logEntry.getTimestamp())
                .build();
    }
}
