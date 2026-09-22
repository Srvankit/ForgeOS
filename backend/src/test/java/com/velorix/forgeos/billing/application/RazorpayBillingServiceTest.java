package com.velorix.forgeos.billing.application;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.velorix.forgeos.billing.domain.ProcessedWebhookEvent;
import com.velorix.forgeos.billing.domain.WorkspaceInvoice;
import com.velorix.forgeos.billing.domain.WorkspaceSubscription;
import com.velorix.forgeos.billing.infrastructure.ProcessedWebhookEventRepository;
import com.velorix.forgeos.billing.infrastructure.WorkspaceInvoiceRepository;
import com.velorix.forgeos.billing.infrastructure.WorkspaceSubscriptionRepository;
import com.velorix.forgeos.shared.events.WorkspaceEventBroadcaster;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.web.client.RestClient;

import java.util.Optional;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class RazorpayBillingServiceTest {

    @Mock
    private WorkspaceSubscriptionRepository subscriptionRepository;

    @Mock
    private WorkspaceInvoiceRepository invoiceRepository;

    @Mock
    private ProcessedWebhookEventRepository webhookEventRepository;

    @Mock
    private WorkspaceEventBroadcaster broadcaster;

    private ObjectMapper objectMapper;
    private RazorpayBillingService billingService;

    private static final String TEST_KEY_ID = "rzp_test_123456";
    private static final String TEST_KEY_SECRET = "secret_test_abcdef123456";
    private static final String TEST_WEBHOOK_SECRET = "whsec_test_987654";

    @BeforeEach
    void setUp() {
        objectMapper = new ObjectMapper();
        billingService = new RazorpayBillingService(
                TEST_KEY_ID,
                TEST_KEY_SECRET,
                TEST_WEBHOOK_SECRET,
                subscriptionRepository,
                invoiceRepository,
                webhookEventRepository,
                broadcaster,
                objectMapper,
                RestClient.builder()
        );
    }

    @Test
    void verifiesHmacSha256SignatureCorrectly() {
        String data = "order_123456|pay_987654";
        String secret = "sample_secret_key";

        // Known HMAC-SHA256 for data with sample_secret_key
        String calculated = null;
        try {
            javax.crypto.Mac mac = javax.crypto.Mac.getInstance("HmacSHA256");
            mac.init(new javax.crypto.spec.SecretKeySpec(secret.getBytes(), "HmacSHA256"));
            byte[] hmac = mac.doFinal(data.getBytes());
            StringBuilder sb = new StringBuilder();
            for (byte b : hmac) sb.append(String.format("%02x", b));
            calculated = sb.toString();
        } catch (Exception ignored) {}

        assertThat(calculated).isNotNull();
        assertThat(RazorpayBillingService.verifyHmacSha256(data, calculated, secret)).isTrue();
        assertThat(RazorpayBillingService.verifyHmacSha256(data, "invalid_signature", secret)).isFalse();
    }

    @Test
    void createsOrderWithCorrectPlanAmountAndCurrency() {
        UUID workspaceId = UUID.randomUUID();

        var order = billingService.createOrder(workspaceId, "Pro Tier", "monthly", "INR");

        assertThat(order).isNotNull();
        assertThat(order.amount()).isEqualTo(399900L);
        assertThat(order.currency()).isEqualTo("INR");
        assertThat(order.tier()).isEqualTo("Pro Tier");
        assertThat(order.workspaceId()).isEqualTo(workspaceId);
    }

    @Test
    void createsAnnualOrderWithDiscountedAmount() {
        UUID workspaceId = UUID.randomUUID();

        var order = billingService.createOrder(workspaceId, "Enterprise Tier", "annual", "USD");

        assertThat(order).isNotNull();
        assertThat(order.amount()).isEqualTo(358800L);
        assertThat(order.currency()).isEqualTo("USD");
        assertThat(order.tier()).isEqualTo("Enterprise Tier");
    }

    @Test
    void verifiesPaymentAndPersistsSubscriptionAndInvoice() {
        UUID workspaceId = UUID.randomUUID();
        String orderId = "order_test_1001";
        String paymentId = "pay_test_2002";

        // Generate valid signature
        String data = orderId + "|" + paymentId;
        String signature = null;
        try {
            javax.crypto.Mac mac = javax.crypto.Mac.getInstance("HmacSHA256");
            mac.init(new javax.crypto.spec.SecretKeySpec(TEST_KEY_SECRET.getBytes(), "HmacSHA256"));
            byte[] hmac = mac.doFinal(data.getBytes());
            StringBuilder sb = new StringBuilder();
            for (byte b : hmac) sb.append(String.format("%02x", b));
            signature = sb.toString();
        } catch (Exception ignored) {}

        WorkspaceSubscription defaultSub = WorkspaceSubscription.createDefault(workspaceId);
        when(subscriptionRepository.findByWorkspaceId(workspaceId)).thenReturn(Optional.of(defaultSub));
        when(subscriptionRepository.save(any(WorkspaceSubscription.class))).thenAnswer(i -> i.getArgument(0));

        var details = billingService.verifyPayment(
                workspaceId,
                "Pro Tier",
                "monthly",
                "INR",
                orderId,
                paymentId,
                signature
        );

        assertThat(details).isNotNull();
        assertThat(details.tier()).isEqualTo("Pro Tier");

        // Verify invoice was saved
        ArgumentCaptor<WorkspaceInvoice> invoiceCaptor = ArgumentCaptor.forClass(WorkspaceInvoice.class);
        verify(invoiceRepository).save(invoiceCaptor.capture());
        WorkspaceInvoice savedInvoice = invoiceCaptor.getValue();

        assertThat(savedInvoice.getWorkspaceId()).isEqualTo(workspaceId);
        assertThat(savedInvoice.getRazorpayPaymentId()).isEqualTo(paymentId);
        assertThat(savedInvoice.getStatus()).isEqualTo("PAID");
        assertThat(savedInvoice.getAmountCents()).isEqualTo(399900L);

        // Verify broadcast
        verify(broadcaster).broadcast(eq(workspaceId), any());
    }

    @Test
    void rejectsInvalidSignatureOnPaymentVerification() {
        UUID workspaceId = UUID.randomUUID();

        assertThatThrownBy(() -> billingService.verifyPayment(
                workspaceId,
                "Pro Tier",
                "monthly",
                "INR",
                "order_bad",
                "pay_bad",
                "completely_wrong_signature"
        )).isInstanceOf(IllegalArgumentException.class)
                .hasMessageContaining("signature verification failed");
    }

    @Test
    void handleWebhookProcessesEventAndEnsuresIdempotency() {
        UUID workspaceId = UUID.randomUUID();
        String payload = """
                {
                  "event": "order.paid",
                  "event_id": "evt_123456",
                  "payload": {
                    "payment": {
                      "entity": {
                        "id": "pay_hook_1",
                        "order_id": "order_hook_1",
                        "currency": "INR",
                        "notes": {
                          "workspaceId": "%s",
                          "tier": "Team Tier",
                          "billingCycle": "monthly"
                        }
                      }
                    }
                  }
                }
                """.formatted(workspaceId);

        // Generate webhook signature
        String webhookSig = null;
        try {
            javax.crypto.Mac mac = javax.crypto.Mac.getInstance("HmacSHA256");
            mac.init(new javax.crypto.spec.SecretKeySpec(TEST_WEBHOOK_SECRET.getBytes(), "HmacSHA256"));
            byte[] hmac = mac.doFinal(payload.getBytes());
            StringBuilder sb = new StringBuilder();
            for (byte b : hmac) sb.append(String.format("%02x", b));
            webhookSig = sb.toString();
        } catch (Exception ignored) {}

        when(webhookEventRepository.existsById("evt_123456")).thenReturn(false);
        when(subscriptionRepository.findByWorkspaceId(workspaceId)).thenReturn(Optional.of(WorkspaceSubscription.createDefault(workspaceId)));
        when(subscriptionRepository.save(any())).thenAnswer(i -> i.getArgument(0));

        billingService.handleWebhook(payload, webhookSig);

        verify(webhookEventRepository).save(any(ProcessedWebhookEvent.class));
        verify(invoiceRepository).save(any(WorkspaceInvoice.class));
    }
}
