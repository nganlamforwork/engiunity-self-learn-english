package com.engiunity.common.ai;

import com.fasterxml.jackson.annotation.JsonCreator;
import com.fasterxml.jackson.annotation.JsonValue;

public enum AICallStatus {
    SUCCESS("success"),
    ERROR("error"),
    RATE_LIMIT("rate_limit"),
    INVALID_KEY("invalid_key");

    private final String value;

    AICallStatus(String value) {
        this.value = value;
    }

    @JsonValue
    public String getValue() {
        return value;
    }

    @JsonCreator
    public static AICallStatus fromValue(String value) {
        for (AICallStatus status : AICallStatus.values()) {
            if (status.value.equals(value)) {
                return status;
            }
        }
        throw new IllegalArgumentException("Unknown AICallStatus: " + value);
    }
}
