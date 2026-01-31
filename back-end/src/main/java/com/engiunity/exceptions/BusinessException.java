package com.engiunity.exceptions;

import lombok.Getter;

/**
 * Base exception for business logic errors.
 * Uses the ErrorCode enum to provide standardized codes and messages.
 */
@Getter
public class BusinessException extends RuntimeException {
    private final ErrorCode errorCode;

    public BusinessException(ErrorCode errorCode) {
        super(errorCode.getMessage());
        this.errorCode = errorCode;
    }

    public BusinessException(ErrorCode errorCode, String customMessage) {
        super(customMessage);
        this.errorCode = errorCode;
    }
}
