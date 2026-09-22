package com.velorix.forgeos.identity.application.oauth;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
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

    private static final Logger log = LoggerFactory.getLogger(OAuthLoginStateService.class);
    private static final Duration STATE_TTL = Duration.ofMinutes(15);

    private final Optional<StringRedisTemplate> redisTemplate;
    private final Map<String, StateEntry> inMemoryStore = new ConcurrentHashMap<>();

    public record StateEntry(String provider, UUID linkUserId, Instant expiresAt) {}

    public OAuthLoginStateService(Optional<StringRedisTemplate> redisTemplate) {
        this.redisTemplate = redisTemplate;
    }

    public String create(String provider) {
        return create(provider, null);
    }

    public String create(String provider, UUID linkUserId) {
        String state = UUID.randomUUID().toString();
        StateEntry entry = new StateEntry(provider, linkUserId, Instant.now().plus(STATE_TTL));

        boolean storedInRedis = false;
        if (redisTemplate.isPresent()) {
            try {
                String serialized = provider + (linkUserId != null ? (":LINK:" + linkUserId) : "");
                redisTemplate.get().opsForValue().set(key(state), serialized, STATE_TTL);
                storedInRedis = true;
            } catch (Exception ex) {
                log.warn("Redis unavailable for OAuth state storage ({}), falling back to in-memory store.", ex.getMessage());
            }
        }

        if (!storedInRedis) {
            inMemoryStore.put(state, entry);
        }

        return state;
    }

    public StateEntry consume(String state) {
        if (state == null || state.isBlank()) {
            throw new IllegalArgumentException("OAuth state is missing.");
        }

        if (redisTemplate.isPresent()) {
            try {
                String key = key(state);
                String serialized = redisTemplate.get().opsForValue().get(key);

                if (serialized != null && !serialized.isBlank()) {
                    redisTemplate.get().delete(key);
                    String[] parts = serialized.split(":LINK:", 2);
                    String provider = parts[0];
                    UUID linkUserId = (parts.length > 1 && !parts[1].isBlank()) ? UUID.fromString(parts[1]) : null;
                    return new StateEntry(provider, linkUserId, Instant.now().plus(STATE_TTL));
                }
            } catch (Exception ex) {
                log.warn("Redis read failed for OAuth state ({}), checking in-memory store.", ex.getMessage());
            }
        }

        StateEntry entry = inMemoryStore.remove(state);
        if (entry == null || Instant.now().isAfter(entry.expiresAt())) {
            throw new IllegalArgumentException("OAuth state is invalid or expired.");
        }
        return entry;
    }

    private String key(String state) {
        return "forgeos:oauth:state:" + state;
    }
}