package com.example.workflow.web;

import com.example.workflow.dto.MetricsResponse;
import com.example.workflow.service.MetricsService;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/projects/{projectId}/metrics")
@CrossOrigin(origins = "http://localhost:5173")
public class ProjectMetricsController {

    private final MetricsService metricsService;

    public ProjectMetricsController(MetricsService metricsService) {
        this.metricsService = metricsService;
    }

    @GetMapping
    public MetricsResponse getMetrics(@PathVariable Long projectId) {
        return metricsService.getMetrics(projectId);
    }
}
