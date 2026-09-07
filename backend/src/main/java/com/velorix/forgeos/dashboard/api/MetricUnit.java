package com.velorix.forgeos.dashboard.api;

import com.fasterxml.jackson.annotation.JsonValue;

public enum MetricUnit {
    PER_WEEK("per_week"),
    DAYS("days"),
    COUNT("count"),
    PERCENT("percent");

    private final String json;

    MetricUnit(String json) {
        this.json = json;
    }

    @JsonValue
    public String json() {
        return json;
    }
}
