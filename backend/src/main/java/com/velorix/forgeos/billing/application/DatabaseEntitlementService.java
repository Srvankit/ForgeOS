package com.velorix.forgeos.billing.application;

import com.velorix.forgeos.billing.domain.WorkspaceSubscription;
import com.velorix.forgeos.billing.infrastructure.WorkspaceSubscriptionRepository;
import org.springframework.context.annotation.Primary;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;

@Service
@Primary
public class DatabaseEntitlementService implements EntitlementService {

    private final WorkspaceSubscriptionRepository subscriptionRepository;

    public DatabaseEntitlementService(WorkspaceSubscriptionRepository subscriptionRepository) {
        this.subscriptionRepository = subscriptionRepository;
    }

    @Override
    public boolean isAllowed(String featureKey) {
        return true;
    }

    @Override
    public boolean isAllowed(UUID workspaceId, String featureKey) {
        if (workspaceId == null) return true;
        WorkspaceSubscription sub = getOrCreateSubscription(workspaceId);
        String tier = sub.getTier().toLowerCase();

        if ("custom_ai_models".equalsIgnoreCase(featureKey) || "sla_support".equalsIgnoreCase(featureKey)) {
            return tier.contains("enterprise") || tier.contains("pro") || tier.contains("team");
        }
        if ("priority_deployments".equalsIgnoreCase(featureKey)) {
            return !tier.contains("starter");
        }
        return true;
    }

    @Override
    public boolean canUseAiTokens(UUID workspaceId, int requestedTokens) {
        if (workspaceId == null) return true;
        WorkspaceSubscription sub = getOrCreateSubscription(workspaceId);
        return (sub.getAiTokensUsed() + requestedTokens) <= sub.getAiTokensLimit();
    }

    @Override
    @Transactional
    public void recordAiTokensUsed(UUID workspaceId, int tokens) {
        if (workspaceId == null || tokens <= 0) return;
        WorkspaceSubscription sub = getOrCreateSubscription(workspaceId);
        sub.recordAiTokens(tokens);
        subscriptionRepository.save(sub);
    }

    @Override
    public boolean canUseBuildMinutes(UUID workspaceId, int requestedMinutes) {
        if (workspaceId == null) return true;
        WorkspaceSubscription sub = getOrCreateSubscription(workspaceId);
        return (sub.getBuildMinutesUsed() + requestedMinutes) <= sub.getBuildMinutesLimit();
    }

    @Override
    @Transactional
    public void recordBuildMinutesUsed(UUID workspaceId, int minutes) {
        if (workspaceId == null || minutes <= 0) return;
        WorkspaceSubscription sub = getOrCreateSubscription(workspaceId);
        sub.recordBuildMinutes(minutes);
        subscriptionRepository.save(sub);
    }

    @Override
    public boolean hasAvailableSeats(UUID workspaceId) {
        if (workspaceId == null) return true;
        WorkspaceSubscription sub = getOrCreateSubscription(workspaceId);
        return sub.getSeatsUsed() < sub.getSeatsTotal();
    }

    private WorkspaceSubscription getOrCreateSubscription(UUID workspaceId) {
        return subscriptionRepository.findByWorkspaceId(workspaceId)
                .orElseGet(() -> subscriptionRepository.save(WorkspaceSubscription.createDefault(workspaceId)));
    }
}
