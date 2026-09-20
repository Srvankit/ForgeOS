package com.velorix.forgeos.repository.infrastructure;

import com.velorix.forgeos.repository.domain.CodeRepository;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface CodeRepositoryPersistence extends JpaRepository<CodeRepository, UUID> {
    List<CodeRepository> findByProjectId(UUID projectId);

    List<CodeRepository> findByWorkspaceId(UUID workspaceId);

    long countByProjectId(UUID projectId);

    Optional<CodeRepository> findByIdAndWorkspaceId(UUID id, UUID workspaceId);

    Optional<CodeRepository> findByWorkspaceIdAndProviderIdentifierIgnoreCase(UUID workspaceId, String providerIdentifier);

    Optional<CodeRepository> findFirstByProviderIdentifierIgnoreCase(String providerIdentifier);

    Optional<CodeRepository> findFirstByNameIgnoreCase(String name);
}
