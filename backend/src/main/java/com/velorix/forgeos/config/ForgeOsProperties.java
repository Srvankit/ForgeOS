package com.velorix.forgeos.config;

import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties(prefix = "forgeos")
public class ForgeOsProperties {

    private final Redis redis = new Redis();
    private final RateLimit rateLimit = new RateLimit();
    private final Encryption encryption = new Encryption();
    private final OAuth oauth = new OAuth();
    private final GitHub github = new GitHub();
    private final Dashboard dashboard = new Dashboard();
    private final Local local = new Local();
    private String frontendUrl = "http://localhost:5173";

    public String getFrontendUrl() {
        return frontendUrl;
    }

    public void setFrontendUrl(String frontendUrl) {
        this.frontendUrl = frontendUrl;
    }

    public Redis getRedis() {
        return redis;
    }

    public RateLimit getRateLimit() {
        return rateLimit;
    }

    public Encryption getEncryption() {
        return encryption;
    }

    public OAuth getOauth() {
        return oauth;
    }

    public GitHub getGithub() {
        return github;
    }

    public Dashboard getDashboard() {
        return dashboard;
    }

    public Local getLocal() {
        return local;
    }

    public static class Redis {
        private boolean enabled = true;

        public boolean isEnabled() {
            return enabled;
        }

        public void setEnabled(boolean enabled) {
            this.enabled = enabled;
        }
    }

    public static class RateLimit {
        private boolean enabled = true;
        private int authRequestsPerMinute = 30;
        private int apiRequestsPerMinute = 120;

        public boolean isEnabled() {
            return enabled;
        }

        public void setEnabled(boolean enabled) {
            this.enabled = enabled;
        }

        public int getAuthRequestsPerMinute() {
            return authRequestsPerMinute;
        }

        public void setAuthRequestsPerMinute(int authRequestsPerMinute) {
            this.authRequestsPerMinute = authRequestsPerMinute;
        }

        public int getApiRequestsPerMinute() {
            return apiRequestsPerMinute;
        }

        public void setApiRequestsPerMinute(int apiRequestsPerMinute) {
            this.apiRequestsPerMinute = apiRequestsPerMinute;
        }
    }

    public static class Encryption {
        private String providerTokenKey = "";

        public String getProviderTokenKey() {
            return providerTokenKey;
        }

        public void setProviderTokenKey(String providerTokenKey) {
            this.providerTokenKey = providerTokenKey;
        }
    }

    public static class OAuth {
        private final Provider google = new Provider();
        private final Provider github = new Provider();

        public Provider getGoogle() {
            return google;
        }

        public Provider getGithub() {
            return github;
        }
    }

    public static class Provider {

    private String clientId = "";
    private String clientSecret = "";
    private String redirectUri = "";

    public String getClientId() {
        return clientId;
    }

    public void setClientId(String clientId) {
        this.clientId = clientId;
    }

    public String getClientSecret() {
        return clientSecret;
    }

    public void setClientSecret(String clientSecret) {
        this.clientSecret = clientSecret;
    }

    public String getRedirectUri() {
        return redirectUri;
    }

    public void setRedirectUri(String redirectUri) {
        this.redirectUri = redirectUri;
    }

    public boolean isConfigured() {
        return clientId != null && !clientId.isBlank()
                && clientSecret != null && !clientSecret.isBlank()
                && redirectUri != null && !redirectUri.isBlank();
    }
}

    public static class GitHub {
        private String webhookSecret = "";

        public String getWebhookSecret() {
            return webhookSecret;
        }

        public void setWebhookSecret(String webhookSecret) {
            this.webhookSecret = webhookSecret;
        }

        public boolean isWebhookConfigured() {
            return webhookSecret != null && !webhookSecret.isBlank();
        }
    }

    public static class Dashboard {
        private String fixtureSource = "isolated";

        public String getFixtureSource() {
            return fixtureSource;
        }

        public void setFixtureSource(String fixtureSource) {
            this.fixtureSource = fixtureSource;
        }
    }

    public static class Local {
        private final Bootstrap bootstrap = new Bootstrap();
        private boolean seedDemoData;

        public Bootstrap getBootstrap() {
            return bootstrap;
        }

        public boolean isSeedDemoData() {
            return seedDemoData;
        }

        public void setSeedDemoData(boolean seedDemoData) {
            this.seedDemoData = seedDemoData;
        }
    }

    public static class Bootstrap {
        private boolean enabled;
        private String email = "";
        private String password = "";
        private String displayName = "Local Developer";

        public boolean isEnabled() {
            return enabled;
        }

        public void setEnabled(boolean enabled) {
            this.enabled = enabled;
        }

        public String getEmail() {
            return email;
        }

        public void setEmail(String email) {
            this.email = email;
        }

        public String getPassword() {
            return password;
        }

        public void setPassword(String password) {
            this.password = password;
        }

        public String getDisplayName() {
            return displayName;
        }

        public void setDisplayName(String displayName) {
            this.displayName = displayName;
        }
    }
}
