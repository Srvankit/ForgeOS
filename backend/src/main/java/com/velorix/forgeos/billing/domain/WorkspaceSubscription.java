package com.velorix.forgeos.billing.domain;

import com.velorix.forgeos.shared.audit.AbstractAuditableEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.UUID;

@Entity
@Table(name = "workspace_subscriptions")
public class WorkspaceSubscription extends AbstractAuditableEntity {

    @Column(nullable = false, unique = true)
    private UUID workspaceId;

    private String razorpayCustomerId;

    private String razorpaySubscriptionId;

    private String stripeCustomerId;

    private String stripeSubscriptionId;

    @Column(nullable = false)
    private String tier;

    @Column(nullable = false)
    private String status;

    @Column(nullable = false)
    private String billingCycle;

    @Column(nullable = false)
    private String currency;

    private Instant currentPeriodEnd;

    @Column(nullable = false)
    private boolean cancelAtPeriodEnd;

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
        sub.billingCycle = "monthly";
        sub.currency = "INR";
        sub.currentPeriodEnd = Instant.now().plus(30, ChronoUnit.DAYS);
        sub.cancelAtPeriodEnd = false;
        sub.seatsUsed = 1;
        sub.seatsTotal = 5;
        sub.aiTokensUsed = 120000;
        sub.aiTokensLimit = 1000000;
        sub.buildMinutesUsed = 180;
        sub.buildMinutesLimit = 2000;
        return sub;
    }

    public void upgradeTier(String newTier, String customerId, String subscriptionId, String cycle, String curr) {
        this.tier = newTier;
        this.status = "ACTIVE";
        this.cancelAtPeriodEnd = false;
        if (customerId != null) this.razorpayCustomerId = customerId;
        if (subscriptionId != null) this.razorpaySubscriptionId = subscriptionId;
        if (cycle != null && !cycle.isBlank()) this.billingCycle = cycle;
        if (curr != null && !curr.isBlank()) this.currency = curr;

        long daysToAdd = "annual".equalsIgnoreCase(this.billingCycle) ? 365 : 30;
        this.currentPeriodEnd = Instant.now().plus(daysToAdd, ChronoUnit.DAYS);

        String lowerTier = newTier.toLowerCase();
        if (lowerTier.contains("enterprise")) {
            this.seatsTotal = 100;
            this.aiTokensLimit = 50000000;
            this.buildMinutesLimit = 50000;
        } else if (lowerTier.contains("team") || lowerTier.contains("business")) {
            this.seatsTotal = 30;
            this.aiTokensLimit = 15000000;
            this.buildMinutesLimit = 15000;
        } else if (lowerTier.contains("pro")) {
            this.seatsTotal = 15;
            this.aiTokensLimit = 5000000;
            this.buildMinutesLimit = 5000;
        } else {
            this.seatsTotal = 5;
            this.aiTokensLimit = 1000000;
            this.buildMinutesLimit = 2000;
        }
    }

    public void cancelSubscription() {
        this.cancelAtPeriodEnd = true;
    }

    public void downgradeToStarter() {
        this.tier = "Starter Tier";
        this.status = "ACTIVE";
        this.cancelAtPeriodEnd = false;
        this.seatsTotal = 5;
        this.aiTokensLimit = 1000000;
        this.buildMinutesLimit = 2000;
        this.currentPeriodEnd = Instant.now().plus(30, ChronoUnit.DAYS);
    }

    public void recordAiTokens(int tokens) {
        this.aiTokensUsed += tokens;
    }

    public void recordBuildMinutes(int minutes) {
        this.buildMinutesUsed += minutes;
    }

    public UUID getWorkspaceId() {
        return workspaceId;
    }

    public String getRazorpayCustomerId() {
        return razorpayCustomerId;
    }

    public String getRazorpaySubscriptionId() {
        return razorpaySubscriptionId;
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

    public String getBillingCycle() {
        return billingCycle != null ? billingCycle : "monthly";
    }

    public String getCurrency() {
        return currency != null ? currency : "INR";
    }

    public Instant getCurrentPeriodEnd() {
        return currentPeriodEnd;
    }

    public boolean isCancelAtPeriodEnd() {
        return cancelAtPeriodEnd;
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
