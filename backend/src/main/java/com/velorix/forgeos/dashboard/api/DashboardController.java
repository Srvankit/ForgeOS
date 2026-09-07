package com.velorix.forgeos.dashboard.api;

import com.velorix.forgeos.dashboard.application.DashboardApplicationService;
import com.velorix.forgeos.shared.api.ApiVersions;
import com.velorix.forgeos.shared.security.AuthenticatedUser;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.UUID;

@RestController
@RequestMapping(ApiVersions.V1 + "/dashboard")
@Tag(name = "Dashboard")
public class DashboardController {

    private final DashboardApplicationService dashboardApplicationService;

    public DashboardController(DashboardApplicationService dashboardApplicationService) {
        this.dashboardApplicationService = dashboardApplicationService;
    }

    @GetMapping
    @Operation(summary = "Load the authenticated user's workspace dashboard")
    public DashboardResponse getDashboard(
            @AuthenticationPrincipal AuthenticatedUser user,
            @RequestParam(required = false) UUID workspaceId
    ) {
        return dashboardApplicationService.getDashboard(user, workspaceId);
    }
}
