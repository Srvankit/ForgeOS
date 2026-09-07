package com.velorix.forgeos.integration.webhook;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;

import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "webhook_receipts")
public class WebhookReceipt {

    @Id
    private UUID id;

    @Column(nullable = false)
    private String provider;

    @Column(nullable = false)
    private String deliveryId;

    private String eventType;

    @Column(nullable = false)
    private String payloadHash;

    @Column(nullable = false)
    private Instant receivedAt;

    private Instant processedAt;

    public static WebhookReceipt received(String provider, String deliveryId, String eventType, String payloadHash) {
        WebhookReceipt receipt = new WebhookReceipt();
        receipt.provider = provider;
        receipt.deliveryId = deliveryId;
        receipt.eventType = eventType;
        receipt.payloadHash = payloadHash;
        return receipt;
    }

    @PrePersist
    void onCreate() {
        if (id == null) {
            id = UUID.randomUUID();
        }
        if (receivedAt == null) {
            receivedAt = Instant.now();
        }
    }
}
