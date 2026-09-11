package com.velorix.forgeos.billing.api;

import com.velorix.forgeos.shared.api.ApiVersions;
import com.velorix.forgeos.shared.security.AuthenticatedUser;
import com.velorix.forgeos.workspace.application.WorkspaceAccessService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping(ApiVersions.V1 + "/billing")
@Tag(name = "Billing")
public class BillingController {

    private final WorkspaceAccessService workspaceAccessService;

    public BillingController(WorkspaceAccessService workspaceAccessService) {
        this.workspaceAccessService = workspaceAccessService;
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

    @GetMapping
    @Operation(summary = "Get workspace subscription and usage billing metrics")
    public BillingDetails getBillingDetails(
            @AuthenticationPrincipal AuthenticatedUser user,
            @RequestParam UUID workspaceId
    ) {
        workspaceAccessService.requireMembership(user, workspaceId);
        return new BillingDetails(
                "Enterprise Tier",
                14,
                25,
                1420000,
                5000000,
                3420,
                10000,
                List.of(
                        new Invoice("INV-2026-08", "$499.00", "PAID", Instant.now().minusSeconds(86400 * 10)),
                        new Invoice("INV-2026-07", "$499.00", "PAID", Instant.now().minusSeconds(86400 * 40)),
                        new Invoice("INV-2026-06", "$499.00", "PAID", Instant.now().minusSeconds(86400 * 70))
                )
        );
    }
}
