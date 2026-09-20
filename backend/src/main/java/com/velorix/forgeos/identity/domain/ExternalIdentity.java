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

    @Column(name = "encrypted_access_token", length = 4096)
    private String encryptedAccessToken;

    protected ExternalIdentity() {
    }

    private ExternalIdentity(
            UUID userId,
            ExternalIdentityProvider provider,
            String providerSubject,
            String providerEmail,
            String encryptedAccessToken
    ) {
        this.userId = userId;
        this.provider = provider;
        this.providerSubject = providerSubject;
        this.providerEmail = providerEmail;
        this.encryptedAccessToken = encryptedAccessToken;
    }

    public static ExternalIdentity create(
            UUID userId,
            ExternalIdentityProvider provider,
            String providerSubject,
            String providerEmail,
            String encryptedAccessToken
    ) {
        return new ExternalIdentity(
                userId,
                provider,
                providerSubject,
                providerEmail,
                encryptedAccessToken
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

    public String getEncryptedAccessToken() {
        return encryptedAccessToken;
    }

    public void updateProviderEmail(String providerEmail) {
        this.providerEmail = providerEmail;
    }

    public void updateAccessToken(String encryptedAccessToken) {
        this.encryptedAccessToken = encryptedAccessToken;
    }
}