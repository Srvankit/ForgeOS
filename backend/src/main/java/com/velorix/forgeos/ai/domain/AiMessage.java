package com.velorix.forgeos.ai.domain;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;

import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "ai_messages")
public class AiMessage {

    @Id
    private UUID id;

    @Column(nullable = false)
    private UUID conversationId;

    @Column(nullable = false)
    private String sender;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String content;

    private String model;

    private int tokensUsed;

    @Column(columnDefinition = "TEXT")
    private String recommendations;

    @Column(nullable = false, updatable = false)
    private Instant createdAt;

    @PrePersist
    void assignId() {
        if (id == null) {
            id = UUID.randomUUID();
        }
        if (createdAt == null) {
            createdAt = Instant.now();
        }
    }

    public static AiMessage create(
            UUID conversationId,
            String sender,
            String content,
            String model,
            int tokensUsed,
            String recommendations
    ) {
        AiMessage msg = new AiMessage();
        msg.conversationId = conversationId;
        msg.sender = sender != null ? sender : "user";
        msg.content = content != null ? content : "";
        msg.model = model;
        msg.tokensUsed = tokensUsed;
        msg.recommendations = recommendations;
        msg.createdAt = Instant.now();
        return msg;
    }

    public UUID getId() {
        return id;
    }

    public UUID getConversationId() {
        return conversationId;
    }

    public String getSender() {
        return sender;
    }

    public String getContent() {
        return content;
    }

    public String getModel() {
        return model;
    }

    public int getTokensUsed() {
        return tokensUsed;
    }

    public String getRecommendations() {
        return recommendations;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }
}
