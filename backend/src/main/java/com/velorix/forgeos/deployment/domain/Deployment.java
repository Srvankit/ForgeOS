package com.velorix.forgeos.deployment.domain;

import com.velorix.forgeos.shared.audit.AbstractAuditableEntity;
import jakarta.persistence.*;

import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "deployments")
public class Deployment extends AbstractAuditableEntity {

    @Column(nullable = false)
    private UUID workspaceId;

    private UUID projectId;

    @Column(nullable = false)
    private String projectName;

    @Column(nullable = false)
    private String environment;

    private String commitHash;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private DeploymentStatus status;

    @Column(nullable = false)
    private int durationSeconds;

    @Column(nullable = false)
    private Instant deployedAt;

    public static Deployment create(
            UUID workspaceId,
            UUID projectId,
            String projectName,
            String environment,
            String commitHash,
            DeploymentStatus status,
            int durationSeconds,
            Instant deployedAt
    ) {
        Deployment d = new Deployment();
        d.workspaceId = workspaceId;
        d.projectId = projectId;
        d.projectName = projectName != null ? projectName : "service";
        d.environment = environment != null ? environment : "Production";
        d.commitHash = commitHash != null ? commitHash : "";
        d.status = status != null ? status : DeploymentStatus.SUCCESS;
        d.durationSeconds = durationSeconds;
        d.deployedAt = deployedAt != null ? deployedAt : Instant.now();
        return d;
    }

    public UUID getWorkspaceId() {
        return workspaceId;
    }

    public UUID getProjectId() {
        return projectId;
    }

    public String getProjectName() {
        return projectName;
    }

    public String getEnvironment() {
        return environment;
    }

    public String getCommitHash() {
        return commitHash;
    }

    public DeploymentStatus getStatus() {
        return status;
    }

    public int getDurationSeconds() {
        return durationSeconds;
    }

    public Instant getDeployedAt() {
        return deployedAt;
    }

    public void updateStatus(DeploymentStatus status, int durationSeconds) {
        this.status = status;
        this.durationSeconds = durationSeconds;
    }
}
