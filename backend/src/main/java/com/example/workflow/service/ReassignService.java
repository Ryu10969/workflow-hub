package com.example.workflow.service;

import com.example.workflow.domain.BacklogTicket;
import com.example.workflow.domain.WBSTask;
import com.example.workflow.dto.ReassignRequest;
import com.example.workflow.repository.BacklogTicketRepository;
import com.example.workflow.repository.ProjectRepository;
import com.example.workflow.repository.WBSTaskRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class ReassignService {

    private final ProjectRepository projectRepository;
    private final WBSTaskRepository wbsTaskRepository;
    private final BacklogTicketRepository backlogTicketRepository;

    public ReassignService(ProjectRepository projectRepository, WBSTaskRepository wbsTaskRepository,
                          BacklogTicketRepository backlogTicketRepository) {
        this.projectRepository = projectRepository;
        this.wbsTaskRepository = wbsTaskRepository;
        this.backlogTicketRepository = backlogTicketRepository;
    }

    @Transactional
    public ReassignResult reassign(Long projectId, ReassignRequest req) {
        if (!projectRepository.existsById(projectId)) {
            throw new ResourceNotFoundException("Project not found: " + projectId);
        }
        List<WBSTask> tasks = wbsTaskRepository.findByProjectId(projectId);
        List<BacklogTicket> tickets = backlogTicketRepository.findByProjectId(projectId);

        String from = req.fromAssignee() != null && !req.fromAssignee().isBlank() ? req.fromAssignee().trim() : null;
        String to = req.toAssignee().trim();

        int tasksUpdated = 0;
        for (WBSTask t : tasks) {
            if (from != null && !from.equals(t.getAssignee())) continue;
            t.setAssignee(to);
            tasksUpdated++;
        }
        int ticketsUpdated = 0;
        for (BacklogTicket t : tickets) {
            if (from != null && !from.equals(t.getAssignee())) continue;
            t.setAssignee(to);
            ticketsUpdated++;
        }
        wbsTaskRepository.saveAll(tasks);
        backlogTicketRepository.saveAll(tickets);
        return new ReassignResult(tasksUpdated, ticketsUpdated);
    }

    public record ReassignResult(int tasksUpdated, int ticketsUpdated) {}
}
