package com.example.workflow.dto;

import com.example.workflow.domain.BacklogTicket.Severity;
import com.example.workflow.domain.BacklogTicket.Status;

import java.time.LocalDate;

public record TicketUpdateRequest(
        String title,
        String description,
        Severity severity,
        Status status,
        LocalDate dueDate,
        Long taskId,
        String assignee
) {}
