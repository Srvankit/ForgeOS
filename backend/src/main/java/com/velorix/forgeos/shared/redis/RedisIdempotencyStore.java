package com.velorix.forgeos.shared.redis;

import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Component;

import java.time.Duration;
import java.util.Optional;

@Component
public class RedisIdempotencyStore {

    private final Optional<StringRedisTemplate> redis;

    public RedisIdempotencyStore(Optional<StringRedisTemplate> redis) {
        this.redis = redis;
    }

    public boolean putIfAbsent(String key, Duration ttl) {
        return redis.map(template -> Boolean.TRUE.equals(
                template.opsForValue().setIfAbsent("idempotency:" + key, "1", ttl)
        )).orElse(true);
    }
}
