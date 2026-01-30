package com.engiunity.exceptions;

import lombok.Getter;

/**
 * Base exception for business logic errors.
 * Includes an error code to help the frontend handle specific cases.
 */
@Getter
public class BusinessException extends RuntimeException {
    private final String code;

    public BusinessException(String message, String code) {
        super(message);
        this.code = code;
    }
}
