package com.amolsatsangi.RepoChat.Exceptions;

/** Thrown when GitHub's API rate limit is hit. Handled in GlobalExceptionHandler as HTTP 429. */
public class GithubRateLimitException extends RuntimeException {

    private final long retryAfterSeconds;

    public GithubRateLimitException(long retryAfterSeconds) {
        super("GitHub rate limit reached. Try again in " + retryAfterSeconds + " seconds.");
        this.retryAfterSeconds = retryAfterSeconds;
    }

    public long getRetryAfterSeconds() {
        return retryAfterSeconds;
    }
}
