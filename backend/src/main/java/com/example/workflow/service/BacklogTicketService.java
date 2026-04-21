package com.example.workflow.service;

import com.example.workflow.domain.BacklogTicket;
import com.example.workflow.domain.Project;
import com.example.workflow.domain.WBSTask;
import com.example.workflow.dto.TicketRequest;
import com.example.workflow.dto.TicketResponse;
import com.example.workflow.dto.TicketUpdateRequest;
import com.example.workflow.repository.BacklogTicketRepository;
import com.example.workflow.repository.ProjectRepository;
import com.example.workflow.repository.WBSTaskRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class BacklogTicketService {

    private final BacklogTicketRepository backlogTicketRepository;
    private final ProjectRepository projectRepository;
    private final WBSTaskRepository wbsTaskRepository;

    public BacklogTicketService(BacklogTicketRepository backlogTicketRepository, ProjectRepository projectRepository,
                               WBSTaskRepository wbsTaskRepository) {
        this.backlogTicketRepository = backlogTicketRepository;
        this.projectRepository = projectRepository;
        this.wbsTaskRepository = wbsTaskRepository;
    }

    @Transactional(readOnly = true)
    public List<TicketResponse> listByProjectId(Long projectId) {
        if (!projectRepository.existsById(projectId)) {
            throw new ResourceNotFoundException("Project not found: " + projectId);
        }
        return backlogTicketRepository.findByProjectId(projectId).stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public TicketResponse getById(Long projectId, Long ticketId) {
        BacklogTicket ticket = backlogTicketRepository.findById(ticketId)
                .orElseThrow(() -> new ResourceNotFoundException("Ticket not found: " + ticketId));
        if (!ticket.getProject().getId().equals(projectId)) {
            throw new ResourceNotFoundException("Ticket not found: " + ticketId);
        }
        return toResponse(ticket);
    }

    @Transactional
    public TicketResponse create(Long projectId, TicketRequest req) {
        Project project = projectRepository.findById(projectId)
                .orElseThrow(() -> new ResourceNotFoundException("Project not found: " + projectId));
        BacklogTicket entity = new BacklogTicket();
        entity.setProject(project);
        entity.setTitle(req.title());
        entity.setDescription(req.description());
        entity.setSeverity(req.severity());
        entity.setStatus(req.status());
        entity.setDueDate(req.dueDate());
        entity.setAssignee(req.assignee());
        if (req.taskId() != null) {
            WBSTask task = wbsTaskRepository.findById(req.taskId())
                    .orElseThrow(() -> new ResourceNotFoundException("Task not found: " + req.taskId()));
            if (!task.getProject().getId().equals(projectId)) {
                throw new ResourceNotFoundException("Task does not belong to project: " + projectId);
            }
            entity.setTask(task);
        }
        entity = backlogTicketRepository.save(entity);
        return toResponse(entity);
    }

    @Transactional
    public TicketResponse update(Long projectId, Long ticketId, TicketUpdateRequest req) {
        BacklogTicket ticket = backlogTicketRepository.findById(ticketId)
                .orElseThrow(() -> new ResourceNotFoundException("Ticket not found: " + ticketId));
        if (!ticket.getProject().getId().equals(projectId)) {
            throw new ResourceNotFoundException("Ticket not found: " + ticketId);
        }
        if (req.title() != null) ticket.setTitle(req.title());
        if (req.description() != null) ticket.setDescription(req.description());
        if (req.severity() != null) ticket.setSeverity(req.severity());
        if (req.status() != null) ticket.setStatus(req.status());
        if (req.dueDate() != null) ticket.setDueDate(req.dueDate());
        if (req.assignee() != null) ticket.setAssignee(req.assignee());
        if (req.taskId() != null) {
            if (req.taskId() == 0L) {
                ticket.setTask(null);
            } else {
                WBSTask task = wbsTaskRepository.findById(req.taskId())
                        .orElseThrow(() -> new ResourceNotFoundException("Task not found: " + req.taskId()));
                if (!task.getProject().getId().equals(projectId)) {
                    throw new ResourceNotFoundException("Task does not belong to project: " + projectId);
                }
                ticket.setTask(task);
            }
        }
        ticket = backlogTicketRepository.save(ticket);
        return toResponse(ticket);
    }

    private TicketResponse toResponse(BacklogTicket e) {
        return new TicketResponse(
                e.getId(),
                e.getProject().getId(),
                e.getTask() != null ? e.getTask().getId() : null,
                e.getTitle(),
                e.getDescription(),
                e.getSeverity(),
                e.getStatus(),
                e.getDueDate(),
                e.getAssignee(),
                e.getCreatedAt(),
                e.getUpdatedAt()
        );
    }
}
