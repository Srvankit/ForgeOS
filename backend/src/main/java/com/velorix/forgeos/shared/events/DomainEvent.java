package com.velorix.forgeos.shared.events;

import java.time.Instant;
import java.util.UUID;

public interface DomainEvent {
    String eventType();

    UUID aggregateId();

    Instant occurredAt();
}
