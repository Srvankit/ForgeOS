package com.velorix.forgeos.ai.application;

import java.time.Instant;
import java.util.List;

public record AiChatResponse(
        String text,
        List<String> recommendations,
        int tokensUsed,
        String model,
        Instant timestamp
) {
}
