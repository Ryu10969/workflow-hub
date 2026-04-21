package com.example.workflow.dto;

import java.time.OffsetDateTime;

public record AttachmentResponse(
        Long id,
        Long projectId,
        Long taskId,
        Long ticketId,
        String title,
        String url,
        OffsetDateTime createdAt
) {}
