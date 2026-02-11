package com.engiunity.common.ai;

import java.util.Set;

public class AIErrorCodeUtils {

    private static final Set<AIErrorCode> RETRYABLE_ERRORS = Set.of(
            AIErrorCode.INVALID_API_KEY,
            AIErrorCode.RATE_LIMIT_EXCEEDED,
            AIErrorCode.QUOTA_EXCEEDED,
            AIErrorCode.NETWORK_ERROR);

    public static boolean isRetryable(AIErrorCode errorCode) {
        return RETRYABLE_ERRORS.contains(errorCode);
    }
}
