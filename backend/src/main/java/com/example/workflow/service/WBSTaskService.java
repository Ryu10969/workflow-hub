package com.example.workflow.service;

import com.example.workflow.domain.BacklogTicket;
import com.example.workflow.domain.Project;
import com.example.workflow.domain.WBSTask;
import com.example.workflow.dto.WBSTaskRequest;
import com.example.workflow.dto.WBSTaskResponse;
import com.example.workflow.dto.WBSTaskUpdateRequest;
import com.example.workflow.repository.AttachmentRepository;
import com.example.workflow.repository.BacklogTicketRepository;
import com.example.workflow.repository.ProjectRepository;
import com.example.workflow.repository.WBSTaskRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class WBSTaskService {

    private final WBSTaskRepository wbsTaskRepository;
    private final ProjectRepository projectRepository;
    private final BacklogTicketRepository backlogTicketRepository;
    private final AttachmentRepository attachmentRepository;

    public WBSTaskService(WBSTaskRepository wbsTaskRepository, ProjectRepository projectRepository,
                         BacklogTicketRepository backlogTicketRepository, AttachmentRepository attachmentRepository) {
        this.wbsTaskRepository = wbsTaskRepository;
        this.projectRepository = projectRepository;
        this.backlogTicketRepository = backlogTicketRepository;
        this.attachmentRepository = attachmentRepository;
    }

    @Transactional(readOnly = true)
    public List<WBSTaskResponse> listByProjectId(Long projectId) {
        if (!projectRepository.existsById(projectId)) {
            throw new ResourceNotFoundException("Project not found: " + projectId);
        }
        return wbsTaskRepository.findByProjectId(projectId).stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public WBSTaskResponse getById(Long projectId, Long taskId) {
        WBSTask task = wbsTaskRepository.findById(taskId)
                .orElseThrow(() -> new ResourceNotFoundException("Task not found: " + taskId));
        if (!task.getProject().getId().equals(projectId)) {
            throw new ResourceNotFoundException("Task not found: " + taskId);
        }
        return toResponse(task);
    }

    @Transactional
    public WBSTaskResponse create(Long projectId, WBSTaskRequest req) {
        Project project = projectRepository.findById(projectId)
                .orElseThrow(() -> new ResourceNotFoundException("Project not found: " + projectId));
        WBSTask entity = new WBSTask();
        entity.setProject(project);
        entity.setTitle(req.title());
        entity.setDescription(req.description());
        entity.setPhase(req.phase());
        entity.setAssignee(req.assignee());
        entity.setWeight(req.weight());
        entity.setDueDate(req.dueDate());
        entity.setPriority(req.priority());
        entity = wbsTaskRepository.save(entity);
        return toResponse(entity);
    }

    @Transactional
    public WBSTaskResponse update(Long projectId, Long taskId, WBSTaskUpdateRequest req) {
        WBSTask task = wbsTaskRepository.findById(taskId)
                .orElseThrow(() -> new ResourceNotFoundException("Task not found: " + taskId));
        if (!task.getProject().getId().equals(projectId)) {
            throw new ResourceNotFoundException("Task not found: " + taskId);
        }
        if (req.title() != null) task.setTitle(req.title());
        if (req.description() != null) task.setDescription(req.description());
        if (req.phase() != null) task.setPhase(req.phase());
        if (req.assignee() != null) task.setAssignee(req.assignee());
        if (req.weight() != null) task.setWeight(req.weight());
        if (req.dueDate() != null) task.setDueDate(req.dueDate());
        if (req.priority() != null) task.setPriority(req.priority());
        if (req.adminApprovedCompletion() != null) task.setAdminApprovedCompletion(req.adminApprovedCompletion());
        if (req.phase() != null && req.phase() == WBSTask.Phase.DONE) {
            validateCompletionConditions(task);
        }
        task = wbsTaskRepository.save(task);
        return toResponse(task);
    }

    private void validateCompletionConditions(WBSTask task) {
        if (task.isAdminApprovedCompletion()) return;
        List<BacklogTicket> linkedTickets = backlogTicketRepository.findByTask_Id(task.getId());
        for (BacklogTicket t : linkedTickets) {
            if (t.getStatus() != BacklogTicket.Status.DONE) {
                throw new CompletionBlockedException(
                        "Task cannot be DONE: linked ticket " + t.getId() + " (" + t.getTitle() + ") is not DONE");
            }
        }
        long attachmentCount = attachmentRepository.findByTask_Id(task.getId()).size();
        if (attachmentCount < 1) {
            throw new CompletionBlockedException(
                    "Task cannot be DONE: at least 1 Evidence (attachment) is required");
        }
    }

    private WBSTaskResponse toResponse(WBSTask e) {
        return new WBSTaskResponse(
                e.getId(),
                e.getProject().getId(),
                e.getTitle(),
                e.getDescription(),
                e.getPhase(),
                e.getAssignee(),
                e.getWeight(),
                e.getDueDate(),
                e.getPriority(),
                e.isAdminApprovedCompletion(),
                e.getCreatedAt(),
                e.getUpdatedAt()
        );
    }
}
