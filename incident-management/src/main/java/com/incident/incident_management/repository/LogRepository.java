package com.incident.incident_management.repository;

import com.incident.incident_management.model.LogEntry;
import com.incident.incident_management.model.LogLevel;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface LogRepository extends JpaRepository<LogEntry, Long> {

    List<LogEntry> findTop100ByOrderByTimestampDesc();

    List<LogEntry> findByIncidentIdOrderByTimestampDesc(Long incidentId);

    List<LogEntry> findByIncidentIdAndLogLevel(Long incidentId, LogLevel logLevel);
}
