package com.velorix.forgeos.ai.domain;

import com.velorix.forgeos.shared.audit.AbstractAuditableEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;

import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "ai_conversations")
public class AiConversation extends AbstractAuditableEntity {

    @Column(nullable = false)
    private UUID workspaceId;

    @Column(nullable = false)
    private String title;

    private String model;

    public static AiConversation create(UUID workspaceId, String title, String model) {
        AiConversation conversation = new AiConversation();
        conversation.workspaceId = workspaceId;
        conversation.title = title != null && !title.isBlank() ? title : "New Conversation";
        conversation.model = model != null ? model : "gemini-1.5-flash";
        return conversation;
    }

    public UUID getWorkspaceId() {
        return workspaceId;
    }

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        if (title != null && !title.isBlank()) {
            this.title = title;
        }
    }

    public String getModel() {
        return model;
    }

    public void setModel(String model) {
        this.model = model;
    }
}
