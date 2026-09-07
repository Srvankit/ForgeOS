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
}

@Repository
interface AuditRecordJpaRepository extends JpaRepository<AuditRecordEntity, UUID> {
}

@Service
public class AuditService {

    private final AuditRecordJpaRepository repository;

    public AuditService(AuditRecordJpaRepository repository) {
        this.repository = repository;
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
