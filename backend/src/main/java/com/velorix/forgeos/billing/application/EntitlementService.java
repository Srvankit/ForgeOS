package com.velorix.forgeos.billing.application;

import java.util.UUID;

/**
 * Entitlement, quota enforcement, and usage-limit boundary for workspaces.
 */
public interface EntitlementService {
    boolean isAllowed(String featureKey);

    boolean isAllowed(UUID workspaceId, String featureKey);

    boolean canUseAiTokens(UUID workspaceId, int requestedTokens);

    void recordAiTokensUsed(UUID workspaceId, int tokens);

    boolean canUseBuildMinutes(UUID workspaceId, int requestedMinutes);

    void recordBuildMinutesUsed(UUID workspaceId, int minutes);

    boolean hasAvailableSeats(UUID workspaceId);
}
