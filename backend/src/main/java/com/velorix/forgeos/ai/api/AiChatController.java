package com.velorix.forgeos.ai.api;

import com.velorix.forgeos.ai.application.AiChatRequest;
import com.velorix.forgeos.ai.application.AiChatResponse;
import com.velorix.forgeos.ai.application.AiOrchestrator;
import com.velorix.forgeos.ai.application.AiStreamService;
import com.velorix.forgeos.shared.api.ApiVersions;
import com.velorix.forgeos.shared.security.AuthenticatedUser;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.MediaType;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

import java.util.UUID;

@RestController
@RequestMapping(ApiVersions.V1 + "/workspaces/{workspaceId}/ai")
@Tag(name = "AI Copilot & Orchestration")
public class AiChatController {

    private final AiOrchestrator aiOrchestrator;
    private final AiStreamService aiStreamService;

    public AiChatController(AiOrchestrator aiOrchestrator, AiStreamService aiStreamService) {
        this.aiOrchestrator = aiOrchestrator;
        this.aiStreamService = aiStreamService;
    }

    @GetMapping("/conversations")
    @Operation(summary = "List all AI conversation sessions for workspace")
    public java.util.List<AiOrchestrator.ConversationSummaryDto> listConversations(
            @AuthenticationPrincipal AuthenticatedUser user,
            @PathVariable UUID workspaceId
    ) {
        return aiOrchestrator.listConversations(user, workspaceId);
    }

    @PostMapping("/conversations")
    @Operation(summary = "Create a new AI conversation session")
    public AiOrchestrator.ConversationSummaryDto createConversation(
            @AuthenticationPrincipal AuthenticatedUser user,
            @PathVariable UUID workspaceId,
            @RequestBody(required = false) CreateConversationRequest request
    ) {
        String title = request != null && request.title() != null ? request.title() : "New Conversation";
        String model = request != null && request.model() != null ? request.model() : "gemini-1.5-flash";
        return aiOrchestrator.createConversation(user, workspaceId, title, model);
    }

    @GetMapping("/conversations/{conversationId}")
    @Operation(summary = "Get conversation session details with message history")
    public AiOrchestrator.ConversationDetailDto getConversation(
            @AuthenticationPrincipal AuthenticatedUser user,
            @PathVariable UUID workspaceId,
            @PathVariable UUID conversationId
    ) {
        return aiOrchestrator.getConversation(user, workspaceId, conversationId);
    }

    @org.springframework.web.bind.annotation.DeleteMapping("/conversations/{conversationId}")
    @Operation(summary = "Delete an AI conversation session and its messages")
    @org.springframework.web.bind.annotation.ResponseStatus(org.springframework.http.HttpStatus.NO_CONTENT)
    public void deleteConversation(
            @AuthenticationPrincipal AuthenticatedUser user,
            @PathVariable UUID workspaceId,
            @PathVariable UUID conversationId
    ) {
        aiOrchestrator.deleteConversation(user, workspaceId, conversationId);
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

    @PostMapping(value = "/chat/stream", produces = MediaType.TEXT_EVENT_STREAM_VALUE)
    @Operation(summary = "Stream AI response tokens and reasoning stage events via Server-Sent Events (SSE)")
    public SseEmitter streamChat(
            @AuthenticationPrincipal AuthenticatedUser user,
            @PathVariable UUID workspaceId,
            @Valid @RequestBody AiChatRequest request
    ) {
        return aiStreamService.streamChat(user, workspaceId, request);
    }

    public record CreateConversationRequest(String title, String model) {}
}
