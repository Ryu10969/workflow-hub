package com.example.workflow.dto;

import java.util.List;

/**
 * Phase3: Release/Exit 前の確認用チェックリスト。
 * 未完了Ticket・Evidence不足を一覧で確認できる。
 */
public record ReleaseChecklistResponse(
        List<UnfinishedTicketItem> unfinishedTickets,
        List<EvidenceShortageItem> evidenceShortages
) {
    public record UnfinishedTicketItem(
            Long ticketId,
            String title,
            String status,
            String assignee
    ) {}

    public record EvidenceShortageItem(
            Long ticketId,
            String title
    ) {}
}
