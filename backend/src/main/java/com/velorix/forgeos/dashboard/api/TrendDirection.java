package com.velorix.forgeos.dashboard.api;

import com.fasterxml.jackson.annotation.JsonValue;

public enum TrendDirection {
    POSITIVE("positive"),
    NEGATIVE("negative");

    private final String json;

    TrendDirection(String json) {
        this.json = json;
    }

    @JsonValue
    public String json() {
        return json;
    }
}
