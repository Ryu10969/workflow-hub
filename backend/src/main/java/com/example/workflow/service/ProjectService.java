package com.example.workflow.service;

import com.example.workflow.domain.Project;
import com.example.workflow.dto.ProjectRequest;
import com.example.workflow.dto.ProjectResponse;
import com.example.workflow.repository.ProjectRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class ProjectService {

    private final ProjectRepository projectRepository;

    public ProjectService(ProjectRepository projectRepository) {
        this.projectRepository = projectRepository;
    }

    @Transactional(readOnly = true)
    public List<ProjectResponse> list() {
        return projectRepository.findAll().stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public ProjectResponse getById(Long id) {
        return projectRepository.findById(id)
                .map(this::toResponse)
                .orElseThrow(() -> new ResourceNotFoundException("Project not found: " + id));
    }

    @Transactional
    public ProjectResponse create(ProjectRequest req) {
        Project entity = new Project();
        entity.setName(req.name());
        entity.setEndDate(req.endDate());
        entity = projectRepository.save(entity);
        return toResponse(entity);
    }

    @Transactional
    public ProjectResponse update(Long id, ProjectRequest req) {
        Project entity = projectRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Project not found: " + id));
        entity.setName(req.name());
        entity.setEndDate(req.endDate());
        entity = projectRepository.save(entity);
        return toResponse(entity);
    }

    private ProjectResponse toResponse(Project e) {
        return new ProjectResponse(
                e.getId(),
                e.getName(),
                e.getEndDate(),
                e.getCreatedAt(),
                e.getUpdatedAt()
        );
    }
}
