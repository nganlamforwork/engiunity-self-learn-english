package com.engiunity.common.ai;

import lombok.Getter;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;

@Getter
@RequiredArgsConstructor
public enum AIErrorCode {
    INVALID_API_KEY("Invalid API Key provided", HttpStatus.UNAUTHORIZED),
    RATE_LIMIT_EXCEEDED("Rate limit exceeded", HttpStatus.TOO_MANY_REQUESTS),
    QUOTA_EXCEEDED("Quota exceeded for the provider", HttpStatus.PAYMENT_REQUIRED),
    NETWORK_ERROR("Network error occurred while calling AI provider", HttpStatus.BAD_GATEWAY),
    INVALID_REQUEST("Invalid request parameters", HttpStatus.BAD_REQUEST),
    MODEL_NOT_FOUND("Requested AI model not found", HttpStatus.NOT_FOUND),
    CONTENT_POLICY_VIOLATION("Content policy violation detected", HttpStatus.BAD_REQUEST),
    NO_AVAILABLE_KEYS("No valid API keys available", HttpStatus.SERVICE_UNAVAILABLE),
    LIMIT_EXCEEDED("Usage limit exceeded", HttpStatus.FORBIDDEN),
    KEY_NOT_FOUND("API Key not found", HttpStatus.NOT_FOUND),
    MAX_KEYS_REACHED("Maximum number of API keys reached", HttpStatus.CONFLICT),
    KEY_SETUP_ALREADY_COMPLETED("Initial key setup already completed", HttpStatus.CONFLICT),
    PROVIDER_ERROR("Error from AI Provider", HttpStatus.BAD_GATEWAY),
    INVALID_RESPONSE_FORMAT("AI response format is invalid or malformed", HttpStatus.BAD_GATEWAY),
    UNKNOWN_ERROR("Unknown internal error", HttpStatus.INTERNAL_SERVER_ERROR),
    INVALID_MODEL_CONFIGURATION("Invalid model configuration or selection", HttpStatus.BAD_REQUEST),
    DUPLICATE_API_KEY("API Key already exists", HttpStatus.CONFLICT);

    private final String description;
    private final HttpStatus httpStatus;
}
