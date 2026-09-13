package com.velorix.forgeos.billing.infrastructure;

import com.velorix.forgeos.billing.domain.WorkspaceSubscription;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;
import java.util.UUID;

@Repository
public interface WorkspaceSubscriptionRepository extends JpaRepository<WorkspaceSubscription, UUID> {
    Optional<WorkspaceSubscription> findByWorkspaceId(UUID workspaceId);
    Optional<WorkspaceSubscription> findByStripeCustomerId(String stripeCustomerId);
    Optional<WorkspaceSubscription> findByStripeSubscriptionId(String stripeSubscriptionId);
}
