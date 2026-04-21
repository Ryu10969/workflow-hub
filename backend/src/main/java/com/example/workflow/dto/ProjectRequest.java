package com.example.workflow.dto;

import jakarta.validation.constraints.NotBlank;

import java.time.LocalDate;

public record ProjectRequest(
        @NotBlank(message = "name is required")
        String name,
        LocalDate endDate
) {}
