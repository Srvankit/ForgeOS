package com.velorix.forgeos.identity.domain;

import com.velorix.forgeos.shared.audit.AbstractAuditableEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Table;

import java.util.UUID;

@Entity
@Table(name = "user_external_identities")
public class ExternalIdentity extends AbstractAuditableEntity {

    @Column(name = "user_id", nullable = false)
    private UUID userId;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 32)
    private ExternalIdentityProvider provider;

    @Column(name = "provider_subject", nullable = false, length = 255)
    private String providerSubject;

    @Column(name = "provider_email", length = 320)
    private String providerEmail;

    protected ExternalIdentity() {
    }

    private ExternalIdentity(
            UUID userId,
            ExternalIdentityProvider provider,
            String providerSubject,
            String providerEmail
    ) {
        this.userId = userId;
        this.provider = provider;
        this.providerSubject = providerSubject;
        this.providerEmail = providerEmail;
    }

    public static ExternalIdentity create(
            UUID userId,
            ExternalIdentityProvider provider,
            String providerSubject,
            String providerEmail
    ) {
        return new ExternalIdentity(
                userId,
                provider,
                providerSubject,
                providerEmail
        );
    }

    public UUID getUserId() {
        return userId;
    }

    public ExternalIdentityProvider getProvider() {
        return provider;
    }

    public String getProviderSubject() {
        return providerSubject;
    }

    public String getProviderEmail() {
        return providerEmail;
    }

    public void updateProviderEmail(String providerEmail) {
        this.providerEmail = providerEmail;
    }
}