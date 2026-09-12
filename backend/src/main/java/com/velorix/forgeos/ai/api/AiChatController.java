package com.velorix.forgeos.ai.api;

import com.velorix.forgeos.ai.application.AiChatRequest;
import com.velorix.forgeos.ai.application.AiChatResponse;
import com.velorix.forgeos.ai.application.AiOrchestrator;
import com.velorix.forgeos.shared.api.ApiVersions;
import com.velorix.forgeos.shared.security.AuthenticatedUser;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.UUID;

@RestController
@RequestMapping(ApiVersions.V1 + "/workspaces/{workspaceId}/ai")
@Tag(name = "AI Copilot & Orchestration")
public class AiChatController {

    private final AiOrchestrator aiOrchestrator;

    public AiChatController(AiOrchestrator aiOrchestrator) {
        this.aiOrchestrator = aiOrchestrator;
    }

    @PostMapping("/chat")
    @Operation(summary = "Send chat message to ForgeOS AI Orchestrator with workspace context enrichment")
    public AiChatResponse chat(
            @AuthenticationPrincipal AuthenticatedUser user,
            @PathVariable UUID workspaceId,
            @Valid @RequestBody AiChatRequest request
    ) {
        return aiOrchestrator.chat(user, workspaceId, request);
    }
}
