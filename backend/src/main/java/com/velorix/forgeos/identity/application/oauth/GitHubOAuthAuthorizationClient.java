package com.velorix.forgeos.identity.application.oauth;

import com.velorix.forgeos.config.ForgeOsProperties;
import org.springframework.stereotype.Component;

@Component
public class GitHubOAuthAuthorizationClient implements OAuthAuthorizationClient {

    private final ForgeOsProperties properties;

    public GitHubOAuthAuthorizationClient(ForgeOsProperties properties) {
        this.properties = properties;
    }

    @Override
    public String providerId() {
        return "github";
    }

    @Override
    public boolean isConfigured() {
        return properties.getOauth().getGithub().isConfigured();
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
