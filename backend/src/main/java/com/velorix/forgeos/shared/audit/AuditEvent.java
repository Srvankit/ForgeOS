package com.velorix.forgeos.shared.audit;

import java.util.Map;
import java.util.UUID;

public record AuditEvent(
        UUID actorId,
        UUID workspaceId,
        String action,
        String resourceType,
        String resourceId,
        String correlationId,
        Map<String, Object> metadata
) {
}
