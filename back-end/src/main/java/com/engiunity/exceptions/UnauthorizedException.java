package com.engiunity.exceptions;

/**
 * Thrown when a user is not authorized to perform an action (HTTP 401).
 */
public class UnauthorizedException extends BusinessException {
    public UnauthorizedException(ErrorCode errorCode) {
        super(errorCode);
    }

    public UnauthorizedException(String customMessage, ErrorCode errorCode) {
        super(errorCode, customMessage);
    }
}
