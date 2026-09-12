package com.velorix.forgeos.ai.application;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URI;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

@Component
public class GeminiAiProvider implements AiProvider {

    private static final Logger log = LoggerFactory.getLogger(GeminiAiProvider.class);

    private final String apiKey;
    private final String defaultModel;
    private final ObjectMapper objectMapper;

    public GeminiAiProvider(
            @Value("${forgeos.ai.gemini.api-key:}") String apiKey,
            @Value("${forgeos.ai.gemini.model:gemini-1.5-flash}") String defaultModel,
            ObjectMapper objectMapper
    ) {
        this.apiKey = apiKey != null ? apiKey.trim() : "";
        this.defaultModel = defaultModel != null && !defaultModel.isBlank() ? defaultModel.trim() : "gemini-1.5-flash";
        this.objectMapper = objectMapper;
    }

    @Override
    public String id() {
        return "gemini";
    }

    @Override
    public boolean isConfigured() {
        return !apiKey.isBlank();
    }

    public Optional<AiChatResponse> complete(
            String prompt,
            String systemInstruction,
            List<AiChatRequest.ChatMessageItem> history,
            String requestedModel
    ) {
        if (!isConfigured()) {
            return Optional.empty();
        }

        String targetModel = requestedModel != null && requestedModel.contains("gemini")
                ? requestedModel
                : defaultModel;

        try {
            String endpoint = "https://generativelanguage.googleapis.com/v1beta/models/"
                    + targetModel + ":generateContent?key=" + apiKey;

            // Build request payload
            List<Object> contents = new ArrayList<>();

            if (history != null) {
                for (AiChatRequest.ChatMessageItem item : history) {
                    String role = "user".equalsIgnoreCase(item.sender()) ? "user" : "model";
                    contents.add(new ContentPart(role, List.of(new TextPart(item.content()))));
                }
            }

            contents.add(new ContentPart("user", List.of(new TextPart(
                    (systemInstruction != null && !systemInstruction.isBlank() ? systemInstruction + "\n\n" : "")
                            + prompt
            ))));

            GeminiPayload payload = new GeminiPayload(contents);
            String jsonPayload = objectMapper.writeValueAsString(payload);

            URL url = URI.create(endpoint).toURL();
            HttpURLConnection conn = (HttpURLConnection) url.openConnection();
            conn.setRequestMethod("POST");
            conn.setRequestProperty("Content-Type", "application/json");
            conn.setConnectTimeout(10000);
            conn.setReadTimeout(15000);
            conn.setDoOutput(true);

            try (OutputStream os = conn.getOutputStream()) {
                os.write(jsonPayload.getBytes(StandardCharsets.UTF_8));
            }

            int statusCode = conn.getResponseCode();
            if (statusCode >= 200 && statusCode < 300) {
                try (InputStream is = conn.getInputStream()) {
                    JsonNode root = objectMapper.readTree(is);
                    JsonNode candidates = root.path("candidates");
                    if (candidates.isArray() && !candidates.isEmpty()) {
                        JsonNode textNode = candidates.get(0).path("content").path("parts").get(0).path("text");
                        String responseText = textNode.asText("");

                        List<String> recommendations = extractRecommendations(responseText);
                        int totalTokens = root.path("usageMetadata").path("totalTokenCount").asInt((prompt.length() + responseText.length()) / 4);

                        return Optional.of(new AiChatResponse(
                                responseText,
                                recommendations,
                                totalTokens,
                                "Gemini 1.5 Flash",
                                Instant.now()
                        ));
                    }
                }
            } else {
                log.warn("Gemini API returned non-2xx status code: {}", statusCode);
            }
        } catch (Exception ex) {
            log.warn("Gemini API call failed, falling back to embedded reasoning: {}", ex.getMessage());
        }

        return Optional.empty();
    }

    private List<String> extractRecommendations(String text) {
        List<String> recs = new ArrayList<>();
        String[] lines = text.split("\n");
        for (String line : lines) {
            String trimmed = line.trim();
            if ((trimmed.startsWith("- ") || trimmed.startsWith("* ") || trimmed.matches("^\\d+\\.\\s+.*"))
                    && trimmed.length() > 10 && trimmed.length() < 250) {
                String cleaned = trimmed.replaceFirst("^[-*\\d.]+\\s*", "").trim();
                if (!cleaned.isBlank()) {
                    recs.add(cleaned);
                }
            }
            if (recs.size() >= 4) {
                break;
            }
        }
        if (recs.isEmpty()) {
            recs.add("Verify changes with automated CI test runs.");
            recs.add("Ensure deployment health checks pass before rolling out.");
        }
        return recs;
    }

    private record GeminiPayload(List<Object> contents) {}
    private record ContentPart(String role, List<TextPart> parts) {}
    private record TextPart(String text) {}
}
