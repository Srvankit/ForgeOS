package com.velorix.forgeos.shared.events;

import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Component;
import org.springframework.stereotype.Repository;

import java.time.Instant;
import java.util.Map;
import java.util.UUID;

@Entity
@Table(name = "outbox_events")
class OutboxEventEntity {

    @Id
    private UUID id;

    @Column(nullable = false)
    private String eventType;

    @Column(nullable = false)
    private String aggregateType;

    @Column(nullable = false)
    private UUID aggregateId;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(nullable = false)
    private Map<String, Object> payload;

    @Column(nullable = false)
    private Instant createdAt;

    private Instant publishedAt;

    @PrePersist
    void onCreate() {
        if (id == null) {
            id = UUID.randomUUID();
        }
        if (createdAt == null) {
            createdAt = Instant.now();
        }
    }

    void setEventType(String eventType) {
        this.eventType = eventType;
    }

    void setAggregateType(String aggregateType) {
        this.aggregateType = aggregateType;
    }

    void setAggregateId(UUID aggregateId) {
        this.aggregateId = aggregateId;
    }

    void setPayload(Map<String, Object> payload) {
        this.payload = payload;
    }
}

@Repository
interface OutboxEventJpaRepository extends JpaRepository<OutboxEventEntity, UUID> {
}

@Component
public class OutboxEventWriter {

    private static final Logger log = LoggerFactory.getLogger(OutboxEventWriter.class);

    private final OutboxEventJpaRepository repository;
    private final ObjectMapper objectMapper;

    public OutboxEventWriter(OutboxEventJpaRepository repository, ObjectMapper objectMapper) {
        this.repository = repository;
        this.objectMapper = objectMapper;
    }

    public void append(DomainEvent event) {
        try {
            OutboxEventEntity entity = new OutboxEventEntity();
            entity.setEventType(event.eventType());
            entity.setAggregateType(event.getClass().getSimpleName());
            entity.setAggregateId(event.aggregateId());
            entity.setPayload(objectMapper.convertValue(event, Map.class));
            repository.save(entity);
        } catch (IllegalArgumentException | ClassCastException exception) {
            log.warn("Unable to append domain event to outbox type={}", event.eventType());
        }
    }
}
