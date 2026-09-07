package com.velorix.forgeos.integration.webhook;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.UUID;

public interface WebhookReceiptRepository extends JpaRepository<WebhookReceipt, UUID> {
    boolean existsByProviderAndDeliveryId(String provider, String deliveryId);
}
