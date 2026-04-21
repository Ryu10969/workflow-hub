package com.example.workflow.service;

import com.example.workflow.domain.Attachment;
import com.example.workflow.domain.BacklogTicket;
import com.example.workflow.dto.ReleaseChecklistResponse;
import com.example.workflow.dto.ReleaseChecklistResponse.EvidenceShortageItem;
import com.example.workflow.dto.ReleaseChecklistResponse.UnfinishedTicketItem;
import com.example.workflow.repository.AttachmentRepository;
import com.example.workflow.repository.BacklogTicketRepository;
import com.example.workflow.repository.ProjectRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

@Service
public class ReleaseChecklistService {

    private final ProjectRepository projectRepository;
    private final BacklogTicketRepository backlogTicketRepository;
    private final AttachmentRepository attachmentRepository;

    public ReleaseChecklistService(ProjectRepository projectRepository, BacklogTicketRepository backlogTicketRepository,
                                  AttachmentRepository attachmentRepository) {
        this.projectRepository = projectRepository;
        this.backlogTicketRepository = backlogTicketRepository;
        this.attachmentRepository = attachmentRepository;
    }

    @Transactional(readOnly = true)
    public ReleaseChecklistResponse getChecklist(Long projectId) {
        if (!projectRepository.existsById(projectId)) {
            throw new ResourceNotFoundException("Project not found: " + projectId);
        }
        List<BacklogTicket> allTickets = backlogTicketRepository.findByProjectId(projectId);
        List<UnfinishedTicketItem> unfinished = allTickets.stream()
                .filter(t -> t.getStatus() != BacklogTicket.Status.DONE && t.getStatus() != BacklogTicket.Status.CLOSED)
                .map(t -> new UnfinishedTicketItem(
                        t.getId(),
                        t.getTitle(),
                        t.getStatus().name(),
                        t.getAssignee()
                ))
                .collect(Collectors.toList());

        Set<Long> ticketIdsWithEvidence = new HashSet<>();
        for (Attachment a : attachmentRepository.findByProjectId(projectId)) {
            if (a.getTicket() != null) {
                ticketIdsWithEvidence.add(a.getTicket().getId());
            }
        }
        List<EvidenceShortageItem> shortages = allTickets.stream()
                .filter(t -> t.getStatus() == BacklogTicket.Status.DONE)
                .filter(t -> !ticketIdsWithEvidence.contains(t.getId()))
                .map(t -> new EvidenceShortageItem(t.getId(), t.getTitle()))
                .collect(Collectors.toList());

        return new ReleaseChecklistResponse(unfinished, shortages);
    }
}
