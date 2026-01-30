package com.engiunity.exceptions;

/**
 * Thrown when a requested resource (User, Profile, etc.) is not found in the
 * database.
 */
public class ResourceNotFoundException extends BusinessException {
    public ResourceNotFoundException(String message, String code) {
        super(message, code);
    }
}
