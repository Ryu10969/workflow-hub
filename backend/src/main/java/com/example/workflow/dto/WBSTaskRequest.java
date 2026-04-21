package com.example.workflow.dto;

import com.example.workflow.domain.WBSTask.Phase;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.time.LocalDate;

public record WBSTaskRequest(
        @NotBlank(message = "title is required")
        String title,
        String description,
        @NotNull(message = "phase is required")
        Phase phase,
        String assignee,
        Integer weight,
        LocalDate dueDate,
        Integer priority
) {}
