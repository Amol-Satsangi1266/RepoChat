package com.amolsatsangi.RepoChat.Exceptions;

/** Thrown to return HTTP 404. Handled in GlobalExceptionHandler. */
public class NotFoundException extends RuntimeException {

    public NotFoundException(String message) {
        super(message);
    }

    public NotFoundException(String message, Throwable cause) {
        super(message, cause);
    }
}
