package com.velorix.forgeos.ai.application;

import org.springframework.stereotype.Component;

@Component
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
