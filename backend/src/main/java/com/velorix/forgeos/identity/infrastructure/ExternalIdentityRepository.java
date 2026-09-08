package com.velorix.forgeos.identity.infrastructure;

import com.velorix.forgeos.identity.domain.ExternalIdentity;
import com.velorix.forgeos.identity.domain.ExternalIdentityProvider;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;
import java.util.UUID;

public interface ExternalIdentityRepository
        extends JpaRepository<ExternalIdentity, UUID> {

    Optional<ExternalIdentity> findByProviderAndProviderSubject(
            ExternalIdentityProvider provider,
            String providerSubject
    );

    Optional<ExternalIdentity> findByUserIdAndProvider(
            UUID userId,
            ExternalIdentityProvider provider
    );

    boolean existsByUserIdAndProvider(
            UUID userId,
            ExternalIdentityProvider provider
    );
}