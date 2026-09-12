package com.velorix.forgeos.shared.events;

import java.time.Instant;
import java.util.Map;
import java.util.UUID;

public record WorkspaceEvent(
        String id,
        String type,
        UUID workspaceId,
        String title,
        Map<String, Object> data,
        Instant timestamp
) {
    public static WorkspaceEvent of(String type, UUID workspaceId, String title, Map<String, Object> data) {
        return new WorkspaceEvent(
                UUID.randomUUID().toString(),
                type,
                workspaceId,
                title,
                data != null ? data : Map.of(),
                Instant.now()
        );
    }
}
