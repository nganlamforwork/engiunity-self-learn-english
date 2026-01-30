package com.engiunity.exceptions;

/**
 * Thrown when a user is not authorized to perform an action (HTTP 401).
 */
public class UnauthorizedException extends BusinessException {
    public UnauthorizedException(String message, String code) {
        super(message, code);
    }
}
