package com.velorix.forgeos.identity.application.oauth;

import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Service;

import java.time.Duration;
import java.util.UUID;

@Service
public class OAuthLoginTicketService {

    private static final Duration TICKET_TTL = Duration.ofMinutes(2);

    private final StringRedisTemplate redisTemplate;

    public OAuthLoginTicketService(StringRedisTemplate redisTemplate) {
        this.redisTemplate = redisTemplate;
    }

    public String create(UUID userId) {
        String ticket = UUID.randomUUID().toString();

        redisTemplate.opsForValue().set(
                key(ticket),
                userId.toString(),
                TICKET_TTL
        );

        return ticket;
    }

    public UUID consume(String ticket) {
        if (ticket == null || ticket.isBlank()) {
            throw new IllegalArgumentException("OAuth login ticket is missing.");
        }

        String key = key(ticket);

        String userId = redisTemplate.opsForValue().get(key);

        if (userId == null || userId.isBlank()) {
            throw new IllegalArgumentException("OAuth login ticket is invalid or expired.");
        }

        Boolean deleted = redisTemplate.delete(key);

        if (!Boolean.TRUE.equals(deleted)) {
            throw new IllegalArgumentException("OAuth login ticket is invalid or already used.");
        }

        return UUID.fromString(userId);
    }

    private String key(String ticket) {
        return "forgeos:oauth:ticket:" + ticket;
    }
}