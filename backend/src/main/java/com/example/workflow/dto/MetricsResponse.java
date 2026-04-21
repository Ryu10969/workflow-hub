package com.example.workflow.dto;

import java.math.BigDecimal;
import java.util.List;

public record MetricsResponse(
        BigDecimal unstockedRate,
        List<ReminderItem> reminders,
        List<ConcentrationItem> concentrationRanking,
        OnHoldSummary onHold,
        ProjectEndReminderItem projectEndReminder
) {
    public record ReminderItem(
            Long ticketId,
            String title,
            String dueStatus,
            String dueDate
    ) {}

    public record ConcentrationItem(
            String assignee,
            int unfinishedTaskCount,
            int unfinishedTicketCount,
            int totalUnfinished
    ) {}

    public record OnHoldSummary(
            int count,
            BigDecimal ratio,
            List<OnHoldItem> tickets
    ) {}

    public record OnHoldItem(
            Long ticketId,
            String title,
            String assignee
    ) {}

    /** Phase3: 案件撤退リマインド（endDate が近い場合） */
    public record ProjectEndReminderItem(
            Long projectId,
            String projectName,
            String endDate,
            long daysRemaining
    ) {}
}
