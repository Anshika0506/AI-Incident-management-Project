package com.incident.incident_management.repository;

import com.incident.incident_management.model.Incident;
import com.incident.incident_management.model.IncidentStatus;
import com.incident.incident_management.model.Severity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Collection;
import java.util.List;

@Repository
public interface IncidentRepository extends JpaRepository<Incident, Long> {

    List<Incident> findAllByOrderByCreatedAtDesc();

    List<Incident> findByStatus(IncidentStatus status);

    List<Incident> findBySeverity(Severity severity);

    List<Incident> findByStatusOrderByCreatedAtDesc(IncidentStatus status);

    List<Incident> findByStatusInOrderByCreatedAtDesc(Collection<IncidentStatus> statuses);
}
