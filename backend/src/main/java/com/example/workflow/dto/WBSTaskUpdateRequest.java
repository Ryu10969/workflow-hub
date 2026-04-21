package com.example.workflow.dto;

import com.example.workflow.domain.WBSTask.Phase;

import java.time.LocalDate;

public record WBSTaskUpdateRequest(
        String title,
        String description,
        Phase phase,
        String assignee,
        Integer weight,
        LocalDate dueDate,
        Integer priority,
        Boolean adminApprovedCompletion
) {}
