package com.velorix.forgeos.repository.domain;

import com.velorix.forgeos.shared.audit.AbstractAuditableEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Table;

import java.util.UUID;

@Entity
@Table(name = "repositories")
public class CodeRepository extends AbstractAuditableEntity {

    @Column(nullable = false)
    private UUID projectId;

    @Column(nullable = false)
    private UUID workspaceId;

    @Column(nullable = false)
    private String name;

    private String url;
    private String defaultBranch;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private RepositoryProviderType providerType;

    private String providerIdentifier;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private RepositorySyncStatus syncStatus;

    public static CodeRepository connect(
            UUID projectId,
            UUID workspaceId,
            String name,
            String url,
            String defaultBranch,
            RepositoryProviderType providerType,
            String providerIdentifier
    ) {
        CodeRepository repository = new CodeRepository();
        repository.projectId = projectId;
        repository.workspaceId = workspaceId;
        repository.name = name;
        repository.url = url;
        repository.defaultBranch = defaultBranch;
        repository.providerType = providerType;
        repository.providerIdentifier = providerIdentifier;
        repository.syncStatus = RepositorySyncStatus.DISCONNECTED;
        return repository;
    }

    public UUID getProjectId() {
        return projectId;
    }

    public UUID getWorkspaceId() {
        return workspaceId;
    }

    public String getName() {
        return name;
    }

    public String getUrl() {
        return url;
    }

    public String getDefaultBranch() {
        return defaultBranch;
    }

    public RepositoryProviderType getProviderType() {
        return providerType;
    }

    public String getProviderIdentifier() {
        return providerIdentifier;
    }

    public RepositorySyncStatus getSyncStatus() {
        return syncStatus;
    }
}
