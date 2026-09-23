package com.velorix.forgeos.ai.application;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.velorix.forgeos.shared.audit.AuditEvent;
import com.velorix.forgeos.shared.audit.AuditService;
import com.velorix.forgeos.shared.security.AuthenticatedUser;
import com.velorix.forgeos.workspace.application.WorkspaceAccessService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

import java.io.IOException;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.CompletableFuture;

@Service
public class AiStreamService {

    private static final Logger log = LoggerFactory.getLogger(AiStreamService.class);
    private static final Long STREAM_TIMEOUT_MS = 60_000L;

    private final WorkspaceAccessService workspaceAccessService;
    private final AiOrchestrator aiOrchestrator;
    private final ObjectMapper objectMapper;

    public AiStreamService(
            WorkspaceAccessService workspaceAccessService,
            AiOrchestrator aiOrchestrator,
            ObjectMapper objectMapper
    ) {
        this.workspaceAccessService = workspaceAccessService;
        this.aiOrchestrator = aiOrchestrator;
        this.objectMapper = objectMapper;
    }

    public SseEmitter streamChat(
            AuthenticatedUser user,
            UUID workspaceId,
            AiChatRequest request
    ) {
        workspaceAccessService.requireMembership(user, workspaceId);

        SseEmitter emitter = new SseEmitter(STREAM_TIMEOUT_MS);

        CompletableFuture.runAsync(() -> {
            try {
                // 1. Stage: Context Analysis
                sendEvent(emitter, "stage", Map.of(
                        "stage", "ANALYZING_WORKSPACE",
                        "message", "Querying connected repositories, deployments, and live audit telemetry..."
                ));
                Thread.sleep(250);

                // 2. Stage: Reasoning
                sendEvent(emitter, "stage", Map.of(
                        "stage", "REASONING",
                        "message", "Engaging neural model with workspace RAG enrichment..."
                ));
                Thread.sleep(250);

                // 3. Compute response
                AiChatResponse response = aiOrchestrator.chat(user, workspaceId, request);
                String fullText = response.text();
                List<String> recommendations = response.recommendations();

                // 4. Stream tokens chunk-by-chunk for live streaming visual effect
                String[] words = fullText.split("(?<=\\s+)");
                StringBuilder tokenBatch = new StringBuilder();

                for (int i = 0; i < words.length; i++) {
                    tokenBatch.append(words[i]);
                    // Send in small batches of 2-4 words for smooth UI animation
                    if (i % 3 == 0 || i == words.length - 1) {
                        sendEvent(emitter, "token", Map.of(
                                "chunk", tokenBatch.toString()
                        ));
                        tokenBatch.setLength(0);
                        Thread.sleep(25);
                    }
                }

                // 5. Send recommendations if present
                if (recommendations != null && !recommendations.isEmpty()) {
                    sendEvent(emitter, "recommendations", Map.of(
                            "recommendations", recommendations
                    ));
                    Thread.sleep(100);
                }

                // 6. Send final completion event
                Map<String, Object> donePayload = new java.util.HashMap<>();
                donePayload.put("model", response.model());
                donePayload.put("tokensUsed", response.tokensUsed());
                donePayload.put("timestamp", response.timestamp().toString());
                if (response.conversationId() != null) {
                    donePayload.put("conversationId", response.conversationId().toString());
                }
                sendEvent(emitter, "done", donePayload);

                emitter.complete();

            } catch (Exception e) {
                log.error("Error during AI stream generation: {}", e.getMessage(), e);
                try {
                    sendEvent(emitter, "error", Map.of("message", "AI streaming encountered an error: " + e.getMessage()));
                    emitter.completeWithError(e);
                } catch (Exception ignored) {
                    emitter.complete();
                }
            }
        });

        return emitter;
    }

    private void sendEvent(SseEmitter emitter, String eventName, Object data) throws IOException {
        emitter.send(SseEmitter.event()
                .name(eventName)
                .data(objectMapper.writeValueAsString(data)));
    }
}
