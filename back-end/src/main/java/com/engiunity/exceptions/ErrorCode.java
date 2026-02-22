package com.engiunity.exceptions;

import lombok.Getter;

/**
 * ErrorCode defines standard error codes and messages for the application.
 * This prevents using magic strings throughout the codebase.
 */
@Getter
public enum ErrorCode {
    // General errors
    SERVER_ERROR("An unexpected error occurred", "SERVER_ERROR"),
    VALIDATION_FAILED("Validation failed", "VALIDATION_FAILED"),
    INVALID_REQUEST("Invalid request", "INVALID_REQUEST"),

    // Auth errors
    INVALID_CREDENTIALS("Invalid email or password", "INVALID_CREDENTIALS"),
    REFRESH_TOKEN_INVALID("Refresh token is missing or invalid", "REFRESH_TOKEN_INVALID"),
    REFRESH_TOKEN_EXPIRED("Refresh token is expired or invalid", "REFRESH_TOKEN_EXPIRED"),
    UNAUTHORIZED("Authentication required", "UNAUTHORIZED"),
    FORBIDDEN("You do not have permission to perform this action", "FORBIDDEN"),
    INVALID_TOKEN("Invalid or expired reset token", "INVALID_TOKEN"),

    // User errors
    USER_NOT_FOUND("User not found", "USER_NOT_FOUND"),
    EMAIL_ALREADY_EXISTS("Email is already registered", "EMAIL_ALREADY_EXISTS"),
    INVALID_CURRENT_PASSWORD("Current password is incorrect", "INVALID_CURRENT_PASSWORD"),
    SELF_DELETION_FORBIDDEN("You cannot delete your own account", "SELF_DELETION_FORBIDDEN"),

    // Speaking simulation errors
    SPEAKING_SAMPLE_EXISTS("Example response with the same mode and band increment already exists", "SPEAKING_SAMPLE_EXISTS"),

    // Writing module
    WRITING_TASK_NOT_FOUND("Writing task not found", "WRITING_TASK_NOT_FOUND"),
    WRITING_SAMPLE_EXISTS("Example response with the same mode and target band already exists", "WRITING_SAMPLE_EXISTS");

    private final String message;
    private final String code;

    ErrorCode(String message, String code) {
        this.message = message;
        this.code = code;
    }
}
