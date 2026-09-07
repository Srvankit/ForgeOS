package com.velorix.forgeos.shared.redis;

import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Component;

import java.time.Duration;
import java.util.Optional;
import java.util.UUID;

@Component
public class RedisLockService {

    private final Optional<StringRedisTemplate> redis;

    public RedisLockService(Optional<StringRedisTemplate> redis) {
        this.redis = redis;
    }

    public Optional<String> tryLock(String key, Duration ttl) {
        return redis.flatMap(template -> {
            String token = UUID.randomUUID().toString();
            Boolean acquired = template.opsForValue().setIfAbsent("lock:" + key, token, ttl);
            return Boolean.TRUE.equals(acquired) ? Optional.of(token) : Optional.empty();
        });
    }

    public void unlock(String key, String token) {
        redis.ifPresent(template -> {
            String stored = template.opsForValue().get("lock:" + key);
            if (token.equals(stored)) {
                template.delete("lock:" + key);
            }
        });
    }
}
