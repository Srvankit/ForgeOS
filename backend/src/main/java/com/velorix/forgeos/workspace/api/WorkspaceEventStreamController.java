package com.velorix.forgeos.workspace.api;

import com.velorix.forgeos.shared.api.ApiVersions;
import com.velorix.forgeos.shared.events.WorkspaceEventBroadcaster;
import com.velorix.forgeos.shared.security.AuthenticatedUser;
import com.velorix.forgeos.workspace.application.WorkspaceAccessService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.MediaType;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

import java.util.UUID;

@RestController
@RequestMapping(ApiVersions.V1 + "/workspaces")
@Tag(name = "Workspace Realtime Stream")
public class WorkspaceEventStreamController {

    private final WorkspaceAccessService workspaceAccessService;
    private final WorkspaceEventBroadcaster broadcaster;

    public WorkspaceEventStreamController(
            WorkspaceAccessService workspaceAccessService,
            WorkspaceEventBroadcaster broadcaster
    ) {
        this.workspaceAccessService = workspaceAccessService;
        this.broadcaster = broadcaster;
    }

    @GetMapping(value = "/{workspaceId}/events", produces = MediaType.TEXT_EVENT_STREAM_VALUE)
    @Operation(summary = "Subscribe to live workspace Server-Sent Events stream")
    public SseEmitter streamEvents(
            @AuthenticationPrincipal AuthenticatedUser user,
            @PathVariable UUID workspaceId
    ) {
        workspaceAccessService.requireMembership(user, workspaceId);
        return broadcaster.register(workspaceId);
    }
}
