package com.example.workflow.dto;

import com.example.workflow.domain.WBSTask.Phase;

import java.time.LocalDate;
import java.time.OffsetDateTime;

public record WBSTaskResponse(
        Long id,
        Long projectId,
        String title,
        String description,
        Phase phase,
        String assignee,
        Integer weight,
        LocalDate dueDate,
        Integer priority,
        boolean adminApprovedCompletion,
        OffsetDateTime createdAt,
        OffsetDateTime updatedAt
) {}
