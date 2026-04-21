package com.example.workflow.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;
import java.time.LocalDate;

public record WorkLogRequest(
        @NotBlank(message = "assignee is required")
        String assignee,
        Long taskId,
        @NotNull(message = "hours is required")
        @DecimalMin(value = "0.01", message = "hours must be positive")
        BigDecimal hours,
        @NotNull(message = "loggedDate is required")
        LocalDate loggedDate
) {}
