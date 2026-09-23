        package com.velorix.forgeos.shared.api;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.SerializationFeature;
import com.fasterxml.jackson.datatype.jsr310.JavaTimeModule;
import com.velorix.forgeos.dashboard.api.DashboardActivity;
import com.velorix.forgeos.dashboard.api.DashboardAiSummary;
import com.velorix.forgeos.dashboard.api.DashboardMetric;
import com.velorix.forgeos.dashboard.api.DashboardProject;
import com.velorix.forgeos.dashboard.api.DashboardResponse;
import com.velorix.forgeos.dashboard.api.DashboardSystemHealth;
import com.velorix.forgeos.dashboard.api.MetricUnit;
import com.velorix.forgeos.dashboard.api.TrendDirection;
import org.junit.jupiter.api.Test;

import java.time.Instant;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;

class DashboardResponseSerializationTest {

    @Test
    void serializesFrontendContractFieldNames() throws Exception {
        ObjectMapper mapper = new ObjectMapper()
                .registerModule(new JavaTimeModule())
                .disable(SerializationFeature.WRITE_DATES_AS_TIMESTAMPS);
        DashboardResponse response = new DashboardResponse(
                new DashboardResponse.DashboardMetrics(
                        new DashboardMetric(1.5, MetricUnit.PER_WEEK, 2.0, TrendDirection.POSITIVE),
                        new DashboardMetric(3.2, MetricUnit.DAYS, 1.0, TrendDirection.POSITIVE),
                        new DashboardMetric(4, MetricUnit.COUNT, 0.5, TrendDirection.NEGATIVE),
                        new DashboardMetric(10, MetricUnit.PERCENT, 1.1, TrendDirection.POSITIVE)
                ),
                List.of(new DashboardActivity("Merged", "repo", "main", Instant.parse("2026-09-07T10:00:00Z"), DashboardActivity.ActivityStatus.SUCCESS)),
                List.of(new DashboardProject("Forge Web", "forge-web", "Workspace", 2, DashboardProject.ProjectHealth.HEALTHY, 80)),
                new DashboardSystemHealth(98, DashboardSystemHealth.ServiceHealthStatus.OPERATIONAL, List.of(
                        new DashboardSystemHealth.DashboardServiceHealth("API Gateway", DashboardSystemHealth.ServiceHealthStatus.OPERATIONAL, 98)
                )),
                new DashboardAiSummary(68, 6820, DashboardAiSummary.AiSummaryStatus.ON_TRACK, 12.6, 8200)
        );

        String json = mapper.writeValueAsString(response);

        assertThat(json).contains("\"deploymentFrequency\"");
        assertThat(json).contains("\"cycleTime\"");
        assertThat(json).contains("\"openTasks\"");
        assertThat(json).contains("\"aiUtilization\"");
        assertThat(json).contains("\"per_week\"");
        assertThat(json).contains("\"changePercent\"");
        assertThat(json).contains("\"recentActivity\"");
        assertThat(json).contains("\"occurredAt\"");
        assertThat(json).contains("\"repositoryCount\"");
        assertThat(json).contains("\"systemHealth\"");
        assertThat(json).contains("\"scorePercent\"");
        assertThat(json).contains("\"aiSummary\"");
        assertThat(json).contains("\"on_track\"");
        assertThat(json).contains("\"tokenUsage\"");
        assertThat(json).doesNotContain("PER_WEEK");
    }
}
