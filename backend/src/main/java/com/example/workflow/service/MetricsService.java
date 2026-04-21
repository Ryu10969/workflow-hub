package com.example.workflow.service;

import com.example.workflow.domain.Attachment;
import com.example.workflow.domain.BacklogTicket;
import com.example.workflow.domain.Project;
import com.example.workflow.domain.WBSTask;
import com.example.workflow.dto.MetricsResponse;
import com.example.workflow.dto.MetricsResponse.ConcentrationItem;
import com.example.workflow.dto.MetricsResponse.OnHoldItem;
import com.example.workflow.dto.MetricsResponse.OnHoldSummary;
import com.example.workflow.dto.MetricsResponse.ProjectEndReminderItem;
import com.example.workflow.dto.MetricsResponse.ReminderItem;
import com.example.workflow.repository.AttachmentRepository;
import com.example.workflow.repository.BacklogTicketRepository;
import com.example.workflow.repository.ProjectRepository;
import com.example.workflow.repository.WBSTaskRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;

@Service
public class MetricsService {

    private static final int REMINDER_DAYS = 3;
    private static final int PROJECT_END_REMINDER_DAYS = 30;

    private final ProjectRepository projectRepository;
    private final BacklogTicketRepository backlogTicketRepository;
    private final AttachmentRepository attachmentRepository;
    private final WBSTaskRepository wbsTaskRepository;

    public MetricsService(ProjectRepository projectRepository, BacklogTicketRepository backlogTicketRepository,
                         AttachmentRepository attachmentRepository, WBSTaskRepository wbsTaskRepository) {
        this.projectRepository = projectRepository;
        this.backlogTicketRepository = backlogTicketRepository;
        this.attachmentRepository = attachmentRepository;
        this.wbsTaskRepository = wbsTaskRepository;
    }

    @Transactional(readOnly = true)
    public MetricsResponse getMetrics(Long projectId) {
        if (!projectRepository.existsById(projectId)) {
            throw new ResourceNotFoundException("Project not found: " + projectId);
        }
        List<BacklogTicket> doneTickets = backlogTicketRepository.findByProjectIdAndStatus(projectId, BacklogTicket.Status.DONE);
        Set<Long> ticketIdsWithEvidence = new HashSet<>();
        for (Attachment a : attachmentRepository.findByProjectId(projectId)) {
            if (a.getTicket() != null) {
                ticketIdsWithEvidence.add(a.getTicket().getId());
            }
        }
        long unstockedCount = 0;
        for (BacklogTicket t : doneTickets) {
            if (!ticketIdsWithEvidence.contains(t.getId())) {
                unstockedCount++;
            }
        }
        BigDecimal unstockedRate = doneTickets.isEmpty()
                ? BigDecimal.ZERO
                : BigDecimal.valueOf(unstockedCount).multiply(BigDecimal.valueOf(100))
                .divide(BigDecimal.valueOf(doneTickets.size()), 2, RoundingMode.HALF_UP);

        LocalDate today = LocalDate.now();
        List<BacklogTicket> allTickets = backlogTicketRepository.findByProjectId(projectId);
        List<ReminderItem> reminders = new ArrayList<>();
        for (BacklogTicket t : allTickets) {
            if (t.getDueDate() == null) continue;
            if (t.getStatus() == BacklogTicket.Status.DONE) continue;
            long daysUntil = java.time.temporal.ChronoUnit.DAYS.between(today, t.getDueDate());
            String dueStatus;
            if (daysUntil < 0) {
                dueStatus = "OVERDUE";
            } else if (daysUntil <= REMINDER_DAYS) {
                dueStatus = "SOON";
            } else {
                continue;
            }
            reminders.add(new ReminderItem(
                    t.getId(),
                    t.getTitle(),
                    dueStatus,
                    t.getDueDate().toString()
            ));
        }

        List<WBSTask> allTasks = wbsTaskRepository.findByProjectId(projectId);
        Map<String, int[]> byAssignee = new HashMap<>();
        for (WBSTask t : allTasks) {
            String a = t.getAssignee() != null ? t.getAssignee() : "";
            byAssignee.putIfAbsent(a, new int[2]);
            if (t.getPhase() != WBSTask.Phase.DONE) {
                byAssignee.get(a)[0]++;
            }
        }
        for (BacklogTicket t : allTickets) {
            String a = t.getAssignee() != null ? t.getAssignee() : "";
            byAssignee.putIfAbsent(a, new int[2]);
            if (t.getStatus() != BacklogTicket.Status.DONE && t.getStatus() != BacklogTicket.Status.CLOSED) {
                byAssignee.get(a)[1]++;
            }
        }
        List<ConcentrationItem> concentrationRanking = byAssignee.entrySet().stream()
                .map(e -> new ConcentrationItem(
                        e.getKey().isEmpty() ? "(未割当)" : e.getKey(),
                        e.getValue()[0],
                        e.getValue()[1],
                        e.getValue()[0] + e.getValue()[1]
                ))
                .filter(c -> c.totalUnfinished() > 0)
                .sorted(Comparator.comparingInt(ConcentrationItem::totalUnfinished).reversed())
                .collect(Collectors.toList());

        List<BacklogTicket> onHoldTickets = backlogTicketRepository.findByProjectIdAndStatus(projectId, BacklogTicket.Status.ON_HOLD);
        BigDecimal onHoldRatio = allTickets.isEmpty()
                ? BigDecimal.ZERO
                : BigDecimal.valueOf(onHoldTickets.size()).multiply(BigDecimal.valueOf(100))
                .divide(BigDecimal.valueOf(allTickets.size()), 2, RoundingMode.HALF_UP);
        List<OnHoldItem> onHoldItems = onHoldTickets.stream()
                .map(t -> new OnHoldItem(t.getId(), t.getTitle(), t.getAssignee()))
                .collect(Collectors.toList());
        OnHoldSummary onHold = new OnHoldSummary(onHoldTickets.size(), onHoldRatio, onHoldItems);

        ProjectEndReminderItem projectEndReminder = null;
        Project project = projectRepository.findById(projectId).orElse(null);
        if (project != null && project.getEndDate() != null) {
            long daysRemaining = java.time.temporal.ChronoUnit.DAYS.between(today, project.getEndDate());
            if (daysRemaining >= 0 && daysRemaining <= PROJECT_END_REMINDER_DAYS) {
                projectEndReminder = new ProjectEndReminderItem(
                        project.getId(),
                        project.getName(),
                        project.getEndDate().toString(),
                        daysRemaining
                );
            }
        }

        return new MetricsResponse(unstockedRate, reminders, concentrationRanking, onHold, projectEndReminder);
    }
}
