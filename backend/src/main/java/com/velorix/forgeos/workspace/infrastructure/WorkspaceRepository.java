package com.velorix.forgeos.workspace.infrastructure;

import com.velorix.forgeos.workspace.domain.Workspace;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.UUID;

public interface WorkspaceRepository extends JpaRepository<Workspace, UUID> {
    boolean existsBySlugIgnoreCase(String slug);
}
