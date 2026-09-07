package com.velorix.forgeos.config;

import com.velorix.forgeos.shared.security.ForgeOsSecurityProperties;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.data.domain.AuditorAware;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.UUID;

@Configuration
@EnableConfigurationProperties({
        ForgeOsProperties.class,
        ForgeOsSecurityProperties.class
})
public class ApplicationConfig {

    @Bean
    PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    AuditorAware<UUID> auditorAware() {
        return new SecurityAuditorAware();
    }
}
