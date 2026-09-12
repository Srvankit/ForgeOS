package com.velorix.forgeos.shared.audit;

import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;
import java.time.Instant;
import java.util.Map;
import java.util.UUID;

@Entity
@Table(name = "audit_records")
class AuditRecordEntity {

    @Id
    private UUID id;

    private UUID actorId;
    private UUID workspaceId;

    @Column(nullable = false)
    private String action;

    @Column(nullable = false)
    private String resourceType;

    private String resourceId;
    private String correlationId;

    @JdbcTypeCode(SqlTypes.JSON)
    private Map<String, Object> metadata;

    @Column(nullable = false)
    private Instant createdAt;

    @PrePersist
    void onCreate() {
        if (id == null) {
            id = UUID.randomUUID();
        }
        if (createdAt == null) {
            createdAt = Instant.now();
        }
    }

    void setActorId(UUID actorId) {
        this.actorId = actorId;
    }

    void setWorkspaceId(UUID workspaceId) {
        this.workspaceId = workspaceId;
    }

    void setAction(String action) {
        this.action = action;
    }

    void setResourceType(String resourceType) {
        this.resourceType = resourceType;
    }

    void setResourceId(String resourceId) {
        this.resourceId = resourceId;
    }

    void setCorrelationId(String correlationId) {
        this.correlationId = correlationId;
    }

    void setMetadata(Map<String, Object> metadata) {
        this.metadata = metadata;
    }

    public UUID getId() {
        return id;
    }

    public UUID getActorId() {
        return actorId;
    }

    public UUID getWorkspaceId() {
        return workspaceId;
    }

    public String getAction() {
        return action;
    }

    public String getResourceType() {
        return resourceType;
    }

    public String getResourceId() {
        return resourceId;
    }

    public String getCorrelationId() {
        return correlationId;
    }

    public Map<String, Object> getMetadata() {
        return metadata;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }
}

@Repository
interface AuditRecordJpaRepository extends JpaRepository<AuditRecordEntity, UUID> {
    java.util.List<AuditRecordEntity> findByWorkspaceIdOrderByCreatedAtDesc(
            UUID workspaceId,
            org.springframework.data.domain.Pageable pageable
    );
}

@Service
public class AuditService {

    private final AuditRecordJpaRepository repository;

    public AuditService(AuditRecordJpaRepository repository) {
        this.repository = repository;
    }

    public record AuditLogEntry(
            UUID id,
            UUID actorId,
            UUID workspaceId,
            String action,
            String resourceType,
            String resourceId,
            Map<String, Object> metadata,
            Instant createdAt
    ) {}

    @Transactional(readOnly = true)
    public java.util.List<AuditLogEntry> findRecentByWorkspace(UUID workspaceId, int limit) {
        return repository.findByWorkspaceIdOrderByCreatedAtDesc(
                workspaceId,
                org.springframework.data.domain.PageRequest.of(0, limit)
        ).stream().map(e -> new AuditLogEntry(
                e.getId(),
                e.getActorId(),
                e.getWorkspaceId(),
                e.getAction(),
                e.getResourceType(),
                e.getResourceId(),
                e.getMetadata(),
                e.getCreatedAt()
        )).toList();
    }

    @Transactional
    public void record(AuditEvent event) {
        AuditRecordEntity entity = new AuditRecordEntity();
        entity.setActorId(event.actorId());
        entity.setWorkspaceId(event.workspaceId());
        entity.setAction(event.action());
        entity.setResourceType(event.resourceType());
        entity.setResourceId(event.resourceId());
        entity.setCorrelationId(event.correlationId());
        entity.setMetadata(event.metadata());
        repository.save(entity);
    }
}
