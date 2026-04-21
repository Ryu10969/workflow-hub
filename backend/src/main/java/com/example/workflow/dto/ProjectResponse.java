package com.example.workflow.dto;

import java.time.LocalDate;
import java.time.OffsetDateTime;

public record ProjectResponse(
        Long id,
        String name,
        LocalDate endDate,
        OffsetDateTime createdAt,
        OffsetDateTime updatedAt
) {}
