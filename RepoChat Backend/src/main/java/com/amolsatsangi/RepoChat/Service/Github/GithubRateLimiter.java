package com.amolsatsangi.RepoChat.Service.Github;

import com.amolsatsangi.RepoChat.Exceptions.GithubRateLimitException;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.http.client.ClientHttpResponse;
import org.springframework.stereotype.Component;

import java.io.IOException;

/**
 * Keeps RepoChat inside GitHub's API limits.
 * 1. Spaces every request at least app.github.api-delay-ms apart.
 * 2. Reads GitHub's rate-limit headers; when the limit is used up, it pauses until the reset
 *    (if that is soon) or fails fast with GithubRateLimitException (HTTP 429).
 */
@Component
public class GithubRateLimiter {

    private static final Logger log = LoggerFactory.getLogger(GithubRateLimiter.class);

    /** Longest we are willing to block a request waiting for the limit to reset. */
    private static final long MAX_WAIT_MS = 60_000;

    private final long minDelayMs;
    private long lastRequestAt = 0;
    private volatile long blockedUntil = 0;   // epoch millis; 0 = not blocked

    public GithubRateLimiter(@Value("${app.github.api-delay-ms:50}") long minDelayMs) {
        this.minDelayMs = minDelayMs;
    }

    /** Call before every GitHub request. */
    public synchronized void acquire() {
        long now = System.currentTimeMillis();
        if (blockedUntil > now) {
            long waitMs = blockedUntil - now;
            if (waitMs > MAX_WAIT_MS) {
                throw new GithubRateLimitException(waitMs / 1000);
            }
            log.info("GitHub rate limit reached, pausing {} ms", waitMs);
            sleep(waitMs);
        }

        long sinceLast = System.currentTimeMillis() - lastRequestAt;
        if (sinceLast < minDelayMs) {
            sleep(minDelayMs - sinceLast);
        }
        lastRequestAt = System.currentTimeMillis();
    }

    /** Call after every GitHub response. Throws if GitHub rejected the request for rate limiting. */
    public void record(ClientHttpResponse response) throws IOException {
        HttpHeaders headers = response.getHeaders();
        int status = response.getStatusCode().value();
        long now = System.currentTimeMillis();

        String remaining = headers.getFirst("X-RateLimit-Remaining");
        String reset = headers.getFirst("X-RateLimit-Reset");        // epoch seconds
        String retryAfter = headers.getFirst(HttpHeaders.RETRY_AFTER); // seconds (secondary limits)

        if (retryAfter != null) {
            blockedUntil = now + parseLong(retryAfter, 60) * 1000;
        } else if ("0".equals(remaining) && reset != null) {
            blockedUntil = parseLong(reset, now / 1000 + 60) * 1000 + 1000;
        }

        boolean rejected = (status == 403 || status == 429) && blockedUntil > now;
        if (rejected) {
            response.close();
            throw new GithubRateLimitException(Math.max(1, (blockedUntil - now) / 1000));
        }
    }

    private static long parseLong(String value, long fallback) {
        try {
            return Long.parseLong(value.trim());
        } catch (NumberFormatException e) {
            return fallback;
        }
    }

    private static void sleep(long ms) {
        try {
            Thread.sleep(ms);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            throw new IllegalStateException("Interrupted while waiting for GitHub rate limit", e);
        }
    }
}
