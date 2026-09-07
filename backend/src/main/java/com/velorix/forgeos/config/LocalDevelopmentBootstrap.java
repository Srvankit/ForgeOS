package com.velorix.forgeos.config;

import com.velorix.forgeos.identity.api.RegisterRequest;
import com.velorix.forgeos.identity.application.AuthenticationService;
import com.velorix.forgeos.identity.infrastructure.UserAccountRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.context.annotation.Profile;
import org.springframework.stereotype.Component;

@Component
@Profile("local")
public class LocalDevelopmentBootstrap implements ApplicationRunner {

    private static final Logger log = LoggerFactory.getLogger(LocalDevelopmentBootstrap.class);

    private final ForgeOsProperties properties;
    private final UserAccountRepository users;
    private final AuthenticationService authenticationService;

    public LocalDevelopmentBootstrap(
            ForgeOsProperties properties,
            UserAccountRepository users,
            AuthenticationService authenticationService
    ) {
        this.properties = properties;
        this.users = users;
        this.authenticationService = authenticationService;
    }

    @Override
    public void run(ApplicationArguments args) {
        ForgeOsProperties.Bootstrap bootstrap = properties.getLocal().getBootstrap();
        if (!bootstrap.isEnabled() || isBlank(bootstrap.getEmail()) || isBlank(bootstrap.getPassword())) {
            return;
        }
        if (users.existsByEmailIgnoreCase(bootstrap.getEmail())) {
            return;
        }
        authenticationService.register(new RegisterRequest(
                bootstrap.getEmail(),
                bootstrap.getPassword(),
                bootstrap.getDisplayName()
        ));
        log.info("Local bootstrap account created for {}", bootstrap.getEmail());
    }

    private boolean isBlank(String value) {
        return value == null || value.isBlank();
    }
}
