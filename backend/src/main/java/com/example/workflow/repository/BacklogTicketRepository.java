package com.example.workflow.repository;

import com.example.workflow.domain.BacklogTicket;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface BacklogTicketRepository extends JpaRepository<BacklogTicket, Long> {

    List<BacklogTicket> findByProjectId(Long projectId);
    List<BacklogTicket> findByTask_Id(Long taskId);
    List<BacklogTicket> findByProjectIdAndStatus(Long projectId, BacklogTicket.Status status);
}
