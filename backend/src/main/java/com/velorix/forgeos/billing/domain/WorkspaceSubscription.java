package com.velorix.forgeos.billing.domain;

import com.velorix.forgeos.shared.audit.AbstractAuditableEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;

import java.util.UUID;

@Entity
@Table(name = "workspace_subscriptions")
public class WorkspaceSubscription extends AbstractAuditableEntity {

    @Column(nullable = false, unique = true)
    private UUID workspaceId;

    private String stripeCustomerId;

    private String stripeSubscriptionId;

    @Column(nullable = false)
    private String tier;

    @Column(nullable = false)
    private String status;

    @Column(nullable = false)
    private int seatsUsed;

    @Column(nullable = false)
    private int seatsTotal;

    @Column(nullable = false)
    private int aiTokensUsed;

    @Column(nullable = false)
    private int aiTokensLimit;

    @Column(nullable = false)
    private int buildMinutesUsed;

    @Column(nullable = false)
    private int buildMinutesLimit;

    public static WorkspaceSubscription createDefault(UUID workspaceId) {
        WorkspaceSubscription sub = new WorkspaceSubscription();
        sub.workspaceId = workspaceId;
        sub.tier = "Starter Tier";
        sub.status = "ACTIVE";
        sub.seatsUsed = 1;
        sub.seatsTotal = 5;
        sub.aiTokensUsed = 120000;
        sub.aiTokensLimit = 1000000;
        sub.buildMinutesUsed = 180;
        sub.buildMinutesLimit = 2000;
        return sub;
    }

    public void upgradeTier(String newTier, String customerId, String subscriptionId) {
        this.tier = newTier;
        this.status = "ACTIVE";
        if (customerId != null) this.stripeCustomerId = customerId;
        if (subscriptionId != null) this.stripeSubscriptionId = subscriptionId;

        if (newTier.toLowerCase().contains("enterprise")) {
            this.seatsTotal = 25;
            this.aiTokensLimit = 10000000;
            this.buildMinutesLimit = 15000;
        } else if (newTier.toLowerCase().contains("pro")) {
            this.seatsTotal = 10;
            this.aiTokensLimit = 4000000;
            this.buildMinutesLimit = 5000;
        } else {
            this.seatsTotal = 5;
            this.aiTokensLimit = 1000000;
            this.buildMinutesLimit = 2000;
        }
    }

    public UUID getWorkspaceId() {
        return workspaceId;
    }

    public String getStripeCustomerId() {
        return stripeCustomerId;
    }

    public String getStripeSubscriptionId() {
        return stripeSubscriptionId;
    }

    public String getTier() {
        return tier;
    }

    public String getStatus() {
        return status;
    }

    public int getSeatsUsed() {
        return seatsUsed;
    }

    public int getSeatsTotal() {
        return seatsTotal;
    }

    public int getAiTokensUsed() {
        return aiTokensUsed;
    }

    public int getAiTokensLimit() {
        return aiTokensLimit;
    }

    public int getBuildMinutesUsed() {
        return buildMinutesUsed;
    }

    public int getBuildMinutesLimit() {
        return buildMinutesLimit;
    }
}
