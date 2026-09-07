package com.velorix.forgeos.ai.application;

public record AiCompletionResult(String providerId, String model, String output, long promptTokens, long completionTokens) {
}
