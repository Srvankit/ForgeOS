package com.velorix.forgeos.ai.application;

import org.springframework.stereotype.Component;

@Component
public class UnconfiguredOpenAiProvider implements AiProvider {
    @Override
    public String id() {
        return "openai";
    }

    @Override
    public boolean isConfigured() {
        return false;
    }
}
