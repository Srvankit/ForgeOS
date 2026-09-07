package com.velorix.forgeos.dashboard.api;

public record DashboardMetric(
        double value,
        MetricUnit unit,
        double changePercent,
        TrendDirection trend
) {
}
