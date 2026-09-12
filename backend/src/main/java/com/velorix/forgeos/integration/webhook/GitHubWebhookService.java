package com.velorix.forgeos.integration.webhook;

import com.velorix.forgeos.config.ForgeOsProperties;
import com.velorix.forgeos.identity.application.RefreshTokenService;
import com.velorix.forgeos.shared.exception.AuthenticationFailedException;
import com.velorix.forgeos.shared.exception.DomainRuleException;
import com.velorix.forgeos.shared.exception.ServiceUnavailableException;
import com.velorix.forgeos.shared.jobs.BackgroundJobDispatcher;
import com.velorix.forgeos.shared.redis.RedisIdempotencyStore;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Duration;

@Service
public class GitHubWebhookService {

    private final ForgeOsProperties properties;
    private final WebhookReceiptRepository receipts;
    private final RedisIdempotencyStore idempotencyStore;
    private final BackgroundJobDispatcher dispatcher;
    private final GitHubEventIngestionService ingestionService;

    public GitHubWebhookService(
            ForgeOsProperties properties,
            WebhookReceiptRepository receipts,
            RedisIdempotencyStore idempotencyStore,
            BackgroundJobDispatcher dispatcher,
            GitHubEventIngestionService ingestionService
    ) {
        this.properties = properties;
        this.receipts = receipts;
        this.idempotencyStore = idempotencyStore;
        this.dispatcher = dispatcher;
        this.ingestionService = ingestionService;
    }

    @Transactional
    public void ingest(String deliveryId, String eventType, String signature, String payload) {
        if (!properties.getGithub().isWebhookConfigured()) {
            throw new ServiceUnavailableException("Webhook ingestion is not configured.");
        }
        if (!HmacSha256Verifier.matches(properties.getGithub().getWebhookSecret(), payload, signature)) {
            throw new AuthenticationFailedException("Webhook signature verification failed.");
        }
        if (deliveryId == null || deliveryId.isBlank()) {
            throw new DomainRuleException("Webhook delivery id is required.");
        }
        if (receipts.existsByProviderAndDeliveryId("github", deliveryId)
                || !idempotencyStore.putIfAbsent("github-webhook:" + deliveryId, Duration.ofHours(24))) {
            return;
        }
        receipts.save(WebhookReceipt.received("github", deliveryId, eventType, RefreshTokenService.hash(payload)));
        dispatcher.dispatch(() -> {
            ingestionService.process(deliveryId, eventType, payload);
        });
    }
}
