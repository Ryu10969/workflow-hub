package com.example.workflow.service;

import com.example.workflow.domain.Project;
import com.example.workflow.domain.WBSTask;
import com.example.workflow.domain.WorkLog;
import com.example.workflow.dto.WorkLogRequest;
import com.example.workflow.dto.WorkLogResponse;
import com.example.workflow.repository.ProjectRepository;
import com.example.workflow.repository.WBSTaskRepository;
import com.example.workflow.repository.WorkLogRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class WorkLogService {

    private final WorkLogRepository workLogRepository;
    private final ProjectRepository projectRepository;
    private final WBSTaskRepository wbsTaskRepository;

    public WorkLogService(WorkLogRepository workLogRepository, ProjectRepository projectRepository,
                         WBSTaskRepository wbsTaskRepository) {
        this.workLogRepository = workLogRepository;
        this.projectRepository = projectRepository;
        this.wbsTaskRepository = wbsTaskRepository;
    }

    @Transactional(readOnly = true)
    public List<WorkLogResponse> listByProjectId(Long projectId) {
        if (!projectRepository.existsById(projectId)) {
            throw new ResourceNotFoundException("Project not found: " + projectId);
        }
        return workLogRepository.findByProjectId(projectId).stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional
    public WorkLogResponse create(Long projectId, WorkLogRequest req) {
        Project project = projectRepository.findById(projectId)
                .orElseThrow(() -> new ResourceNotFoundException("Project not found: " + projectId));
        WorkLog entity = new WorkLog();
        entity.setProject(project);
        entity.setAssignee(req.assignee());
        entity.setHours(req.hours());
        entity.setLoggedDate(req.loggedDate());
        if (req.taskId() != null) {
            WBSTask task = wbsTaskRepository.findById(req.taskId())
                    .orElseThrow(() -> new ResourceNotFoundException("Task not found: " + req.taskId()));
            if (!task.getProject().getId().equals(projectId)) {
                throw new ResourceNotFoundException("Task does not belong to project: " + projectId);
            }
            entity.setTask(task);
        }
        entity = workLogRepository.save(entity);
        return toResponse(entity);
    }

    private WorkLogResponse toResponse(WorkLog e) {
        return new WorkLogResponse(
                e.getId(),
                e.getProject().getId(),
                e.getAssignee(),
                e.getTask() != null ? e.getTask().getId() : null,
                e.getHours(),
                e.getLoggedDate(),
                e.getCreatedAt()
        );
    }
}
