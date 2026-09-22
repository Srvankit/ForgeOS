package com.velorix.forgeos.billing.application;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.velorix.forgeos.billing.domain.ProcessedWebhookEvent;
import com.velorix.forgeos.billing.domain.WorkspaceInvoice;
import com.velorix.forgeos.billing.domain.WorkspaceSubscription;
import com.velorix.forgeos.billing.infrastructure.ProcessedWebhookEventRepository;
import com.velorix.forgeos.billing.infrastructure.WorkspaceInvoiceRepository;
import com.velorix.forgeos.billing.infrastructure.WorkspaceSubscriptionRepository;
import com.velorix.forgeos.shared.events.WorkspaceEvent;
import com.velorix.forgeos.shared.events.WorkspaceEventBroadcaster;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.client.RestClient;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.time.Instant;
import java.util.*;

@Service
public class RazorpayBillingService {

    private static final Logger log = LoggerFactory.getLogger(RazorpayBillingService.class);

    private final String keyId;
    private final String keySecret;
    private final String webhookSecret;
    private final WorkspaceSubscriptionRepository subscriptionRepository;
    private final WorkspaceInvoiceRepository invoiceRepository;
    private final ProcessedWebhookEventRepository webhookEventRepository;
    private final WorkspaceEventBroadcaster broadcaster;
    private final ObjectMapper objectMapper;
    private final RestClient restClient;

    public RazorpayBillingService(
            @Value("${forgeos.billing.razorpay.key-id:${RAZORPAY_KEY_ID:}}") String keyId,
            @Value("${forgeos.billing.razorpay.key-secret:${RAZORPAY_KEY_SECRET:}}") String keySecret,
            @Value("${forgeos.billing.razorpay.webhook-secret:${RAZORPAY_WEBHOOK_SECRET:}}") String webhookSecret,
            WorkspaceSubscriptionRepository subscriptionRepository,
            WorkspaceInvoiceRepository invoiceRepository,
            ProcessedWebhookEventRepository webhookEventRepository,
            WorkspaceEventBroadcaster broadcaster,
            ObjectMapper objectMapper,
            RestClient.Builder restClientBuilder
    ) {
        this.keyId = keyId != null ? keyId.trim() : "";
        this.keySecret = keySecret != null ? keySecret.trim() : "";
        this.webhookSecret = webhookSecret != null ? webhookSecret.trim() : "";
        this.subscriptionRepository = subscriptionRepository;
        this.invoiceRepository = invoiceRepository;
        this.webhookEventRepository = webhookEventRepository;
        this.broadcaster = broadcaster;
        this.objectMapper = objectMapper;

        String authHeader = "Basic " + Base64.getEncoder().encodeToString((this.keyId + ":" + this.keySecret).getBytes(StandardCharsets.UTF_8));
        this.restClient = restClientBuilder
                .baseUrl("https://api.razorpay.com/v1")
                .defaultHeader(HttpHeaders.AUTHORIZATION, authHeader)
                .defaultHeader(HttpHeaders.CONTENT_TYPE, MediaType.APPLICATION_JSON_VALUE)
                .build();
    }

    public boolean isRazorpayConfigured() {
        return !keyId.isBlank() && !keySecret.isBlank();
    }

    public String getKeyId() {
        return keyId;
    }

    public record InvoiceDto(
            String id,
            String invoiceNumber,
            String amount,
            String currency,
            String status,
            String tier,
            String billingCycle,
            String pdfUrl,
            Instant date
    ) {}

    public record BillingDetailsDto(
            String currentPlan,
            String tier,
            String billingCycle,
            String currency,
            String status,
            Instant renewalDate,
            boolean cancelAtPeriodEnd,
            int seatsUsed,
            int seatsTotal,
            int aiTokensUsed,
            int aiTokensLimit,
            int buildMinutesUsed,
            int buildMinutesLimit,
            String paymentMethod,
            List<InvoiceDto> invoiceHistory
    ) {}

    public record RazorpayOrderDto(
            String orderId,
            long amount,
            String currency,
            String keyId,
            String tier,
            String planName,
            UUID workspaceId
    ) {}

    public record PlanDefinition(
            String tierName,
            long priceInrMonthly,
            long priceInrAnnual,
            long priceUsdMonthly,
            long priceUsdAnnual,
            int seatsTotal,
            int aiTokensLimit,
            int buildMinutesLimit
    ) {}

    private static final Map<String, PlanDefinition> PLANS = Map.of(
            "Starter Tier", new PlanDefinition("Starter Tier", 0, 0, 0, 0, 5, 1_000_000, 2_000),
            "Pro Tier", new PlanDefinition("Pro Tier", 399900L, 3598800L, 4900L, 34800L, 15, 5_000_000, 5_000),
            "Team Tier", new PlanDefinition("Team Tier", 1199900L, 10798800L, 14900L, 106800L, 30, 15_000_000, 15_000),
            "Enterprise Tier", new PlanDefinition("Enterprise Tier", 3999900L, 35998800L, 49900L, 358800L, 100, 50_000_000, 50_000)
    );

    @Transactional
    public BillingDetailsDto getBillingDetails(UUID workspaceId) {
        WorkspaceSubscription sub = subscriptionRepository.findByWorkspaceId(workspaceId)
                .orElseGet(() -> subscriptionRepository.save(WorkspaceSubscription.createDefault(workspaceId)));

        List<WorkspaceInvoice> invoices = invoiceRepository.findByWorkspaceIdOrderByIssuedAtDesc(workspaceId);

        List<InvoiceDto> invoiceDtos;
        if (invoices.isEmpty()) {
            invoiceDtos = List.of();
        } else {
            invoiceDtos = invoices.stream().map(inv -> new InvoiceDto(
                    inv.getId().toString(),
                    inv.getInvoiceNumber(),
                    inv.getAmount(),
                    inv.getCurrency(),
                    inv.getStatus(),
                    inv.getTier(),
                    inv.getBillingCycle(),
                    inv.getPdfUrl(),
                    inv.getIssuedAt()
            )).toList();
        }

        String paymentMethodDesc = isRazorpayConfigured()
                ? "Razorpay Secured (Cards, UPI, NetBanking)"
                : "Razorpay Sandbox / Test Mode";

        return new BillingDetailsDto(
                sub.getTier(),
                sub.getTier(),
                sub.getBillingCycle(),
                sub.getCurrency(),
                sub.getStatus(),
                sub.getCurrentPeriodEnd(),
                sub.isCancelAtPeriodEnd(),
                sub.getSeatsUsed(),
                sub.getSeatsTotal(),
                sub.getAiTokensUsed(),
                sub.getAiTokensLimit(),
                sub.getBuildMinutesUsed(),
                sub.getBuildMinutesLimit(),
                paymentMethodDesc,
                invoiceDtos
        );
    }

    @Transactional
    public RazorpayOrderDto createOrder(UUID workspaceId, String tier, String cycle, String curr) {
        String normalizedTier = normalizeTier(tier);
        String normalizedCycle = (cycle != null && cycle.equalsIgnoreCase("annual")) ? "annual" : "monthly";
        String normalizedCurr = (curr != null && curr.equalsIgnoreCase("USD")) ? "USD" : "INR";

        PlanDefinition plan = PLANS.getOrDefault(normalizedTier, PLANS.get("Pro Tier"));
        long amount;
        if ("USD".equalsIgnoreCase(normalizedCurr)) {
            amount = "annual".equalsIgnoreCase(normalizedCycle) ? plan.priceUsdAnnual() : plan.priceUsdMonthly();
        } else {
            amount = "annual".equalsIgnoreCase(normalizedCycle) ? plan.priceInrAnnual() : plan.priceInrMonthly();
        }

        String orderId;
        if (isRazorpayConfigured()) {
            try {
                Map<String, Object> orderReq = Map.of(
                        "amount", amount,
                        "currency", normalizedCurr,
                        "receipt", "rcpt_" + workspaceId.toString().substring(0, 8) + "_" + System.currentTimeMillis() % 100000,
                        "notes", Map.of(
                                "workspaceId", workspaceId.toString(),
                                "tier", normalizedTier,
                                "billingCycle", normalizedCycle,
                                "currency", normalizedCurr
                        )
                );

                JsonNode resp = restClient.post()
                        .uri("/orders")
                        .body(orderReq)
                        .retrieve()
                        .body(JsonNode.class);

                if (resp != null && resp.has("id")) {
                    orderId = resp.get("id").asText();
                } else {
                    orderId = "order_" + UUID.randomUUID().toString().replace("-", "").substring(0, 14);
                }
            } catch (Exception e) {
                log.warn("Razorpay API order creation failed, falling back to local order ID: {}", e.getMessage());
                orderId = "order_test_" + UUID.randomUUID().toString().replace("-", "").substring(0, 14);
            }
        } else {
            orderId = "order_test_" + UUID.randomUUID().toString().replace("-", "").substring(0, 14);
        }

        return new RazorpayOrderDto(
                orderId,
                amount,
                normalizedCurr,
                keyId.isBlank() ? "rzp_test_forgeos_key" : keyId,
                normalizedTier,
                normalizedTier + " (" + normalizedCycle + ")",
                workspaceId
        );
    }

    @Transactional
    public BillingDetailsDto verifyPayment(
            UUID workspaceId,
            String tier,
            String cycle,
            String curr,
            String orderId,
            String paymentId,
            String signature
    ) {
        // Signature Verification for frontend checkout
        if (isRazorpayConfigured()) {
            if (signature == null || signature.isBlank()) {
                throw new IllegalArgumentException("Missing Razorpay payment signature");
            }
            String payload = orderId + "|" + paymentId;
            boolean isValid = verifyHmacSha256(payload, signature, keySecret);
            if (!isValid) {
                log.error("Invalid Razorpay signature for orderId: {}, paymentId: {}", orderId, paymentId);
                throw new IllegalArgumentException("Razorpay payment signature verification failed");
            }
        }

        return applySubscriptionUpgrade(workspaceId, tier, cycle, curr, orderId, paymentId, signature);
    }

    @Transactional
    public BillingDetailsDto applySubscriptionUpgrade(
            UUID workspaceId,
            String tier,
            String cycle,
            String curr,
            String orderId,
            String paymentId,
            String signature
    ) {
        String normalizedTier = normalizeTier(tier);
        String normalizedCycle = (cycle != null && cycle.equalsIgnoreCase("annual")) ? "annual" : "monthly";
        String normalizedCurr = (curr != null && curr.equalsIgnoreCase("USD")) ? "USD" : "INR";

        // Apply Subscription Upgrade
        WorkspaceSubscription sub = subscriptionRepository.findByWorkspaceId(workspaceId)
                .orElseGet(() -> WorkspaceSubscription.createDefault(workspaceId));

        sub.upgradeTier(normalizedTier, "cus_rzp_" + workspaceId.toString().substring(0, 8), paymentId, normalizedCycle, normalizedCurr);
        subscriptionRepository.save(sub);

        // Record Invoice
        PlanDefinition plan = PLANS.getOrDefault(normalizedTier, PLANS.get("Pro Tier"));
        long amountCents = "USD".equalsIgnoreCase(normalizedCurr)
                ? ("annual".equalsIgnoreCase(normalizedCycle) ? plan.priceUsdAnnual() : plan.priceUsdMonthly())
                : ("annual".equalsIgnoreCase(normalizedCycle) ? plan.priceInrAnnual() : plan.priceInrMonthly());

        String formattedAmount = formatCurrency(amountCents, normalizedCurr);
        String invoiceNumber = "INV-" + Instant.now().toString().substring(0, 7) + "-" + (1000 + new Random().nextInt(9000));

        WorkspaceInvoice invoice = WorkspaceInvoice.create(
                workspaceId,
                invoiceNumber,
                formattedAmount,
                amountCents,
                normalizedCurr,
                "PAID",
                orderId,
                paymentId,
                signature,
                normalizedTier,
                normalizedCycle,
                null
        );
        invoiceRepository.save(invoice);

        // Broadcast Event
        broadcaster.broadcast(workspaceId, WorkspaceEvent.of(
                "billing:plan_updated",
                workspaceId,
                "Workspace upgraded to " + normalizedTier,
                Map.of(
                        "tier", normalizedTier,
                        "billingCycle", normalizedCycle,
                        "seatsTotal", sub.getSeatsTotal(),
                        "aiTokensLimit", sub.getAiTokensLimit(),
                        "buildMinutesLimit", sub.getBuildMinutesLimit()
                )
        ));

        return getBillingDetails(workspaceId);
    }

    @Transactional
    public BillingDetailsDto cancelSubscription(UUID workspaceId) {
        WorkspaceSubscription sub = subscriptionRepository.findByWorkspaceId(workspaceId)
                .orElseGet(() -> subscriptionRepository.save(WorkspaceSubscription.createDefault(workspaceId)));

        sub.cancelSubscription();
        subscriptionRepository.save(sub);

        broadcaster.broadcast(workspaceId, WorkspaceEvent.of(
                "billing:plan_updated",
                workspaceId,
                "Subscription scheduled for cancellation at period end",
                Map.of(
                        "tier", sub.getTier(),
                        "cancelAtPeriodEnd", true
                )
        ));

        return getBillingDetails(workspaceId);
    }

    @Transactional
    public void handleWebhook(String payload, String signature) {
        if (webhookSecret != null && !webhookSecret.isBlank()) {
            if (signature == null || !verifyHmacSha256(payload, signature, webhookSecret)) {
                log.warn("Invalid Razorpay webhook signature");
                throw new IllegalArgumentException("Invalid Razorpay webhook signature");
            }
        }

        try {
            JsonNode root = objectMapper.readTree(payload);
            String event = root.path("event").asText();
            String eventId = root.path("event_id").asText(UUID.randomUUID().toString());

            // Check Idempotency
            if (webhookEventRepository.existsById(eventId)) {
                log.info("Webhook event {} already processed, skipping.", eventId);
                return;
            }

            webhookEventRepository.save(new ProcessedWebhookEvent(eventId, event, computeSha256(payload)));

            log.info("Processing Razorpay webhook event: {}", event);

            if ("order.paid".equals(event) || "payment.captured".equals(event)) {
                JsonNode payment = root.path("payload").path("payment").path("entity");
                String orderId = payment.path("order_id").asText();
                String paymentId = payment.path("id").asText();
                JsonNode notes = payment.path("notes");
                String workspaceIdStr = notes.path("workspaceId").asText();
                String tier = notes.path("tier").asText("Pro Tier");
                String cycle = notes.path("billingCycle").asText("monthly");
                String currency = payment.path("currency").asText("INR");

                if (!workspaceIdStr.isBlank()) {
                    try {
                        UUID workspaceId = UUID.fromString(workspaceIdStr);
                        applySubscriptionUpgrade(workspaceId, tier, cycle, currency, orderId, paymentId, "webhook_verified");
                    } catch (IllegalArgumentException ex) {
                        log.warn("Could not parse workspaceId from webhook: {}", workspaceIdStr);
                    }
                }
            } else if ("subscription.cancelled".equals(event) || "subscription.halted".equals(event)) {
                JsonNode subEntity = root.path("payload").path("subscription").path("entity");
                JsonNode notes = subEntity.path("notes");
                String workspaceIdStr = notes.path("workspaceId").asText();
                if (!workspaceIdStr.isBlank()) {
                    try {
                        UUID workspaceId = UUID.fromString(workspaceIdStr);
                        WorkspaceSubscription sub = subscriptionRepository.findByWorkspaceId(workspaceId).orElse(null);
                        if (sub != null) {
                            sub.downgradeToStarter();
                            subscriptionRepository.save(sub);
                        }
                    } catch (Exception ignored) {}
                }
            }
        } catch (Exception e) {
            log.error("Failed to process Razorpay webhook payload: {}", e.getMessage(), e);
        }
    }

    private String normalizeTier(String tier) {
        if (tier == null || tier.isBlank()) return "Pro Tier";
        String lower = tier.toLowerCase();
        if (lower.contains("enterprise")) return "Enterprise Tier";
        if (lower.contains("team") || lower.contains("business")) return "Team Tier";
        if (lower.contains("starter") || lower.contains("free")) return "Starter Tier";
        return "Pro Tier";
    }

    private String formatCurrency(long amountCents, String currency) {
        double val = amountCents / 100.0;
        if ("USD".equalsIgnoreCase(currency)) {
            return String.format(Locale.US, "$%.2f", val);
        }
        return String.format(Locale.US, "₹%,.2f", val);
    }

    public static boolean verifyHmacSha256(String data, String signature, String secret) {
        try {
            Mac mac = Mac.getInstance("HmacSHA256");
            SecretKeySpec secretKeySpec = new SecretKeySpec(secret.getBytes(StandardCharsets.UTF_8), "HmacSHA256");
            mac.init(secretKeySpec);
            byte[] rawHmac = mac.doFinal(data.getBytes(StandardCharsets.UTF_8));
            String expected = bytesToHex(rawHmac);
            return MessageDigest.isEqual(expected.getBytes(StandardCharsets.UTF_8), signature.toLowerCase(Locale.ROOT).getBytes(StandardCharsets.UTF_8));
        } catch (Exception e) {
            return false;
        }
    }

    private static String bytesToHex(byte[] bytes) {
        StringBuilder hexString = new StringBuilder(2 * bytes.length);
        for (byte b : bytes) {
            String hex = Integer.toHexString(0xff & b);
            if (hex.length() == 1) {
                hexString.append('0');
            }
            hexString.append(hex);
        }
        return hexString.toString();
    }

    private static String computeSha256(String input) {
        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            byte[] hash = digest.digest(input.getBytes(StandardCharsets.UTF_8));
            return bytesToHex(hash);
        } catch (Exception e) {
            return "";
        }
    }
}
