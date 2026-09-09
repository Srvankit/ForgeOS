package com.velorix.forgeos.identity.application.oauth;

import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Service;

import java.time.Duration;
import java.util.UUID;

@Service
public class OAuthLoginStateService {

    private static final Duration STATE_TTL = Duration.ofMinutes(10);

    private final StringRedisTemplate redisTemplate;

    public OAuthLoginStateService(StringRedisTemplate redisTemplate) {
        this.redisTemplate = redisTemplate;
    }

    public String create(String provider) {
        String state = UUID.randomUUID().toString();
        String key = key(state);

        redisTemplate.opsForValue().set(
                key,
                provider,
                STATE_TTL
        );

        return state;
    }

    public String consume(String state) {
        if (state == null || state.isBlank()) {
            throw new IllegalArgumentException("OAuth state is missing.");
        }

        String key = key(state);

        String provider = redisTemplate.opsForValue().get(key);

        if (provider == null || provider.isBlank()) {
            throw new IllegalArgumentException("OAuth state is invalid or expired.");
        }

        Boolean deleted = redisTemplate.delete(key);

        if (!Boolean.TRUE.equals(deleted)) {
            throw new IllegalArgumentException("OAuth state is invalid or already used.");
        }

        return provider;
    }

    private String key(String state) {
        return "forgeos:oauth:state:" + state;
    }
}