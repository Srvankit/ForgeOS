package com.velorix.forgeos.dashboard.api;

import com.fasterxml.jackson.annotation.JsonValue;

import java.time.Instant;

public record DashboardActivity(
        String title,
        String repository,
        String branch,
        Instant occurredAt,
        ActivityStatus status
) {
    public enum ActivityStatus {
        SUCCESS("success"),
        WARNING("warning"),
        ERROR("error"),
        INFO("info");

        private final String json;

        ActivityStatus(String json) {
            this.json = json;
        }

        @JsonValue
        public String json() {
            return json;
        }
    }
}
