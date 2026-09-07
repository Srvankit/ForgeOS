package com.velorix.forgeos.ai.application;

/**
 * Future tool-execution contract: explicit schema, permission, risk class, and cancellation limits.
 */
public interface AiTool {
    String name();

    String jsonSchema();

    ToolRiskClass riskClass();
}
