package com.engiunity.exceptions;

/**
 * Thrown when a user has insufficient permissions to perform an action (HTTP
 * 403).
 */
public class ForbiddenException extends BusinessException {
    public ForbiddenException(String message, String code) {
        super(message, code);
    }
}
