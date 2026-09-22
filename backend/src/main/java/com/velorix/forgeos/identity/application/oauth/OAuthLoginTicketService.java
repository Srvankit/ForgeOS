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
public class OAuthLoginTicketService {

    private static final Logger log = LoggerFactory.getLogger(OAuthLoginTicketService.class);
    private static final Duration TICKET_TTL = Duration.ofMinutes(5);

    private final Optional<StringRedisTemplate> redisTemplate;
    private final Map<String, TicketEntry> inMemoryStore = new ConcurrentHashMap<>();

    private record TicketEntry(UUID userId, Instant expiresAt) {}

    public OAuthLoginTicketService(Optional<StringRedisTemplate> redisTemplate) {
        this.redisTemplate = redisTemplate;
    }

    public String create(UUID userId) {
        String ticket = UUID.randomUUID().toString();

        boolean storedInRedis = false;
        if (redisTemplate.isPresent()) {
            try {
                redisTemplate.get().opsForValue().set(
                        key(ticket),
                        userId.toString(),
                        TICKET_TTL
                );
                storedInRedis = true;
            } catch (Exception ex) {
                log.warn("Redis unavailable for OAuth ticket storage ({}), falling back to in-memory store.", ex.getMessage());
            }
        }

        if (!storedInRedis) {
            inMemoryStore.put(ticket, new TicketEntry(userId, Instant.now().plus(TICKET_TTL)));
        }

        return ticket;
    }

    public UUID consume(String ticket) {
        if (ticket == null || ticket.isBlank()) {
            throw new IllegalArgumentException("OAuth login ticket is missing.");
        }

        if (redisTemplate.isPresent()) {
            try {
                String key = key(ticket);
                String userId = redisTemplate.get().opsForValue().get(key);

                if (userId != null && !userId.isBlank()) {
                    redisTemplate.get().delete(key);
                    return UUID.fromString(userId);
                }
            } catch (Exception ex) {
                log.warn("Redis read failed for OAuth ticket ({}), checking in-memory store.", ex.getMessage());
            }
        }

        TicketEntry entry = inMemoryStore.remove(ticket);
        if (entry == null || Instant.now().isAfter(entry.expiresAt())) {
            throw new IllegalArgumentException("OAuth login ticket is invalid or expired.");
        }
        return entry.userId();
    }

    private String key(String ticket) {
        return "forgeos:oauth:ticket:" + ticket;
    }
}