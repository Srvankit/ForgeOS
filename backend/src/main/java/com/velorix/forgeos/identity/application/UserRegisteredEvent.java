package com.velorix.forgeos.identity.application;

import java.time.Instant;
import java.util.UUID;

public record UserRegisteredEvent(UUID userId, String email, Instant occurredAt) implements com.velorix.forgeos.shared.events.DomainEvent {
    @Override
    public String eventType() {
        return "identity.user.registered";
    }

    @Override
    public UUID aggregateId() {
        return userId;
    }
}
