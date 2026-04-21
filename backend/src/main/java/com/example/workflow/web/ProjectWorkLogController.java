package com.example.workflow.web;

import com.example.workflow.dto.WorkLogRequest;
import com.example.workflow.dto.WorkLogResponse;
import com.example.workflow.service.WorkLogService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/projects/{projectId}/worklogs")
@CrossOrigin(origins = "http://localhost:5173")
public class ProjectWorkLogController {

    private final WorkLogService workLogService;

    public ProjectWorkLogController(WorkLogService workLogService) {
        this.workLogService = workLogService;
    }

    @GetMapping
    public List<WorkLogResponse> list(@PathVariable Long projectId) {
        return workLogService.listByProjectId(projectId);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public WorkLogResponse create(@PathVariable Long projectId, @Valid @RequestBody WorkLogRequest body) {
        return workLogService.create(projectId, body);
    }
}
