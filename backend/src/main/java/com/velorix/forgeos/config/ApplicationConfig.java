package com.velorix.forgeos.config;

import com.velorix.forgeos.shared.security.ForgeOsSecurityProperties;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.event.EventListener;
import org.springframework.data.domain.AuditorAware;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import java.util.UUID;

@Configuration
@EnableConfigurationProperties({
        ForgeOsProperties.class,
        ForgeOsSecurityProperties.class
})
public class ApplicationConfig {

    private static final Logger log = LoggerFactory.getLogger(ApplicationConfig.class);
    private final ForgeOsProperties properties;

    ApplicationConfig(ForgeOsProperties properties) {
        this.properties = properties;
    }

    @EventListener(ApplicationReadyEvent.class)
    void logGoogleOAuthConfiguration() {
        ForgeOsProperties.Provider google = properties.getOauth().getGoogle();
        boolean clientIdPresent = hasValue(google.getClientId());
        boolean clientSecretPresent = hasValue(google.getClientSecret());
        boolean redirectUriPresent = hasValue(google.getRedirectUri());

        log.info("""
                Google OAuth config:
                clientIdPresent={}
                clientSecretPresent={}
                redirectUriPresent={}
                configured={}
                """,
                clientIdPresent,
                clientSecretPresent,
                redirectUriPresent,
                google.isConfigured());
    }

    private boolean hasValue(String value) {
        return value != null && !value.isBlank();
    }

    @Bean
    PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    AuditorAware<UUID> auditorAware() {
        return new SecurityAuditorAware();
    }
}
