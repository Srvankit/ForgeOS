package com.velorix.forgeos.dashboard.api;

import com.fasterxml.jackson.annotation.JsonValue;

public record DashboardProject(
        String name,
        String slug,
        String description,
        long repositoryCount,
        ProjectHealth health,
        int progressPercent
) {
    public enum ProjectHealth {
        HEALTHY("healthy"),
        ATTENTION("attention"),
        CRITICAL("critical");

        private final String json;

        ProjectHealth(String json) {
            this.json = json;
        }

        @JsonValue
        public String json() {
            return json;
        }
    }
}
