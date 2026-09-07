package com.velorix.forgeos.ai.application;

/**
 * Provider-agnostic AI execution boundary. No live provider is implemented in this phase.
 */
public interface AiProvider {
    String id();

    boolean isConfigured();
}
