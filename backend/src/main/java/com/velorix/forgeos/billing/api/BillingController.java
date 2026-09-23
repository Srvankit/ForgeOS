package com.velorix.forgeos.billing.api;

import com.velorix.forgeos.billing.application.RazorpayBillingService;
import com.velorix.forgeos.shared.api.ApiVersions;
import com.velorix.forgeos.shared.security.AuthenticatedUser;
import com.velorix.forgeos.workspace.application.WorkspaceAccessService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping(ApiVersions.V1 + "/billing")
@Tag(name = "Billing")
public class BillingController {

    private final WorkspaceAccessService workspaceAccessService;
    private final RazorpayBillingService razorpayBillingService;

    public BillingController(
            WorkspaceAccessService workspaceAccessService,
            RazorpayBillingService razorpayBillingService
    ) {
        this.workspaceAccessService = workspaceAccessService;
        this.razorpayBillingService = razorpayBillingService;
    }

    public record CreateOrderRequest(
            UUID workspaceId,
            String tier,
            String billingCycle,
            String currency
    ) {}

    public record VerifyPaymentRequest(
            UUID workspaceId,
            String tier,
            String billingCycle,
            String currency,
            String razorpayOrderId,
            String razorpayPaymentId,
            String razorpaySignature
    ) {}

    public record CancelSubscriptionRequest(
            UUID workspaceId
    ) {}

    public record RazorpayConfigResponse(
            String keyId,
            String defaultCurrency,
            boolean isLive
    ) {}

    @GetMapping
    @Operation(summary = "Get workspace subscription, usage metrics, and invoice history")
    public RazorpayBillingService.BillingDetailsDto getBillingDetails(
            @AuthenticationPrincipal AuthenticatedUser user,
            @RequestParam UUID workspaceId
    ) {
        workspaceAccessService.requireMembership(user, workspaceId);
        return razorpayBillingService.getBillingDetails(workspaceId);
    }

    @GetMapping("/config")
    @Operation(summary = "Get public Razorpay configuration")
    public RazorpayConfigResponse getConfig() {
        return new RazorpayConfigResponse(
                razorpayBillingService.getKeyId(),
                "INR",
                razorpayBillingService.isRazorpayConfigured()
        );
    }

    @PostMapping("/order")
    @Operation(summary = "Create a server-side Razorpay Order for subscription checkout")
    public RazorpayBillingService.RazorpayOrderDto createOrder(
            @AuthenticationPrincipal AuthenticatedUser user,
            @RequestBody CreateOrderRequest req
    ) {
        workspaceAccessService.requireMembership(user, req.workspaceId());
        return razorpayBillingService.createOrder(
                req.workspaceId(),
                req.tier() != null ? req.tier() : "Pro Tier",
                req.billingCycle() != null ? req.billingCycle() : "monthly",
                req.currency() != null ? req.currency() : "INR"
        );
    }

    @PostMapping("/verify")
    @Operation(summary = "Verify Razorpay payment signature and activate workspace entitlement")
    public RazorpayBillingService.BillingDetailsDto verifyPayment(
            @AuthenticationPrincipal AuthenticatedUser user,
            @RequestBody VerifyPaymentRequest req
    ) {
        workspaceAccessService.requireMembership(user, req.workspaceId());
        return razorpayBillingService.verifyPayment(
                req.workspaceId(),
                req.tier() != null ? req.tier() : "Pro Tier",
                req.billingCycle() != null ? req.billingCycle() : "monthly",
                req.currency() != null ? req.currency() : "INR",
                req.razorpayOrderId(),
                req.razorpayPaymentId(),
                req.razorpaySignature()
        );
    }

    @PostMapping("/cancel")
    @Operation(summary = "Cancel workspace subscription renewal")
    public RazorpayBillingService.BillingDetailsDto cancelSubscription(
            @AuthenticationPrincipal AuthenticatedUser user,
            @RequestBody CancelSubscriptionRequest req
    ) {
        workspaceAccessService.requireMembership(user, req.workspaceId());
        return razorpayBillingService.cancelSubscription(req.workspaceId());
    }

    @PostMapping("/webhook")
    @ResponseStatus(HttpStatus.OK)
    @Operation(summary = "Ingest Razorpay Webhook events")
    public void handleRazorpayWebhook(
            @RequestHeader(value = "X-Razorpay-Signature", required = false) String signature,
            @RequestBody String payload
    ) {
        razorpayBillingService.handleWebhook(payload, signature);
    }

    // Legacy compatibility endpoints
    @PostMapping("/checkout-session")
    @Operation(summary = "Legacy checkout session adapter")
    public Map<String, String> legacyCheckoutSession(
            @AuthenticationPrincipal AuthenticatedUser user,
            @RequestBody CreateOrderRequest req
    ) {
        workspaceAccessService.requireMembership(user, req.workspaceId());
        var order = razorpayBillingService.createOrder(req.workspaceId(), req.tier(), req.billingCycle(), req.currency());
        return Map.of(
                "sessionId", order.orderId(),
                "orderId", order.orderId(),
                "url", "/billing?order_id=" + order.orderId(),
                "status", "CREATED"
        );
    }

    @PostMapping("/customer-portal")
    @Operation(summary = "Customer portal link")
    public Map<String, String> legacyCustomerPortal(
            @AuthenticationPrincipal AuthenticatedUser user,
            @RequestParam UUID workspaceId
    ) {
        workspaceAccessService.requireMembership(user, workspaceId);
        return Map.of(
                "url", "/billing",
                "status", "ACTIVE"
        );
    }

    @PostMapping("/upgrade")
    @Operation(summary = "Legacy upgrade plan adapter")
    public RazorpayBillingService.BillingDetailsDto legacyUpgradePlan(
            @AuthenticationPrincipal AuthenticatedUser user,
            @RequestBody CreateOrderRequest req
    ) {
        workspaceAccessService.requireMembership(user, req.workspaceId());
        return razorpayBillingService.verifyPayment(
                req.workspaceId(),
                req.tier(),
                req.billingCycle(),
                req.currency(),
                "order_manual_" + UUID.randomUUID().toString().substring(0, 8),
                "pay_manual_" + UUID.randomUUID().toString().substring(0, 8),
                "manual_upgrade"
        );
    }
}
