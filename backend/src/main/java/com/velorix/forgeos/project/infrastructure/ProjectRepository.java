package com.velorix.forgeos.project.infrastructure;

import com.velorix.forgeos.project.domain.Project;
import com.velorix.forgeos.project.domain.ProjectStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface ProjectRepository extends JpaRepository<Project, UUID> {
    List<Project> findByWorkspaceIdAndStatusOrderByNameAsc(UUID workspaceId, ProjectStatus status);

    Optional<Project> findByIdAndWorkspaceId(UUID id, UUID workspaceId);

    boolean existsByWorkspaceIdAndSlugIgnoreCase(UUID workspaceId, String slug);
}
