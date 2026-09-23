package com.velorix.forgeos.ai.application;

import java.time.Instant;
import java.util.List;

public record AiChatResponse(
        String text,
        List<String> recommendations,
        int tokensUsed,
        String model,
        Instant timestamp,
        java.util.UUID conversationId
) {
    public AiChatResponse(String text, List<String> recommendations, int tokensUsed, String model, Instant timestamp) {
        this(text, recommendations, tokensUsed, model, timestamp, null);
    }
}
