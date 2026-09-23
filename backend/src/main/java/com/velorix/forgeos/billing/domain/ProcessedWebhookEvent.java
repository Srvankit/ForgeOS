package com.velorix.forgeos.billing.domain;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

import java.time.Instant;

@Entity
@Table(name = "processed_webhook_events")
public class ProcessedWebhookEvent {

    @Id
    @Column(nullable = false, length = 120)
    private String eventId;

    @Column(nullable = false, length = 120)
    private String eventType;

    @Column(length = 64)
    private String payloadHash;

    @Column(nullable = false)
    private Instant processedAt;

    public ProcessedWebhookEvent() {}

    public ProcessedWebhookEvent(String eventId, String eventType, String payloadHash) {
        this.eventId = eventId;
        this.eventType = eventType;
        this.payloadHash = payloadHash;
        this.processedAt = Instant.now();
    }

    public String getEventId() {
        return eventId;
    }

    public String getEventType() {
        return eventType;
    }

    public String getPayloadHash() {
        return payloadHash;
    }

    public Instant getProcessedAt() {
        return processedAt;
    }
}
