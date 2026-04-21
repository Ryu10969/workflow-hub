package com.example.workflow.service;

import com.example.workflow.domain.Attachment;
import com.example.workflow.domain.BacklogTicket;
import com.example.workflow.domain.Project;
import com.example.workflow.domain.WBSTask;
import com.example.workflow.dto.AttachmentRequest;
import com.example.workflow.dto.AttachmentResponse;
import com.example.workflow.repository.AttachmentRepository;
import com.example.workflow.repository.BacklogTicketRepository;
import com.example.workflow.repository.ProjectRepository;
import com.example.workflow.repository.WBSTaskRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class AttachmentService {

    private final AttachmentRepository attachmentRepository;
    private final ProjectRepository projectRepository;
    private final WBSTaskRepository wbsTaskRepository;
    private final BacklogTicketRepository backlogTicketRepository;

    public AttachmentService(AttachmentRepository attachmentRepository,
                            ProjectRepository projectRepository,
                            WBSTaskRepository wbsTaskRepository,
                            BacklogTicketRepository backlogTicketRepository) {
        this.attachmentRepository = attachmentRepository;
        this.projectRepository = projectRepository;
        this.wbsTaskRepository = wbsTaskRepository;
        this.backlogTicketRepository = backlogTicketRepository;
    }

    @Transactional(readOnly = true)
    public List<AttachmentResponse> listByProjectId(Long projectId) {
        if (!projectRepository.existsById(projectId)) {
            throw new ResourceNotFoundException("Project not found: " + projectId);
        }
        return attachmentRepository.findByProjectId(projectId).stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public AttachmentResponse getById(Long projectId, Long attachmentId) {
        Attachment attachment = attachmentRepository.findById(attachmentId)
                .orElseThrow(() -> new ResourceNotFoundException("Attachment not found: " + attachmentId));
        if (!attachment.getProject().getId().equals(projectId)) {
            throw new ResourceNotFoundException("Attachment not found: " + attachmentId);
        }
        return toResponse(attachment);
    }

    @Transactional
    public AttachmentResponse create(Long projectId, AttachmentRequest req) {
        Project project = projectRepository.findById(projectId)
                .orElseThrow(() -> new ResourceNotFoundException("Project not found: " + projectId));
        Attachment entity = new Attachment();
        entity.setProject(project);
        entity.setTitle(req.title());
        entity.setUrl(req.url());
        if (req.taskId() != null) {
            WBSTask task = wbsTaskRepository.findById(req.taskId())
                    .orElseThrow(() -> new ResourceNotFoundException("Task not found: " + req.taskId()));
            if (!task.getProject().getId().equals(projectId)) {
                throw new ResourceNotFoundException("Task does not belong to project: " + projectId);
            }
            entity.setTask(task);
        }
        if (req.ticketId() != null) {
            BacklogTicket ticket = backlogTicketRepository.findById(req.ticketId())
                    .orElseThrow(() -> new ResourceNotFoundException("Ticket not found: " + req.ticketId()));
            if (!ticket.getProject().getId().equals(projectId)) {
                throw new ResourceNotFoundException("Ticket does not belong to project: " + projectId);
            }
            entity.setTicket(ticket);
        }
        entity = attachmentRepository.save(entity);
        return toResponse(entity);
    }

    private AttachmentResponse toResponse(Attachment e) {
        return new AttachmentResponse(
                e.getId(),
                e.getProject().getId(),
                e.getTask() != null ? e.getTask().getId() : null,
                e.getTicket() != null ? e.getTicket().getId() : null,
                e.getTitle(),
                e.getUrl(),
                e.getCreatedAt()
        );
    }
}
