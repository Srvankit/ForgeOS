package com.velorix.forgeos.identity.application.oauth;

import com.velorix.forgeos.config.ForgeOsProperties;
import org.springframework.stereotype.Component;

@Component
public class GoogleOAuthAuthorizationClient implements OAuthAuthorizationClient {

    private final ForgeOsProperties properties;

    public GoogleOAuthAuthorizationClient(ForgeOsProperties properties) {
        this.properties = properties;
    }

    @Override
    public String providerId() {
        return "google";
    }

    @Override
    public boolean isConfigured() {
        return properties.getOauth().getGoogle().isConfigured();
    }

    @Override
    public String buildAuthorizationUrl(String state) {
        // TODO Auto-generated method stub
        throw new UnsupportedOperationException("Unimplemented method 'buildAuthorizationUrl'");
    }

    @Override
    public OAuthUserProfile exchangeCodeForUser(String code) {
        // TODO Auto-generated method stub
        throw new UnsupportedOperationException("Unimplemented method 'exchangeCodeForUser'");
    }
}
