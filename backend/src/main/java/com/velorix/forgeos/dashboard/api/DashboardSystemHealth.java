package com.velorix.forgeos.dashboard.api;

import com.fasterxml.jackson.annotation.JsonValue;

import java.util.List;

public record DashboardSystemHealth(
        int scorePercent,
        ServiceHealthStatus status,
        List<DashboardServiceHealth> services
) {
    public enum ServiceHealthStatus {
        OPERATIONAL("operational"),
        DEGRADED("degraded"),
        DOWN("down");

        private final String json;

        ServiceHealthStatus(String json) {
            this.json = json;
        }

        @JsonValue
        public String json() {
            return json;
        }
    }

    public record DashboardServiceHealth(String name, ServiceHealthStatus status, int healthPercent) {
    }
}
