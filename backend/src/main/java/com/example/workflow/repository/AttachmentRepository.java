package com.example.workflow.repository;

import com.example.workflow.domain.Attachment;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface AttachmentRepository extends JpaRepository<Attachment, Long> {

    List<Attachment> findByProjectId(Long projectId);
    List<Attachment> findByTask_Id(Long taskId);
    List<Attachment> findByTicket_Id(Long ticketId);
}
