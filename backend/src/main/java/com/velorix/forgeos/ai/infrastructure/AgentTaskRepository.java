package com.velorix.forgeos.ai.infrastructure;

import com.velorix.forgeos.ai.domain.AgentTask;
import com.velorix.forgeos.ai.domain.TaskStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface AgentTaskRepository extends JpaRepository<AgentTask, UUID> {

    List<AgentTask> findByWorkspaceIdOrderByCreatedAtDesc(UUID workspaceId);

    long countByWorkspaceId(UUID workspaceId);

    long countByWorkspaceIdAndStatus(UUID workspaceId, TaskStatus status);

    long countByWorkspaceIdAndStatusNot(UUID workspaceId, TaskStatus status);
}
