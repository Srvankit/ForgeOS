package com.velorix.forgeos.ai.application;

public record AiCompletionRequest(
        String model,
        String systemInstruction,
        String userInstruction,
        String untrustedContext,
        String toolResult
) {
}
