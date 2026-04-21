package com.example.workflow.dto;

import com.example.workflow.domain.BacklogTicket.Severity;
import com.example.workflow.domain.BacklogTicket.Status;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.time.LocalDate;

public record TicketRequest(
        @NotBlank(message = "title is required")
        String title,
        String description,
        @NotNull(message = "severity is required")
        Severity severity,
        @NotNull(message = "status is required")
        Status status,
        LocalDate dueDate,
        Long taskId,
        String assignee
) {}
