package com.velorix.forgeos.integration.api;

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
@RequestMapping(ApiVersions.V1 + "/integrations")
@Tag(name = "Integrations")
public class IntegrationController {

    private final WorkspaceAccessService workspaceAccessService;

    public IntegrationController(WorkspaceAccessService workspaceAccessService) {
        this.workspaceAccessService = workspaceAccessService;
    }

    public record IntegrationItem(
            String id,
            String name,
            String category,
            String status,
            String account,
            Instant lastSync
    ) {}

    @GetMapping
    @Operation(summary = "List workspace connected third-party integrations")
    public List<IntegrationItem> listIntegrations(
            @AuthenticationPrincipal AuthenticatedUser user,
            @RequestParam UUID workspaceId
    ) {
        workspaceAccessService.requireMembership(user, workspaceId);
        return List.of(
                new IntegrationItem("int-1", "GitHub", "Version Control", "CONNECTED", "velorix-tech", Instant.now().minusSeconds(120)),
                new IntegrationItem("int-2", "AWS Cloud", "Infrastructure", "CONNECTED", "prod-account-9021", Instant.now().minusSeconds(3600)),
                new IntegrationItem("int-3", "Slack", "Notifications", "CONNECTED", "#engineering-alerts", Instant.now().minusSeconds(900)),
                new IntegrationItem("int-4", "PagerDuty", "Incident Response", "DISCONNECTED", "-", null)
        );
    }
}
