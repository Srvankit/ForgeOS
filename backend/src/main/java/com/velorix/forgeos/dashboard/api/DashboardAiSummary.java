package com.velorix.forgeos.dashboard.api;

import com.fasterxml.jackson.annotation.JsonValue;

public record DashboardAiSummary(
        int utilizationPercent,
        int creditsUsed,
        AiSummaryStatus status,
        double changePercent,
        int tokenUsage
) {
    public enum AiSummaryStatus {
        ON_TRACK("on_track"),
        NEAR_LIMIT("near_limit"),
        OVER_LIMIT("over_limit");

        private final String json;

        AiSummaryStatus(String json) {
            this.json = json;
        }

        @JsonValue
        public String json() {
            return json;
        }
    }
}
