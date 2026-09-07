package com.velorix.forgeos.shared.observability;

import org.slf4j.MDC;

public final class CorrelationIdHolder {

    public static final String HEADER = "X-Request-Id";
    public static final String MDC_KEY = "correlationId";

    private CorrelationIdHolder() {
    }

    public static void set(String correlationId) {
        MDC.put(MDC_KEY, correlationId);
        MDC.put("userId", MDC.get("userId"));
    }

    public static String get() {
        return MDC.get(MDC_KEY);
    }

    public static void setUserId(String userId) {
        if (userId != null) {
            MDC.put("userId", userId);
        }
    }

    public static void clear() {
        MDC.remove(MDC_KEY);
        MDC.remove("userId");
    }
}
