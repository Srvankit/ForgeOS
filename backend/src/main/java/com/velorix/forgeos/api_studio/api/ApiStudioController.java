package com.velorix.forgeos.api_studio.api;

import com.velorix.forgeos.shared.api.ApiVersions;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.client.RestClient;

import java.net.*;
import java.time.Duration;
import java.util.*;

@RestController
@RequestMapping(ApiVersions.V1 + "/api-studio")
public class ApiStudioController {
    private static final int MAX_BODY_LENGTH = 1_000_000;
    private static final Set<String> BLOCKED_REQUEST_HEADERS = Set.of(
            "host", "connection", "content-length", "transfer-encoding", "proxy-authorization");
    private static final Set<String> ALLOWED_METHODS = Set.of("GET", "POST", "PUT", "PATCH", "DELETE", "HEAD", "OPTIONS");
    private final RestClient restClient;

    public ApiStudioController(RestClient.Builder restClientBuilder) {
        var requestFactory = new org.springframework.http.client.JdkClientHttpRequestFactory(
                java.net.http.HttpClient.newBuilder()
                        .connectTimeout(Duration.ofSeconds(5))
                        .followRedirects(java.net.http.HttpClient.Redirect.NEVER)
                        .build());
        requestFactory.setReadTimeout(Duration.ofSeconds(10));
        this.restClient = restClientBuilder.requestFactory(requestFactory).build();
    }

    public record ExecuteRequest(String url, String method, Map<String, String> headers, String body) {}
    public record ExecuteResponse(int status, Map<String, List<String>> headers, String body, long durationMs) {}

    @PostMapping("/execute")
    public ExecuteResponse execute(@RequestBody ExecuteRequest executeRequest) {
        URI uri = validateUri(executeRequest.url());
        HttpMethod method = parseMethod(executeRequest.method());
        String body = executeRequest.body();
        if (body != null && body.length() > MAX_BODY_LENGTH) {
            throw new IllegalArgumentException("Request body exceeds 1 MB");
        }

        var builder = restClient.method(method).uri(uri);
        if (executeRequest.headers() != null) {
            executeRequest.headers().forEach((name, value) -> {
                if (name == null || value == null || name.length() > 128 || BLOCKED_REQUEST_HEADERS.contains(name.toLowerCase(Locale.ROOT))) {
                    throw new IllegalArgumentException("Unsupported request header");
                }
                builder.header(name, value);
            });
        }

        long started = System.nanoTime();
        ResponseEntity<String> upstreamResponse = builder
                .body(body == null ? "" : body)
                .exchange((outboundRequest, upstreamResponseMessage) -> {
                    byte[] bytes = upstreamResponseMessage.getBody().readAllBytes();
                    String text = new String(bytes, java.nio.charset.StandardCharsets.UTF_8);
                    return ResponseEntity.status(upstreamResponseMessage.getStatusCode())
                            .headers(upstreamResponseMessage.getHeaders())
                            .body(text);
                });
        long durationMs = Duration.ofNanos(System.nanoTime() - started).toMillis();
        String responseBody = upstreamResponse.getBody() == null ? "" : upstreamResponse.getBody();
        if (responseBody.length() > MAX_BODY_LENGTH) {
            responseBody = responseBody.substring(0, MAX_BODY_LENGTH) + "\n...[response truncated]";
        }
        return new ExecuteResponse(upstreamResponse.getStatusCode().value(), upstreamResponse.getHeaders(), responseBody, durationMs);
    }

    private static HttpMethod parseMethod(String value) {
        String normalized = value == null ? "" : value.toUpperCase(Locale.ROOT);
        if (!ALLOWED_METHODS.contains(normalized)) throw new IllegalArgumentException("Unsupported HTTP method");
        return HttpMethod.valueOf(normalized);
    }

    private static URI validateUri(String value) {
        if (value == null || value.length() > 2048) throw new IllegalArgumentException("Invalid URL");
        URI uri;
        try {
            uri = URI.create(value);
        } catch (IllegalArgumentException ex) {
            throw new IllegalArgumentException("Invalid URL", ex);
        }
        if (!Set.of("http", "https").contains(uri.getScheme()) || uri.getHost() == null
                || uri.getUserInfo() != null || uri.getFragment() != null) {
            throw new IllegalArgumentException("Only public HTTP(S) URLs are allowed");
        }
        int port = uri.getPort();
        if (port != -1 && (port < 1 || port > 65535)) throw new IllegalArgumentException("Invalid URL port");
        try {
            for (InetAddress address : InetAddress.getAllByName(uri.getHost())) {
                if (address.isAnyLocalAddress() || address.isLoopbackAddress() || address.isLinkLocalAddress()
                        || address.isSiteLocalAddress() || address.isMulticastAddress() || isPrivate(address)) {
                    throw new IllegalArgumentException("Target address is not allowed");
                }
            }
        } catch (UnknownHostException ex) {
            throw new IllegalArgumentException("Target host could not be resolved", ex);
        }
        return uri;
    }

    private static boolean isPrivate(InetAddress address) {
        byte[] b = address.getAddress();
        if (b.length != 4) return false;
        int first = b[0] & 255, second = b[1] & 255;
        return first == 10 || (first == 172 && second >= 16 && second <= 31)
                || (first == 192 && second == 168) || (first == 169 && second == 254)
                || (first == 100 && second >= 64 && second <= 127);
    }
}
