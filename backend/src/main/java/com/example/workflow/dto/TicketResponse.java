package com.example.workflow.dto;

import com.example.workflow.domain.BacklogTicket.Severity;
import com.example.workflow.domain.BacklogTicket.Status;

import java.time.LocalDate;
import java.time.OffsetDateTime;

public record TicketResponse(
        Long id,
        Long projectId,
        Long taskId,
        String title,
        String description,
        Severity severity,
        Status status,
        LocalDate dueDate,
        String assignee,
        OffsetDateTime createdAt,
        OffsetDateTime updatedAt
) {}
