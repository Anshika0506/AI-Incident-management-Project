package com.incident.incident_management.controller;

import com.incident.incident_management.dto.IngestLogRequest;
import com.incident.incident_management.dto.LogResponse;
import com.incident.incident_management.service.LogService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/logs")
@RequiredArgsConstructor
public class LogController {

    private final LogService logService;

    // 1. Ingest a log entry (auto-creates/links an incident if incidentId is omitted)
    @PostMapping
    public ResponseEntity<LogResponse> ingestLog(@Valid @RequestBody IngestLogRequest request) {
        LogResponse createdLog = logService.ingestLog(request);
        HttpStatus status = createdLog.getIncidentId() != null ? HttpStatus.CREATED : HttpStatus.ACCEPTED;
        return new ResponseEntity<>(createdLog, status);
    }

    // 2. Fetch recent logs across all incidents
    @GetMapping
    public ResponseEntity<List<LogResponse>> getRecentLogs() {
        return ResponseEntity.ok(logService.getRecentLogs());
    }

    // 3. Fetch all logs for a specific incident ID
    @GetMapping("/incident/{incidentId}")
    public ResponseEntity<List<LogResponse>> getLogsByIncident(@PathVariable Long incidentId) {
        List<LogResponse> logs = logService.getLogsByIncidentId(incidentId);
        return ResponseEntity.ok(logs);
    }
}
