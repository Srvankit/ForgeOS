package com.velorix.forgeos.shared.security;

import com.velorix.forgeos.config.ForgeOsProperties;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.time.Duration;
import java.util.Optional;

@Component
public class RateLimitFilter extends OncePerRequestFilter {

    private final ForgeOsProperties properties;
    private final Optional<StringRedisTemplate> redis;
    private final JsonAuthenticationEntryPoint writer;

    public RateLimitFilter(
            ForgeOsProperties properties,
            Optional<StringRedisTemplate> redis,
            JsonAuthenticationEntryPoint writer
    ) {
        this.properties = properties;
        this.redis = redis;
        this.writer = writer;
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain filterChain)
            throws ServletException, IOException {
        if (!properties.getRateLimit().isEnabled() || redis.isEmpty() || !request.getRequestURI().startsWith("/api/")) {
            filterChain.doFilter(request, response);
            return;
        }

        String bucket = request.getRequestURI().startsWith("/api/v1/auth/") ? "auth" : "api";
        int limit = "auth".equals(bucket)
                ? properties.getRateLimit().getAuthRequestsPerMinute()
                : properties.getRateLimit().getApiRequestsPerMinute();
        String principal = CurrentUserHolder.current()
                .map(user -> user.userId().toString())
                .orElse(request.getRemoteAddr());
        String key = "ratelimit:%s:%s:%s".formatted(bucket, principal, request.getRequestURI());

        Long count = redis.get().opsForValue().increment(key);
        if (count != null && count == 1L) {
            redis.get().expire(key, Duration.ofMinutes(1));
        }
        if (count != null && count > limit) {
            writer.write(response, HttpStatus.TOO_MANY_REQUESTS, "RATE_LIMITED", "Too many requests.");
            return;
        }

        filterChain.doFilter(request, response);
    }
}
