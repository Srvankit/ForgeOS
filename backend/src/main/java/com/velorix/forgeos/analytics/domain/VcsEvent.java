package com.velorix.forgeos.analytics.domain;

import com.velorix.forgeos.shared.audit.AbstractAuditableEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;

import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "vcs_events")
public class VcsEvent extends AbstractAuditableEntity {

    @Column(nullable = false)
    private UUID workspaceId;

    private UUID repositoryId;

    @Column(nullable = false)
    private String eventType;

    @Column(nullable = false)
    private String actor;

    private String message;

    private String branch;

    private String commitHash;

    @Column(nullable = false)
    private Instant occurredAt;

    public static VcsEvent create(
            UUID workspaceId,
            UUID repositoryId,
            String eventType,
            String actor,
            String message,
            String branch,
            String commitHash,
            Instant occurredAt
    ) {
        VcsEvent e = new VcsEvent();
        e.workspaceId = workspaceId;
        e.repositoryId = repositoryId;
        e.eventType = eventType != null ? eventType : "COMMIT";
        e.actor = actor != null ? actor : "developer";
        e.message = message != null ? message : "";
        e.branch = branch != null ? branch : "main";
        e.commitHash = commitHash != null ? commitHash : "";
        e.occurredAt = occurredAt != null ? occurredAt : Instant.now();
        return e;
    }

    public UUID getWorkspaceId() {
        return workspaceId;
    }

    public UUID getRepositoryId() {
        return repositoryId;
    }

    public String getEventType() {
        return eventType;
    }

    public String getActor() {
        return actor;
    }

    public String getMessage() {
        return message;
    }

    public String getBranch() {
        return branch;
    }

    public String getCommitHash() {
        return commitHash;
    }

    public Instant getOccurredAt() {
        return occurredAt;
    }
}
