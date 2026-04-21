package com.example.workflow.web;

import com.example.workflow.dto.WBSTaskRequest;
import com.example.workflow.dto.WBSTaskResponse;
import com.example.workflow.dto.WBSTaskUpdateRequest;
import com.example.workflow.service.WBSTaskService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/projects/{projectId}/tasks")
@CrossOrigin(origins = "http://localhost:5173")
public class ProjectTaskController {

    private final WBSTaskService wbsTaskService;

    public ProjectTaskController(WBSTaskService wbsTaskService) {
        this.wbsTaskService = wbsTaskService;
    }

    @GetMapping
    public List<WBSTaskResponse> list(@PathVariable Long projectId) {
        return wbsTaskService.listByProjectId(projectId);
    }

    @GetMapping("/{taskId}")
    public WBSTaskResponse get(@PathVariable Long projectId, @PathVariable Long taskId) {
        return wbsTaskService.getById(projectId, taskId);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public WBSTaskResponse create(@PathVariable Long projectId, @Valid @RequestBody WBSTaskRequest body) {
        return wbsTaskService.create(projectId, body);
    }

    @PutMapping("/{taskId}")
    public WBSTaskResponse update(@PathVariable Long projectId, @PathVariable Long taskId,
                                 @RequestBody WBSTaskUpdateRequest body) {
        return wbsTaskService.update(projectId, taskId, body);
    }
}
