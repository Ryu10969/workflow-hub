package com.example.workflow.web;

import com.example.workflow.dto.AttachmentRequest;
import com.example.workflow.dto.AttachmentResponse;
import com.example.workflow.service.AttachmentService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/projects/{projectId}/attachments")
@CrossOrigin(origins = "http://localhost:5173")
public class ProjectAttachmentController {

    private final AttachmentService attachmentService;

    public ProjectAttachmentController(AttachmentService attachmentService) {
        this.attachmentService = attachmentService;
    }

    @GetMapping
    public List<AttachmentResponse> list(@PathVariable Long projectId) {
        return attachmentService.listByProjectId(projectId);
    }

    @GetMapping("/{attachmentId}")
    public AttachmentResponse get(@PathVariable Long projectId, @PathVariable Long attachmentId) {
        return attachmentService.getById(projectId, attachmentId);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public AttachmentResponse create(@PathVariable Long projectId, @Valid @RequestBody AttachmentRequest body) {
        return attachmentService.create(projectId, body);
    }
}
