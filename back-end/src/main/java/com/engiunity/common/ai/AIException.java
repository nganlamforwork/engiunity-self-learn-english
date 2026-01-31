package com.engiunity.common.ai;

import lombok.Getter;
import org.springframework.http.HttpStatus;

@Getter
public class AIException extends RuntimeException {

    private final AIErrorCode errorCode;
    private final HttpStatus status;

    public AIException(AIErrorCode errorCode) {
        super(errorCode.getDescription());
        this.errorCode = errorCode;
        this.status = errorCode.getHttpStatus();
    }

    public AIException(AIErrorCode errorCode, String message) {
        super(message);
        this.errorCode = errorCode;
        this.status = errorCode.getHttpStatus();
    }
}
