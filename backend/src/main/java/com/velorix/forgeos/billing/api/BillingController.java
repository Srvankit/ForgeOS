package com.velorix.forgeos.billing.api;

import com.velorix.forgeos.billing.application.StripeBillingService;
import com.velorix.forgeos.shared.api.ApiVersions;
import com.velorix.forgeos.shared.security.AuthenticatedUser;
import com.velorix.forgeos.workspace.application.WorkspaceAccessService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping(ApiVersions.V1 + "/billing")
@Tag(name = "Billing")
public class BillingController {

    private final WorkspaceAccessService workspaceAccessService;
    private final StripeBillingService stripeBillingService;

    public BillingController(
            WorkspaceAccessService workspaceAccessService,
            StripeBillingService stripeBillingService
    ) {
        this.workspaceAccessService = workspaceAccessService;
        this.stripeBillingService = stripeBillingService;
    }

    public record Invoice(
            String id,
            String amount,
            String status,
            Instant date
    ) {}

    public record BillingDetails(
            String currentPlan,
            int seatsUsed,
            int seatsTotal,
            int aiTokensUsed,
            int aiTokensLimit,
            int buildMinutesUsed,
            int buildMinutesLimit,
            List<Invoice> invoiceHistory
    ) {}

    public record CheckoutSessionRequest(
            UUID workspaceId,
            String tier,
            String successUrl,
            String cancelUrl
    ) {}

    public record UpgradePlanRequest(
            UUID workspaceId,
            String tier
    ) {}

    @GetMapping
    @Operation(summary = "Get workspace subscription and usage billing metrics")
    public BillingDetails getBillingDetails(
            @AuthenticationPrincipal AuthenticatedUser user,
            @RequestParam UUID workspaceId
    ) {
        workspaceAccessService.requireMembership(user, workspaceId);
        return stripeBillingService.getBillingDetails(workspaceId);
    }

    @PostMapping("/checkout-session")
    @Operation(summary = "Create a Stripe Checkout Session for subscription upgrade")
    public Map<String, String> createCheckoutSession(
            @AuthenticationPrincipal AuthenticatedUser user,
            @RequestBody CheckoutSessionRequest req
    ) {
        workspaceAccessService.requireMembership(user, req.workspaceId());
        return stripeBillingService.createCheckoutSession(
                req.workspaceId(),
                req.tier() != null ? req.tier() : "Pro Tier",
                req.successUrl(),
                req.cancelUrl()
        );
    }

    @PostMapping("/customer-portal")
    @Operation(summary = "Generate a Stripe Customer Portal link")
    public Map<String, String> createCustomerPortal(
            @AuthenticationPrincipal AuthenticatedUser user,
            @RequestParam UUID workspaceId,
            @RequestParam(required = false) String returnUrl
    ) {
        workspaceAccessService.requireMembership(user, workspaceId);
        return stripeBillingService.createCustomerPortalSession(workspaceId, returnUrl);
    }

    @PostMapping("/upgrade")
    @Operation(summary = "Directly update subscription tier")
    public BillingDetails upgradePlan(
            @AuthenticationPrincipal AuthenticatedUser user,
            @RequestBody UpgradePlanRequest req
    ) {
        workspaceAccessService.requireMembership(user, req.workspaceId());
        stripeBillingService.upgradeSubscription(req.workspaceId(), req.tier(), null, null);
        return stripeBillingService.getBillingDetails(req.workspaceId());
    }

    @PostMapping("/webhook")
    @ResponseStatus(HttpStatus.OK)
    @Operation(summary = "Ingest Stripe Webhook events")
    public void handleStripeWebhook(
            @RequestHeader(value = "Stripe-Signature", required = false) String signature,
            @RequestBody String payload
    ) {
        stripeBillingService.handleWebhook(payload, signature);
    }
}
