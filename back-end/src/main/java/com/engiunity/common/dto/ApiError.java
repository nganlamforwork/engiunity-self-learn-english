package com.engiunity.common.dto;

import com.fasterxml.jackson.annotation.JsonInclude;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.Map;

/**
 * Standard error response: message, optional code, optional field-level errors.
 * Example: { "message": "User not found", "code": "USER_NOT_FOUND" }
 * Example: { "message": "Validation failed", "errors": { "email": "Email is
 * required." } }
 */
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@JsonInclude(JsonInclude.Include.NON_NULL)
public class ApiError {
    private String message;
    private String code;
    private Map<String, String> errors;

    public static ApiError of(String message) {
        return new ApiError(message, null, null);
    }

    public static ApiError of(String message, String code) {
        return new ApiError(message, code, null);
    }

    public static ApiError of(String message, Map<String, String> errors) {
        return new ApiError(message, "VALIDATION_ERROR", errors);
    }

    public static ApiError of(String message, String code, Map<String, String> errors) {
        return new ApiError(message, code, errors);
    }
}
