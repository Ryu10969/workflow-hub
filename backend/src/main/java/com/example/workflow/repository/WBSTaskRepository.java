package com.example.workflow.repository;

import com.example.workflow.domain.WBSTask;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface WBSTaskRepository extends JpaRepository<WBSTask, Long> {

    List<WBSTask> findByProjectId(Long projectId);
}
