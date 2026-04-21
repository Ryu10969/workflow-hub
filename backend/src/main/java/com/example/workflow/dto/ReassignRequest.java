package com.example.workflow.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record ReassignRequest(
        String fromAssignee,
        @NotBlank(message = "toAssignee is required")
        String toAssignee
) {}
