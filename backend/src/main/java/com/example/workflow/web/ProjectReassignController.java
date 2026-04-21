package com.example.workflow.web;

import com.example.workflow.dto.ReassignRequest;
import com.example.workflow.dto.ReassignResultResponse;
import com.example.workflow.service.ReassignService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/projects/{projectId}/reassign")
@CrossOrigin(origins = "http://localhost:5173")
public class ProjectReassignController {

    private final ReassignService reassignService;

    public ProjectReassignController(ReassignService reassignService) {
        this.reassignService = reassignService;
    }

    @PostMapping
    public ReassignResultResponse reassign(@PathVariable Long projectId, @Valid @RequestBody ReassignRequest body) {
        ReassignService.ReassignResult result = reassignService.reassign(projectId, body);
        return new ReassignResultResponse(result.tasksUpdated(), result.ticketsUpdated());
    }
}
