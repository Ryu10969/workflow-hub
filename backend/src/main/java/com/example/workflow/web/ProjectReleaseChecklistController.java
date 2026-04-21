package com.example.workflow.web;

import com.example.workflow.dto.ReleaseChecklistResponse;
import com.example.workflow.service.ReleaseChecklistService;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/projects/{projectId}/release-checklist")
@CrossOrigin(origins = "http://localhost:5173")
public class ProjectReleaseChecklistController {

    private final ReleaseChecklistService releaseChecklistService;

    public ProjectReleaseChecklistController(ReleaseChecklistService releaseChecklistService) {
        this.releaseChecklistService = releaseChecklistService;
    }

    @GetMapping
    public ReleaseChecklistResponse getChecklist(@PathVariable Long projectId) {
        return releaseChecklistService.getChecklist(projectId);
    }
}
