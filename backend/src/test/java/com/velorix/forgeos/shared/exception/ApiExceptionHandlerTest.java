package com.velorix.forgeos.shared.exception;

import com.velorix.forgeos.shared.api.ApiErrorResponse;
import org.junit.jupiter.api.Test;
import org.springframework.http.ResponseEntity;

import static org.assertj.core.api.Assertions.assertThat;

class ApiExceptionHandlerTest {

    private final ApiExceptionHandler handler = new ApiExceptionHandler();

    @Test
    void mapsDomainExceptionsToSafeContract() {
        ResponseEntity<ApiErrorResponse> response = handler.handleForgeOs(
                new ResourceNotFoundException("No authorized workspace is available.")
        );

        assertThat(response.getStatusCode().value()).isEqualTo(404);
        assertThat(response.getBody()).isNotNull();
        assertThat(response.getBody().code()).isEqualTo("RESOURCE_NOT_FOUND");
        assertThat(response.getBody().message()).doesNotContain("Exception");
        assertThat(response.getBody().status()).isEqualTo(404);
        assertThat(response.getBody().timestamp()).isNotNull();
    }

    @Test
    void unexpectedErrorsDoNotLeakDetails() {
        ResponseEntity<ApiErrorResponse> response = handler.handleUnexpected(new RuntimeException("password=super-secret"));

        assertThat(response.getStatusCode().value()).isEqualTo(500);
        assertThat(response.getBody()).isNotNull();
        assertThat(response.getBody().code()).isEqualTo("INTERNAL_ERROR");
        assertThat(response.getBody().message()).isEqualTo("An unexpected error occurred.");
        assertThat(response.getBody().message()).doesNotContain("super-secret");
    }
}
