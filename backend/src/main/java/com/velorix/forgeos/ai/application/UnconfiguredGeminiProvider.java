package com.velorix.forgeos.ai.application;

public class UnconfiguredGeminiProvider implements AiProvider {
    @Override
    public String id() {
        return "gemini";
    }

    @Override
    public boolean isConfigured() {
        return false;
    }
}
