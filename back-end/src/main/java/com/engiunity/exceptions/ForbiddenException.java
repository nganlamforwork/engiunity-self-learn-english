package com.engiunity.exceptions;

/**
 * Thrown when a user has insufficient permissions to perform an action (HTTP
 * 403).
 */
public class ForbiddenException extends BusinessException {
    public ForbiddenException(ErrorCode errorCode) {
        super(errorCode);
    }

    public ForbiddenException(String customMessage, ErrorCode errorCode) {
        super(errorCode, customMessage);
    }
}
