package com.velorix.forgeos.integration.webhook;

import org.junit.jupiter.api.Test;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.nio.charset.StandardCharsets;

import static org.assertj.core.api.Assertions.assertThat;

class HmacSha256VerifierTest {

    @Test
    void acceptsMatchingGitHubSignature() throws Exception {
        String secret = "webhook-secret";
        String payload = "{\"zen\":\"Keep it logically awesome.\"}";
        Mac mac = Mac.getInstance("HmacSHA256");
        mac.init(new SecretKeySpec(secret.getBytes(StandardCharsets.UTF_8), "HmacSHA256"));
        StringBuilder hex = new StringBuilder();
        for (byte value : mac.doFinal(payload.getBytes(StandardCharsets.UTF_8))) {
            hex.append(String.format("%02x", value));
        }

        assertThat(HmacSha256Verifier.matches(secret, payload, "sha256=" + hex)).isTrue();
        assertThat(HmacSha256Verifier.matches(secret, payload, "sha256=deadbeef")).isFalse();
        assertThat(HmacSha256Verifier.matches("", payload, "sha256=" + hex)).isFalse();
    }
}
