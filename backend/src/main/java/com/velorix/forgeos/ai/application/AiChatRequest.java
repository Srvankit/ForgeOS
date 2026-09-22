package com.velorix.forgeos.ai.application;

import jakarta.validation.constraints.NotBlank;
import java.util.List;

public record AiChatRequest(
        @NotBlank(message = "Prompt cannot be blank")
        String prompt,
        String model,
        java.util.UUID conversationId,
        List<ChatMessageItem> history
) {
    public record ChatMessageItem(
            String sender,
            String content
    ) {}
}
