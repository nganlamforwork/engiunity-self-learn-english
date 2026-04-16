package com.engiunity.exceptions;

import com.engiunity.common.dto.ApiError;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ControllerAdvice;
import org.springframework.web.bind.annotation.ExceptionHandler;

import java.util.HashMap;
import java.util.Map;

@Slf4j
@ControllerAdvice
public class GlobalExceptionHandler {

    /**
     * Validation errors (e.g. @Valid on request body): return 400 with message and
     * field-level errors.
     */
    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<ApiError> handleValidationErrors(MethodArgumentNotValidException exception) {
        Map<String, String> errors = new HashMap<>();
        exception.getBindingResult().getFieldErrors()
                .forEach(error -> errors.put(error.getField(), error.getDefaultMessage()));

        ApiError body = ApiError.of(ErrorCode.VALIDATION_FAILED.getMessage(), ErrorCode.VALIDATION_FAILED.getCode(),
                errors);
        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(body);
    }

    /**
     * Handles unauthorized access errors (HTTP 401).
     */
    @ExceptionHandler(UnauthorizedException.class)
    public ResponseEntity<ApiError> handleUnauthorizedException(UnauthorizedException exception) {
        ApiError body = ApiError.of(exception.getMessage(), exception.getErrorCode().getCode());
        return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(body);
    }

    /**
     * Handles forbidden access errors (HTTP 403).
     */
    @ExceptionHandler(ForbiddenException.class)
    public ResponseEntity<ApiError> handleForbiddenException(ForbiddenException exception) {
        ApiError body = ApiError.of(exception.getMessage(), exception.getErrorCode().getCode());
        return ResponseEntity.status(HttpStatus.FORBIDDEN).body(body);
    }

    /**
     * Handles general business logic errors.
     */
    @ExceptionHandler(BusinessException.class)
    public ResponseEntity<ApiError> handleBusinessException(BusinessException exception) {
        ApiError body = ApiError.of(exception.getMessage(), exception.getErrorCode().getCode());
        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(body);
    }

    /**
     * Handles resource not found errors.
     */
    @ExceptionHandler(ResourceNotFoundException.class)
    public ResponseEntity<ApiError> handleResourceNotFoundException(ResourceNotFoundException exception) {
        ApiError body = ApiError.of(exception.getMessage(), exception.getErrorCode().getCode());
        return ResponseEntity.status(HttpStatus.NOT_FOUND).body(body);
    }

    /**
     * Handles unsupported HTTP methods (HTTP 405).
     */
    @ExceptionHandler(org.springframework.web.HttpRequestMethodNotSupportedException.class)
    public ResponseEntity<ApiError> handleMethodNotSupported(
            org.springframework.web.HttpRequestMethodNotSupportedException exception) {
        ApiError body = ApiError.of("Method not supported: " + exception.getMethod(), "METHOD_NOT_SUPPORTED");
        return ResponseEntity.status(HttpStatus.METHOD_NOT_ALLOWED).body(body);
    }

    /**
     * Invalid request (e.g. upload file type/size).
     */
    @ExceptionHandler(IllegalArgumentException.class)
    public ResponseEntity<ApiError> handleIllegalArgument(IllegalArgumentException exception) {
        ApiError body = ApiError.of(exception.getMessage(), ErrorCode.INVALID_REQUEST.getCode());
        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(body);
    }

    /**
     * Bad configuration (e.g. storage public URL not set).
     */
    @ExceptionHandler(IllegalStateException.class)
    public ResponseEntity<ApiError> handleIllegalState(IllegalStateException exception) {
        ApiError body = ApiError.of(exception.getMessage(), "CONFIGURATION_ERROR");
        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(body);
    }

    /**
     * Handles AI module specific exceptions.
     */
    @ExceptionHandler(com.engiunity.common.ai.AIException.class)
    public ResponseEntity<ApiError> handleAIException(com.engiunity.common.ai.AIException exception) {
        ApiError body = ApiError.of(
                exception.getMessage(), // This will be the Description from Enum
                exception.getErrorCode().name() // This will be the Code (e.g. INVALID_API_KEY)
        );
        return ResponseEntity.status(exception.getStatus()).body(body);
    }

    /**
     * Handles all other unexpected exceptions.
     * Internal details are logged server-side but never exposed to the client.
     */
    @ExceptionHandler(Exception.class)
    public ResponseEntity<ApiError> handleGeneralException(Exception exception) {
        log.error("Unhandled exception", exception);
        ApiError body = ApiError.of(ErrorCode.SERVER_ERROR.getMessage(), ErrorCode.SERVER_ERROR.getCode());
        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(body);
    }
}
