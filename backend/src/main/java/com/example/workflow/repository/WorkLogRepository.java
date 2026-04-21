package com.example.workflow.repository;

import com.example.workflow.domain.WorkLog;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.List;

public interface WorkLogRepository extends JpaRepository<WorkLog, Long> {

    List<WorkLog> findByProjectId(Long projectId);
    List<WorkLog> findByProjectIdAndAssignee(Long projectId, String assignee);
    List<WorkLog> findByProjectIdAndLoggedDateBetween(Long projectId, LocalDate from, LocalDate to);
}
