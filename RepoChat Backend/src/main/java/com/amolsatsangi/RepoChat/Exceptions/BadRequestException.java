package com.amolsatsangi.RepoChat.Exceptions;

/** Thrown to return HTTP 400. Handled in GlobalExceptionHandler. */
public class BadRequestException extends RuntimeException {

    public BadRequestException(String message) {
        super(message);
    }

    public BadRequestException(String message, Throwable cause) {
        super(message, cause);
    }
}
