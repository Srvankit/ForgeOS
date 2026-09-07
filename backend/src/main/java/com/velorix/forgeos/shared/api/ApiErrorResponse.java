package com.velorix.forgeos.shared.api;

import com.fasterxml.jackson.annotation.JsonInclude;

import java.time.Instant;
import java.util.List;

@JsonInclude(JsonInclude.Include.NON_NULL)
public record ApiErrorResponse(
        String code,
        String message,
        int status,
        List<FieldError> errors,
        String correlationId,
        Instant timestamp
) {
    public record FieldError(String field, String message) {
    }
}
