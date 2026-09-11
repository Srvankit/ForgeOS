package com.velorix.forgeos.identity.application.oauth;

import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Service;

import java.time.Duration;
import java.time.Instant;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class OAuthLoginStateService {

    private static final Duration STATE_TTL = Duration.ofMinutes(10);

    private final Optional<StringRedisTemplate> redisTemplate;
    private final Map<String, StateEntry> inMemoryStore = new ConcurrentHashMap<>();

    private record StateEntry(String provider, Instant expiresAt) {}

    public OAuthLoginStateService(Optional<StringRedisTemplate> redisTemplate) {
        this.redisTemplate = redisTemplate;
    }

    public String create(String provider) {
        String state = UUID.randomUUID().toString();

        if (redisTemplate.isPresent()) {
            redisTemplate.get().opsForValue().set(
                    key(state),
                    provider,
                    STATE_TTL
            );
        } else {
            inMemoryStore.put(state, new StateEntry(provider, Instant.now().plus(STATE_TTL)));
        }

        return state;
    }

    public String consume(String state) {
        if (state == null || state.isBlank()) {
            throw new IllegalArgumentException("OAuth state is missing.");
        }

        if (redisTemplate.isPresent()) {
            String key = key(state);
            String provider = redisTemplate.get().opsForValue().get(key);

            if (provider == null || provider.isBlank()) {
                throw new IllegalArgumentException("OAuth state is invalid or expired.");
            }

            Boolean deleted = redisTemplate.get().delete(key);

            if (!Boolean.TRUE.equals(deleted)) {
                throw new IllegalArgumentException("OAuth state is invalid or already used.");
            }

            return provider;
        } else {
            StateEntry entry = inMemoryStore.remove(state);
            if (entry == null || Instant.now().isAfter(entry.expiresAt())) {
                throw new IllegalArgumentException("OAuth state is invalid or expired.");
            }
            return entry.provider();
        }
    }

    private String key(String state) {
        return "forgeos:oauth:state:" + state;
    }
}