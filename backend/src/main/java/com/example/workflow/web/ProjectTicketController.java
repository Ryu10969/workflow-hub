package com.example.workflow.web;

import com.example.workflow.dto.TicketRequest;
import com.example.workflow.dto.TicketResponse;
import com.example.workflow.dto.TicketUpdateRequest;
import com.example.workflow.service.BacklogTicketService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/projects/{projectId}/tickets")
@CrossOrigin(origins = "http://localhost:5173")
public class ProjectTicketController {

    private final BacklogTicketService backlogTicketService;

    public ProjectTicketController(BacklogTicketService backlogTicketService) {
        this.backlogTicketService = backlogTicketService;
    }

    @GetMapping
    public List<TicketResponse> list(@PathVariable Long projectId) {
        return backlogTicketService.listByProjectId(projectId);
    }

    @GetMapping("/{ticketId}")
    public TicketResponse get(@PathVariable Long projectId, @PathVariable Long ticketId) {
        return backlogTicketService.getById(projectId, ticketId);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public TicketResponse create(@PathVariable Long projectId, @Valid @RequestBody TicketRequest body) {
        return backlogTicketService.create(projectId, body);
    }

    @PutMapping("/{ticketId}")
    public TicketResponse update(@PathVariable Long projectId, @PathVariable Long ticketId,
                                @RequestBody TicketUpdateRequest body) {
        return backlogTicketService.update(projectId, ticketId, body);
    }
}
