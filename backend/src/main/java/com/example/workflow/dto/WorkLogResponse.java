package com.example.workflow.dto;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.OffsetDateTime;

public record WorkLogResponse(
        Long id,
        Long projectId,
        String assignee,
        Long taskId,
        BigDecimal hours,
        LocalDate loggedDate,
        OffsetDateTime createdAt
) {}
