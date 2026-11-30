package com.omoikane.api.common.config;

import com.github.benmanes.caffeine.cache.Cache;
import com.github.benmanes.caffeine.cache.Caffeine;
import com.fasterxml.jackson.databind.ObjectMapper;
import io.github.bucket4j.Bandwidth;
import io.github.bucket4j.Bucket;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.net.URLDecoder;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.util.EnumMap;
import java.util.Map;

/**
 * In-memory per-IP, per-route-group rate limiter using Bucket4j.
 * <p>
 * <b>Limitation:</b> Uses instance-local token buckets resolved from {@code HttpServletRequest.getRemoteAddr()}
 * (configured via {@code server.forward-headers-strategy=native}). Use a shared store such as Redis
 * before horizontally scaling multiple API instances.
 */
@Component
public class RateLimitFilter extends OncePerRequestFilter {

    private static final Logger log = LoggerFactory.getLogger(RateLimitFilter.class);
    private static final int ADMIN_REQUESTS_PER_MINUTE = 30;

    private enum BucketGroup {
        CONTACT,
        CAREERS,
        SUBSCRIPTIONS,
        ADMIN_AUTH,
        ADMIN_API
    }

    private final int requestsPerMinute;
    private final Map<BucketGroup, Cache<String, Bucket>> bucketCaches = new EnumMap<>(BucketGroup.class);
    private final ObjectMapper objectMapper = new ObjectMapper();

    public RateLimitFilter(@Value("${app.rate-limit.requests-per-minute:5}") int requestsPerMinute) {
        this.requestsPerMinute = requestsPerMinute;
        for (BucketGroup group : BucketGroup.values()) {
            bucketCaches.put(group, Caffeine.newBuilder()
                    .expireAfterAccess(Duration.ofMinutes(5))
                    .maximumSize(10_000)
                    .build());
        }
    }

    /**
     * Clears all in-memory rate-limiting buckets for test isolation.
     */
    public void reset() {
        bucketCaches.values().forEach(Cache::invalidateAll);
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request,
                                    HttpServletResponse response,
                                    FilterChain filterChain)
            throws ServletException, IOException {

        String clientIp = request.getRemoteAddr();
        String uri = normalizePath(request.getRequestURI());
        BucketGroup group = resolveGroup(uri);
        int limit = group == BucketGroup.ADMIN_API ? ADMIN_REQUESTS_PER_MINUTE : requestsPerMinute;
        Bucket bucket = bucketCaches.get(group).get(clientIp, key -> createBucket(limit));

        if (bucket.tryConsume(1)) {
            filterChain.doFilter(request, response);
        } else {
            log.info("Rate limit exceeded [group={}]", group.name().toLowerCase(java.util.Locale.ROOT));
            response.setStatus(HttpStatus.TOO_MANY_REQUESTS.value());
            response.setContentType(MediaType.APPLICATION_JSON_VALUE);
            response.setCharacterEncoding(StandardCharsets.UTF_8.name());
            response.getWriter().write(
                objectMapper.writeValueAsString(
                    Map.of("success", false, "message", "Too many requests. Please try again later.")
                )
            );
        }
    }

    /**
     * Normalizes request URIs before bucket matching so matrix parameters ({@code ;v=1}),
     * repeated slashes, URL-encoded delimiters, or trailing slashes cannot bypass rate limits.
     */
    public static String normalizePath(String rawUri) {
        if (rawUri == null || rawUri.isEmpty()) {
            return "";
        }
        String path = rawUri;
        int queryIdx = path.indexOf('?');
        if (queryIdx >= 0) {
            path = path.substring(0, queryIdx);
        }
        try {
            path = URLDecoder.decode(path, StandardCharsets.UTF_8);
        } catch (IllegalArgumentException ignored) {
            // Keep raw path when malformed percent-escapes appear so filter still handles it safely.
        }
        path = path.replace('\\', '/')
                .replaceAll(";[^/]*", "")
                .replaceAll("/+", "/");
        if (path.length() > 1 && path.endsWith("/")) {
            path = path.substring(0, path.length() - 1);
        }
        return path;
    }

    private BucketGroup resolveGroup(String uri) {
        if ("/api/admin/auth/verify".equals(uri)) return BucketGroup.ADMIN_AUTH;
        if (uri.startsWith("/api/admin/") || "/api/admin".equals(uri)) return BucketGroup.ADMIN_API;
        if ("/api/careers/apply".equals(uri)) return BucketGroup.CAREERS;
        if (uri.startsWith("/api/subscriptions")) return BucketGroup.SUBSCRIPTIONS;
        return BucketGroup.CONTACT;
    }

    @Override
    protected boolean shouldNotFilter(HttpServletRequest request) {
        if ("OPTIONS".equalsIgnoreCase(request.getMethod())) {
            return true;
        }
        String uri = normalizePath(request.getRequestURI());
        boolean isPublicSubmission = "POST".equalsIgnoreCase(request.getMethod())
                && ("/api/contact".equals(uri)
                || "/api/careers/apply".equals(uri)
                || "/api/subscriptions".equals(uri));
        boolean isUnsubscribeAttempt = "DELETE".equalsIgnoreCase(request.getMethod())
                && uri.startsWith("/api/subscriptions/");
        boolean isAdminVerification = "POST".equalsIgnoreCase(request.getMethod())
                && "/api/admin/auth/verify".equals(uri);
        boolean isAdminEndpoint = uri.startsWith("/api/admin/") || "/api/admin".equals(uri);
        return !isPublicSubmission && !isUnsubscribeAttempt && !isAdminVerification && !isAdminEndpoint;
    }

    private Bucket createBucket(int capacity) {
        return Bucket.builder()
                .addLimit(Bandwidth.builder()
                        .capacity(capacity)
                        .refillGreedy(capacity, Duration.ofMinutes(1))
                        .build())
                .build();
    }
}
