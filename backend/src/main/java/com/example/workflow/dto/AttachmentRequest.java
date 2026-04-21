package com.example.workflow.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record AttachmentRequest(
        @NotBlank(message = "title is required")
        String title,
        @NotBlank(message = "url is required")
        String url,
        Long taskId,
        Long ticketId
) {}
